"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { tituloDoCaminho } from "@/conteudo/seo";
import { idiomaDoCaminho, temTraducao, traduzirCaminho } from "@/conteudo/site";
import type { Idioma, Texto } from "@/conteudo/tipos";
import type { Escolha, Nivel } from "@/palco/qualidade";
import { som } from "./som";

interface Preferencias {
  idioma: Idioma;
  t: (x: Texto) => string;
  trocarIdioma: (i: Idioma) => void;
  qualidade: Escolha;
  definirQualidade: (q: Escolha) => void;
  /** Nível em uso de fato, inclusive quando a escolha é automática. */
  nivelAtual: Nivel | "estatica" | null;
  definirNivelAtual: (n: Nivel | "estatica") => void;
  /** O visitante pediu menos movimento no sistema. */
  calmo: boolean;
  comSom: boolean;
  alternarSom: () => void;
}

const Contexto = createContext<Preferencias | null>(null);

export function usePreferencias(): Preferencias {
  const c = useContext(Contexto);
  if (!c) throw new Error("usePreferencias precisa estar dentro de <Preferencias>.");
  return c;
}

const CHAVE = "titania-qualidade";
const VALIDAS: Escolha[] = ["auto", "alta", "media", "baixa", "estatica"];

const mediaCalma = "(prefers-reduced-motion: reduce)";
const assinarCalma = (f: () => void) => {
  const m = matchMedia(mediaCalma);
  m.addEventListener("change", f);
  return () => m.removeEventListener("change", f);
};

const assinarQualidade = (f: () => void) => {
  addEventListener("titania-qualidade", f);
  return () => removeEventListener("titania-qualidade", f);
};
let memoria: Escolha = "auto";
function lerQualidade(): Escolha {
  try {
    const v = localStorage.getItem(CHAVE) as Escolha | null;
    return v && VALIDAS.includes(v) ? v : "auto";
  } catch {
    return memoria; // Navegação privada pode bloquear o armazenamento.
  }
}

export function Preferencias({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  // Na 404 não há endereço equivalente: o idioma escolhido vale só na tela.
  const [escolhido, setEscolhido] = useState<Idioma | null>(null);
  const idioma = temTraducao(caminho) ? idiomaDoCaminho(caminho) : (escolhido ?? idiomaDoCaminho(caminho));
  const calmo = useSyncExternalStore(assinarCalma, () => matchMedia(mediaCalma).matches, () => false);
  const qualidade = useSyncExternalStore(assinarQualidade, lerQualidade, () => "auto" as Escolha);
  const [nivelAtual, definirNivelAtual] = useState<Nivel | "estatica" | null>(null);
  const [comSom, setComSom] = useState(false);

  useEffect(() => {
    document.documentElement.lang = idioma === "en" ? "en" : "pt-BR";
  }, [idioma]);

  // Troca só o endereço: a página não recarrega e a rolagem fica onde está.
  const trocarIdioma = useCallback(
    (i: Idioma) => {
      if (i === idioma) return;
      if (!temTraducao(caminho)) return setEscolhido(i);
      window.history.replaceState(null, "", traduzirCaminho(caminho, i) + window.location.hash);
      document.title = tituloDoCaminho(caminho, i);
    },
    [caminho, idioma],
  );

  const definirQualidade = useCallback((q: Escolha) => {
    memoria = q;
    try {
      localStorage.setItem(CHAVE, q);
    } catch {
      // Sem armazenamento, a escolha vale só nesta visita.
    }
    dispatchEvent(new Event("titania-qualidade"));
  }, []);

  const alternarSom = useCallback(() => {
    if (comSom) som.desligar();
    else som.ligar();
    setComSom(!comSom);
  }, [comSom]);

  const t = useCallback((x: Texto) => x[idioma], [idioma]);

  const valor = useMemo(
    () => ({ idioma, t, trocarIdioma, qualidade, definirQualidade, nivelAtual, definirNivelAtual, calmo, comSom, alternarSom }),
    [idioma, t, trocarIdioma, qualidade, definirQualidade, nivelAtual, calmo, comSom, alternarSom],
  );
  return (
    <Contexto.Provider value={valor}>
      {/* O HTML já sai do servidor com o idioma certo, mesmo sem JavaScript. */}
      <div lang={idioma === "en" ? "en" : "pt-BR"} className="contents">
        {children}
      </div>
    </Contexto.Provider>
  );
}
