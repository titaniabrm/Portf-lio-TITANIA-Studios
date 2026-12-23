import { BackSide, Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, type WebGLRenderer, type WebGLRenderTarget } from "three";

/**
 * Estúdio de luz da cena: em vez de baixar um HDRI, desenho as fontes de luz
 * (caixas de luz lilás, violeta, azul e um fio de ciano) e converto em reflexo.
 * Só roda no desenvolvimento, chamado por "npm run marca", que guarda o resultado em public/marca/reflexos.webp.
 */
export function criarReflexos(renderer: WebGLRenderer): WebGLRenderTarget {
  const estudio = new Scene();
  const lixo: { dispose(): void }[] = [];

  const caixa = (cor: string, forca: number, l: number, a: number, x: number, y: number, z: number) => {
    const geo = new PlaneGeometry(l, a);
    const mat = new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(forca), side: 2 });
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    estudio.add(m);
    lixo.push(geo, mat);
  };

  const geoCeu = new SphereGeometry(20, 24, 12);
  const matCeu = new MeshBasicMaterial({ color: new Color("#06040d"), side: BackSide });
  estudio.add(new Mesh(geoCeu, matCeu));
  lixo.push(geoCeu, matCeu);

  caixa("#f3ecff", 13, 9, 2.6, -2, 8, 4); // principal, acima
  caixa("#cbb6ff", 3.4, 1.5, 10, -8, 1, 4); // lateral esquerda, quase neutra
  caixa("#6a4dff", 6, 1.8, 9, 9, 0, 1); // lateral azul
  caixa("#54dfff", 10, 0.4, 10, 6.5, 1, -6); // fio de ciano atrás
  caixa("#8b00ff", 3, 9, 1.2, 0, -8, 3); // rebatedor violeta
  caixa("#ffffff", 4.5, 0.55, 7, -3.4, 2.4, 8); // risco branco frontal
  caixa("#ffffff", 4, 3.2, 0.5, 4.5, 4.5, 7); // risco curto à direita

  const pmrem = new PMREMGenerator(renderer);
  const alvo = pmrem.fromScene(estudio, 0.035, 0.1, 100, { size: 128 });
  pmrem.dispose();
  for (const l of lixo) l.dispose();
  return alvo;
}

export interface Atlas {
  /** Lado da face maior; os níveis seguintes têm metade do anterior. */
  lado: number;
  niveis: number;
  largura: number;
  altura: number;
  dados: number[];
}

/**
 * Lê as seis faces de cada nível e monta um atlas: uma linha por nível, seis faces lado a lado.
 * As faces saem espelhadas, porque uma textura carregada de arquivo usa a convenção oposta à de um alvo de renderização.
 */
export function lerReflexos(renderer: WebGLRenderer): Atlas {
  const alvo = criarReflexos(renderer);
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const { __webglTexture: textura } = renderer.properties.get(alvo.texture) as { __webglTexture: WebGLTexture };
  const niveis = alvo.texture.mipmaps!.length;
  const lado = alvo.width;
  const largura = lado * 6;
  const altura = Array.from({ length: niveis }, (_, n) => lado >> n).reduce((x, y) => x + y, 0);
  const atlas = new Uint16Array(largura * altura * 4);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb);
  let y0 = 0;
  for (let n = 0; n < niveis; n++) {
    const t = lado >> n;
    const px = new Uint16Array(t * t * 4);
    for (let f = 0; f < 6; f++) {
      gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, textura, n);
      gl.readPixels(0, 0, t, t, gl.RGBA, gl.HALF_FLOAT, px);
      const destino = f === 0 ? 1 : f === 1 ? 0 : f;
      for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) for (let c = 0; c < 4; c++) atlas[((y0 + y) * largura + destino * t + x) * 4 + c] = px[(y * t + (t - 1 - x)) * 4 + c]!;
    }
    y0 += t;
  }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  renderer.resetState();
  alvo.dispose();
  return { lado, niveis, largura, altura, dados: Array.from(atlas) };
}
