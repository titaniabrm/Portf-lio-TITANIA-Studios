import { Color, Euler, Group, MathUtils, Mesh, Quaternion, Vector3, type BufferGeometry, type MeshPhysicalMaterial, type Object3D } from "three";
import type { Pose } from "./coreografia";
import { criarMaterial, type DadosDaPeca } from "./luz";

/** Retângulo do DOM convertido para o plano z = 0 da cena. */
export interface Alvo {
  x: number;
  y: number;
  l: number;
  a: number;
  peso: number;
}

interface Peca {
  malha: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  /** Posição da peça no símbolo montado. */
  casa: Vector3;
  /** Para onde ela vai quando o símbolo se separa. */
  fuga: Vector3;
  giroFuga: Vector3;
  /** De onde ela vem na abertura. */
  origem: Vector3;
  giroOrigem: Vector3;
  tamanho: number;
  cor: Color;
  fase: number;
  empurrao: number;
  /** Página 404: deslocamento e velocidade de quando é arrastada. */
  solto: Vector3;
  vel: Vector3;
}

export interface Quadro {
  pose: Pose;
  meiaL: number;
  meiaA: number;
  giro: Euler;
  montagem: number;
  tempo: number;
  dt: number;
  ponteiro: Vector3 | null;
  alvos: Map<number, Alvo>;
  tela: Alvo | null;
  calmo: boolean;
}

/** Sorteio com semente: a mesma peça voa sempre pelo mesmo caminho. */
function sorteio(semente: number): () => number {
  let s = semente * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const qPeca = new Quaternion();
const qGrupo = new Quaternion();
const qAlvo = new Quaternion();
const euler = new Euler();
const pos = new Vector3();
const aux = new Vector3();

const freio = (k: number) => 1 - (1 - k) ** 4;
const limite = (k: number) => Math.min(1, Math.max(0, k));

export class Simbolo {
  readonly objeto = new Group();
  readonly pecas: Peca[] = [];

  constructor(raiz: Object3D, sombra: boolean) {
    const nos: Mesh[] = [];
    raiz.updateWorldMatrix(true, true);
    raiz.traverse((o) => {
      if ((o as Mesh).isMesh) nos.push(o as Mesh);
    });
    nos.forEach((no, i) => {
      const r = sorteio(i + 3);
      const cor = typeof no.userData.cor === "string" ? no.userData.cor : "#8b00ff";
      const malha = new Mesh(no.geometry as BufferGeometry, criarMaterial(cor));
      malha.castShadow = malha.receiveShadow = sombra;
      malha.name = no.name;
      malha.userData.indice = i;
      no.geometry.computeBoundingSphere();
      const casa = no.getWorldPosition(new Vector3());
      const lado = new Vector3(casa.x, casa.y * 0.9, 0);
      if (lado.length() < 0.15) lado.set(r() - 0.5, r() - 0.5, 0);
      lado.normalize();
      this.pecas.push({
        malha,
        casa,
        fuga: new Vector3(lado.x * (0.9 + r() * 0.5), lado.y * (0.75 + r() * 0.4), (r() - 0.35) * 1.5),
        giroFuga: new Vector3((r() - 0.5) * 1.1, (r() - 0.5) * 1.5, (r() - 0.5) * 0.7),
        origem: new Vector3(lado.x * (4 + r() * 3), lado.y * (3 + r() * 2), 5 + r() * 4),
        giroOrigem: new Vector3((r() - 0.5) * 5, (r() - 0.5) * 6, (r() - 0.5) * 3),
        tamanho: (no.geometry.boundingSphere?.radius ?? 0.5) * 2,
        cor: malha.material.color.clone(),
        fase: r() * 6.28,
        empurrao: 0,
        solto: new Vector3(),
        vel: new Vector3(),
      });
      this.objeto.add(malha);
    });
  }

  /**
   * Calcula a posição final de cada peça. Montado, tudo gira como um corpo só;
   * separado, cada peça ganha rota própria, e `alvos` puxa peças para lugares da página.
   */
  posar(q: Quadro): void {
    const { pose: p, tempo, dt } = q;
    const total = this.pecas.length;
    const respiro = q.calmo ? 0 : 1;
    const sep = p.separacao;
    qGrupo.setFromEuler(q.giro);

    this.pecas.forEach((peca, i) => {
      pos.copy(peca.fuga).multiplyScalar(sep).add(peca.casa);
      pos.z += Math.sin(tempo * 0.8 + peca.fase) * 0.05 * sep * respiro;
      pos.y += Math.sin(tempo * 0.55 + peca.fase * 1.7) * 0.07 * sep * respiro;

      // Abertura: cada peça parte em um momento e freia antes de encaixar.
      if (q.montagem < 1) {
        const ini = (i / total) * 0.42;
        const falta = 1 - freio(limite((q.montagem - ini) / 0.58));
        pos.lerp(peca.origem, falta);
        euler.set(peca.giroOrigem.x * falta, peca.giroOrigem.y * falta, peca.giroOrigem.z * falta);
      } else {
        const balanco = Math.sin(tempo * 0.4 + peca.fase) * 0.06 * respiro;
        euler.set(peca.giroFuga.x * sep, (peca.giroFuga.y + balanco) * sep, peca.giroFuga.z * sep);
      }
      qPeca.setFromEuler(euler).premultiply(qGrupo);
      pos.multiplyScalar(p.escala).applyQuaternion(qGrupo);
      pos.x += p.x * q.meiaL;
      pos.y += p.y * q.meiaA;
      pos.z += p.z;

      // O ponteiro por perto empurra a peça para fora do conjunto.
      let empurrar = 0;
      if (q.ponteiro && !q.calmo) {
        aux.copy(q.ponteiro).sub(pos).setZ(0);
        const d2 = aux.lengthSq();
        empurrar = Math.exp(-d2 * 1.5) * 0.34;
        if (d2 > 1e-6) pos.addScaledVector(aux.normalize(), -peca.empurrao * 0.35);
      }
      peca.empurrao = MathUtils.damp(peca.empurrao, empurrar, 5, dt);
      pos.z += peca.empurrao;

      let escala = p.escala;

      // Peça convocada por uma seção: vai para o retângulo dela.
      const alvo = q.alvos.get(i);
      if (alvo && alvo.peso > 0.001) {
        pos.lerp(aux.set(alvo.x, alvo.y, 0.4), alvo.peso);
        escala = MathUtils.lerp(escala, Math.min(alvo.l, alvo.a) / peca.tamanho, alvo.peso);
        euler.set(0.22 + Math.sin(tempo * 0.5) * 0.12 * respiro, -0.5 + Math.sin(tempo * 0.33) * 0.35 * respiro, 0);
        qPeca.slerp(qAlvo.setFromEuler(euler), alvo.peso);
      }

      // Galeria: as peças se distribuem nos cantos e seguram a tela.
      const presa = q.tela ? p.moldura * q.tela.peso : 0;
      if (q.tela && presa > 0.001) {
        const canto = i % 4;
        const sx = canto === 0 || canto === 3 ? -1 : 1;
        const sy = canto < 2 ? 1 : -1;
        const volta = Math.floor(i / 4);
        aux.set(
          q.tela.x + sx * (q.tela.l / 2 + 0.02 - volta * 0.5),
          q.tela.y + sy * (q.tela.a / 2 + 0.05 + volta * 0.12),
          -0.12 - volta * 0.16 + Math.sin(tempo * 0.7 + peca.fase) * 0.03 * respiro,
        );
        pos.lerp(aux, presa);
        escala = MathUtils.lerp(escala, (q.tela.a * 0.34) / peca.tamanho, presa);
        qPeca.slerp(qAlvo.setFromEuler(euler.set(0.15 * sy, 0.4 * sx, 0)), presa);
      }

      // Fora de uso, a peça vira silhueta; chamada por uma seção, acende.
      const aceso = 1 - p.apagar * (1 - (alvo?.peso ?? 0));
      const { material } = peca.malha;
      material.color.copy(peca.cor).multiplyScalar(aceso);
      material.emissiveIntensity = 0.08 * aceso;
      material.envMapIntensity = 1.45 * aceso;
      material.clearcoat = 0.78 * aceso;
      (material.userData as DadosDaPeca).uAceso.value = aceso;

      peca.malha.position.copy(pos).add(peca.solto);
      peca.malha.quaternion.copy(qPeca);
      peca.malha.scale.setScalar(Math.max(0.0001, escala));
    });
  }

  /** Página 404: a peça largada desliza e freia, como um objeto pesado sobre gelo. */
  deslizar(dt: number, segurada: number, remontar: boolean, calmo: boolean): void {
    this.pecas.forEach((p, i) => {
      if (i === segurada) return;
      if (calmo) {
        p.vel.set(0, 0, 0);
        if (remontar) p.solto.set(0, 0, 0);
        return;
      }
      if (remontar) p.vel.addScaledVector(p.solto, -26 * dt).multiplyScalar(Math.exp(-7 * dt));
      else p.vel.multiplyScalar(Math.exp(-2.1 * dt));
      p.solto.addScaledVector(p.vel, dt);
    });
  }

  dispose(): void {
    for (const p of this.pecas) {
      p.malha.geometry.dispose();
      p.malha.material.dispose();
    }
  }
}
