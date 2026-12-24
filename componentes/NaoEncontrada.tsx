"use client";

import { useEffect } from "react";
import { caminhoInicio } from "@/conteudo/site";
import { NOME_MARCA, PERDIDA } from "@/conteudo/textos";
import { estado } from "@/palco/coreografia";
import { usePreferencias } from "./Preferencias";
import { som } from "./som";
import { LinkCorte } from "./Transicao";

/** 404: o símbolo desmontado, com peças que se arrastam e um botão que as reúne. */
export function NaoEncontrada() {
  const { t, idioma } = usePreferencias();
  useEffect(() => {
    estado.soltas = true;
    return () => {
      estado.soltas = false;
    };
  }, []);
  useEffect(() => {
    document.title = `${t(PERDIDA.titulo)} | ${NOME_MARCA}`;
  }, [t]);
  return (
    <main id="conteudo" tabIndex={-1} className="perdida" data-pose="perdida">
      <div className="lg:max-w-[46%]">
        <h1 className="t2">{t(PERDIDA.titulo)}</h1>
        <p className="guia mt-6 max-w-[32rem]">{t(PERDIDA.texto)}</p>
        <div className="mt-9 flex flex-wrap gap-4">
          <LinkCorte href={caminhoInicio(idioma)} className="botao" data-ima>
            {t(PERDIDA.voltar)}
          </LinkCorte>
          <button
            type="button"
            className="botao botao-leve"
            data-ima
            onClick={() => {
              estado.remontar++;
              estado.brilho++;
              som.encaixe();
            }}
          >
            {t(PERDIDA.remontar)}
          </button>
        </div>
      </div>
    </main>
  );
}
