import type { Metadata, Viewport } from "next";
import { Hubot_Sans, Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Abertura, DECIDIR_ABERTURA } from "@/componentes/Abertura";
import { Cabecalho } from "@/componentes/Casca";
import { Cursor } from "@/componentes/Cursor";
import { Preferencias } from "@/componentes/Preferencias";
import { Rolagem } from "@/componentes/Rolagem";
import { Transicao } from "@/componentes/Transicao";
import { URL_DO_SITE } from "@/conteudo/site";
import { META, NOME_MARCA } from "@/conteudo/textos";
import { Palco } from "@/palco/Palco";
import { PularConteudo } from "@/componentes/PularConteudo";
import "./globals.css";

const titulo = Hubot_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--fonte-titulo", display: "swap" });
const texto = Mona_Sans({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(URL_DO_SITE),
  title: { default: META.titulo.pt, template: `%s | ${NOME_MARCA}` },
  description: META.descricao.pt,
  applicationName: NOME_MARCA,
  authors: [{ name: NOME_MARCA }],
  creator: NOME_MARCA,
};

export const viewport: Viewport = { themeColor: "#030305", colorScheme: "dark", width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DECIDIR_ABERTURA }} />
        <noscript>
          <style>{`.abertura,.abertura-cortina{display:none!important}html{overflow:auto!important}`}</style>
        </noscript>
      </head>
      <body>
        <Preferencias>
          <PularConteudo />
          <div className="fundo-estatico" aria-hidden="true" />
          <Palco />
          <Rolagem />
          <Transicao>
            <Cabecalho />
            {children}
            <Abertura />
          </Transicao>
          <Cursor />
        </Preferencias>
      </body>
    </html>
  );
}
