/** Contratos do conteúdo. Para editar o portfólio, mexa só em projetos.ts, textos.ts e site.ts. */

export type Idioma = "pt" | "en";

/** Texto nos dois idiomas. O TypeScript recusa o build se faltar um deles. */
export interface Texto {
  pt: string;
  en: string;
}

export const CATEGORIAS = [
  "roblox",
  "sistemas",
  "construcoes",
  "interfaces",
  "design",
  "websites",
  "discord",
  "automacoes",
] as const;

export type Categoria = (typeof CATEGORIAS)[number];

/** "no-ar": público agora. "em-testes": pronto, em validação. "concluido": entregue. "em-obra": ainda em produção. */
export type Status = "no-ar" | "em-testes" | "concluido" | "em-obra";

/** `arquivo` é o caminho dentro de originais/, sem extensão (ex.: "roblox/fotos/patio-frente"). */
export interface Imagem {
  arquivo: string;
  alt: Texto;
  legenda?: Texto;
  /** Diz de onde vem a imagem: tela do jogo, projeto no Blender, site no ar ou Discord. */
  origem: "jogo" | "projeto" | "site" | "discord";
}

export interface Video {
  arquivo: string;
  titulo: Texto;
  formato: "desktop" | "movel";
}

export interface Comparacao {
  antes: Imagem;
  depois: Imagem;
  rotulos: [Texto, Texto];
  legenda: Texto;
}

/** Capturas usadas como tela dos aparelhos 3D. */
export interface Telas {
  notebook: string;
  celular: string;
  monitor?: string;
}

/** Vídeo longo em formato de cinema, dividido em capítulos (tempos em segundos). */
export interface Filme {
  arquivo: string;
  titulo: Texto;
  duracao: number;
  capitulos: { em: number; nome: Texto }[];
}

export type Demonstracao = "portao" | "interface" | "comandos" | "cadeia" | "animacoes";

export interface Projeto {
  /** Vira a URL: /projetos/<slug> e /en/projects/<slug>. */
  slug: string;
  ordem: number;
  destaque: boolean;
  status: Status;
  categorias: Categoria[];
  nome: Texto;
  /** Uma linha: o que é. */
  tipo: Texto;
  resumo: Texto;
  descricao: Texto;
  participacao: Texto;
  problema: Texto;
  solucao: Texto;
  funcionalidades: Texto[];
  tecnologias: string[];
  capa: Imagem;
  /** Captura em pé usada como capa no celular, quando a deitada perderia o sentido. */
  capaEmPe?: string;
  galeria: Imagem[];
  videos?: Video[];
  filme?: Filme;
  comparacoes?: Comparacao[];
  telas?: Telas;
  demonstracao?: Demonstracao;
  /** Modelo que gira na página: nome do GLB em public/modelos/, com descrição para leitores de tela. */
  modelo3d?: { arquivo: string; alt: Texto };
  link?: { url: string; rotulo: Texto };
  creditos?: Texto[];
}
