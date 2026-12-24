/**
 * Grava uma navegação curta e real pelos sites (somente leitura).
 *
 *   node ferramentas/gravar-sites.mjs eb desktop
 *   node ferramentas/gravar-sites.mjs imp movel
 *
 * Usa o screencast do Chrome (quadros com horário real) e monta um MP4 a 30 fps.
 */
import { chromium } from "playwright";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const RAIZ = path.resolve(import.meta.dirname, "..", "originais", "capturas");
const [, , nomeSite, formato] = process.argv;
const FORMATOS = { desktop: [1440, 900, 1.5], movel: [390, 844, 2] };
const SITES = {
  eb: { url: "https://eb-da-nata-site.vercel.app/", pessoas: /alto comando|últimos a se alistar/i, destino: "login" },
  imp: { url: "https://imp-store.vercel.app/", pessoas: /quem já comprou/i, destino: "loja" },
};
if (!SITES[nomeSite] || !FORMATOS[formato]) {
  console.error("uso: gravar-sites.mjs <eb|imp> <desktop|movel>");
  process.exit(1);
}
const site = SITES[nomeSite];
const [width, height, dpr] = FORMATOS[formato];
const movel = formato === "movel";
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

const navegador = await chromium.launch({ channel: "chrome", headless: true });
const ctx = await navegador.newContext({
  viewport: { width, height },
  deviceScaleFactor: dpr,
  isMobile: movel,
  hasTouch: movel,
  locale: "pt-BR",
  colorScheme: "dark",
});
const page = await ctx.newPage();
await page.goto(site.url, { waitUntil: "load" });
await pausa(1500);
for (const nome of [/^pular/i, /recusar opcionais/i]) {
  const b = page.getByRole("button", { name: nome }).first();
  if (await b.isVisible().catch(() => false)) await b.click({ timeout: 2500 }).catch(() => {});
}
await pausa(3500);
await page.evaluate((fonte) => {
  const re = new RegExp(fonte, "i");
  for (const s of document.querySelectorAll("section")) if (re.test(s.textContent ?? "")) {
    const titulo = [...s.querySelectorAll("h1,h2,h3,p,span")].some((e) => e.children.length <= 2 && re.test(e.textContent ?? "") && (e.textContent ?? "").length < 60);
    if (titulo) s.style.display = "none";
  }
}, site.pessoas.source);
await page.evaluate(() => scrollTo(0, 0));
await pausa(500);

const tmp = path.join(os.tmpdir(), `titania-${nomeSite}-${formato}-${process.pid}`);
await mkdir(tmp, { recursive: true });
const cdp = await ctx.newCDPSession(page);
const quadros = [];
const gravacoes = [];
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  const nome = `${String(quadros.length).padStart(5, "0")}.jpg`;
  quadros.push({ nome, t: metadata.timestamp });
  gravacoes.push(writeFile(path.join(tmp, nome), Buffer.from(data, "base64")));
  cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: width * dpr, maxHeight: height * dpr, everyNthFrame: 1 });

/** Rolagem com aceleração e freio, como a de uma pessoa. */
const rolar = (alvo, ms) =>
  page.evaluate(
    ([alvo, ms]) =>
      new Promise((fim) => {
        document.documentElement.style.scrollBehavior = "auto";
        const de = scrollY;
        const ate = Math.min(alvo, document.body.scrollHeight - innerHeight);
        const t0 = performance.now();
        const passo = (t) => {
          const k = Math.min(1, (t - t0) / ms);
          const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
          scrollTo(0, de + (ate - de) * e);
          if (k < 1) requestAnimationFrame(passo);
          else fim();
        };
        requestAnimationFrame(passo);
      }),
    [alvo, ms],
  );

await pausa(1100);
await rolar(height * 0.95, 1500);
await pausa(700);
await rolar(height * 1.95, 1500);
await pausa(700);
await rolar(height * 2.9, 1500);
await pausa(600);
if (movel) {
  await rolar(0, 900);
  const menu = page.getByRole("button", { name: /menu/i }).first();
  if (await menu.isVisible().catch(() => false)) {
    await menu.click().catch(() => {});
    await pausa(1400);
    await page.screenshot({ path: path.join(RAIZ, nomeSite, "movel", "390x844", "80-menu.png") });
  }
}
await page.goto(site.url + site.destino, { waitUntil: "load" }).catch(() => {});
await pausa(1900);
await cdp.send("Page.stopScreencast");
await Promise.all(gravacoes);
await navegador.close();

const lista = quadros
  .map((q, i) => `file '${q.nome}'\nduration ${Math.max(0.001, (quadros[i + 1]?.t ?? q.t + 0.3) - q.t).toFixed(4)}`)
  .join("\n");
await writeFile(path.join(tmp, "lista.txt"), `${lista}\nfile '${quadros.at(-1).nome}'\n`);
const saida = path.join(RAIZ, nomeSite, `navegacao-${formato}.mp4`);
const r = spawnSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "lista.txt", "-vf", `fps=30,scale=${width * dpr}:${height * dpr}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-crf", "16", "-preset", "fast", saida],
  { cwd: tmp, encoding: "utf8" },
);
await rm(tmp, { recursive: true, force: true });
const dur = quadros.at(-1).t - quadros[0].t;
console.log(`${nomeSite} ${formato}: ${quadros.length} quadros em ${dur.toFixed(1)} s (${(quadros.length / dur).toFixed(0)} fps) ${r.stderr || "ok"}`);
