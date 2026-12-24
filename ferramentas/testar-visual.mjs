/**
 * Inspeção visual em navegador real, com a placa de vídeo ligada.
 *
 *   node ferramentas/testar-visual.mjs --rota / --larguras 1440,390 --alvos inicio,sobre
 *   node ferramentas/testar-visual.mjs --rota /projetos/imp-store --larguras 1440 --passos 6
 *
 * --alvos   ids de seção ou seletores CSS separados por vírgula
 * --passos  em vez de alvos, divide a página em N paradas
 * --abertura mostra a abertura em vez de pular
 * --sem3d   força a versão sem 3D
 * Saída: relatorio/<nome>/<largura>-<parada>.jpg, erros de console e estouro lateral.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

const { values: o } = parseArgs({
  options: {
    rota: { type: "string", default: "/" },
    larguras: { type: "string", default: "1440" },
    alvos: { type: "string", default: "" },
    passos: { type: "string", default: "0" },
    porta: { type: "string", default: "3210" },
    pasta: { type: "string", default: "relatorio/telas" },
    espera: { type: "string", default: "1500" },
    abertura: { type: "boolean", default: false },
    sem3d: { type: "boolean", default: false },
    calmo: { type: "boolean", default: false },
  },
});
const ALTURA = { 320: 640, 360: 800, 390: 844, 430: 932, 768: 1024, 1024: 1366, 1366: 768, 1440: 900, 1920: 1080, 2560: 1440, 3440: 1440, 3840: 2160 };
const nome = (o.rota.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "inicio") + (o.sem3d ? "-sem3d" : "");
const dir = path.resolve(import.meta.dirname, "..", o.pasta, nome);
await mkdir(dir, { recursive: true });
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
let falhas = 0;
for (const l of o.larguras.split(",").map(Number)) {
  const a = ALTURA[l] ?? 900;
  const toque = l < 900;
  const ctx = await b.newContext({ viewport: { width: l, height: a }, deviceScaleFactor: 1, hasTouch: toque, isMobile: toque, locale: "pt-BR", reducedMotion: o.calmo ? "reduce" : "no-preference" });
  await ctx.addInitScript(([abertura, sem3d]) => {
    if (!abertura) sessionStorage.setItem("titania-abertura", "1");
    if (sem3d) localStorage.setItem("titania-qualidade", "estatica");
  }, [o.abertura, o.sem3d]);
  const p = await ctx.newPage();
  const erros = [];
  p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && erros.push(m.text().slice(0, 220)));
  p.on("pageerror", (e) => erros.push(`EXCEÇÃO ${e.message.slice(0, 220)}`));
  p.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url()}`));
  await p.goto(`http://localhost:${o.porta}${o.rota}`, { waitUntil: "load", timeout: 45000 });
  if (o.abertura) {
    for (const [i, ms] of [700, 900, 900, 900, 900, 1200].entries()) {
      await pausa(ms);
      await p.screenshot({ path: path.join(dir, `${l}-abertura-${i}.jpg`), quality: 72, type: "jpeg" });
    }
  }
  await p.waitForFunction(() => ["on", "off"].includes(document.documentElement.dataset.palco ?? ""), null, { timeout: 20000 }).catch(() => erros.push("a cena não ficou pronta em 20 s"));
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  const n = Number(o.passos);
  const paradas = n ? Array.from({ length: n }, (_, i) => [`p${String(i).padStart(2, "0")}`, Math.round(((total - a) * i) / Math.max(1, n - 1))]) : (o.alvos || "inicio").split(",").map((x) => [x, null]);
  for (const [rotulo, y] of paradas) {
    const nomeArq = rotulo.replace(/[^a-z0-9]+/gi, "-");
    await p.evaluate(([y, s]) => {
      let alvo = y;
      if (alvo === null) {
        const [sel, mais] = s.split("+");
        const el = document.getElementById(sel) ?? document.querySelector(sel);
        alvo = el ? el.getBoundingClientRect().top + scrollY + Number(mais ?? 0) : 0;
      }
      scrollTo({ top: alvo, behavior: "instant" });
    }, [y, rotulo]);
    await pausa(Number(o.espera));
    await p.screenshot({ path: path.join(dir, `${l}-${nomeArq}.jpg`), quality: 74, type: "jpeg" });
  }
  const info = await p.evaluate(() => ({
    palco: document.documentElement.dataset.palco,
    estouro: document.documentElement.scrollWidth - innerWidth,
    culpados: [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 2 && !e.closest(".laminas,.processo-trilho,.menu-movel,.palco,.capitulos,.codigo,.moldura,svg"); }).slice(0, 4).map((e) => `${e.tagName}.${String(e.className).slice(0, 40)}`),
  }));
  if (erros.length || info.estouro > 0) falhas++;
  console.log(`${l}px palco=${info.palco} altura=${total} estouro=${info.estouro} ${info.culpados.join(" ")}${erros.length ? `\n   ${[...new Set(erros)].slice(0, 8).join("\n   ")}` : " sem erros"}`);
  await ctx.close();
}
await b.close();
process.exitCode = falhas ? 1 : 0;
