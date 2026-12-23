import { Inicio } from "@/componentes/Inicio";
import { dadosInicio, emScript, metaInicio } from "@/conteudo/seo";

export const metadata = metaInicio("pt");

export default function PaginaInicioPt() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={emScript(dadosInicio("pt"))} />
      <Inicio />
    </>
  );
}
