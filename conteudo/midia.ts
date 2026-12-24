import indice from "./midias.json";

interface Midia {
  id: string;
  w: number;
  h: number;
  larguras?: number[];
  cor?: string;
  video?: boolean;
  /** Há também uma versão menor do vídeo, para telas estreitas. */
  movel?: boolean;
}

const MIDIAS = indice as Record<string, Midia>;

export function dadosDaMidia(arquivo: string): Midia {
  const m = MIDIAS[arquivo];
  if (!m) throw new Error(`Mídia sem versão otimizada: "${arquivo}". Coloque o original em originais/ e rode "npm run midias".`);
  return m;
}

/** WebP com a menor largura que ainda cobre o tamanho pedido. */
export function urlDaMidia(arquivo: string, largura: number): string {
  const m = dadosDaMidia(arquivo);
  const ls = m.larguras ?? [m.w];
  return `/m/${m.id}-${ls.find((l) => l >= largura) ?? ls[ls.length - 1]}.webp`;
}

export function conjunto(arquivo: string, ext: "avif" | "webp"): string {
  const m = dadosDaMidia(arquivo);
  return (m.larguras ?? []).map((l) => `/m/${m.id}-${l}.${ext} ${l}w`).join(", ");
}
