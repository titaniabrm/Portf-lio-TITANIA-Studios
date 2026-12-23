/**
 * Capa do projeto Bot do Discord: a barra dos comandos vira a lâmina diagonal da marca
 * e os comandos se escalonam nela. Os nomes saem da própria página, então a capa nunca
 * mostra um comando que não existe.
 *
 *   npm run dev            (em outra janela)
 *   node ferramentas/gerar-capa-bot.mjs
 *   npm run midias
 */
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FORMATOS = [
  { nome: "bot-comandos", w: 1920, h: 1200, corpo: 124, passo: 139, topo: 50, base: 420, alto: 850, folga: 62, lamina: 150 },
  { nome: "bot-comandos-em-pe", w: 1080, h: 1920, corpo: 108, passo: 128, topo: 250, base: -150, alto: 330, folga: 40, lamina: 128 },
];

const navegador = await chromium.launch();
try {
  for (const f of FORMATOS) {
    const pagina = await navegador.newPage({ viewport: { width: f.w, height: f.h }, reducedMotion: "reduce" });
    await pagina.goto("http://localhost:3210/projetos/bot-do-discord", { waitUntil: "load" });
    const nomes = await pagina.locator(".comandos button").allTextContents();
    if (nomes.length === 0) throw new Error("A página do bot não listou nenhum comando.");
    await pagina.evaluate(({ f, nomes }) => {
      // Borda esquerda da lâmina na altura y: desce da direita para a esquerda, como uma barra.
      const borda = (y) => f.alto + ((f.base - f.alto) * y) / f.h;
      const face = (de, ate, cor) => `<polygon points="${borda(0) + de},0 ${borda(0) + ate},0 ${borda(f.h) + ate},${f.h} ${borda(f.h) + de},${f.h}" fill="${cor}"/>`;
      const linhas = nomes.map((n, i) => {
        const y = f.topo + f.corpo * 0.74 + i * f.passo;
        const aceso = n === "/promover";
        return `<text x="${borda(y - f.corpo * 0.36) + f.lamina + f.folga}" y="${y}" fill="${aceso ? "#f5f5f7" : "#4b4468"}">${n.replace("/", "")}</text>`;
      });
      const capa = document.createElement("div");
      capa.id = "capa-gerada";
      capa.style.cssText = `position:fixed;inset:0;z-index:99999;background:#0a0a0f`;
      capa.innerHTML = `<svg width="${f.w}" height="${f.h}" viewBox="0 0 ${f.w} ${f.h}" style="display:block">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c000ff"/><stop offset=".45" stop-color="#8b00ff"/><stop offset="1" stop-color="#3700ff"/></linearGradient>
          <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6500ff"/><stop offset=".6" stop-color="#3700ff"/><stop offset="1" stop-color="#1c0080"/></linearGradient>
        </defs>
        ${face(0, f.lamina * 0.64, "url(#g1)")}${face(f.lamina * 0.64, f.lamina, "url(#g2)")}
        <g style="font-family:var(--font-titulo);font-size:${f.corpo}px;font-weight:780;font-stretch:125%;letter-spacing:-0.032em">${linhas.join("")}</g>
      </svg>`;
      document.body.append(capa);
    }, { f, nomes });
    await pagina.evaluate(() => document.fonts.ready);
    const destino = path.join(RAIZ, "originais/arte", `${f.nome}.png`);
    await pagina.locator("#capa-gerada").screenshot({ path: destino });
    console.log(`${f.nome}: ${nomes.length} comandos`);
    await pagina.close();
  }
} finally {
  await navegador.close();
}
