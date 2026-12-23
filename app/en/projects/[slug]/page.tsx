import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Projeto } from "@/componentes/Projeto";
import { acharProjeto, PROJETOS } from "@/conteudo/projetos";
import { dadosProjeto, emScript, metaProjeto } from "@/conteudo/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJETOS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return metaProjeto((await params).slug, "en");
}

export default async function PaginaProjetoEn({ params }: Props) {
  const { slug } = await params;
  if (!acharProjeto(slug)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={emScript(dadosProjeto(slug, "en")!)} />
      <Projeto slug={slug} />
    </>
  );
}
