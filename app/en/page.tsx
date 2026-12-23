import { Inicio } from "@/componentes/Inicio";
import { dadosInicio, emScript, metaInicio } from "@/conteudo/seo";

export const metadata = metaInicio("en");

export default function PaginaInicioEn() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={emScript(dadosInicio("en"))} />
      <Inicio />
    </>
  );
}
