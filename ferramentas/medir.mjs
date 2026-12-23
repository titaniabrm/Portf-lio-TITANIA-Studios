/**
 * Mede a versão de produção:
 *   node ferramentas/medir.mjs lighthouse / mobile        nota do Lighthouse (Chrome com GPU)
 *   node ferramentas/medir.mjs fps 1920x1080 media        quadros por segundo rolando a página
 *   node ferramentas/medir.mjs memoria                    vazamento ao trocar de rota
 *   node ferramentas/medir.mjs resposta                   demora ao toque com CPU lenta
 *   node ferramentas/medir.mjs peso                       bytes da primeira visita
 * Porta em PORTA (padrão 3210).
 */
import { chromium } from "playwright";

const U = `http://localhost:${process.env.PORTA ?? 3210}`;
const [, , que, a, c] = process.argv;
const GPU = ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"];
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

async function pagina(rota, w, h, q, op = {}) {
  const b = await chromium.launch({ channel: "chrome", headless: true, args: [...GPU, ...(op.args ?? [])] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await ctx.addInitScript((q) => {
    sessionStorage.setItem("titania-abertura", "1");
    if (q) localStorage.setItem("titania-qualidade", q);
  }, q);
  const p = await ctx.newPage();
  await p.goto(U + rota, { waitUntil: "load" });
  await p.waitForFunction(() => ["on", "off"].includes(document.documentElement.dataset.palco), null, { timeout: 20000 });
  return { b, p, ctx };
}

if (que === "lighthouse") {
  const { default: lighthouse } = await import("lighthouse");
  const { launch } = await import("chrome-launcher");
  const chrome = await launch({ chromeFlags: ["--headless=new", ...GPU] });
  const desktop = c === "desktop";
  const r = await lighthouse(U + (a ?? "/"), {
    port: chrome.port,
    output: "json",
    logLevel: "error",
    formFactor: desktop ? "desktop" : "mobile",
    screenEmulation: desktop ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false } : undefined,
    throttling: desktop ? { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 } : undefined,
  });
  const l = r.lhr;
  const n = (k) => Math.round((l.categories[k]?.score ?? 0) * 100);
  const m = (k) => l.audits[k]?.displayValue ?? "-";
  console.log(`${a} ${desktop ? "desktop" : "celular"}: desempenho ${n("performance")}, acessibilidade ${n("accessibility")}, práticas ${n("best-practices")}, SEO ${n("seo")}`);
  console.log(`  FCP ${m("first-contentful-paint")} | LCP ${m("largest-contentful-paint")} | TBT ${m("total-blocking-time")} | CLS ${m("cumulative-layout-shift")} | SI ${m("speed-index")}`);
  for (const x of Object.values(l.audits)) if (x.score !== null && x.score < 0.9 && x.scoreDisplayMode !== "informative" && x.scoreDisplayMode !== "notApplicable") console.log(`   - ${x.id}: ${x.displayValue ?? ""} ${(x.details?.items ?? []).slice(0, 2).map((i) => i.node?.selector ?? i.url ?? i.description ?? "").join(" ; ").slice(0, 180)}`);
  await chrome.kill();
} else if (que === "fps") {
  const [w, h] = a.split("x").map(Number);
  // Sem limite de vsync: mede a folga real da cena.
  const { b, p } = await pagina(c === "projeto" ? "/projetos/imp-store" : "/", w, h, c === "projeto" ? "media" : c, { args: ["--disable-gpu-vsync", "--disable-frame-rate-limit"] });
  await pausa(1500);
  const r = await p.evaluate(async () => {
    const t = [];
    const fim = performance.now() + 9000;
    const total = document.documentElement.scrollHeight - innerHeight;
    const t0 = performance.now();
    let ant = t0;
    await new Promise((ok) => {
      const f = (n) => {
        t.push(n - ant);
        ant = n;
        scrollTo({ top: total * Math.min(1, (n - t0) / 9000), behavior: "instant" });
        if (n < fim) requestAnimationFrame(f);
        else ok();
      };
      requestAnimationFrame(f);
    });
    t.sort((x, y) => x - y);
    return { media: t.reduce((x, y) => x + y, 0) / t.length, p95: t[Math.floor(t.length * 0.95)], p99: t[Math.floor(t.length * 0.99)], pior: t.at(-1), n: t.length };
  });
  console.log(`${a} ${c}: média ${(1000 / r.media).toFixed(0)} fps (${r.media.toFixed(1)} ms), 95% abaixo de ${r.p95.toFixed(1)} ms, 99% abaixo de ${r.p99.toFixed(1)} ms, pior ${r.pior.toFixed(0)} ms`);
  await b.close();
} else if (que === "memoria") {
  const { b, p, ctx } = await pagina("/", 1440, 900, "media");
  const cdp = await ctx.newCDPSession(p);
  const medir = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    await pausa(300);
    const { metrics } = await cdp.send("Performance.getMetrics").catch(() => ({ metrics: [] }));
    const g = (n) => metrics.find((m) => m.name === n)?.value ?? 0;
    return { heap: g("JSHeapUsedSize") / 1e6, nos: g("Nodes"), ouvintes: g("JSEventListeners") };
  };
  await cdp.send("Performance.enable");
  await pausa(1500);
  const linhas = [];
  for (let i = 0; i < 6; i++) {
    linhas.push(await medir());
    await p.evaluate(() => document.querySelectorAll(".item")[4].click());
    await p.waitForURL("**/projetos/**");
    await pausa(1300);
    await p.goBack();
    await p.waitForURL(`${U}/`);
    await pausa(1300);
  }
  linhas.push(await medir());
  linhas.forEach((l, i) => console.log(`volta ${i}: ${l.heap.toFixed(1)} MB, ${l.nos} nós, ${l.ouvintes} ouvintes`));
  await b.close();
} else if (que === "resposta") {
  // Tempo entre o toque e o próximo quadro, com a CPU quatro vezes mais lenta (referência para o INP).
  const { b, p, ctx } = await pagina("/", 412, 850, "baixa");
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.evaluate(() => { window.__ev = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => e.interactionId && window.__ev.push([e.name, Math.round(e.duration)]))).observe({ type: "event", durationThreshold: 16, buffered: true }); });
  const tocar = async (nome, l) => { await l.scrollIntoViewIfNeeded(); await pausa(500); await p.evaluate(() => (window.__ev = [])); await l.click(); await pausa(700); const v = await p.evaluate(() => Math.max(0, ...window.__ev.map((e) => e[1]))); console.log(`${String(v).padStart(4)} ms  ${nome}`); };
  await tocar("ferramenta da lista (1º toque da visita)", p.locator(".ferramentas-lista button").nth(5));
  await tocar("ferramenta da lista (2º toque)", p.locator(".ferramentas-lista button").nth(2));
  await tocar("portão: 3º Sargento", p.getByRole("button", { name: "3º Sargento" }));
  await tocar("aparelho: Celular", p.getByRole("button", { name: "Celular", exact: true }));
  await tocar("comando do bot", p.locator(".comandos button").nth(3));
  await tocar("filtro da galeria", p.locator(".galeria").getByRole("button", { name: "Websites" }));
  await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await pausa(900);
  await tocar("abrir o menu", p.getByRole("button", { name: "Menu" }));
  await b.close();
} else if (que === "peso") {
  const b = await chromium.launch({ channel: "chrome", headless: true, args: GPU });
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Network.enable");
    const tipos = {};
    const tipo = new Map();
    cdp.on("Network.responseReceived", (e) => tipo.set(e.requestId, e.type));
    cdp.on("Network.loadingFinished", (e) => { const t = tipo.get(e.requestId) ?? "?"; tipos[t] = (tipos[t] ?? 0) + e.encodedDataLength; });
    await p.goto(U + "/", { waitUntil: "load" });
    await pausa(6000);
    console.log(`${w}px:`, Object.entries(tipos).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`).join(", "), "| total", (Object.values(tipos).reduce((x, y) => x + y, 0) / 1024).toFixed(0), "KB");
    await p.close();
  }
  await b.close();
}
