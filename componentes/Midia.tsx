"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { conjunto, dadosDaMidia, urlDaMidia } from "@/conteudo/midia";
import { UI } from "@/conteudo/textos";
import type { Imagem as DadosImagem, Texto, Video as DadosVideo } from "@/conteudo/tipos";
import { estado } from "@/palco/coreografia";
import { usePreferencias } from "./Preferencias";
import { travarRolagem } from "./Rolagem";

/** Imagem responsiva em AVIF e WebP. `tamanhos` segue o atributo sizes do HTML. */
export function Imagem({ arquivo, alt, tamanhos = "100vw", prioridade = false, className, emPe }: { arquivo: string; alt: Texto | null; tamanhos?: string; prioridade?: boolean; className?: string; emPe?: string }) {
  const { t } = usePreferencias();
  const m = dadosDaMidia(arquivo);
  return (
    <picture>
      {emPe && <source media="(max-width: 767px)" type="image/avif" srcSet={conjunto(emPe, "avif")} sizes="100vw" />}
      <source type="image/avif" srcSet={conjunto(arquivo, "avif")} sizes={tamanhos} />
      <source type="image/webp" srcSet={conjunto(arquivo, "webp")} sizes={tamanhos} />
      <img
        className={className}
        src={urlDaMidia(arquivo, 960)}
        width={m.w}
        height={m.h}
        alt={alt ? t(alt) : ""}
        loading={prioridade ? "eager" : "lazy"}
        fetchPriority={prioridade ? "high" : "auto"}
        decoding="async"
        draggable={false}
        style={{ backgroundColor: m.cor }}
      />
    </picture>
  );
}

interface Galeria {
  abrir: (i: number) => void;
}
const ContextoGaleria = createContext<Galeria | null>(null);

/** Agrupa imagens que podem ser vistas em tela cheia, com setas do teclado. */
export function GaleriaAmpliavel({ imagens, children }: { imagens: DadosImagem[]; children: ReactNode }) {
  const { t } = usePreferencias();
  const [atual, setAtual] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const segurar = (sim: boolean) => {
    travarRolagem(sim);
    estado.pausada = sim;
  };
  // Sair da página com a janela aberta (botão Voltar) não pode deixar a rolagem presa.
  useEffect(() => () => segurar(false), []);
  const abrir = useCallback((i: number) => {
    setAtual(i);
    segurar(true);
    ref.current?.showModal();
  }, []);
  const valor = useMemo(() => ({ abrir }), [abrir]);
  const mover = (d: number) => setAtual((i) => (i === null ? i : (i + d + imagens.length) % imagens.length));
  const im = atual === null ? null : imagens[atual];

  return (
    <ContextoGaleria.Provider value={valor}>
      {children}
      <dialog
        ref={ref}
        className="lightbox"
        aria-label={t(UI.telaCheia)}
        data-lenis-prevent
        onClose={() => {
          setAtual(null);
          segurar(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        }}
      >
        <div className="flex items-center justify-between px-[var(--margem)] py-3">
          <span className="miudo" aria-live="polite">
            {atual !== null && t(UI.imagemDe).replace("{a}", String(atual + 1)).replace("{b}", String(imagens.length))}
          </span>
          <button type="button" className="ferramenta px-2" onClick={() => ref.current?.close()}>
            {t(UI.fechar)}
          </button>
        </div>
        <div className="min-h-0 px-[var(--margem)]">{im && <Imagem key={im.arquivo} arquivo={im.arquivo} alt={im.alt} prioridade />}</div>
        <div className="flex items-center justify-between gap-6 px-[var(--margem)] py-4">
          <p className="miudo max-w-[60ch]">{im && (im.legenda ? t(im.legenda) : t(im.alt))}</p>
          {imagens.length > 1 && (
            <div className="flex gap-2">
              <button type="button" className="escolha" onClick={() => mover(-1)}>
                {t(UI.anterior)}
              </button>
              <button type="button" className="escolha" onClick={() => mover(1)}>
                {t(UI.proxima)}
              </button>
            </div>
          )}
        </div>
      </dialog>
    </ContextoGaleria.Provider>
  );
}

export function Ampliavel({ imagem, indice, tamanhos, proporcao }: { imagem: DadosImagem; indice: number; tamanhos?: string; proporcao?: string }) {
  const { t } = usePreferencias();
  const g = useContext(ContextoGaleria);
  return (
    <figure>
      <button type="button" className="ampliar moldura" style={{ aspectRatio: proporcao }} onClick={() => g?.abrir(indice)} aria-label={`${t(UI.telaCheia)}: ${t(imagem.alt)}`}>
        <Imagem arquivo={imagem.arquivo} alt={null} tamanhos={tamanhos} />
      </button>
      <figcaption className="miudo mt-3 flex flex-wrap justify-between gap-x-6">
        <span className="text-branco">{t(imagem.legenda ?? imagem.alt)}</span>
        <span>{t(UI.origem[imagem.origem])}</span>
      </figcaption>
    </figure>
  );
}

/** Vídeo mudo que só carrega e toca quando aparece, com botão de pausa. Com menos movimento, espera o clique. */
export function Video({ video, className }: { video: DadosVideo; className?: string }) {
  const { t, calmo } = usePreferencias();
  const ref = useRef<HTMLVideoElement>(null);
  const [tocando, setTocando] = useState(false);
  const pausado = useRef(false);
  const m = dadosDaMidia(video.arquivo);

  useEffect(() => {
    const v = ref.current;
    if (!v || calmo) return;
    const o = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && !pausado.current) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    o.observe(v);
    return () => o.disconnect();
  }, [calmo]);

  return (
    <div className={`moldura ${className ?? ""}`} style={{ aspectRatio: `${m.w} / ${m.h}` }}>
      <video ref={ref} src={`/m/${m.id}.mp4`} poster={`/m/${m.id}.webp`} width={m.w} height={m.h} muted loop playsInline preload="none" aria-label={t(video.titulo)} onPlay={() => setTocando(true)} onPause={() => setTocando(false)} />
      <button
        type="button"
        className="ferramenta absolute bottom-0 right-0 bg-preto/85 px-4 text-[0.9rem]"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          pausado.current = !v.paused;
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
      >
        {t(tocando ? UI.pausar : UI.reproduzir)}
      </button>
    </div>
  );
}
