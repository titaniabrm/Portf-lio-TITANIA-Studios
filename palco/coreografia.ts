/**
 * A ponte entre a página e a cena 3D.
 *
 * O DOM só marca elementos; a cena lê as marcas e decide o movimento:
 *   data-pose="capa"      a seção pede esta pose do símbolo
 *   data-peca="2"         a peça 2 se encaixa neste retângulo
 *   data-tela             a tela 3D da galeria ocupa este retângulo
 *   data-aparelhos        os aparelhos 3D ocupam este retângulo
 *   data-modelo           um modelo GLB do projeto aparece neste retângulo
 *   data-boneco           o boneco R6 que toca as animações do jogo fica neste retângulo
 *   data-arraste          arrastar aqui gira o objeto que estiver em cena
 */

import type { NomeAnimacao } from "./boneco";

export interface Pose {
  /** Posição em fração da meia-tela: -1 esquerda, 1 direita; 1 topo, -1 base. */
  x: number;
  y: number;
  z: number;
  escala: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0 montado, 1 totalmente separado. */
  separacao: number;
  /** 0 a 1: peças viram a moldura da tela da galeria. */
  moldura: number;
  /** Intensidade geral da luz. */
  luz: number;
  feixes: number;
  /** 0 a 1: escurece as peças que não estão em uso, para o texto mandar. */
  apagar: number;
}

const base: Pose = { x: 0, y: 0, z: 0, escala: 1, rx: 0, ry: 0, rz: 0, separacao: 0, moldura: 0, luz: 1, feixes: 0.25, apagar: 0 };

type NomePose = "capa" | "sobre" | "processo" | "ferramentas" | "abre" | "pecas" | "galeria" | "fim" | "projeto" | "leitura" | "aparelhos" | "proximo" | "perdida";

const POSES: Record<NomePose, { mesa: Partial<Pose>; movel?: Partial<Pose> }> = {
  capa: { mesa: { x: 0.47, y: 0.0, escala: 1.38, ry: -0.42, rx: 0.1, feixes: 0.5 }, movel: { x: 0.1, y: 0.4, escala: 0.86, ry: -0.4, rx: 0.08 } },
  sobre: { mesa: { x: -0.62, y: 0, escala: 1.3, ry: 0.95, rx: -0.06, rz: 0.04 }, movel: { x: 0.62, y: 0.62, escala: 0.55, ry: 0.9, luz: 0.8 } },
  processo: { mesa: { x: 1.12, y: 0.1, escala: 1.15, ry: -1.1, separacao: 0.12, luz: 0.55, feixes: 0.1, apagar: 0.35 }, movel: { x: 1.3, y: 0.3, escala: 0.6, luz: 0.4 } },
  ferramentas: { mesa: { x: 0.72, y: 0.02, escala: 0.95, ry: -0.75, rx: 0.2, separacao: 0.2 }, movel: { x: 0.3, y: -0.62, escala: 0.5, ry: -0.75, separacao: 0.2 } },
  abre: { mesa: { x: 0.42, y: 0, escala: 1.15, ry: -0.5, rx: 0.16, separacao: 0.55, feixes: 0.4 }, movel: { x: 0.1, y: 0.35, escala: 0.62, separacao: 0.5 } },
  pecas: { mesa: { x: 0, y: 0, z: -6, escala: 3, ry: -0.35, rx: 0.1, separacao: 1.1, luz: 0.8, feixes: 0.14, apagar: 0.965 }, movel: { x: 0, y: 0, z: -4, escala: 1.3, separacao: 1, luz: 0.8, apagar: 0.97 } },
  galeria: { mesa: { x: 0.4, y: 0, escala: 1, separacao: 0.6, moldura: 1, feixes: 0.15 }, movel: { x: 0, y: 1.6, escala: 0.6, separacao: 1, luz: 0.4 } },
  fim: { mesa: { x: 0, y: 0.2, escala: 1.25, ry: -0.35, rx: 0.06, feixes: 0.55 }, movel: { x: 0, y: 0.25, escala: 0.8, ry: -0.35 } },
  projeto: { mesa: { x: 0, y: 2.6, escala: 0.8, luz: 0.5, feixes: 0 } },
  leitura: { mesa: { x: 1.15, y: 0.25, z: -2, escala: 1.4, ry: -0.9, separacao: 0.75, luz: 0.6, feixes: 0.12, apagar: 0.94 }, movel: { x: 1.4, y: 0.6, z: -2, escala: 0.8, separacao: 0.8, luz: 0.5, apagar: 0.95 } },
  aparelhos: { mesa: { x: 0, y: 2.6, z: -2, escala: 1, separacao: 1, luz: 0.8, feixes: 0.3 } },
  proximo: { mesa: { x: 0.55, y: 0.05, escala: 1.15, ry: -0.6, rx: 0.08, feixes: 0.4 }, movel: { x: 0.15, y: -0.3, escala: 0.8, ry: -0.5 } },
  perdida: { mesa: { x: 0.36, y: 0, escala: 1.35, ry: -0.3, rx: 0.1, separacao: 0.8, feixes: 0.45 }, movel: { x: 0, y: 0.35, escala: 0.75, separacao: 0.7 } },
};

const CHAVES = Object.keys(base) as (keyof Pose)[];

function resolver(nome: string, movel: boolean): Pose {
  const p = POSES[nome as NomePose] ?? POSES.leitura;
  return { ...base, ...p.mesa, ...(movel ? p.movel : null) };
}

interface Marca {
  inicio: number;
  fim: number;
  pose: Pose;
}

/** Recados que os componentes deixam para a cena. */
export const estado = {
  /** 0 peças longe e apagadas, 1 símbolo montado. A abertura anima este valor. */
  montagem: 1,
  /** 1 durante a abertura (símbolo no centro, câmera perto); volta a 0 ao entrar na página. */
  centro: 0,
  /** Posição do ponteiro de -1 a 1. */
  ponteiro: { x: 0, y: 0, ativo: false },
  /** Giro por arraste, com inércia. */
  giro: { x: 0, y: 0, vx: 0, vy: 0, segurando: false },
  /** Imagem mostrada na tela 3D da galeria. */
  tela: null as string | null,
  /** Capturas dos aparelhos 3D da página de projeto. */
  aparelhos: null as { notebook: string; celular: string; monitor?: string } | null,
  /** Animação escolhida para o boneco R6. */
  boneco: null as { nome: NomeAnimacao; tocando: boolean } | null,
  /** Os arquivos do boneco não chegaram: a página mostra as fotos no lugar. */
  bonecoFalhou: false,
  /** Página 404: as peças podem ser puxadas uma a uma. */
  soltas: false,
  remontar: 0,
  /** Aumenta para pedir o reflexo que percorre o símbolo. */
  brilho: 0,
  /** Cresce quando algo muda fora da cena (textura que chega, por exemplo) e pede um novo quadro. */
  novidade: 0,
  /** Uma janela cobre a página: não há por que desenhar. */
  pausada: false,
  /** Menos movimento: sem flutuação nem reação ao ponteiro. */
  calmo: false,
};

let marcas: Marca[] = [];

/** Tela em pé: o símbolo ocupa exatamente o espaço livre entre o cabeçalho e o título. */
function caberAcima(secao: HTMLElement, pose: Pose): void {
  const titulo = secao.querySelector("h1");
  if (!titulo) return;
  const cabeca = 68;
  const livre = titulo.getBoundingClientRect().top - secao.getBoundingClientRect().top - cabeca - 14;
  const vh = innerHeight;
  // Medidas do símbolo com escala 1, já com a folga da rotação, em alturas de tela.
  const porAltura = livre / vh / 0.6;
  const porLargura = (innerWidth * 0.86) / vh / 0.52;
  pose.escala = Math.min(1.35, Math.max(0.34, Math.min(porAltura, porLargura)));
  pose.y = 1 - ((cabeca + livre / 2) / vh) * 2;
}

/** Mede as seções. Chamada ao montar, ao redimensionar e quando o conteúdo muda de altura. */
export function medirPoses(): void {
  const vh = innerHeight;
  const emPe = innerWidth / vh < 0.95;
  const movel = innerWidth < 900 || emPe;
  marcas = [...document.querySelectorAll<HTMLElement>("[data-pose]")]
    .map((el) => {
      const r = el.getBoundingClientRect();
      const topo = r.top + scrollY;
      const sobra = Math.max(0, r.height - vh);
      const inicio = sobra > 0 ? topo : topo + r.height / 2 - vh / 2;
      const pose = resolver(el.dataset.pose ?? "", movel);
      if (el.dataset.pose === "capa" && emPe) caberAcima(el, pose);
      return { inicio, fim: inicio + sobra, pose };
    })
    .sort((a, b) => a.inicio - b.inicio);
}

const suave = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);

/** Pose exata para uma posição de rolagem. A mesma posição sempre dá a mesma pose, subindo ou descendo. */
export function poseEm(y: number, saida: Pose): Pose {
  const primeira = marcas[0];
  if (!primeira) return Object.assign(saida, base);
  if (y <= primeira.fim) return Object.assign(saida, primeira.pose);
  for (let i = 1; i < marcas.length; i++) {
    const a = marcas[i - 1]!;
    const b = marcas[i]!;
    if (y < b.inicio) {
      const vao = Math.max(1, b.inicio - a.fim);
      const k = suave(Math.min(1, Math.max(0, (y - a.fim) / vao)));
      for (const c of CHAVES) saida[c] = a.pose[c] + (b.pose[c] - a.pose[c]) * k;
      return saida;
    }
    if (y <= b.fim) return Object.assign(saida, b.pose);
  }
  return Object.assign(saida, marcas[marcas.length - 1]!.pose);
}

export function novaPose(): Pose {
  return { ...base };
}

export function aproximar(atual: Pose, alvo: Pose, taxa: number, dt: number): void {
  const k = 1 - Math.exp(-taxa * dt);
  for (const c of CHAVES) atual[c] += (alvo[c] - atual[c]) * k;
}
