"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { caminhoInicio, REDES, traduzirCaminho } from "@/conteudo/site";
import { MOVIMENTO, NOME_MARCA, UI } from "@/conteudo/textos";
import type { Idioma, Texto } from "@/conteudo/tipos";
import { estado } from "@/palco/coreografia";
import type { Escolha } from "@/palco/qualidade";
import { Marca } from "./Marca";
import { usePreferencias } from "./Preferencias";
import { irPara, travarRolagem } from "./Rolagem";
import { LinkCorte, useNavegar } from "./Transicao";

const SECOES: { id: string; nome: Texto }[] = [
  { id: "projetos", nome: UI.projetos },
  { id: "especialidades", nome: UI.especialidades },
  { id: "movimento", nome: MOVIMENTO.nome },
  { id: "sobre", nome: UI.sobre },
];

/** Leva a uma seção do início, rolando se já estiver nele ou trocando de página. */
function useSecao() {
  const { idioma } = usePreferencias();
  const caminho = usePathname();
  const navegar = useNavegar();
  const base = caminhoInicio(idioma);
  return (id: string) => ({
    href: `${base}#${id}`,
    onClick: (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (caminho === base) {
        irPara(`#${id}`);
        window.history.replaceState(null, "", `${base}#${id}`);
      } else navegar(`${base}#${id}`);
    },
  });
}

function TrocaIdioma() {
  const { idioma, trocarIdioma, t } = usePreferencias();
  return (
    <div role="group" aria-label={t(UI.idioma)} className="flex">
      {(["pt", "en"] as Idioma[]).map((i) => (
        <button key={i} type="button" lang={i === "pt" ? "pt-BR" : "en"} className="ferramenta" aria-pressed={idioma === i} aria-label={i === "pt" ? "PT, português" : "EN, English"} onClick={() => trocarIdioma(i)}>
          <span className={idioma === i ? "font-bold" : "inativo"}>{i === "pt" ? "PT" : "EN"}</span>
        </button>
      ))}
    </div>
  );
}

function BotaoSom() {
  const { comSom, alternarSom, t } = usePreferencias();
  return (
    <button type="button" className="ferramenta" aria-pressed={comSom} aria-label={t(comSom ? UI.somDesligar : UI.somLigar)} title={t(comSom ? UI.somDesligar : UI.somLigar)} onClick={alternarSom}>
      <svg width="24" height="20" viewBox="0 0 24 20" fill="currentColor" aria-hidden="true">
        {[8, 14, 18, 11, 6].map((h, i) => {
          const a = comSom ? h : 3;
          return <path key={i} d={`M${i * 5} ${10 + a / 2} l0 ${-a + 1.5} l3 -3 l0 ${a}z`} />;
        })}
      </svg>
    </button>
  );
}

function SeletorQualidade() {
  const { qualidade, definirQualidade, t } = usePreferencias();
  return (
    <label className="flex items-center">
      <span className="sr-only">{t(UI.qualidade)}</span>
      <select className="seletor" value={qualidade} title={t(UI.qualidade)} onChange={(e) => definirQualidade(e.target.value as Escolha)}>
        {(Object.keys(UI.qualidades) as Escolha[]).map((q) => (
          <option key={q} value={q}>
            {t(UI.qualidades[q])}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Cabecalho() {
  const { t, idioma } = usePreferencias();
  const secao = useSecao();
  const caminho = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [escondido, setEscondido] = useState(false);

  useEffect(() => {
    let antes = scrollY;
    const ver = () => {
      const y = scrollY;
      if (Math.abs(y - antes) < 6) return;
      setEscondido(y > antes && y > innerHeight * 0.6);
      antes = y;
    };
    addEventListener("scroll", ver, { passive: true });
    return () => removeEventListener("scroll", ver);
  }, []);

  const fechar = () => menu.current?.close();
  // Trocar o idioma muda o endereço, mas não a página: o menu continua aberto.
  const pagina = traduzirCaminho(caminho, "pt");
  useEffect(fechar, [pagina]);
  const inicio = caminhoInicio(idioma);
  const irAoInicio = (e: MouseEvent) => {
    if (caminho === inicio && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
      e.preventDefault();
      irPara(0);
    }
  };

  return (
    <header className="cabecalho" data-escondido={escondido}>
      <LinkCorte href={inicio} aria-label={`${NOME_MARCA}, ${t(UI.inicio).toLowerCase()}`} onClick={irAoInicio} onPointerEnter={() => estado.brilho++}>
        <Marca />
      </LinkCorte>
      <nav aria-label={t(UI.navegacao)} className="hidden items-center gap-5 lg:flex xl:gap-8">
        {SECOES.map((s) => (
          <a key={s.id} {...secao(s.id)} className="elo elo-calmo py-2">
            {t(s.nome)}
          </a>
        ))}
        <div className="flex items-center gap-1">
          <TrocaIdioma />
          <BotaoSom />
          <SeletorQualidade />
        </div>
      </nav>
      <button
        type="button"
        className="ferramenta font-semibold lg:hidden"
        aria-haspopup="dialog"
        onClick={() => {
          menu.current?.showModal();
          travarRolagem(true);
        }}
      >
        {t(UI.menu)}
      </button>
      <dialog ref={menu} className="menu-movel" aria-label={t(UI.menu)} onClose={() => travarRolagem(false)}>
        <div className="flex items-center justify-between">
          <Marca grande={false} />
          <button type="button" className="ferramenta font-semibold" onClick={fechar}>
            {t(UI.fechar)}
          </button>
        </div>
        <ul className="grid gap-1">
          {SECOES.map((s) => {
            const l = secao(s.id);
            return (
              <li key={s.id}>
                <a
                  href={l.href}
                  className="titulo block py-2 text-[clamp(2.2rem,11vw,4rem)]"
                  onClick={(e) => {
                    fechar();
                    travarRolagem(false);
                    l.onClick(e);
                  }}
                >
                  {t(s.nome)}
                </a>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TrocaIdioma />
          <BotaoSom />
          <SeletorQualidade />
        </div>
      </dialog>
    </header>
  );
}

const CAPITULOS: { id: string; nome: Texto }[] = [
  { id: "inicio", nome: UI.inicio },
  { id: "sobre", nome: UI.sobre },
  { id: "especialidades", nome: UI.especialidades },
  { id: "movimento", nome: MOVIMENTO.nome },
  { id: "projetos", nome: UI.projetos },
  { id: "fim", nome: UI.encerramento },
];

/** Atalhos laterais: uma lasca por capítulo. */
export function Capitulos() {
  const { t } = usePreferencias();
  const secao = useSecao();
  const [atual, setAtual] = useState("inicio");
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAtual(e.target.id)), { rootMargin: "-49% 0px -49%" });
    CAPITULOS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) o.observe(el);
    });
    return () => o.disconnect();
  }, []);
  return (
    <nav className="capitulos" aria-label={t(UI.capitulos)}>
      {CAPITULOS.map((c) => (
        <a key={c.id} {...secao(c.id)} aria-current={atual === c.id ? "true" : undefined}>
          <i />
          <span>{t(c.nome)}</span>
        </a>
      ))}
    </nav>
  );
}

export function Rodape() {
  const { t } = usePreferencias();
  const secao = useSecao();
  return (
    <footer className="rodape">
      <div className="flex flex-wrap items-end justify-between gap-10">
        <Marca grande />
        <nav aria-label={t(UI.navegacao)} className="flex flex-wrap gap-x-8 gap-y-2">
          {SECOES.map((s) => (
            <a key={s.id} {...secao(s.id)} className="elo py-1">
              {t(s.nome)}
            </a>
          ))}
        </nav>
        {REDES.length > 0 && (
          <nav aria-label={t(UI.redes)} className="flex flex-wrap gap-x-8 gap-y-2">
            {REDES.map((r) => (
              <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className="elo py-1">
                {r.nome}
              </a>
            ))}
          </nav>
        )}
        <button type="button" className="botao botao-leve" data-ima onClick={() => irPara(0)}>
          {t(UI.voltarInicio)}
        </button>
      </div>
      <p className="miudo mt-10">
        © {new Date().getFullYear()} {NOME_MARCA}. {t(UI.direitos)}
      </p>
    </footer>
  );
}
