import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  Scene,
  type Camera,
  type WebGLRenderer,
} from "three";

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/**
 * Acabamento em três passos baratos: separa o que brilha em 1/4 da resolução,
 * borra nas duas direções e soma com um ombro suave. Cores médias passam intactas,
 * então as capturas de tela nos aparelhos 3D continuam fiéis.
 */
export class Acabamento {
  private cena: WebGLRenderTarget;
  private a: WebGLRenderTarget;
  private b: WebGLRenderTarget;
  private quad: Mesh<PlaneGeometry, ShaderMaterial>;
  private palquinho = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private extrair: ShaderMaterial;
  private borrar: ShaderMaterial;
  private compor: ShaderMaterial;

  constructor(amostras: number) {
    const op = { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter };
    this.cena = new WebGLRenderTarget(4, 4, { ...op, samples: amostras });
    this.a = new WebGLRenderTarget(4, 4, { ...op, depthBuffer: false });
    this.b = new WebGLRenderTarget(4, 4, { ...op, depthBuffer: false });
    const mat = (fragmentShader: string, uniforms: ShaderMaterial["uniforms"]) =>
      new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false });
    this.extrair = mat(
      /* glsl */ `
      uniform sampler2D tCena; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(tCena, vUv).rgb;
        float l = max(c.r, max(c.g, c.b));
        gl_FragColor = vec4(min(c, vec3(6.)) * smoothstep(.95, 1.9, l), 1.);
      }`,
      { tCena: { value: null } },
    );
    this.borrar = mat(
      /* glsl */ `
      uniform sampler2D tCena; uniform vec2 uPasso; varying vec2 vUv;
      void main() {
        vec3 s = texture2D(tCena, vUv).rgb * .1964;
        s += (texture2D(tCena, vUv + uPasso * 1.41).rgb + texture2D(tCena, vUv - uPasso * 1.41).rgb) * .2969;
        s += (texture2D(tCena, vUv + uPasso * 3.29).rgb + texture2D(tCena, vUv - uPasso * 3.29).rgb) * .0945;
        s += (texture2D(tCena, vUv + uPasso * 5.18).rgb + texture2D(tCena, vUv - uPasso * 5.18).rgb) * .0104;
        gl_FragColor = vec4(s, 1.);
      }`,
      { tCena: { value: null }, uPasso: { value: new Vector2() } },
    );
    this.compor = mat(
      /* glsl */ `
      uniform sampler2D tCena, tBrilho; uniform float uTempo; varying vec2 vUv;
      float grao(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTempo) * 43758.5453); }
      void main() {
        vec3 c = texture2D(tCena, vUv).rgb + texture2D(tBrilho, vUv).rgb * .31;
        vec3 alto = max(c - .82, 0.);
        c = min(c, .82) + .18 * (1. - exp(-alto * 3.4));
        float vinheta = 1. - smoothstep(.48, 1.38, length((vUv - .5) * vec2(1.18, 1.32)));
        c *= mix(.84, 1., vinheta);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (grao(gl_FragCoord.xy) - .5) * .012;
      }`,
      { tCena: { value: null }, tBrilho: { value: null }, uTempo: { value: 0 } },
    );
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.extrair);
    this.quad.frustumCulled = false;
    this.palquinho.add(this.quad);
  }

  /** Alvo em que a cena é desenhada: os materiais precisam ser compilados para ele. */
  get alvo(): WebGLRenderTarget {
    return this.cena;
  }

  /** Compila os passos sem travar a página. */
  async preparar(r: WebGLRenderer): Promise<void> {
    for (const [m, alvo] of [[this.extrair, this.a], [this.borrar, this.b], [this.compor, null]] as const) {
      this.quad.material = m;
      r.setRenderTarget(alvo);
      const pronto = r.compileAsync(this.palquinho, this.camera);
      r.setRenderTarget(null);
      await pronto;
    }
  }

  tamanho(l: number, a: number): void {
    this.cena.setSize(l, a);
    const l4 = Math.max(1, l >> 2);
    const a4 = Math.max(1, a >> 2);
    this.a.setSize(l4, a4);
    this.b.setSize(l4, a4);
  }

  private passo(r: WebGLRenderer, m: ShaderMaterial, alvo: WebGLRenderTarget | null): void {
    this.quad.material = m;
    r.setRenderTarget(alvo);
    r.render(this.palquinho, this.camera);
  }

  desenhar(r: WebGLRenderer, cena: Scene, camera: Camera, tempo: number): void {
    r.setRenderTarget(this.cena);
    r.render(cena, camera);
    this.extrair.uniforms.tCena!.value = this.cena.texture;
    this.passo(r, this.extrair, this.a);
    const { tCena, uPasso } = this.borrar.uniforms;
    for (const raio of [1, 2.4]) {
      tCena!.value = this.a.texture;
      (uPasso!.value as Vector2).set(raio / this.a.width, 0);
      this.passo(r, this.borrar, this.b);
      tCena!.value = this.b.texture;
      (uPasso!.value as Vector2).set(0, raio / this.a.height);
      this.passo(r, this.borrar, this.a);
    }
    this.compor.uniforms.tCena!.value = this.cena.texture;
    this.compor.uniforms.tBrilho!.value = this.a.texture;
    this.compor.uniforms.uTempo!.value = tempo % 10;
    this.passo(r, this.compor, null);
  }

  dispose(): void {
    for (const x of [this.cena, this.a, this.b, this.extrair, this.borrar, this.compor, this.quad.geometry]) x.dispose();
  }
}

/** Lascas em suspensão: triângulos com o mesmo corte da marca, que abrem caminho para o ponteiro. */
export class Lascas {
  readonly objeto: Points<BufferGeometry, ShaderMaterial>;

  constructor(quantidade: number, dpr: number) {
    const pos = new Float32Array(quantidade * 3);
    const dado = new Float32Array(quantidade * 3);
    for (let i = 0; i < quantidade; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 17;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -7 + Math.random() * 10;
      dado[i * 3] = Math.random();
      dado[i * 3 + 1] = 0.35 + Math.random() ** 3 * 1.6;
      dado[i * 3 + 2] = Math.random();
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("dado", new BufferAttribute(dado, 3));
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTempo: { value: 0 }, uPonteiro: { value: new Vector2(99, 99) }, uForca: { value: 0 }, uTamanho: { value: 46 * dpr } },
      vertexShader: /* glsl */ `
        attribute vec3 dado; uniform float uTempo, uTamanho; uniform vec2 uPonteiro; varying float vLuz; varying float vGiro; varying float vCor;
        void main() {
          vec3 p = position;
          p.y = mod(p.y + uTempo * (.05 + dado.x * .1) + 5., 10.) - 5.;
          p.x += sin(uTempo * .25 + dado.z * 40.) * .22;
          vec2 d = p.xy - uPonteiro;
          float r = length(d);
          p.xy += normalize(d + .0001) * .8 * exp(-r * r * 1.1);
          vec4 v = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * v;
          gl_PointSize = clamp(uTamanho * dado.y / -v.z, 1.5, 34.);
          vLuz = (.25 + .75 * abs(sin(uTempo * .5 + dado.x * 30.))) * smoothstep(5., 3.6, abs(p.y));
          vGiro = dado.z * 6.28 + uTempo * (dado.x - .5) * .8;
          vCor = dado.x;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uForca; varying float vLuz; varying float vGiro; varying float vCor;
        void main() {
          vec2 p = gl_PointCoord - .5;
          float c = cos(vGiro), s = sin(vGiro);
          p = mat2(c, -s, s, c) * p;
          float t = max(max(-p.y - .16, p.x * .866 + p.y * .5 - .16), -p.x * .866 + p.y * .5 - .16);
          float a = smoothstep(.05, -.03, t);
          vec3 cor = mix(vec3(.42, .06, 1.), vec3(.33, .82, 1.), step(.86, vCor));
          gl_FragColor = vec4(cor * a * vLuz * uForca, 1.);
          #include <colorspace_fragment>
        }`,
    });
    this.objeto = new Points(geo, mat);
    this.objeto.frustumCulled = false;
  }

  atualizar(tempo: number, x: number, y: number, forca: number): void {
    const u = this.objeto.material.uniforms;
    u.uTempo!.value = tempo;
    (u.uPonteiro!.value as Vector2).set(x, y);
    u.uForca!.value = forca;
  }

  dispose(): void {
    this.objeto.geometry.dispose();
    this.objeto.material.dispose();
  }
}

/** Três feixes inclinados no ângulo de corte da marca. */
export class Feixes {
  readonly objeto = new Group();
  private mat: ShaderMaterial;
  private geo = new PlaneGeometry(1, 1);

  constructor(anguloGraus: number) {
    this.mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTempo: { value: 0 }, uForca: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; varying float vFase; void main() { vUv = uv; vFase = modelMatrix[3].x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: /* glsl */ `
        uniform float uTempo, uForca; varying vec2 vUv; varying float vFase;
        void main() {
          float corpo = pow(max(0., 1. - abs(vUv.x * 2. - 1.)), 2.4);
          float fuga = smoothstep(0., .25, vUv.y) * smoothstep(1., .35, vUv.y);
          float pulso = .75 + .25 * sin(uTempo * .35 + vFase * 1.7);
          vec3 cor = mix(vec3(.18, .02, .75), vec3(.5, .02, .95), vUv.y);
          gl_FragColor = vec4(cor * corpo * fuga * pulso * uForca * .3, 1.);
          #include <colorspace_fragment>
        }`,
    });
    const giro = ((90 - anguloGraus) * Math.PI) / 180;
    for (const [x, y, z, l, a] of [[-3.5, 1, -7, 2.6, 17], [1.4, 0.5, -8, 1.2, 17], [5.2, 1.5, -7.5, 3.6, 18]] as const) {
      const m = new Mesh(this.geo, this.mat);
      m.position.set(x, y, z);
      m.scale.set(l, a, 1);
      m.rotation.z = -giro;
      this.objeto.add(m);
    }
  }

  atualizar(tempo: number, forca: number): void {
    this.mat.uniforms.uTempo!.value = tempo;
    this.mat.uniforms.uForca!.value = forca;
    this.objeto.visible = forca > 0.01;
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
  }
}
