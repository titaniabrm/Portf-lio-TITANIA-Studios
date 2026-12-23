import type { MetadataRoute } from "next";
import { PROJETOS_EM_ORDEM } from "@/conteudo/projetos";
import { caminhoInicio, caminhoProjeto, URL_DO_SITE } from "@/conteudo/site";
import type { Idioma } from "@/conteudo/tipos";

export default function sitemap(): MetadataRoute.Sitemap {
  const entrada = (caminho: (i: Idioma) => string, priority: number): MetadataRoute.Sitemap =>
    (["pt", "en"] as Idioma[]).map((i) => ({
      url: URL_DO_SITE + caminho(i),
      priority,
      alternates: { languages: { "pt-BR": URL_DO_SITE + caminho("pt"), en: URL_DO_SITE + caminho("en") } },
    }));
  return [...entrada(caminhoInicio, 1), ...PROJETOS_EM_ORDEM.flatMap((p) => entrada((i) => caminhoProjeto(i, p.slug), p.destaque ? 0.8 : 0.6))];
}
