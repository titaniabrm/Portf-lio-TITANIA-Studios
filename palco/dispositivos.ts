import {
  Box3,
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LinearMipmapLinearFilter,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { dadosDaMidia, urlDaMidia } from "@/conteudo/midia";
import { estado } from "./coreografia";

const carregador = new TextureLoader();
const guardadas = new Map<string, Promise<Texture>>();
let anisotropiaMax = 8;

export function definirAnisotropia(n: number): void {
  anisotropiaMax = Math.max(1, Math.min(16, n));
}

/** Texturas com reaproveitamento: a mesma captura nunca é baixada duas vezes. */
export function texturaDe(arquivo: string, larguraAlvo: number): Promise<Texture> {
  const url = urlDaMidia(arquivo, larguraAlvo);
  let t = guardadas.get(url);
  if (!t) {
    t = carregador.loadAsync(url).then((x) => {
      x.colorSpace = SRGBColorSpace;
      x.minFilter = LinearMipmapLinearFilter;
      x.anisotropy = anisotropiaMax;
      estado.novidade++;
      return x;
    });
    t.catch(() => guardadas.delete(url));
    guardadas.set(url, t);
  }
  return t;
}

export function soltarTexturas(): void {
  for (const t of guardadas.values()) t.then((x) => x.dispose()).catch(() => {});
  guardadas.clear();
}

const VERT_TELA = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main() {
  vUv = uv; vec4 v = modelViewMatrix * vec4(position, 1.);
  vN = normalize(normalMatrix * normal); vV = normalize(-v.xyz);
  gl_Position = projectionMatrix * v;
}`;

/** Reflexo de vidro comum às telas: um risco inclinado que corre conforme o ângulo de visão. */
const VIDRO = /* glsl */ `
vec3 vidro(vec2 uv, vec3 n, vec3 v) {
  float f = pow(1. - clamp(dot(n, v), 0., 1.), 3.);
  float d = uv.x * .7 + uv.y * .7 + n.x * 1.6 - n.y * .8;
  float risco = smoothstep(.46, .5, d) * smoothstep(.78, .52, d);
  return vec3(.55, .5, 1.) * (risco * .038 + f * .22);
}`;

function materialDeTela(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { tMapa: { value: null }, uRecorte: { value: new Vector2(1, 1) }, uLigada: { value: 0 } },
    vertexShader: VERT_TELA,
    fragmentShader: /* glsl */ `
      uniform sampler2D tMapa; uniform vec2 uRecorte; uniform float uLigada; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      ${VIDRO}
      void main() {
        vec2 uv = vec2((vUv.x - .5) * uRecorte.x + .5, 1. - (1. - vUv.y) * uRecorte.y);
        vec3 c = texture2D(tMapa, uv).rgb * uLigada + vec3(.006, .005, .012) + vidro(vUv, vN, vV);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}

function cantos(l: number, a: number, r: number): Shape {
  const s = new Shape();
  const x = l / 2;
  const y = a / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}

/** Retângulo com dois cantos cortados no ângulo da marca. */
function corte(l: number, a: number, c: number, tangente: number): Shape {
  const x = l / 2;
  const y = a / 2;
  const h = c * tangente;
  return new Shape([new Vector2(-x + c, -y), new Vector2(x, -y), new Vector2(x, y - h), new Vector2(x - c, y), new Vector2(-x, y), new Vector2(-x, -y + h)]);
}

function plano(forma: Shape, l: number, a: number): ShapeGeometry {
  const g = new ShapeGeometry(forma, 8);
  const p = g.attributes.position!;
  const uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / l + 0.5, p.getY(i) / a + 0.5);
  return g;
}

function chapa(forma: Shape, fundo: number, chanfro: number): ExtrudeGeometry {
  const g = new ExtrudeGeometry(forma, { depth: fundo - chanfro * 2, bevelEnabled: true, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -fundo / 2 + chanfro);
  return g;
}

/** Fração da imagem que cabe na tela, preenchendo tudo. */
function encaixe(arquivo: string, razaoTela: number, saida: Vector2): void {
  const d = dadosDaMidia(arquivo);
  const r = d.w / d.h;
  saida.set(r > razaoTela ? razaoTela / r : 1, r > razaoTela ? 1 : r / razaoTela);
}

/** A tela da galeria. Trocar de projeto fatia a imagem no ângulo da marca. */
export class TelaDaGaleria {
  static readonly L = 1.6;
  static readonly A = 1;
  readonly objeto = new Group();
  private mat: ShaderMaterial;
  private moldura: MeshStandardMaterial;
  private geos: BufferGeometry[];
  private atual: string | null = null;
  private mistura = 1;

  constructor(anguloGraus: number) {
    const tg = Math.tan((anguloGraus * Math.PI) / 180);
    const { L, A } = TelaDaGaleria;
    this.mat = new ShaderMaterial({
      uniforms: {
        tDe: { value: null }, tPara: { value: null }, uDe: { value: new Vector2(1, 1) }, uPara: { value: new Vector2(1, 1) },
        uMistura: { value: 1 }, uTg: { value: tg }, uLigada: { value: 0 },
      },
      vertexShader: VERT_TELA,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDe, tPara; uniform vec2 uDe, uPara; uniform float uMistura, uTg, uLigada;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        ${VIDRO}
        float sorte(float n) { return fract(sin(n * 91.345) * 47453.5453); }
        void main() {
          float eixo = vUv.x * 1.6 + vUv.y / uTg;
          float fatia = floor(eixo * 4.2);
          float atraso = sorte(fatia) * .4;
          float k = smoothstep(atraso, atraso + .6, uMistura);
          float forca = sin(k * 3.1416);
          vec2 desvio = normalize(vec2(1., -uTg)) * forca * (sorte(fatia + 7.) - .5) * .5;
          vec2 a = (vUv - .5) * uDe + .5 + desvio * k;
          vec2 b = (vUv - .5) * uPara + .5 - desvio * (1. - k);
          vec3 c = mix(texture2D(tDe, a).rgb, texture2D(tPara, b).rgb, smoothstep(.35, .65, k));
          float fio = smoothstep(.06, 0., abs(abs(fract(eixo * 4.2) - .5) - .5)) * forca;
          c += vec3(.33, .1, 1.) * fio * .8;
          gl_FragColor = vec4(c * uLigada + vidro(vUv, vN, vV), 1.);
          #include <colorspace_fragment>
        }`,
    });
    this.moldura = new MeshStandardMaterial({ color: "#141220", metalness: 0.85, roughness: 0.38 });
    const frente = plano(corte(L, A, 0.13, tg), L, A);
    const tras = chapa(corte(L + 0.035, A + 0.035, 0.135, tg), 0.05, 0.008);
    this.geos = [frente, tras];
    const tela = new Mesh(frente, this.mat);
    tela.position.z = 0.028;
    this.objeto.add(tela, new Mesh(tras, this.moldura));
    this.objeto.visible = false;
  }

  mostrar(arquivo: string): void {
    if (arquivo === this.atual) return;
    this.atual = arquivo;
    texturaDe(arquivo, 1600)
      .then((t) => {
        if (arquivo !== this.atual) return;
        const u = this.mat.uniforms;
        const anterior = u.tPara!.value as Texture | null;
        u.tDe!.value = anterior ?? t;
        (u.uDe!.value as Vector2).copy(u.uPara!.value as Vector2);
        u.tPara!.value = t;
        encaixe(arquivo, TelaDaGaleria.L / TelaDaGaleria.A, u.uPara!.value as Vector2);
        this.mistura = anterior ? 0 : 1;
      })
      .catch(() => {
        // Rede instável: libera para tentar de novo daqui a pouco.
        setTimeout(() => {
          if (arquivo === this.atual) this.atual = null;
        }, 4000);
      });
  }

  atualizar(dt: number, ligada: number): void {
    this.mistura = Math.min(1, this.mistura + dt * 1.35);
    this.mat.uniforms.uMistura!.value = this.mistura;
    this.mat.uniforms.uLigada!.value = this.mat.uniforms.tPara!.value ? ligada : 0;
    this.objeto.visible = ligada > 0.01;
  }

  dispose(): void {
    this.mat.dispose();
    this.moldura.dispose();
    this.geos.forEach((g) => g.dispose());
  }
}

/** Notebook, monitor e celular modelados por código, com as capturas reais nas telas. */
export class Aparelhos {
  /** Espaço ocupado pela composição, em unidades. */
  static readonly LARGURA = 6.7;
  static readonly ALTURA = 4.3;
  readonly objeto = new Group();
  private lixo: { dispose(): void }[] = [];
  private tampa = new Group();
  private notebook = new Group();
  private celular = new Group();
  private monitor = new Group();
  private telas: Record<"notebook" | "celular" | "monitor", ShaderMaterial>;
  private carregados = "";
  private entrada = 0;

  constructor() {
    const guardar = <T extends BufferGeometry | Material>(x: T): T => {
      this.lixo.push(x);
      return x;
    };
    const grafite = guardar(new MeshStandardMaterial({ color: "#2a2835", metalness: 0.9, roughness: 0.36 }));
    const escuro = guardar(new MeshStandardMaterial({ color: "#0b0a11", metalness: 0.4, roughness: 0.55 }));
    this.telas = { notebook: guardar(materialDeTela()), celular: guardar(materialDeTela()), monitor: guardar(materialDeTela()) };

    // Notebook
    const base = new Mesh(guardar(chapa(cantos(3.2, 2.15, 0.13), 0.09, 0.02)), grafite);
    base.rotation.x = -Math.PI / 2;
    const mesaTeclas = new Mesh(guardar(new BoxGeometry(2.78, 0.012, 0.98)), escuro);
    mesaTeclas.position.set(0, 0.044, -0.36);
    const teclas = new InstancedMesh(guardar(new BoxGeometry(0.168, 0.02, 0.142)), grafite, 14 * 5);
    this.lixo.push(teclas);
    const m4 = new Matrix4();
    for (let i = 0; i < 70; i++) teclas.setMatrixAt(i, m4.makeTranslation(-1.274 + (i % 14) * 0.196, 0.057, -0.71 + Math.floor(i / 14) * 0.177));
    const toque = new Mesh(guardar(new BoxGeometry(1.05, 0.006, 0.62)), escuro);
    toque.position.set(0, 0.046, 0.6);
    const costas = new Mesh(guardar(chapa(cantos(3.2, 2.1, 0.13), 0.055, 0.015)), grafite);
    const borda = new Mesh(guardar(plano(cantos(3.12, 2.02, 0.1), 3.12, 2.02)), escuro);
    borda.position.z = 0.029;
    const visor = new Mesh(guardar(plano(cantos(3, 1.875, 0.04), 3, 1.875)), this.telas.notebook);
    visor.position.set(0, 0.03, 0.033);
    const painel = new Group();
    painel.add(costas, borda, visor);
    painel.position.y = 1.05;
    this.tampa.add(painel);
    this.tampa.position.set(0, 0.05, -1.05);
    this.notebook.add(base, mesaTeclas, teclas, toque, this.tampa);

    // Celular
    const corpo = new Mesh(guardar(chapa(cantos(0.86, 1.8, 0.14), 0.09, 0.025)), grafite);
    const face = new Mesh(guardar(plano(cantos(0.83, 1.77, 0.125), 0.83, 1.77)), escuro);
    face.position.z = 0.046;
    const visorCel = new Mesh(guardar(plano(cantos(0.79, 1.71, 0.1), 0.79, 1.71)), this.telas.celular);
    visorCel.position.z = 0.049;
    this.celular.add(corpo, face, visorCel);

    // Monitor
    const costasMon = new Mesh(guardar(chapa(cantos(4.6, 2.68, 0.06), 0.1, 0.02)), grafite);
    const visorMon = new Mesh(guardar(plano(cantos(4.48, 2.52, 0.02), 4.48, 2.52)), this.telas.monitor);
    visorMon.position.z = 0.054;
    const haste = new Mesh(guardar(new CylinderGeometry(0.09, 0.09, 1.2, 20)), grafite);
    haste.position.set(0, -1.6, -0.12);
    const pe = new Mesh(guardar(chapa(cantos(1.5, 0.9, 0.12), 0.05, 0.012)), grafite);
    pe.rotation.x = -Math.PI / 2;
    pe.position.set(0, -2.18, 0);
    this.monitor.add(costasMon, visorMon, haste, pe);

    this.notebook.position.set(-1.05, -1.28, 0.75);
    this.notebook.rotation.y = 0.3;
    this.celular.position.set(1.75, -0.62, 1.55);
    this.celular.rotation.y = -0.38;
    this.monitor.position.set(0.55, 0.55, -1.25);
    this.monitor.rotation.y = -0.12;
    this.objeto.add(this.monitor, this.notebook, this.celular);
    this.objeto.visible = false;
  }

  definir(t: { notebook: string; celular: string; monitor?: string }): void {
    const chave = JSON.stringify(t);
    if (chave === this.carregados) return;
    this.carregados = chave;
    this.entrada = 0;
    this.monitor.visible = Boolean(t.monitor);
    const ligar = (qual: "notebook" | "celular" | "monitor", arquivo: string, razao: number, largura: number) => {
      const m = this.telas[qual];
      m.uniforms.uLigada!.value = 0;
      m.uniforms.tMapa!.value = null;
      texturaDe(arquivo, largura)
        .then((x) => {
          if (this.carregados !== chave) return;
          m.uniforms.tMapa!.value = x;
          encaixe(arquivo, razao, m.uniforms.uRecorte!.value as Vector2);
        })
        .catch(() => {});
    };
    ligar("notebook", t.notebook, 3 / 1.875, 1920);
    ligar("celular", t.celular, 0.79 / 1.71, 1170);
    if (t.monitor) ligar("monitor", t.monitor, 4.48 / 2.52, 1920);
  }

  /** `presenca` 0 a 1: abre a tampa, acende as telas e aproxima as peças. */
  atualizar(dt: number, presenca: number, tempo: number, calmo: boolean): void {
    this.entrada += (presenca - this.entrada) * (1 - Math.exp(-3.2 * dt));
    const e = this.entrada;
    this.objeto.visible = e > 0.01;
    if (!this.objeto.visible) return;
    this.tampa.rotation.x = Math.PI / 2 - e * (Math.PI / 2 + 0.24);
    for (const m of Object.values(this.telas)) {
      const alvo = m.uniforms.tMapa!.value && e > 0.55 ? 1 : 0;
      m.uniforms.uLigada!.value += (alvo - (m.uniforms.uLigada!.value as number)) * (1 - Math.exp(-5 * dt));
    }
    const onda = calmo ? 0 : 1;
    this.celular.position.y = -0.62 + (1 - e) * -1.6 + Math.sin(tempo * 0.9) * 0.045 * onda;
    this.celular.rotation.z = Math.sin(tempo * 0.6) * 0.02 * onda;
    this.monitor.position.z = -1.25 - (1 - e) * 2.4;
  }

  dispose(): void {
    this.lixo.forEach((x) => x.dispose());
  }
}

/** Modelo real de um projeto, carregado só quando a seção se aproxima. */
export class ModeloDoProjeto {
  readonly objeto = new Group();
  private dentro: Object3D | null = null;
  private url = "";
  private entrada = 0;

  definir(url: string): void {
    if (url === this.url) return;
    this.limpar();
    this.url = url;
    void (async () => {
      try {
        const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
        const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
        if (url !== this.url) return descartar(scene);
        const caixa = new Box3().setFromObject(scene);
        const tamanho = caixa.getSize(new Vector3());
        const centro = caixa.getCenter(new Vector3());
        const k = 1 / Math.max(tamanho.y, tamanho.x * 0.75, tamanho.z * 0.75);
        scene.scale.multiplyScalar(k);
        scene.position.copy(centro).multiplyScalar(-k);
        this.dentro = scene;
        this.objeto.add(scene);
        estado.novidade++;
      } catch {
        setTimeout(() => {
          if (url === this.url) this.url = "";
        }, 4000);
      }
    })();
  }

  /** `presenca` 0 a 1, com a altura disponível em unidades da cena. */
  atualizar(dt: number, presenca: number, altura: number): void {
    this.entrada += ((this.dentro ? presenca : 0) - this.entrada) * (1 - Math.exp(-4 * dt));
    this.objeto.visible = this.entrada > 0.01;
    this.objeto.scale.setScalar(Math.max(0.0001, altura * (0.7 + 0.3 * this.entrada) * Math.min(1, this.entrada * 3)));
  }

  private limpar(): void {
    if (this.dentro) {
      this.objeto.remove(this.dentro);
      descartar(this.dentro);
      this.dentro = null;
    }
  }

  dispose(): void {
    this.url = "";
    this.limpar();
  }
}

function descartar(raiz: Object3D): void {
  raiz.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
  });
}
