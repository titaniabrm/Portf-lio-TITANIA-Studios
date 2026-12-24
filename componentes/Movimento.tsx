"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { dadosDaMidia } from "@/conteudo/midia";
import { acharProjeto } from "@/conteudo/projetos";
import { caminhoProjeto } from "@/conteudo/site";
import { ESPECIALIDADES, MOVIMENTO, UI } from "@/conteudo/textos";
import type { Filme as DadosFilme } from "@/conteudo/tipos";
import { estado } from "@/palco/coreografia";
import { usePreferencias } from "./Preferencias";
import { Titulo } from "./Titulo";
import { LinkCorte } from "./Transicao";

/** Vídeo longo em formato de cinema, com capítulos que também mostram o andamento. */
export function Filme({ filme }: { filme: DadosFilme }) {
  const { t, calmo } = usePreferencias();
  const ref = useRef<HTMLVideoElement>(null);
  const trilho = useRef<HTMLOListElement>(null);
  const [tocando, setTocando] = useState(false);
  const [atual, setAtual] = useState(0);
  const pausado = useRef(false);
  const m = dadosDaMidia(filme.arquivo);

  // O arquivo entra e sai por código: preso a um <source>, o Chrome guardava o vídeo, e a página inteira com ele, depois da saída.
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.src = `/m/${m.id}${m.movel && matchMedia("(max-width: 767px)").matches ? "-m" : ""}.mp4`;
    return () => {
      v.pause();
      v.removeAttribute("src");
      v.load();
    };
  }, [m.id, m.movel]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (calmo) {
      v.pause();
      return;
    }
    const o = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !pausado.current) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.45 },
    );
    o.observe(v);
    return () => o.disconnect();
  }, [calmo]);

  const andar = () => {
    const v = ref.current;
    const barras = trilho.current?.querySelectorAll<HTMLElement>("i");
    if (!v || !barras) return;
    filme.capitulos.forEach((c, i) => {
      const fim = filme.capitulos[i + 1]?.em ?? (v.duration || filme.duracao);
      const k = Math.min(1, Math.max(0, (v.currentTime - c.em) / (fim - c.em)));
      barras[i]!.style.setProperty("--k", String(k));
      if (k > 0 && k < 1) setAtual(i);
    });
  };

  const irAte = (segundos: number) => {
    const v = ref.current;
    if (!v) return;
    pausado.current = false;
    // Antes de carregar, o navegador guarda a posição e começa por ela.
    v.currentTime = segundos + 0.05;
    v.play().catch(() => {});
  };

  const alternar = () => {
    const v = ref.current;
    if (!v) return;
    pausado.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const telaCheia = () => {
    const v = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!v) return;
    if (v.requestFullscreen) return void v.requestFullscreen().catch(() => {});
    // O iPhone só abre a tela cheia do próprio vídeo, e depois de conhecer o arquivo.
    const abrir = () => {
      try {
        v.webkitEnterFullscreen?.();
      } catch {
        v.play().catch(() => {});
      }
    };
    if (v.readyState >= 1) return abrir();
    v.addEventListener("loadedmetadata", abrir, { once: true });
    v.play().catch(() => {});
  };

  return (
    <div className="filme">
      <div className="filme-tela">
        <video ref={ref} poster={`/m/${m.id}.webp`} width={m.w} height={m.h} muted loop playsInline preload="none" aria-label={t(filme.titulo)} onPlay={() => setTocando(true)} onPause={() => setTocando(false)} onTimeUpdate={andar} onSeeked={andar} />
      </div>
      <div className="filme-pe">
        <ol ref={trilho} aria-label={t(MOVIMENTO.capitulos)}>
          {filme.capitulos.map((c, i) => (
            <li key={c.nome.pt}>
              <button type="button" aria-current={i === atual ? "true" : undefined} onClick={() => irAte(c.em)}>
                <i aria-hidden="true" />
                {t(c.nome)}
              </button>
            </li>
          ))}
        </ol>
        <div className="flex gap-6">
          <button type="button" className="ferramenta" onClick={alternar}>
            {t(tocando ? UI.pausar : UI.reproduzir)}
          </button>
          <button type="button" className="ferramenta" onClick={telaCheia}>
            {t(MOVIMENTO.telaCheia)}
          </button>
        </div>
      </div>
    </div>
  );
}

const assinarBoneco = (f: () => void) => {
  addEventListener("titania-boneco", f);
  return () => removeEventListener("titania-boneco", f);
};

/** O boneco R6 que toca as animações do jogo. A cena 3D o desenha no retângulo `data-boneco`. */
export function Animacoes({ children }: { children?: ReactNode }) {
  const { t, calmo, nivelAtual } = usePreferencias();
  const [i, setI] = useState(0);
  /** null = segue a preferência do sistema: toca, ou fica parado com menos movimento. */
  const [pedido, setPedido] = useState<boolean | null>(null);
  const tocando = pedido ?? !calmo;
  const falhou = useSyncExternalStore(assinarBoneco, () => estado.bonecoFalhou, () => false);
  const comFotos = nivelAtual === "estatica" || falhou;
  const a = MOVIMENTO.animacoes[i]!;

  useEffect(() => {
    estado.boneco = { nome: a.id, tocando };
  }, [a.id, tocando]);
  useEffect(
    () => () => {
      estado.boneco = null;
    },
    [],
  );

  return (
    <div className="animacoes">
      <div className="animacoes-topo">{children}</div>
      <div className="animacoes-palco" data-boneco data-arraste={comFotos ? undefined : ""} role="img" aria-label={t(a.alt)}>
        {comFotos && <img src={`/animacoes/${a.id}.webp`} alt="" width={1200} height={1200} loading="lazy" decoding="async" />}
      </div>
      <div className="animacoes-pe">
        <div aria-live="polite">
          <h3 className="t3">{t(a.nome)}</h3>
          <p className="guia mt-3 min-h-[4.3em] max-w-[34rem] text-cinza">{t(a.texto)}</p>
        </div>
        <div role="group" aria-label={t(MOVIMENTO.escolha)} className="mt-5 flex flex-wrap gap-2.5">
          {MOVIMENTO.animacoes.map((x, k) => (
            <button key={x.id} type="button" className="escolha" aria-pressed={k === i} onClick={() => setI(k)}>
              {t(x.curto)}
            </button>
          ))}
        </div>
        {!comFotos && (
          <div className="mt-4 flex flex-wrap items-center gap-x-6">
            <button type="button" className="ferramenta" onClick={() => setPedido(!tocando)}>
              {t(tocando ? UI.pausar : UI.reproduzir)}
            </button>
            {([-1, 1] as const).map((lado) => (
              <button key={lado} type="button" className="ferramenta" aria-label={t(lado < 0 ? MOVIMENTO.girarEsquerda : MOVIMENTO.girarDireita)} onClick={() => void (estado.giro.vy += lado * 2.6)}>
                <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" style={lado > 0 ? { transform: "scaleX(-1)" } : undefined}>
                  <path d="M4 10a6.5 6.5 0 1 1 2.2 4.9M4 4.6V10h5.4" />
                </svg>
              </button>
            ))}
            <p className="miudo">{t(MOVIMENTO.dica)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Seção da página inicial: a entrada do jogo e as animações. */
export function Movimento() {
  const { t, idioma } = usePreferencias();
  const jogo = acharProjeto("eb-da-nata")!;
  const animacoes = acharProjeto("animacoes-r6")!;
  return (
    <section id="movimento">
      <div className="pt-[clamp(6rem,18vh,11rem)] pb-[clamp(3rem,10vh,7rem)]" data-pose="leitura">
        <div className="faixa mb-[clamp(2rem,6vh,4rem)] grid gap-6 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:gap-[6vw]">
          <Titulo as="h2" className="t1">
            {t(MOVIMENTO.filmeTitulo)}
          </Titulo>
          <div>
            <p className="guia max-w-[34rem]">{t(MOVIMENTO.filmeTexto)}</p>
            <LinkCorte href={caminhoProjeto(idioma, jogo.slug)} className="elo mt-5 inline-block py-1 font-semibold">
              {t(ESPECIALIDADES.verProjeto)}
              <span className="sr-only">: {t(jogo.nome)}</span>
            </LinkCorte>
          </div>
        </div>
        <Filme filme={jogo.filme!} />
      </div>
      <div className="faixa" data-pose="aparelhos">
        <Animacoes>
          <Titulo as="h2" className="t2">
            {t(MOVIMENTO.animacoesTitulo)}
          </Titulo>
          <p className="guia mt-6 max-w-[34rem]">{t(MOVIMENTO.animacoesTexto)}</p>
          <LinkCorte href={caminhoProjeto(idioma, animacoes.slug)} className="elo mt-5 inline-block py-1 font-semibold">
            {t(ESPECIALIDADES.verProjeto)}
            <span className="sr-only">: {t(animacoes.nome)}</span>
          </LinkCorte>
        </Animacoes>
      </div>
    </section>
  );
}
