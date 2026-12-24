"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APARELHOS, CADEIA, COMANDOS, PORTAO, VIDEOS_DO_PORTAO } from "@/conteudo/textos";
import { Imagem, Video } from "./Midia";
import { usePreferencias } from "./Preferencias";
import { som } from "./som";

type Quem = "civil" | "sargento";
type Fase = "parado" | "conferindo" | "recusado" | "aberto";

/**
 * Demonstração do portão. A ordem dos passos é a do script do jogo:
 * tempo de pressão, distância, time e patente. O civil para no time.
 */
export function Portao({ comCodigo = true }: { comCodigo?: boolean }) {
  const { t, calmo } = usePreferencias();
  const [quem, setQuem] = useState<Quem | null>(null);
  const [passo, setPasso] = useState(0);
  const relogios = useRef<ReturnType<typeof setTimeout>[]>([]);
  const limpar = () => relogios.current.forEach(clearTimeout);
  useEffect(() => limpar, []);

  const parada = quem === "civil" ? 3 : 4;
  const fase: Fase = !quem ? "parado" : passo < parada ? "conferindo" : quem === "civil" ? "recusado" : "aberto";

  const testar = (q: Quem) => {
    limpar();
    setQuem(q);
    const fim = q === "civil" ? 3 : 4;
    if (calmo) return setPasso(fim);
    setPasso(0);
    relogios.current = Array.from({ length: fim }, (_, i) =>
      setTimeout(() => {
        setPasso(i + 1);
        som.encaixe(q === "civil" && i + 1 === fim ? 0.45 : 1 + i * 0.12);
      }, 650 + i * 480),
    );
  };

  const passos = [PORTAO.passos.segurar, PORTAO.passos.distancia, PORTAO.passos.time, PORTAO.passos.nivel];
  const gravacao = quem && VIDEOS_DO_PORTAO[quem];

  return (
    <div className="portao grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12" data-estado={fase}>
      {gravacao ? (
        <Video key={gravacao} video={{ arquivo: gravacao, formato: "desktop", titulo: PORTAO.pergunta }} />
      ) : (
        <div className="portao-foto moldura" style={{ aspectRatio: "1277 / 741" }}>
          <Imagem arquivo="roblox/fotos/portao-recrutamento" alt={PORTAO.pergunta} tamanhos="(min-width: 1024px) 55vw, 100vw" />
        </div>
      )}
      <div className="flex flex-col gap-5">
        <h3 className="t3">{t(PORTAO.pergunta)}</h3>
        <div role="group" aria-label={t(PORTAO.escolha)} className="flex flex-wrap gap-3">
          {(["civil", "sargento"] as const).map((q) => (
            <button key={q} type="button" className="escolha" aria-pressed={quem === q} onClick={() => testar(q)}>
              {t(PORTAO[q])}
            </button>
          ))}
        </div>
        <ol>
          {passos.map((p, i) => {
            const falhou = quem === "civil" && i === 2 && passo > 2;
            return (
              <li key={p.pt} className="passo" data-ok={falhou ? "nao" : passo > i ? "sim" : undefined}>
                <i />
                {t(p)}
              </li>
            );
          })}
        </ol>
        <p aria-live="polite" className="min-h-[4.8em]">
          {fase === "recusado" && t(PORTAO.recusado)}
          {fase === "aberto" && t(PORTAO.aberto)}
        </p>
        <p className="miudo">{t(gravacao ? PORTAO.notaVideo : PORTAO.nota)}</p>
        {comCodigo && (
          <pre className="codigo cortado-p" aria-label={t(PORTAO.codigo)} tabIndex={0}>
            <b>function</b> M.recruit(team, data){"\n"}
            {"  "}
            <b>return</b> M.military(team, data){"\n"}
            {"    "}
            <b>and</b> tonumber(data.nivel) &gt;= <u>4</u>
            {"\n"}
            <b>end</b>
          </pre>
        )}
      </div>
    </div>
  );
}

/** A mesma tela do jogo em computador e celular, com capturas reais. */
export function MesmaTela() {
  const { t } = usePreferencias();
  const [tela, setTela] = useState(0);
  const [tipo, setTipo] = useState<"pc" | "celular">("pc");
  const d = APARELHOS.telas[tela]!;
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t(APARELHOS.escolha)} className="flex gap-3">
          {(["pc", "celular"] as const).map((x) => (
            <button key={x} type="button" className="escolha" aria-pressed={tipo === x} onClick={() => setTipo(x)}>
              {t(APARELHOS[x])}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t({ pt: "Tela", en: "Screen" })} className="flex flex-wrap gap-3">
          {APARELHOS.telas.map((x, i) => (
            <button key={x.nome.pt} type="button" className="escolha" aria-pressed={tela === i} onClick={() => setTela(i)}>
              {t(x.nome)}
            </button>
          ))}
        </div>
      </div>
      <div className="grid min-h-[min(48vw,34rem)] items-center">
        <div className="aparelho" data-tipo={tipo}>
          <div>
            <Imagem key={d[tipo]} arquivo={d[tipo]} alt={d.nome} tamanhos="(min-width: 1024px) 60vw, 100vw" />
          </div>
        </div>
      </div>
      <p className="mt-6 max-w-[44rem]" aria-live="polite">
        {t(d.nota)}
      </p>
    </div>
  );
}

export function Comandos({ comPainel = false }: { comPainel?: boolean }) {
  const { t } = usePreferencias();
  const [i, setI] = useState(0);
  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
      <ul className="comandos" aria-label={t(COMANDOS.escolha)}>
        {COMANDOS.lista.map((c, k) => (
          <li key={c.nome}>
            <button type="button" aria-pressed={k === i} onClick={() => setI(k)} onMouseEnter={() => setI(k)} onFocus={() => setI(k)}>
              {c.nome}
            </button>
          </li>
        ))}
      </ul>
      <div className="grid content-start gap-6 self-start lg:sticky lg:top-[22vh]">
        <p className="guia lg:max-w-[30rem]" aria-live="polite">
          {t(COMANDOS.lista[i]!.faz)}
        </p>
        {comPainel && (
          <figure className="max-w-[34rem]">
            <div className="moldura moldura-ui">
              <Imagem
                arquivo="discord/posto-verificacao"
                alt={{ pt: "Painel do Posto de Verificação do bot EB NATA no Discord", en: "EB NATA bot Verification Post panel on Discord" }}
                tamanhos="(min-width: 1024px) 34rem, 100vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="miudo mt-3">
              {t({ pt: "Posto de Verificação real do bot EB NATA no Discord.", en: "Live Verification Post of the EB NATA bot on Discord." })}
            </figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}

/** O caminho de uma promoção pelos quatro sistemas. */
export function Cadeia() {
  const { t, calmo } = usePreferencias();
  const [aceso, setAceso] = useState(-1);
  const relogio = useRef<ReturnType<typeof setInterval> | null>(null);
  const parar = useCallback(() => {
    if (relogio.current) clearInterval(relogio.current);
  }, []);
  useEffect(() => parar, [parar]);

  const iniciar = () => {
    parar();
    if (calmo) return setAceso(3);
    let n = 0;
    setAceso(0);
    som.encaixe();
    relogio.current = setInterval(() => {
      n++;
      if (n > 3) return parar();
      setAceso(n);
      som.encaixe(1 + n * 0.15);
    }, 850);
  };

  return (
    <div>
      <ol className="cadeia">
        {CADEIA.passos.map((p, i) => (
          <li key={p.nome.pt} data-aceso={aceso >= i} style={{ ["--i" as string]: i }}>
            <p className="t3 titulo">{t(p.nome)}</p>
            <p>{t(p.faz)}</p>
          </li>
        ))}
      </ol>
      <button type="button" className="botao mt-8" onClick={iniciar}>
        {t(aceso >= 3 ? CADEIA.repetir : CADEIA.iniciar)}
      </button>
    </div>
  );
}
