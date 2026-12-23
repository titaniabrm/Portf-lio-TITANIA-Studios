import type { Metadata } from "next";
import { NaoEncontrada } from "@/componentes/NaoEncontrada";
import { PERDIDA } from "@/conteudo/textos";

export const metadata: Metadata = { title: PERDIDA.titulo.pt, robots: { index: false } };

export default function Pagina404() {
  return <NaoEncontrada />;
}
