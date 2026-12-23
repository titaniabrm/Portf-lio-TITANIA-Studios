/** Níveis de qualidade da cena e a escolha automática para cada aparelho. */

export type Nivel = "alta" | "media" | "baixa";
export type Escolha = "auto" | Nivel | "estatica";

export interface Ajustes {
  /** Teto do device pixel ratio. */
  dpr: number;
  /** Amostras de antisserrilhado do alvo de renderização. */
  amostras: number;
  /** Passo de brilho e acabamento. */
  pos: boolean;
  /** Tamanho do mapa de sombra; 0 desliga. */
  sombra: number;
  particulas: number;
  feixes: boolean;
  /** Peças gigantes ao fundo. */
  fundo: boolean;
}

export const AJUSTES: Record<Nivel, Ajustes> = {
  alta: { dpr: 1.75, amostras: 4, pos: true, sombra: 1024, particulas: 620, feixes: true, fundo: true },
  media: { dpr: 1.25, amostras: 4, pos: true, sombra: 512, particulas: 280, feixes: true, fundo: true },
  baixa: { dpr: 1, amostras: 0, pos: false, sombra: 0, particulas: 90, feixes: false, fundo: false },
};

/** Desce um degrau; devolve o mesmo nível quando não há para onde descer. */
export function descer(n: Nivel): Nivel {
  return n === "alta" ? "media" : "baixa";
}

interface NavegadorComDados extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

/** Conexão que não comporta o modelo e as texturas. */
export function conexaoLenta(): boolean {
  const c = (navigator as NavegadorComDados).connection;
  return Boolean(c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType)));
}

/**
 * Escolhe o nível pelo que o aparelho informa. O medidor de quadros corrige depois.
 * Renderização por software (sem GPU) vai direto para a versão sem 3D.
 */
export function detectarNivel(gl: WebGL2RenderingContext): Nivel | "estatica" {
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return "estatica";

  const nucleos = navigator.hardwareConcurrency || 4;
  const memoria = (navigator as NavegadorComDados).deviceMemory ?? 4;
  const toque = matchMedia("(pointer: coarse)").matches;
  if (nucleos <= 2 || memoria <= 2) return "baixa";
  if (toque) return memoria >= 6 && nucleos >= 8 ? "media" : "baixa";
  if (/intel|uhd|iris|radeon\(tm\) graphics|vega|mali|adreno|powervr/i.test(gpu)) return "media";
  return "alta";
}
