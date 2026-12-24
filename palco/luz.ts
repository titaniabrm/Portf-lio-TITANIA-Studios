import { Color, CompressedCubeTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, MeshPhysicalMaterial, RGBAFormat, Vector2, type CompressedTexture, type CompressedPixelFormat } from "three";

/**
 * Reflexos do estúdio de luz (palco/estudio.ts), já calculados e guardados em /marca/reflexos.webp.
 * Cada linha é um nível, com seis faces lado a lado; os valores usam a curva 16·(v/255)⁴.
 * Poupa o cálculo no aparelho do visitante. O Three reconhece o resultado como um cubo pré-filtrado.
 */
const ceder = () => new Promise<void>((ok) => setTimeout(ok, 0));

export async function carregarReflexos(): Promise<CompressedCubeTexture> {
  const r = await fetch("/marca/reflexos.webp");
  if (!r.ok) throw new Error(`reflexos.webp: ${r.status}`);
  const bitmap = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const { width: largura, height: altura } = bitmap;
  const tela = document.createElement("canvas");
  tela.width = largura;
  tela.height = altura;
  const ctx = tela.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const px = ctx.getImageData(0, 0, largura, altura).data;
  const curva = Uint16Array.from({ length: 256 }, (_, i) => DataUtils.toHalfFloat(16 * (i / 255) ** 4));
  const lado = largura / 6;
  const um = DataUtils.toHalfFloat(1);
  const faces = Array.from({ length: 6 }, () => ({ width: lado, height: lado, mipmaps: [] as { data: Uint16Array; width: number; height: number }[] }));
  for (let y0 = 0, t = lado; y0 < altura; y0 += t, t >>= 1) {
    if (t >= 32) await ceder();
    faces.forEach((face, f) => {
      const data = new Uint16Array(t * t * 4).fill(um);
      for (let y = 0; y < t; y++) {
        let de = ((y0 + y) * largura + f * t) * 4;
        let para = y * t * 4;
        for (let x = 0; x < t; x++, de += 4, para += 4) {
          data[para] = curva[px[de]!]!;
          data[para + 1] = curva[px[de + 1]!]!;
          data[para + 2] = curva[px[de + 2]!]!;
        }
      }
      face.mipmaps.push({ data, width: t, height: t });
    });
  }
  const cubo = new CompressedCubeTexture(faces as unknown as CompressedTexture[], RGBAFormat as unknown as CompressedPixelFormat, HalfFloatType);
  cubo.minFilter = LinearMipmapLinearFilter;
  cubo.magFilter = LinearFilter;
  cubo.generateMipmaps = false;
  cubo.isPMREMTexture = true;
  cubo.needsUpdate = true;
  return cubo;
}

/** Uniformes compartilhados por todas as peças. */
export const uniformes = {
  uVarredura: { value: -9 },
  uDirecao: { value: new Vector2(0.7071, 0.7071) },
  uContorno: { value: new Color("#54dfff").multiplyScalar(0.3) },
};

/** Uniforme próprio de cada peça: 1 acesa, 0 em silhueta. */
export interface DadosDaPeca {
  uAceso: { value: number };
}

const FUNCOES = /* glsl */ `
uniform float uVarredura;
uniform vec2 uDirecao;
uniform vec3 uContorno;
uniform float uAceso;
varying vec3 vLugar;
varying vec3 vMundo;
float grao(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float ruido(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(grao(i), grao(i + vec3(1,0,0)), f.x), mix(grao(i + vec3(0,1,0)), grao(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(grao(i + vec3(0,0,1)), grao(i + vec3(1,0,1)), f.x), mix(grao(i + vec3(0,1,1)), grao(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
`;

/**
 * Metal acetinado com verniz. Sobre o material físico do Three entram três detalhes:
 * escovado fino na rugosidade, contorno ciano e o reflexo que percorre a marca.
 */
export function criarMaterial(cor: string, opcoes: { fundo?: boolean } = {}): MeshPhysicalMaterial {
  const c = new Color(cor);
  const m = new MeshPhysicalMaterial({
    color: opcoes.fundo ? c.clone().multiplyScalar(0.012) : c,
    metalness: opcoes.fundo ? 0 : 0.78,
    roughness: opcoes.fundo ? 0.62 : 0.26,
    clearcoat: opcoes.fundo ? 0 : 0.78,
    clearcoatRoughness: 0.15,
    envMapIntensity: opcoes.fundo ? 0 : 1.42,
    specularIntensity: opcoes.fundo ? 0 : 1,
    emissive: c,
    emissiveIntensity: opcoes.fundo ? 0 : 0.09,
  });
  const dados: DadosDaPeca = { uAceso: { value: 1 } };
  m.userData = dados;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniformes, dados);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLugar;\nvarying vec3 vMundo;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLugar = position;\nvMundo = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${FUNCOES}`)
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        float fio = ruido(vLugar * vec3(5., 90., 5.));
        float mancha = ruido(vLugar * 2.6);
        roughnessFactor = clamp(roughnessFactor + (fio - .5) * .16 + (mancha - .5) * .12, .08, 1.);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float dist = abs(dot(vMundo.xy, uDirecao) - uVarredura);
        float faixa = exp(-dist * dist * 26.) + .45 * exp(-pow(abs(dist - .34), 2.) * 160.);
        totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(1.), .6) * faixa * uAceso * ${opcoes.fundo ? "0." : "1.1"};
        float borda = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 2.9);
        vec3 corBorda = mix(uContorno, vec3(.78, .66, 1.) * .38, .28);
        totalEmissiveRadiance += corBorda * borda * mix(.12, 1.15, uAceso)${opcoes.fundo ? " * .16" : ""};`,
      );
  };
  m.customProgramCacheKey = () => (opcoes.fundo ? "titania-fundo" : "titania");
  return m;
}
