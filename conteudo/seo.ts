import type { Metadata } from "next";
import { urlDaMidia } from "./midia";
import { acharProjeto, PROJETOS_EM_ORDEM } from "./projetos";
import { caminhoInicio, caminhoProjeto, REDES, URL_DO_SITE } from "./site";
import { META, NOME_MARCA } from "./textos";
import type { Idioma } from "./tipos";

const LOCAL: Record<Idioma, string> = { pt: "pt_BR", en: "en_US" };

function alternativas(caminho: (i: Idioma) => string, idioma: Idioma): Metadata["alternates"] {
  return { canonical: caminho(idioma), languages: { "pt-BR": caminho("pt"), en: caminho("en"), "x-default": caminho("pt") } };
}

export function metaInicio(idioma: Idioma): Metadata {
  const titulo = META.titulo[idioma];
  const descricao = META.descricao[idioma];
  const imagem = { url: "/marca/compartilhar.jpg", width: 1200, height: 630, alt: NOME_MARCA };
  return {
    title: { absolute: titulo },
    description: descricao,
    other: { "content-language": idioma === "en" ? "en" : "pt-BR" },
    alternates: alternativas(caminhoInicio, idioma),
    openGraph: { type: "website", siteName: NOME_MARCA, title: titulo, description: descricao, url: caminhoInicio(idioma), locale: LOCAL[idioma], images: [imagem] },
    twitter: { card: "summary_large_image", title: titulo, description: descricao, images: [imagem.url] },
  };
}

export function metaProjeto(slug: string, idioma: Idioma): Metadata {
  const p = acharProjeto(slug);
  if (!p) return {};
  const caminho = (i: Idioma) => caminhoProjeto(i, slug);
  const titulo = p.nome[idioma];
  const descricao = p.resumo[idioma];
  const imagem = { url: urlDaMidia(p.capa.arquivo, 1200), alt: p.capa.alt[idioma] };
  return {
    title: titulo,
    description: descricao,
    other: { "content-language": idioma === "en" ? "en" : "pt-BR" },
    alternates: alternativas(caminho, idioma),
    openGraph: { type: "article", siteName: NOME_MARCA, title: `${titulo} | ${NOME_MARCA}`, description: descricao, url: caminho(idioma), locale: LOCAL[idioma], images: [imagem] },
    twitter: { card: "summary_large_image", title: titulo, description: descricao, images: [imagem.url] },
  };
}

/** Título da aba para um endereço, usado quando o idioma muda sem recarregar. */
export function tituloDoCaminho(caminho: string, idioma: Idioma): string {
  const slug = /^\/(?:en\/projects|projetos)\/([^/]+)/.exec(caminho)?.[1];
  const p = slug ? acharProjeto(slug) : undefined;
  return p ? `${p.nome[idioma]} | ${NOME_MARCA}` : META.titulo[idioma];
}

/** Dados estruturados do início: a marca e a lista de trabalhos. */
export function dadosInicio(idioma: Idioma): object {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${URL_DO_SITE}/#marca`, name: NOME_MARCA, url: URL_DO_SITE, logo: `${URL_DO_SITE}/marca/icone-512.png`, sameAs: REDES.map((r) => r.url) },
      { "@type": "WebSite", name: NOME_MARCA, url: URL_DO_SITE + caminhoInicio(idioma), inLanguage: idioma === "en" ? "en" : "pt-BR", publisher: { "@id": `${URL_DO_SITE}/#marca` } },
      { "@type": "ItemList", itemListElement: PROJETOS_EM_ORDEM.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.nome[idioma], url: URL_DO_SITE + caminhoProjeto(idioma, p.slug) })) },
    ],
  };
}

export function dadosProjeto(slug: string, idioma: Idioma): object | null {
  const p = acharProjeto(slug);
  if (!p) return null;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.nome[idioma],
    headline: p.tipo[idioma],
    description: p.resumo[idioma],
    url: URL_DO_SITE + caminhoProjeto(idioma, slug),
    image: URL_DO_SITE + urlDaMidia(p.capa.arquivo, 1600),
    inLanguage: idioma === "en" ? "en" : "pt-BR",
    keywords: p.tecnologias.join(", "),
    creator: { "@type": "Organization", name: NOME_MARCA, url: URL_DO_SITE },
    ...(p.link ? { sameAs: p.link.url } : null),
  };
}

/** JSON seguro para dentro de <script>. */
export function emScript(dados: object): { __html: string } {
  return { __html: JSON.stringify(dados).replace(/</g, "\\u003c") };
}
