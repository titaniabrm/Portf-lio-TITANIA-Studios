/**
 * Fotografa o boneco R6 na própria cena 3D.
 *
 *   npm run dev            (em outra janela)
 *   node ferramentas/fotografar-animacoes.mjs
 *   npm run midias
 *
 * Saída: public/animacoes/<nome>.webp, para quem usa o site sem 3D, e as capas do projeto
 * em originais/arte/animacoes-r6.png e animacoes-r6-em-pe.png.
 */
import { chromium } from "playwright";
import path from "node:path";
import sharp from "sharp";

const RAIZ = path.resolve(import.meta.dirname, "..");
const NOMES = ["acordar", "banco", "chao", "cafe", "atendente", "arma"];
const navegador = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu"] });

/** Abre a página inicial só com a cena, e o boneco ocupando `lugar` da janela. */
async function abrir(w, h, lugar) {
  const pagina = await (await navegador.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })).newPage();
  await pagina.addInitScript(() => localStorage.setItem("titania-qualidade", "alta"));
  await pagina.goto("http://localhost:3210/", { waitUntil: "load" });
  await pagina.waitForSelector('html[data-palco="on"]');
  await pagina.evaluate(() => {
    const e = document.querySelector(".animacoes").getBoundingClientRect();
    scrollTo({ top: e.top + scrollY, behavior: "instant" });
  });
  await pagina.addStyleTag({ content: `body * { visibility: hidden !important; } .palco { visibility: visible !important; } .galeria-tela { display: none !important; } .animacoes-palco { position: fixed !important; ${lugar}; height: auto !important; }` });
  await pagina.waitForTimeout(2500);
  return pagina;
}

const escolher = async (pagina, i) => {
  await pagina.evaluate((k) => document.querySelectorAll(".animacoes .escolha")[k].click(), i);
  await pagina.waitForTimeout(700);
};

try {
  await Promise.all([
    (async () => {
      const p = await abrir(1200, 1200, "inset: 4%");
      for (const [i, nome] of NOMES.entries()) {
        await escolher(p, i);
        await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(path.join(RAIZ, "public/animacoes", `${nome}.webp`));
      }
    })(),
    (async () => {
      const p = await abrir(1920, 1200, "inset: 2% 0 12% 34%");
      await escolher(p, NOMES.indexOf("acordar"));
      await p.screenshot({ path: path.join(RAIZ, "originais/arte/animacoes-r6.png") });
    })(),
    (async () => {
      const p = await abrir(1080, 1920, "inset: 8% 0 34% 0");
      await escolher(p, NOMES.indexOf("cafe"));
      await p.screenshot({ path: path.join(RAIZ, "originais/arte/animacoes-r6-em-pe.png") });
    })(),
  ]);
  console.log("Fotos prontas.");
} finally {
  await navegador.close();
}
