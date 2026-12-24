import {
  BoxGeometry,
  CapsuleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Shape,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type MeshStandardMaterial,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import dados from "@/conteudo/animacoes.json";
import { estado } from "./coreografia";
import { criarMaterial } from "./luz";

export type NomeAnimacao = keyof typeof dados.lista;

interface Animacao {
  inicio: number;
  quadros: number;
  fps: number;
  partes: number;
  volta: boolean;
  objeto: number[] | null;
}

/** Enquadramento em studs, no espaço da raiz do personagem (-Z é a frente dele). */
interface Quadro {
  cx: number;
  cz: number;
  piso: number;
  altura: number;
  largura: number;
  /** Giro que põe o melhor ângulo de frente para quem olha. */
  giro: number;
  /** Momento mostrado quando a pessoa pediu menos movimento. */
  parado: number;
}

const QUADROS: Record<NomeAnimacao, Quadro> = {
  acordar: { cx: -2.3, cz: -0.4, piso: -3, altura: 6.6, largura: 9.6, giro: -2.35, parado: 8.6 },
  banco: { cx: 0, cz: -0.1, piso: -3.76, altura: 5.7, largura: 6.8, giro: -2.5, parado: 4.1 },
  chao: { cx: 0, cz: -0.5, piso: -3, altura: 5, largura: 6.4, giro: -2.35, parado: 5.6 },
  cafe: { cx: 0, cz: 0, piso: -3, altura: 6.2, largura: 5.6, giro: -3.6, parado: 2 },
  atendente: { cx: 0, cz: 0.1, piso: -3, altura: 6.4, largura: 9.4, giro: -2.3, parado: 10.9 },
  arma: { cx: 0.3, cz: -0.8, piso: -3, altura: 6.4, largura: 8, giro: -2.2, parado: 2.2 },
};

const VALORES = 7;
const MAX = 7 * VALORES;
/** Tempo de espera antes de recomeçar uma cena que não termina onde começou. */
const PAUSA = 1.1;
const MISTURA = 0.55;

const suave = (k: number) => k * k * (3 - 2 * k);

/** Chapa com o corte da marca: canto superior direito e inferior esquerdo. */
function chapa(l: number, c: number, corte: number, espessura: number): BufferGeometry {
  const cantos: [number, number][] = [
    [-l / 2, -c / 2 + corte],
    [-l / 2 + corte, -c / 2],
    [l / 2, -c / 2],
    [l / 2, c / 2 - corte],
    [l / 2 - corte, c / 2],
    [-l / 2, c / 2],
  ];
  const g = new ExtrudeGeometry(new Shape(cantos.map(([x, y]) => new Vector2(x, y))), { depth: espessura, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  g.rotateX(Math.PI / 2);
  return g;
}

const perfil = (pontos: [number, number][]) => pontos.map(([x, y]) => new Vector2(x, y));

/**
 * Um corpo R6 feito com o metal da marca. Toca as animações do jogo a partir dos números
 * que os próprios módulos do EB calculam (ferramentas/preparar-animacoes.mjs).
 */
export class Boneco {
  readonly objeto = new Group();
  private dentro = new Group();
  private partes: Mesh[] = [];
  private mao = new Group();
  private xicara = new Group();
  private fuzil = new Group();
  private cenarios = new Map<NomeAnimacao, { grupo: Group; k: number }>();
  private numeros: Int16Array | null = null;
  private descartaveis: (BufferGeometry | Material)[] = [];
  private viva = true;
  private tentativas = 0;

  private nome: NomeAnimacao = "acordar";
  private tempo = 0;
  private agora = new Float32Array(MAX);
  private antes = new Float32Array(MAX);
  private mistura = 1;
  private naMao = 0;
  private quadro: Quadro = { ...QUADROS.acordar };
  private entrada = 0;

  /** `aoCarregar` avisa a cena de que há material novo para preparar na placa. */
  constructor(private aoCarregar: () => void) {
    this.objeto.add(this.dentro);
    this.montarCorpo();
    this.montarCenarios();
    this.objeto.visible = false;
    void this.carregar();
  }

  private guardar<T extends BufferGeometry | Material>(x: T): T {
    this.descartaveis.push(x);
    return x;
  }

  private malha(g: BufferGeometry, m: Material, pai: Object3D, x = 0, y = 0, z = 0): Mesh {
    const o = new Mesh(this.guardar(g), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    pai.add(o);
    return o;
  }

  private montarCorpo(): void {
    const metal = (cor: string) => this.guardar(criarMaterial(cor));
    const caixa = (l: number, a: number, p: number) => new RoundedBoxGeometry(l, a, p, 2, 0.09);
    // Cabeça do R6: um cilindro de bordas macias.
    const cabeca = new LatheGeometry(perfil([[0, -0.6], [0.44, -0.6], [0.57, -0.55], [0.62, -0.43], [0.62, 0.43], [0.57, 0.55], [0.44, 0.6], [0, 0.6]]), 40);
    const pecas: [BufferGeometry, string][] = [
      [caixa(1.97, 1.97, 0.97), "#6500FF"],
      [cabeca, "#C6A8FF"],
      [caixa(0.95, 1.96, 0.95), "#C000FF"],
      [caixa(0.95, 1.96, 0.95), "#8B00FF"],
      [caixa(0.95, 1.96, 0.95), "#3700FF"],
      [caixa(0.95, 1.96, 0.95), "#4A1BFF"],
    ];
    this.partes = pecas.map(([g, cor]) => this.malha(g, metal(cor), this.dentro));

    // Os olhos dizem para onde ele olha: sem eles, as viradas de cabeça somem.
    const luz = this.guardar(new MeshBasicMaterial({ color: new Color("#54dfff").multiplyScalar(1.5) }));
    const olho = this.guardar(new CapsuleGeometry(0.058, 0.17, 4, 10));
    for (const lado of [-1, 1]) {
      const o = new Mesh(olho, luz);
      o.position.set(lado * 0.2, 0.07, -0.6);
      this.partes[1]!.add(o);
    }

    this.dentro.add(this.mao);
    this.mao.add(this.xicara, this.fuzil);
    const louca = metal("#e9e3ff") as ReturnType<typeof criarMaterial>;
    louca.metalness = 0.1;
    louca.side = DoubleSide;
    this.malha(new LatheGeometry(perfil([[0, -0.27], [0.17, -0.27], [0.2, -0.22], [0.3, 0.27], [0.265, 0.27], [0.17, -0.2], [0, -0.2]]), 28), louca, this.xicara, 0.06);
    this.malha(new TorusGeometry(0.13, 0.035, 8, 20), louca, this.xicara, -0.27, 0.02);
    this.malha(new CylinderGeometry(0.255, 0.25, 0.02, 24), metal("#3a1d0c"), this.xicara, 0.06, 0.17);
    // No modelo da arena, o cano aponta para +X. Aqui a frente é -Z.
    this.fuzil.rotation.y = Math.PI / 2;
  }

  private montarCenarios(): void {
    const fosco = (cor: string) => {
      const m = this.guardar(criarMaterial(cor));
      m.metalness = 0.35;
      m.roughness = 0.5;
      m.envMapIntensity = 0.7;
      return m;
    };
    const escuro = fosco("#241f3d");
    const medio = fosco("#3d3466");
    const tecido = fosco("#a79dcb");
    tecido.metalness = 0;
    tecido.clearcoat = 0;
    const pisos: Record<NomeAnimacao, [number, number]> = { acordar: [10.4, 9], banco: [6.8, 6.4], chao: [6.4, 6.4], cafe: [5.6, 5.2], atendente: [7.2, 8.6], arma: [6, 6] };

    for (const nome of Object.keys(QUADROS) as NomeAnimacao[]) {
      const q = QUADROS[nome];
      const g = new Group();
      // Tudo nasce do piso: a entrada cresce de baixo para cima.
      g.position.set(0, q.piso, 0);
      this.malha(chapa(...pisos[nome], 1.1, 0.16), escuro, g, q.cx, -0.05, q.cz);
      if (nome === "acordar") {
        // Beliche da BAC: colchão com o topo a 2,12 do chão e meia largura de 2,04.
        const x = -4.2;
        const z = -0.45;
        this.malha(new RoundedBoxGeometry(4.08, 0.62, 7.3, 3, 0.16), tecido, g, x, 1.81, z);
        this.malha(new BoxGeometry(4.3, 0.34, 7.6), medio, g, x, 1.33, z);
        this.malha(new RoundedBoxGeometry(2.7, 0.42, 1.25, 3, 0.18), tecido, g, x, 2.2, z + 2.75);
        this.malha(new BoxGeometry(4.3, 2.1, 0.22), medio, g, x, 2.3, z + 3.75);
        for (const [dx, dz] of [[-2, -3.6], [2, -3.6], [-2, 3.6], [2, 3.6]] as const) this.malha(new BoxGeometry(0.24, 1.2, 0.24), medio, g, x + dx, 0.6, z + dz);
      } else if (nome === "banco") {
        // Assento a 1,72 do chão e encosto inclinado: as medidas que o SentarEB lê do banco.
        this.malha(new RoundedBoxGeometry(5.2, 0.24, 2.3, 2, 0.06), medio, g, 0, 1.6, 0);
        this.malha(new RoundedBoxGeometry(5.2, 2.6, 0.2, 2, 0.06), medio, g, 0, 2.9, 1.28).rotation.x = 0.45;
        for (const dx of [-2.2, 2.2]) for (const dz of [-0.9, 0.9]) this.malha(new BoxGeometry(0.22, 1.5, 0.22), medio, g, dx, 0.75, dz);
      } else if (nome === "atendente") {
        this.malha(new RoundedBoxGeometry(6, 0.24, 1.3, 2, 0.06), tecido, g, 0, 2.5, -2.75);
        this.malha(new BoxGeometry(5.7, 2.4, 1), medio, g, 0, 1.2, -2.75);
        this.malha(new BoxGeometry(5.7, 2.5, 1.3), medio, g, 0, 1.25, 3.2);
        this.malha(new RoundedBoxGeometry(2.4, 1.7, 1.2, 2, 0.1), fosco("#54408f"), g, -0.5, 3.35, 3.2);
        this.malha(new CylinderGeometry(0.1, 0.1, 0.3, 12), escuro, g, -0.5, 3.05, 2.55);
      }
      g.visible = false;
      this.dentro.add(g);
      this.cenarios.set(nome, { grupo: g, k: 0 });
    }
  }

  private async carregar(): Promise<void> {
    try {
      const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
      const [bruto, gltf] = await Promise.all([
        fetch("/animacoes/r6.bin").then((r) => {
          if (!r.ok) throw new Error(`r6.bin: ${r.status}`);
          return r.arrayBuffer();
        }),
        new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/modelos/onca.glb"),
      ]);
      const materiais = new Map<Material, Material>();
      gltf.scene.traverse((o) => {
        const m = o as Mesh;
        if (!m.isMesh) return;
        const velho = m.material as MeshStandardMaterial;
        if (!materiais.has(velho)) materiais.set(velho, this.guardar(criarMaterial(`#${velho.color.getHexString()}`)));
        m.material = materiais.get(velho)!;
        velho.dispose();
        m.castShadow = m.receiveShadow = true;
        this.guardar(m.geometry);
      });
      if (!this.viva) return this.dispose();
      this.fuzil.add(gltf.scene);
      this.numeros = new Int16Array(bruto);
      this.ler(this.nome, 0, this.agora);
      if (estado.bonecoFalhou) {
        estado.bonecoFalhou = false;
        dispatchEvent(new Event("titania-boneco"));
      }
      this.aoCarregar();
      estado.novidade++;
    } catch (e) {
      if (!this.viva) return;
      if (++this.tentativas < 3) {
        setTimeout(() => this.viva && void this.carregar(), 2500);
        return;
      }
      console.error("As animações não carregaram; seguindo com as fotos.", e);
      estado.bonecoFalhou = true;
      dispatchEvent(new Event("titania-boneco"));
    }
  }

  /** Pose no tempo t, com uma curva entre os quadros guardados. */
  private ler(nome: NomeAnimacao, t: number, saida: Float32Array): void {
    const a: Animacao = dados.lista[nome];
    const n = this.numeros!;
    const ultimo = a.quadros - 1;
    const f = MathUtils.clamp(t * a.fps, 0, ultimo);
    const i = Math.min(Math.floor(f), ultimo - 1);
    const u = f - i;
    const passo = a.partes * VALORES;
    // Nas que repetem, o último quadro é igual ao primeiro: a curva atravessa a emenda.
    const p0 = a.inicio + (i > 0 ? i - 1 : a.volta ? ultimo - 1 : 0) * passo;
    const p1 = a.inicio + i * passo;
    const p2 = p1 + passo;
    const p3 = a.inicio + (i + 2 <= ultimo ? i + 2 : a.volta ? 1 : ultimo) * passo;
    const u2 = u * u;
    const u3 = u2 * u;
    const c0 = -0.5 * u3 + u2 - 0.5 * u;
    const c1 = 1.5 * u3 - 2.5 * u2 + 1;
    const c2 = -1.5 * u3 + 2 * u2 + 0.5 * u;
    const c3 = 0.5 * u3 - 0.5 * u2;
    for (let k = 0; k < passo; k++) {
      const v = c0 * n[p0 + k]! + c1 * n[p1 + k]! + c2 * n[p2 + k]! + c3 * n[p3 + k]!;
      saida[k] = v / (k % VALORES < 3 ? dados.posicao : dados.giro);
    }
    // Sem nada na mão: o lugar do objeto acompanha o braço direito.
    if (a.partes === 6) for (let k = 0; k < VALORES; k++) saida[6 * VALORES + k] = saida[2 * VALORES + k]!;
  }

  private trocar(nome: NomeAnimacao): void {
    this.antes.set(this.agora);
    this.mistura = 0;
    this.nome = nome;
    this.tempo = 0;
  }

  /** `presenca` 0 a 1; `altura` e `largura` livres em unidades da cena. */
  atualizar(passo: number, dt: number, presenca: number, altura: number, largura: number, calmo: boolean): void {
    this.entrada = MathUtils.damp(this.entrada, this.numeros ? presenca : 0, 5, passo);
    this.objeto.visible = this.entrada > 0.01;
    if (!this.objeto.visible || !this.numeros) return;

    const pedido = estado.boneco;
    if (pedido && pedido.nome !== this.nome) this.trocar(pedido.nome);
    const a: Animacao = dados.lista[this.nome];
    const fim = (a.quadros - 1) / a.fps;
    if (pedido?.tocando) {
      this.tempo += dt;
      if (a.volta) this.tempo %= fim;
      else if (this.tempo > fim + PAUSA) this.trocar(this.nome);
    } else if (calmo && this.tempo === 0) this.tempo = QUADROS[this.nome].parado;

    this.ler(this.nome, this.tempo, this.agora);
    this.mistura = calmo ? 1 : Math.min(1, this.mistura + dt / MISTURA);
    if (this.mistura < 1) this.misturar(suave(this.mistura));

    const v = this.agora;
    for (let p = 0; p < 7; p++) {
      const o = p * VALORES;
      const peca = p < 6 ? this.partes[p]! : this.mao;
      peca.position.set(v[o]!, v[o + 1]!, v[o + 2]!);
      peca.quaternion.set(v[o + 3]!, v[o + 4]!, v[o + 5]!, v[o + 6]!).normalize();
    }

    const segura = a.objeto !== null && this.tempo >= a.objeto[0]! - 0.02 && this.tempo <= a.objeto[1]! + 0.02;
    this.naMao = MathUtils.damp(this.naMao, segura ? 1 : 0, 16, passo);
    this.mao.visible = this.naMao > 0.02;
    this.mao.scale.setScalar(Math.max(0.001, this.naMao));
    if (segura) {
      this.fuzil.visible = this.nome === "arma";
      this.xicara.visible = !this.fuzil.visible;
    }

    const q = QUADROS[this.nome];
    for (const c of Object.keys(q) as (keyof Quadro)[]) this.quadro[c] = MathUtils.damp(this.quadro[c], q[c], 5, passo);
    for (const [nome, c] of this.cenarios) {
      const aqui = nome === this.nome;
      c.k = MathUtils.damp(c.k, aqui ? 1 : 0, aqui ? 6 : 12, passo);
      c.grupo.visible = c.k > 0.02;
      c.grupo.scale.y = Math.max(0.001, c.k);
    }
    // A câmera olha um pouco de cima: o piso avança para baixo e pede esta folga.
    this.dentro.position.set(-this.quadro.cx, -this.quadro.piso - this.quadro.altura * 0.41, -this.quadro.cz);
    const escala = Math.min(altura / this.quadro.altura, largura / this.quadro.largura);
    this.objeto.scale.setScalar(Math.max(0.0001, escala * (0.82 + 0.18 * suave(this.entrada)) * Math.min(1, this.entrada * 3)));
  }

  /** Passa da pose anterior para a atual sem salto. */
  private misturar(k: number): void {
    for (let p = 0; p < 7; p++) {
      const o = p * VALORES;
      let ponto = 0;
      for (let i = 3; i < 7; i++) ponto += this.antes[o + i]! * this.agora[o + i]!;
      for (let i = 0; i < 7; i++) {
        const velho = this.antes[o + i]! * (i > 2 && ponto < 0 ? -1 : 1);
        this.agora[o + i] = velho + (this.agora[o + i]! - velho) * k;
      }
    }
  }

  /** Giro de apresentação, em radianos. */
  get giro(): number {
    return this.quadro.giro;
  }

  dispose(): void {
    this.viva = false;
    for (const d of new Set(this.descartaveis)) d.dispose();
    this.descartaveis = [];
  }
}
