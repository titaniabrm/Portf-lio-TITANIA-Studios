"use client";

import { UI } from "@/conteudo/textos";
import { usePreferencias } from "./Preferencias";

export function PularConteudo() {
  const { t } = usePreferencias();
  return (
    <a href="#conteudo" className="pular">
      {t(UI.pularConteudo)}
    </a>
  );
}
