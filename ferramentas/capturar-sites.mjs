/**
 * Captura os sites reais (somente leitura: abre páginas públicas, rola e fotografa).
 *
 *   node ferramentas/capturar-sites.mjs eb  desktop
 *   node ferramentas/capturar-sites.mjs imp movel
 *
 * Privacidade: seções com nomes, avatares e avaliações de pessoas reais são
 * retiradas ANTES da foto. Nada é enviado, comprado ou preenchido.
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const RAIZ = path.resolve(import.meta.dirname, "..", "originais", "capturas");

const TAMANHOS = {
  desktop: [
    ["2560x1440", 2560, 1440, 1.5, false],
    ["1920x1080", 1920, 1080, 2, false],
    ["1440x900", 1440, 900, 2, false],
  ],
  tablet: [
    ["1024x1366", 1024, 1366, 2, true],
    ["768x1024", 768, 1024, 2, true],
  ],
  movel: [
    ["430x932", 430, 932, 3, true],
    ["390x844", 390, 844, 3, true],
    ["360x800", 360, 800, 3, true],
  ],
};

const SITES = {
  eb: {
    url: "https://eb-da-nata-site.vercel.app/",
    /** Seções cuja lista mostra pessoas reais. */
    pessoas: ["O alto comando", "Últimos a se alistar", "Quem responde pela tropa", "Quem chegou por último"],
    secoes: ["Do alistamento ao comando", "O que a tropa ganha", "O que vale no quadro"],
    paginas: [["login", "login"]],
  },
  imp: {
    url: "https://imp-store.vercel.app/",
    pessoas: ["Quem já comprou"],
    secoes: ["Por que IMP Store?", "Como funciona", "Dúvidas frequentes"],
    paginas: [["loja", "loja"]],
  },
};

const [, , nomeSite, grupo] = process.argv;
const site = SITES[nomeSite];
if (!site || !TAMANHOS[grupo]) {
  console.error("uso: capturar-sites.mjs <eb|imp> <desktop|tablet|movel>");
  process.exit(1);
}

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function assentar(page) {
  await page.evaluate(() => document.fonts.ready.then(() => 0));
  await page
    .waitForFunction(
      () => [...document.images].filter((i) => i.getBoundingClientRect().top < innerHeight * 1.5).every((i) => i.complete),
      null,
      { timeout: 6000 },
    )
    .catch(() => {});
  await pausa(700);
}

/** Dispensa a abertura do EB ("Pular") e o aviso de cookies (sempre a opção mais restritiva). */
async function dispensar(page) {
  for (const nome of [/^pular/i, /recusar opcionais/i]) {
    const b = page.getByRole("button", { name: nome }).first();
    if (await b.isVisible().catch(() => false)) await b.click({ timeout: 2500 }).catch(() => {});
  }
}

async function protegerPessoas(page) {
  return page.evaluate((titulos) => {
    const norm = (t) => t.toLowerCase().replace(/\s+/g, " ").trim();
    let n = 0;
    for (const t of titulos) {
      const alvo = [...document.querySelectorAll("h1,h2,h3,p,span,div")].find(
        (e) => e.children.length <= 2 && norm(e.textContent ?? "") === norm(t),
      );
      const sec = alvo?.closest("section");
      if (sec && sec.style.display !== "none") {
        sec.style.display = "none";
        n++;
      }
    }
    return n;
  }, site.pessoas);
}

const navegador = await chromium.launch({ channel: "chrome", headless: true });
const inicio = Date.now();

async function capturar([rotulo, width, height, dpr, toque]) {
  const dir = path.join(RAIZ, nomeSite, grupo, rotulo);
  await mkdir(dir, { recursive: true });
  const ctx = await navegador.newContext({
    viewport: { width, height },
    deviceScaleFactor: dpr,
    hasTouch: toque,
    isMobile: toque && width < 700,
    locale: "pt-BR",
    colorScheme: "dark",
  });
  const page = await ctx.newPage();
  const erros = [];
  page.on("response", (r) => r.status() >= 400 && erros.push(`${r.status()} ${new URL(r.url()).pathname}`));
  await page.goto(site.url, { waitUntil: "load", timeout: 30000 });
  await pausa(1500);
  await dispensar(page);
  await pausa(3200);
  await dispensar(page);
  await assentar(page);
  await page.screenshot({ path: path.join(dir, "01-inicio.png") });

  const protegidas = await protegerPessoas(page);
  // Rola tudo uma vez para disparar imagens preguiçosas e revelações.
  await page.evaluate(async () => {
    const passo = innerHeight * 0.6;
    for (let y = 0; y < document.body.scrollHeight; y += passo) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await assentar(page);
  let i = 2;
  for (const titulo of site.secoes) {
    const alvo = page.getByText(titulo, { exact: false }).first();
    if (!(await alvo.count())) continue;
    await alvo.evaluate((e) => {
      const sec = e.closest("section") ?? e;
      const r = sec.getBoundingClientRect();
      const nav = document.querySelector("header, nav")?.getBoundingClientRect().height ?? 0;
      // Centraliza seções que cabem na tela; se for maior, encosta logo abaixo do cabeçalho fixo.
      const topo = r.top + scrollY;
      const y = r.height < innerHeight - nav ? topo - Math.max(nav, (innerHeight - r.height) / 2) : topo - nav + 8;
      scrollTo({ top: Math.max(0, y), behavior: "instant" });
    });
    await pausa(950);
    await assentar(page);
    await page.screenshot({ path: path.join(dir, `${String(i++).padStart(2, "0")}-secao.png`) });
  }
  await page.evaluate(() => scrollTo(0, 0));
  await pausa(500);
  await page.screenshot({ path: path.join(dir, "90-pagina-completa.png"), fullPage: true });

  if (toque) {
    const menu = page.getByRole("button", { name: /menu/i }).first();
    if (await menu.isVisible().catch(() => false)) {
      await menu.click().catch(() => {});
      await pausa(900);
      await page.screenshot({ path: path.join(dir, "80-menu.png") });
    }
  }
  for (const [nome, rota] of site.paginas) {
    await page.goto(site.url + rota, { waitUntil: "load", timeout: 25000 }).catch(() => {});
    await pausa(2500);
    await dispensar(page);
    await assentar(page);
    if (nome === "loja") {
      await page.evaluate(() => scrollTo({ top: 120, behavior: "instant" }));
      await pausa(400);
    }
    await page.screenshot({ path: path.join(dir, `70-${nome}.png`) });
  }
  await ctx.close();
  return `${nomeSite} ${rotulo}: seções ocultadas ${protegidas}; respostas com erro: ${[...new Set(erros)].join(", ") || "nenhuma"}`;
}

const r = await Promise.allSettled(TAMANHOS[grupo].map(capturar));
for (const x of r) console.log(x.status === "fulfilled" ? x.value : `FALHOU ${x.reason?.message?.split("\n")[0]}`);
await navegador.close();
console.log(`${((Date.now() - inicio) / 1000).toFixed(1)} s`);
