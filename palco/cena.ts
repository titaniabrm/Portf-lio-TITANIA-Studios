import {
  Color,
  DirectionalLight,
  Euler,
  Group,
  HalfFloatType,
  MathUtils,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
  type BufferGeometry,
  type MeshPhysicalMaterial,
  type CompressedCubeTexture,
  type Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import marca from "@/conteudo/marca.json";
import { Boneco } from "./boneco";
import { aproximar, estado, medirPoses, novaPose, poseEm } from "./coreografia";
import { Aparelhos, definirAnisotropia, ModeloDoProjeto, soltarTexturas, TelaDaGaleria } from "./dispositivos";
import { Acabamento, Feixes, Lascas } from "./efeitos";
import { carregarReflexos, criarMaterial, uniformes } from "./luz";
import { Simbolo, type Alvo } from "./pecas";
import { AJUSTES, descer, detectarNivel, type Nivel } from "./qualidade";

const FUNDO = new Color("#030305");
const CAMERA_Z = 12;
const CAMPO = 28;

export interface Eventos {
  /** Etapas reais do carregamento: 1 código, 2 modelo, 3 materiais prontos. */
  etapa(n: number): void;
  nivel(n: Nivel | "estatica"): void;
  /** O navegador derrubou o WebGL e o devolveu: hora de recriar a cena. */
  recriar(): void;
}

/** Devolve o controle ao navegador entre etapas pesadas, para toques e cliques continuarem respondendo. */
const folga = () => new Promise<void>((ok) => setTimeout(ok, 0));

interface Vigiado {
  el: HTMLElement;
  visivel: boolean;
}

export class Cena {
  private renderer: WebGLRenderer;
  private cena = new Scene();
  private camera = new PerspectiveCamera(CAMPO, 1, 0.1, 60);
  private simbolo: Simbolo | null = null;
  private tela = new TelaDaGaleria(marca.angulo);
  private aparelhos: Aparelhos | null = null;
  private acabamento: Acabamento | null = null;
  private lascas: Lascas | null = null;
  private feixes: Feixes | null = null;
  private fundo = new Group();
  private modelo: ModeloDoProjeto | null = null;
  private boneco: Boneco | null = null;
  private reflexos: CompressedCubeTexture | null = null;
  private chave = new DirectionalLight("#efe7ff", 1.7);
  private contraluz = new DirectionalLight("#5a3cff", 2);
  private lateral = new DirectionalLight("#b48cff", 0.4);

  private pose = novaPose();
  private alvo = novaPose();
  private usada = novaPose();
  private giro = new Euler();
  private ponteiroMundo = new Vector3(99, 99, 0);
  private ponteiro = { x: 0, y: 0 };
  private meiaA = CAMERA_Z * Math.tan(((CAMPO / 2) * Math.PI) / 180);
  private meiaL = this.meiaA;

  private pecasDom = new Map<HTMLElement, { indice: number; v: Vigiado }>();
  private telaDom: Vigiado | null = null;
  private aparelhosDom: Vigiado | null = null;
  private modeloDom: Vigiado | null = null;
  private bonecoDom: Vigiado | null = null;
  private pesos = new Map<number, Alvo>();
  private pesoTela = 0;
  private olheiro: IntersectionObserver;

  private brilhoVisto = 0;
  private varredura = 9;
  private segurada = -1;
  private raio = new Raycaster();
  private ultimoToque = new Vector3();
  private remontarVisto = 0;
  private remontando = 0;

  private nivel: Nivel;
  private automatica: boolean;
  private fator = 1;
  private soma = 0;
  private quadros = 0;
  private inicio = 0;
  private anterior = 0;
  private ultimoY = -1;
  private assinatura = "";
  private sujo = 3;
  private viva = true;
  private limpezas: (() => void)[] = [];

  /** Devolve null quando o aparelho deve ficar na versão sem 3D. */
  static criar(canvas: HTMLCanvasElement, escolha: Nivel | "auto", eventos: Eventos): Cena | null {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance", stencil: false });
    if (!gl) return null;
    const detectado = detectarNivel(gl);
    if (escolha === "auto" && detectado === "estatica") {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return null;
    }
    return new Cena(canvas, gl, detectado === "estatica" ? "baixa" : detectado, escolha === "auto" ? null : escolha, eventos);
  }

  private constructor(
    private canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    private detectado: Nivel,
    fixo: Nivel | null,
    private eventos: Eventos,
  ) {
    this.nivel = fixo ?? detectado;
    this.automatica = fixo === null;
    this.renderer = new WebGLRenderer({ canvas, context: gl, antialias: true, powerPreference: "high-performance" });
    definirAnisotropia(this.renderer.capabilities.getMaxAnisotropy());
    // Conferir erros de shader obriga a CPU a esperar a placa: só vale durante o desenvolvimento.
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    this.renderer.setClearColor(FUNDO, 1);
    this.renderer.shadowMap.type = PCFShadowMap;
    this.camera.position.z = CAMERA_Z;
    this.chave.position.set(-3, 5, 7);
    this.contraluz.position.set(6, 1.5, -4);
    this.lateral.position.set(-7, -1, 1);
    const s = this.chave.shadow;
    Object.assign(s.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 18 });
    s.bias = -0.0006;
    s.normalBias = 0.02;
    s.radius = 5;
    this.cena.add(this.chave, this.contraluz, this.lateral, this.tela.objeto, this.fundo);
    const rad = (marca.angulo * Math.PI) / 180;
    uniformes.uDirecao.value.set(Math.sin(rad), -Math.cos(rad));

    this.olheiro = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          const el = e.target as HTMLElement;
          const v = this.pecasDom.get(el)?.v ?? [this.telaDom, this.aparelhosDom, this.modeloDom, this.bonecoDom].find((x) => x?.el === el);
          if (v) v.visivel = e.isIntersecting;
        }
      },
      { rootMargin: "35% 0px" },
    );
    this.aplicarNivel();
    this.ouvir();
    eventos.etapa(1);
    eventos.nivel(this.nivel);
    this.carregar().catch((e) => {
      if (!this.viva) return;
      console.error("O modelo 3D não carregou; seguindo com a versão sem 3D.", e);
      eventos.nivel("estatica");
    });
  }

  private async carregar(): Promise<void> {
    const [gltf, reflexos] = await Promise.all([new GLTFLoader().loadAsync("/modelos/simbolo.glb"), carregarReflexos()]);
    if (!this.viva) return reflexos.dispose();
    this.reflexos = reflexos;
    this.cena.environment = reflexos;
    await folga();
    if (!this.viva) return;
    this.eventos.etapa(2);
    this.simbolo = new Simbolo(gltf.scene, true);
    this.cena.add(this.simbolo.objeto);
    await folga();
    if (!this.viva) return;
    this.montarFundo();
    this.redimensionar();
    await folga();
    if (!this.viva) return;
    // Compila para o mesmo alvo em que a cena será desenhada; do contrário o primeiro quadro refaz tudo.
    this.renderer.setRenderTarget(this.acabamento?.alvo ?? null);
    const pronto = this.renderer.compileAsync(this.cena, this.camera);
    this.renderer.setRenderTarget(null);
    await pronto;
    if (!this.viva) return;
    await folga();
    if (!this.viva) return;
    await this.acabamento?.preparar(this.renderer);
    if (!this.viva) return;
    await folga();
    if (!this.viva) return;
    this.aquecer();
    this.inicio = this.anterior = performance.now();
    this.eventos.etapa(3);
  }

  /**
   * Desenha tudo uma vez em um alvo minúsculo. A placa só termina de montar um shader no primeiro uso;
   * sem isto, cada objeto causaria um engasgo na primeira vez em que entrasse na tela.
   */
  private aquecer(): void {
    const antes: [Object3D, boolean, boolean][] = [];
    this.cena.traverse((o) => {
      antes.push([o, o.visible, o.frustumCulled]);
      o.visible = true;
      o.frustumCulled = false;
    });
    const a = AJUSTES[this.nivel];
    const alvo = new WebGLRenderTarget(16, 16, a.pos ? { type: HalfFloatType, samples: a.amostras } : {});
    this.renderer.setRenderTarget(alvo);
    this.renderer.render(this.cena, this.camera);
    this.renderer.setRenderTarget(null);
    alvo.dispose();
    for (const [o, visivel, recorta] of antes) {
      o.visible = visivel;
      o.frustumCulled = recorta;
    }
  }

  /** Peças gigantes e quase apagadas: o cenário é feito da própria marca. */
  private montarFundo(): void {
    if (!this.simbolo || this.fundo.children.length) return;
    const lugares = [[-6.5, 2.4, -9, 5.2, 0.5], [6.8, -2.6, -10, 6, -0.4], [2.2, 4.6, -12, 4.4, 0.8], [-3.2, -5, -11, 5, -0.7]] as const;
    lugares.forEach(([x, y, z, e, r], i) => {
      const p = this.simbolo!.pecas[i % this.simbolo!.pecas.length]!;
      const m = new Mesh(p.malha.geometry, criarMaterial(`#${p.malha.material.color.getHexString()}`, { fundo: true }));
      m.position.set(x, y, z);
      m.scale.setScalar(e);
      m.rotation.set(0.2, r, 0.1 * i);
      m.userData.y = y;
      this.fundo.add(m);
    });
  }

  private aplicarNivel(): void {
    const a = AJUSTES[this.nivel];
    this.acabamento?.dispose();
    this.acabamento = a.pos ? new Acabamento(a.amostras) : null;
    this.renderer.shadowMap.enabled = a.sombra > 0;
    this.chave.castShadow = a.sombra > 0;
    this.chave.shadow.map?.dispose();
    this.chave.shadow.map = null;
    if (a.sombra) this.chave.shadow.mapSize.set(a.sombra, a.sombra);
    if (this.lascas) {
      this.cena.remove(this.lascas.objeto);
      this.lascas.dispose();
    }
    this.lascas = new Lascas(a.particulas, Math.min(devicePixelRatio, a.dpr));
    this.cena.add(this.lascas.objeto);
    if (a.feixes && !this.feixes) {
      this.feixes = new Feixes(marca.angulo);
      this.cena.add(this.feixes.objeto);
    } else if (!a.feixes && this.feixes) {
      this.cena.remove(this.feixes.objeto);
      this.feixes.dispose();
      this.feixes = null;
    }
    this.fundo.visible = a.fundo;
    this.simbolo?.pecas.forEach((p) => (p.malha.material.needsUpdate = true));
    this.redimensionar();
  }

  /** `escolha` null volta ao automático, no nível detectado para o aparelho. */
  definirNivel(escolha: Nivel | null): void {
    const n = escolha ?? this.detectado;
    this.automatica = escolha === null;
    this.fator = 1;
    if (n !== this.nivel) {
      this.nivel = n;
      this.aplicarNivel();
      this.eventos.nivel(n);
    } else this.redimensionar();
  }

  private redimensionar = (): void => {
    const l = innerWidth;
    const a = innerHeight;
    const dpr = Math.min(devicePixelRatio, AJUSTES[this.nivel].dpr) * this.fator;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(l, a, false);
    this.acabamento?.tamanho(Math.round(l * dpr), Math.round(a * dpr));
    this.camera.aspect = l / a;
    this.camera.updateProjectionMatrix();
    this.meiaL = this.meiaA * this.camera.aspect;
    this.medir();
  };

  /** Relê a página: poses, encaixes de peça, tela e aparelhos. Chamada também a cada troca de rota. */
  medir(): void {
    medirPoses();
    this.olheiro.disconnect();
    this.pecasDom.clear();
    for (const el of document.querySelectorAll<HTMLElement>("[data-peca]")) this.pecasDom.set(el, { indice: Number(el.dataset.peca), v: { el, visivel: false } });
    const tela = document.querySelector<HTMLElement>("[data-tela]");
    const apar = document.querySelector<HTMLElement>("[data-aparelhos]");
    this.telaDom = tela && { el: tela, visivel: false };
    this.aparelhosDom = apar && { el: apar, visivel: false };
    const modelo = document.querySelector<HTMLElement>("[data-modelo]");
    this.modeloDom = modelo && { el: modelo, visivel: false };
    const boneco = document.querySelector<HTMLElement>("[data-boneco]");
    this.bonecoDom = boneco && { el: boneco, visivel: false };
    if (apar && !this.aparelhos) {
      this.aparelhos = new Aparelhos();
      this.cena.add(this.aparelhos.objeto);
      // Fora do carregamento inicial (veio de outra página): aquece assim que houver folga.
      if (this.inicio) setTimeout(() => this.viva && this.aquecer(), 400);
    }
    for (const el of [...this.pecasDom.keys(), tela, apar, modelo, boneco]) if (el) this.olheiro.observe(el);
    this.sujo = 4;
  }

  private ouvir(): void {
    const em = <K extends keyof WindowEventMap>(tipo: K, f: (e: WindowEventMap[K]) => void, op?: AddEventListenerOptions) => {
      addEventListener(tipo, f, op);
      this.limpezas.push(() => removeEventListener(tipo, f, op));
    };
    em("resize", this.redimensionar);
    em("pointermove", (e) => {
      estado.ponteiro.x = (e.clientX / innerWidth) * 2 - 1;
      estado.ponteiro.y = 1 - (e.clientY / innerHeight) * 2;
      estado.ponteiro.ativo = e.pointerType === "mouse";
      if (estado.giro.segurando) {
        estado.giro.vy += e.movementX * 0.05;
        estado.giro.vx += e.movementY * 0.03;
      }
      if (this.segurada >= 0) this.puxar(e);
      this.sujo = 2;
    }, { passive: true });
    em("pointerdown", (e) => {
      const alvo = e.target as Element;
      if (alvo.closest("a,button,input,select,summary")) return;
      if (alvo.closest("[data-arraste]")) estado.giro.segurando = true;
      if (alvo.closest('[data-pose="capa"],[data-pose="fim"]')) {
        estado.brilho++;
        this.sujo = 4;
      }
      if (estado.soltas) this.pegar(e);
    });
    const largar = () => {
      estado.giro.segurando = false;
      this.segurada = -1;
    };
    em("pointerup", largar);
    em("pointercancel", largar);
    em("blur", largar);
    let espera: ReturnType<typeof setTimeout>;
    const perdeu = (e: Event) => {
      e.preventDefault();
      this.viva = false;
      // Se a placa não voltar, a página segue sem 3D em vez de ficar com o fundo vazio.
      espera = setTimeout(() => this.eventos.nivel("estatica"), 4000);
    };
    const voltou = () => {
      clearTimeout(espera);
      this.eventos.recriar();
    };
    this.canvas.addEventListener("webglcontextlost", perdeu);
    this.canvas.addEventListener("webglcontextrestored", voltou);
    this.limpezas.push(() => {
      clearTimeout(espera);
      this.canvas.removeEventListener("webglcontextlost", perdeu);
      this.canvas.removeEventListener("webglcontextrestored", voltou);
    });
  }

  private noPlano(e: PointerEvent, saida: Vector3): Vector3 {
    return saida.set(((e.clientX / innerWidth) * 2 - 1) * this.meiaL, (1 - (e.clientY / innerHeight) * 2) * this.meiaA, 0);
  }

  private pegar(e: PointerEvent): void {
    if (!this.simbolo) return;
    this.raio.setFromCamera(new Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), this.camera);
    const toque = this.raio.intersectObjects(this.simbolo.objeto.children, false)[0];
    if (!toque) return;
    this.segurada = Number(toque.object.userData.indice);
    this.noPlano(e, this.ultimoToque);
  }

  private puxar(e: PointerEvent): void {
    const p = this.simbolo?.pecas[this.segurada];
    if (!p) return;
    const agora = this.noPlano(e, new Vector3());
    const passo = agora.clone().sub(this.ultimoToque);
    p.solto.add(passo);
    p.vel.lerp(passo.multiplyScalar(60), 0.35).clampLength(0, 14);
    this.ultimoToque.copy(agora);
  }

  /** Retângulo do elemento no plano da cena, com peso conforme a distância do centro da tela. */
  private lerRetangulo(el: HTMLElement, cheio: number, zero: number): Alvo {
    const r = el.getBoundingClientRect();
    const cy = r.top + r.height / 2;
    const d = Math.abs(cy - innerHeight / 2) / innerHeight;
    return {
      x: (((r.left + r.width / 2) / innerWidth) * 2 - 1) * this.meiaL,
      y: (1 - (cy / innerHeight) * 2) * this.meiaA,
      l: (r.width / innerWidth) * 2 * this.meiaL,
      a: (r.height / innerHeight) * 2 * this.meiaA,
      peso: 1 - MathUtils.smoothstep(d, cheio, zero),
    };
  }

  /** Um quadro. Chamado pelo mesmo relógio da rolagem, para página e cena andarem juntas. */
  quadro = (): void => {
    if (!this.viva || !this.simbolo || document.hidden || estado.pausada || !this.inicio) return;
    const agora = performance.now();
    const bruto = (agora - this.anterior) / 1000;
    this.anterior = agora;
    const dt = Math.min(bruto, 0.05);
    const tempo = (agora - this.inicio) / 1000;
    const y = scrollY;
    const { calmo } = estado;

    // Com menos movimento, nada desliza: os valores saltam para o destino e só se desenha quando algo muda.
    const passo = calmo ? 1 : dt;
    if (calmo) {
      const g = estado.giro;
      const agoraE = `${estado.tela}|${estado.remontar}|${estado.novidade}|${estado.soltas}|${estado.aparelhos?.notebook}|${estado.brilho}|${estado.boneco?.nome}`;
      const girando = g.segurando || Math.abs(g.vx) + Math.abs(g.vy) + Math.abs(g.x) > 0.01;
      const encenando = this.bonecoDom?.visivel && estado.boneco?.tocando;
      if (y !== this.ultimoY || girando || encenando || this.segurada >= 0 || agoraE !== this.assinatura) this.sujo = 12;
      this.assinatura = agoraE;
      this.ultimoY = y;
      if (this.sujo-- <= 0) return;
    }

    poseEm(y, this.alvo);
    aproximar(this.pose, this.alvo, 7, passo);
    const c = estado.centro;
    const pose = Object.assign(this.usada, this.pose);
    if (c > 0) {
      pose.x *= 1 - c;
      pose.y += (0.2 - pose.y) * c;
      pose.ry += (-0.3 - pose.ry) * c;
      // Em telas estreitas o símbolo respeita a largura.
      pose.escala += (Math.min(1.2, (this.meiaL * 1.7) / 3.2) - pose.escala) * c;
      pose.z += 1.6 * c * (1 - estado.montagem);
      pose.separacao *= 1 - c;
    }

    const g = estado.giro;
    g.x += g.vx * dt;
    g.y += g.vy * dt;
    g.vx *= Math.exp(-3 * dt);
    g.vy *= Math.exp(-(g.segurando ? 6 : 1.6) * dt);
    if (!g.segurando) {
      g.x = MathUtils.damp(g.x, 0, 1.4, dt);
      if (Math.abs(g.vy) < 0.6) g.y = MathUtils.damp(g.y, Math.round(g.y / (Math.PI * 2)) * Math.PI * 2, 1.1, dt);
    }
    g.x = MathUtils.clamp(g.x, -1.1, 1.1);

    const mouse = estado.ponteiro.ativo && !calmo;
    this.ponteiro.x = MathUtils.damp(this.ponteiro.x, mouse ? estado.ponteiro.x : 0, 3.2, dt);
    this.ponteiro.y = MathUtils.damp(this.ponteiro.y, mouse ? estado.ponteiro.y : 0, 3.2, dt);
    this.ponteiroMundo.set(estado.ponteiro.x * this.meiaL, estado.ponteiro.y * this.meiaA, 0);

    const vaga = calmo ? 0 : 1;
    this.giro.set(
      pose.rx - this.ponteiro.y * 0.16 + g.x + Math.sin(tempo * 0.45) * 0.035 * vaga,
      pose.ry + this.ponteiro.x * 0.3 + g.y + Math.sin(tempo * 0.32) * 0.07 * vaga,
      pose.rz + Math.sin(tempo * 0.27) * 0.015 * vaga,
    );
    this.camera.position.x = this.ponteiro.x * 0.28;
    this.camera.position.y = this.ponteiro.y * 0.18;
    this.camera.lookAt(0, 0, 0);

    // Peças chamadas pela página
    const destinos = new Map<number, Alvo>();
    for (const { indice, v } of this.pecasDom.values()) {
      if (!v.visivel) continue;
      const a = this.lerRetangulo(v.el, 0.34, 0.72);
      const i = indice % this.simbolo.pecas.length;
      const ja = destinos.get(i);
      if (a.peso > 0 && a.l > 0 && (!ja || ja.peso < a.peso)) destinos.set(i, a);
    }
    for (let i = 0; i < this.simbolo.pecas.length; i++) {
      const novo = destinos.get(i);
      const velho = this.pesos.get(i);
      if (novo) {
        novo.peso = MathUtils.damp(velho?.peso ?? 0, novo.peso, 6, passo);
        this.pesos.set(i, novo);
      }
      else if (velho) {
        velho.peso = MathUtils.damp(velho.peso, 0, 6, passo);
        if (velho.peso < 0.002) this.pesos.delete(i);
      }
    }

    // Tela da galeria
    let alvoTela: Alvo | null = null;
    if (this.telaDom?.visivel) {
      alvoTela = this.lerRetangulo(this.telaDom.el, 0.45, 0.85);
      if (estado.tela) this.tela.mostrar(estado.tela);
    }
    this.pesoTela = MathUtils.damp(this.pesoTela, alvoTela && alvoTela.l > 0 ? alvoTela.peso * pose.moldura : 0, 7, passo);
    if (alvoTela) {
      const o = this.tela.objeto;
      o.position.set(alvoTela.x, alvoTela.y, 0);
      o.scale.set(alvoTela.l / TelaDaGaleria.L, alvoTela.a / TelaDaGaleria.A, alvoTela.a);
      o.rotation.set(-this.ponteiro.y * 0.09, this.ponteiro.x * 0.14 + (1 - this.pesoTela) * 0.7, 0);
    }
    this.tela.atualizar(passo, this.pesoTela);

    // Aparelhos
    if (this.aparelhos) {
      const d = this.aparelhosDom;
      if (estado.aparelhos) this.aparelhos.definir(estado.aparelhos);
      let presenca = 0;
      if (d?.visivel && estado.aparelhos) {
        const a = this.lerRetangulo(d.el, 0.5, 0.95);
        presenca = a.peso;
        const o = this.aparelhos.objeto;
        o.position.set(a.x, a.y, 0);
        o.scale.setScalar(Math.min(a.l / Aparelhos.LARGURA, a.a / Aparelhos.ALTURA));
        o.rotation.set(0.1 + g.x - this.ponteiro.y * 0.06, g.y + this.ponteiro.x * 0.16, 0);
      }
      this.aparelhos.atualizar(passo, presenca, tempo, calmo);
    }

    // Modelo real do projeto
    if (this.modeloDom?.visivel && !this.modelo) {
      this.modelo = new ModeloDoProjeto();
      this.cena.add(this.modelo.objeto);
    }
    if (this.modelo) {
      const d = this.modeloDom;
      let presenca = 0;
      let altura = 1;
      if (d?.visivel && d.el.dataset.modelo) {
        this.modelo.definir(d.el.dataset.modelo);
        const a = this.lerRetangulo(d.el, 0.5, 0.95);
        presenca = a.peso;
        altura = Math.min(a.a * 0.9, a.l * 0.95);
        this.modelo.objeto.position.set(a.x, a.y, 0);
        this.modelo.objeto.rotation.set(0.16 + g.x, 0.6 + g.y + tempo * 0.12 * vaga, 0);
      }
      this.modelo.atualizar(passo, presenca, altura);
    }

    // Boneco que toca as animações do jogo
    if (this.bonecoDom?.visivel && !this.boneco) {
      this.boneco = new Boneco(() => this.viva && this.aquecer());
      this.cena.add(this.boneco.objeto);
    }
    if (this.boneco) {
      const d = this.bonecoDom;
      let presenca = 0;
      let altura = 1;
      let largura = 1;
      if (d?.visivel && estado.boneco) {
        const a = this.lerRetangulo(d.el, 0.5, 0.95);
        presenca = a.peso;
        altura = a.a * 0.86;
        largura = a.l * 0.96;
        this.boneco.objeto.position.set(a.x, a.y, 0);
        this.boneco.objeto.rotation.set(0.17 + g.x - this.ponteiro.y * 0.05, this.boneco.giro + g.y + this.ponteiro.x * 0.14 + Math.sin(tempo * 0.35) * 0.09 * vaga, 0);
      }
      this.boneco.atualizar(passo, dt, presenca, altura, largura, calmo);
    }

    // Página 404
    if (estado.soltas) {
      if (estado.remontar !== this.remontarVisto) {
        this.remontarVisto = estado.remontar;
        this.remontando = 1.6;
      }
      this.remontando = Math.max(0, this.remontando - dt);
      if (this.remontando > 0) pose.separacao *= 1 - Math.min(1, this.remontando * 1.6);
      this.simbolo.deslizar(dt, this.segurada, this.remontando > 0, calmo);

    } else this.simbolo.deslizar(dt, -1, true, calmo);

    this.simbolo.posar({
      pose,
      meiaL: this.meiaL,
      meiaA: this.meiaA,
      giro: this.giro,
      montagem: estado.montagem,
      tempo,
      dt,
      ponteiro: mouse && this.segurada < 0 ? this.ponteiroMundo : null,
      alvos: this.pesos,
      tela: alvoTela ? { ...alvoTela, peso: this.pesoTela } : null,
      calmo,
    });

    // Reflexo que percorre a marca
    if (estado.brilho !== this.brilhoVisto) {
      this.brilhoVisto = estado.brilho;
      this.varredura = -4.5;
    }
    if (this.varredura < 9) this.varredura += dt * 5.6;
    uniformes.uVarredura.value = this.varredura;

    const { luz } = pose;
    const presente = MathUtils.clamp(estado.montagem * 3, 0, 1);
    this.chave.position.set(-3 + this.ponteiro.x * 2.4, 5 + this.ponteiro.y * 1.8, 7);
    this.lateral.position.set(-7 - this.ponteiro.x * 1.4, -1 - this.ponteiro.y * 1.2, 1.5);
    this.chave.intensity = 1.85 * luz * presente;
    this.contraluz.intensity = 2.25 * (0.4 + 0.6 * luz);
    this.lateral.intensity = 0.55 * luz;
    this.cena.environmentIntensity = 0.42 + 0.68 * luz;
    this.cena.environmentRotation.set(this.ponteiro.y * 0.25, tempo * 0.03 * vaga + this.ponteiro.x * 0.5, 0);
    this.lascas?.atualizar(calmo ? 0 : tempo, mouse ? this.ponteiroMundo.x : 99, mouse ? this.ponteiroMundo.y : 99, 0.3 + 0.4 * luz);
    this.feixes?.atualizar(calmo ? 0 : tempo, pose.feixes + (1 - estado.montagem) * 0.6);
    for (const m of this.fundo.children) m.position.y = Number(m.userData.y) + Math.sin(y * 0.0004 + m.position.x) * 1.4;

    if (this.acabamento) this.acabamento.desenhar(this.renderer, this.cena, this.camera, tempo);
    else this.renderer.render(this.cena, this.camera);

    if (this.automatica && tempo > 2.5 && bruto < 0.25) this.vigiar(bruto);
  };

  /** Média de quadros: se a cena pesa, cai primeiro a resolução, depois o nível. */
  private vigiar(dt: number): void {
    this.soma += dt;
    if (++this.quadros < 80) return;
    const media = (this.soma / this.quadros) * 1000;
    this.soma = this.quadros = 0;
    if (media < 23) return;
    if (this.fator > 0.7) this.fator -= 0.15;
    else if (this.nivel !== "baixa") {
      this.fator = 1;
      this.nivel = descer(this.nivel);
      this.aplicarNivel();
      this.eventos.nivel(this.nivel);
      return;
    } else if (media > 60) {
      this.eventos.nivel("estatica");
      return;
    } else return;
    this.redimensionar();
  }

  dispose(): void {
    this.viva = false;
    this.limpezas.forEach((f) => f());
    this.olheiro.disconnect();
    for (const m of this.fundo.children) ((m as Mesh<BufferGeometry, MeshPhysicalMaterial>).material).dispose();
    this.simbolo?.dispose();
    this.tela.dispose();
    this.aparelhos?.dispose();
    this.acabamento?.dispose();
    this.lascas?.dispose();
    this.feixes?.dispose();
    this.modelo?.dispose();
    this.boneco?.dispose();
    this.reflexos?.dispose();
    this.chave.shadow.map?.dispose();
    soltarTexturas();
    this.renderer.dispose();
  }
}
