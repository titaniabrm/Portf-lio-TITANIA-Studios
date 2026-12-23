import type { Idioma } from "./tipos";

/**
 * Endereço público, usado em metadados, sitemap e Open Graph.
 * Na Vercel, defina NEXT_PUBLIC_URL_DO_SITE com o domínio final.
 */
export const URL_DO_SITE = (
  process.env.NEXT_PUBLIC_URL_DO_SITE ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3210")
).replace(/\/$/, "");

/** Redes autorizadas aparecem no rodapé. Vazio = a coluna não é exibida. */
export const REDES: { nome: string; url: string }[] = [];

export function caminhoInicio(idioma: Idioma): string {
  return idioma === "en" ? "/en" : "/";
}

export function caminhoProjeto(idioma: Idioma, slug: string): string {
  return idioma === "en" ? `/en/projects/${slug}` : `/projetos/${slug}`;
}

/** A mesma página no outro idioma. */
export function traduzirCaminho(caminho: string, destino: Idioma): string {
  const slug = /^\/(?:en\/projects|projetos)\/([^/]+)/.exec(caminho)?.[1];
  return slug ? caminhoProjeto(destino, slug) : caminhoInicio(destino);
}

/** Falso na página 404 e em endereços que não existem nos dois idiomas. */
export function temTraducao(caminho: string): boolean {
  return /^\/(en\/?)?$|^\/(en\/projects|projetos)\/[^/]+\/?$/.test(caminho);
}

export function idiomaDoCaminho(caminho: string): Idioma {
  return caminho === "/en" || caminho.startsWith("/en/") ? "en" : "pt";
}
