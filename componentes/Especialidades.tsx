"use client";

import { acharProjeto } from "@/conteudo/projetos";
import { caminhoProjeto } from "@/conteudo/site";
import { ARTES, ESPECIALIDADES } from "@/conteudo/textos";
import { Comparador } from "./Comparador";
import { SimboloPlano } from "./Marca";
import { Imagem, Video } from "./Midia";
import { Cadeia, Comandos, MesmaTela, Portao } from "./Portao";
import { usePreferencias } from "./Preferencias";
import { Titulo } from "./Titulo";
import { LinkCorte } from "./Transicao";

type Chave = keyof typeof ESPECIALIDADES.itens;

/** Lugar reservado para uma peça do símbolo: a cena 3D encaixa a peça aqui. */
function Encaixe({ peca }: { peca: number }) {
  return (
    <div className="encaixe" data-peca={peca} aria-hidden="true">
      <SimboloPlano unica={peca} />
    </div>
  );
}

function Cabeca({ chave, peca, ao = "lado" }: { chave: Chave; peca: number; ao?: "lado" | "cima" | "direita" }) {
  const { t, idioma } = usePreferencias();
  const e = ESPECIALIDADES.itens[chave];
  const forma = { lado: "md:grid-cols-[auto_1fr] md:items-end", cima: "", direita: "md:grid-cols-[1fr_auto] md:items-end" }[ao];
  return (
    <div className={`grid gap-6 md:gap-10 ${forma}`}>
      {ao !== "direita" && <Encaixe peca={peca} />}
      <div>
        <Titulo as="h3" className="t2">
          {t(e.titulo)}
        </Titulo>
        <p className="guia mt-5 max-w-[38rem]">{t(e.texto)}</p>
        <LinkCorte href={caminhoProjeto(idioma, e.projeto)} className="elo mt-5 inline-block py-1 font-semibold">
          {t(ESPECIALIDADES.verProjeto)}
          <span className="sr-only">: {t(acharProjeto(e.projeto)!.nome)}</span>
        </LinkCorte>
      </div>
      {ao === "direita" && <Encaixe peca={peca} />}
    </div>
  );
}

export function Especialidades() {
  const { t } = usePreferencias();
  const patio = acharProjeto("patio-de-formaturas")!.comparacoes![0]!;
  const imp = acharProjeto("imp-store")!.videos!;
  const eb = acharProjeto("site-eb-da-nata")!.videos!;

  return (
    <section id="especialidades">
      <div className="faixa grid min-h-[100svh] content-end pb-[14vh] pt-28 lg:content-center lg:pb-0" data-pose="abre">
        <div className="max-w-[34rem] lg:max-w-[44%]">
          <Titulo as="h2" className="t2">
            {t(ESPECIALIDADES.titulo)}
          </Titulo>
          <p className="guia mt-6">{t(ESPECIALIDADES.texto)}</p>
        </div>
      </div>

      <div data-pose="pecas">
        <div className="cena-esp grid gap-14">
          <Cabeca chave="roblox" peca={0} />
          <Portao />
        </div>

        <div className="cena-esp px-0! grid gap-12">
          <div className="faixa">
            <Cabeca chave="construcao" peca={1} ao="direita" />
          </div>
          <div className="pl-[calc(var(--margem)*0.5)]">
            <Comparador dados={patio} proporcao="1277 / 700" />
          </div>
        </div>

        <div className="cena-esp grid gap-12 lg:grid-cols-[0.62fr_1fr] lg:items-center lg:gap-[5vw]">
          <Cabeca chave="interfaces" peca={2} ao="cima" />
          <MesmaTela />
        </div>

        <div className="cena-esp grid gap-14">
          <Cabeca chave="design" peca={3} />
          <div className="artes">
            {ARTES.map((a, i) => (
              <figure key={a.arquivo}>
                <div className={i < 2 ? "" : "moldura"}>
                  <Imagem arquivo={a.arquivo} alt={a.alt} tamanhos="(min-width: 768px) 50vw, 100vw" className="h-auto w-full bg-transparent!" />
                </div>
                <figcaption className="miudo mt-3">{t(a.nome)}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="cena-esp grid gap-14">
          <Cabeca chave="discord" peca={4} ao="direita" />
          <Comandos comPainel />
        </div>

        <div className="cena-esp grid gap-14">
          <Cabeca chave="web" peca={5} />
          <div className="grid items-end gap-6 md:grid-cols-[1fr_0.3fr] md:gap-10 lg:pr-[8vw]">
            <Video video={imp[0]!} />
            <Video video={eb[1]!} className="mx-auto max-w-[15rem] md:mb-[-4rem] md:max-w-none" />
          </div>
        </div>

        <div className="cena-esp grid gap-14">
          <Cabeca chave="automacao" peca={6} ao="direita" />
          <Cadeia />
        </div>
      </div>
    </section>
  );
}
