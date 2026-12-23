/** Rola a página inteira e aponta em que seção cada quadro lento aconteceu: node ferramentas/travadas.mjs 1920x1080 media [rota] */
import { chromium } from "playwright";
const [w, h] = (process.argv[2] ?? "1920x1080").split("x").map(Number);
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: w, height: h } });
await p.addInitScript((q) => { sessionStorage.setItem("titania-abertura", "1"); localStorage.setItem("titania-qualidade", q); window.__lt = []; new PerformanceObserver((x) => x.getEntries().forEach((e) => window.__lt.push([e.startTime, e.duration]))).observe({ type: "longtask", buffered: true }); }, process.argv[3] ?? "media");
await p.goto(`http://localhost:${process.env.PORTA ?? 3210}${process.argv[4] ?? "/"}`, { waitUntil: "load" });
await p.waitForFunction(() => ["on", "off"].includes(document.documentElement.dataset.palco));
await p.waitForTimeout(1500);
const s = await p.context().newCDPSession(p);
await s.send("Profiler.enable");
await s.send("Profiler.start");
const r = await p.evaluate(async () => {
  const ruins = [], ms = 9000, t0 = performance.now(), total = document.documentElement.scrollHeight - innerHeight;
  let ant = t0, n = 0;
  await new Promise((ok) => { const f = (t) => { n++; if (t - ant > 45) ruins.push({ quando: Math.round(ant), ms: Math.round(t - ant), y: Math.round(scrollY), onde: (document.elementFromPoint(innerWidth / 3, innerHeight / 2)?.closest("section,[data-pose],nav,footer,header") ?? {}).id || document.elementFromPoint(innerWidth / 3, innerHeight / 2)?.closest("[class]")?.className?.slice?.(0, 50) }); ant = t; scrollTo({ top: total * Math.min(1, (t - t0) / ms), behavior: "instant" }); if (t - t0 < ms) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
  return { n, ruins, js: window.__lt.filter((x) => x[0] > t0).map((x) => x.map(Math.round)), agora: performance.now() };
});
const { profile } = await s.send("Profiler.stop");
console.log(`${r.n} quadros em 9 s; quadros lentos:`, JSON.stringify(r.ruins));
console.log("tarefas de JS longas:", JSON.stringify(r.js));
const nos = new Map(profile.nodes.map((n) => [n.id, n]));
const soma = {};
profile.samples.forEach((id, i) => { const c = nos.get(id).callFrame; const k = `${c.functionName || "(anônima)"} ${c.url.split("/").pop()}:${c.lineNumber}:${c.columnNumber}`; soma[k] = (soma[k] ?? 0) + profile.timeDeltas[i] / 1000; });
console.log(Object.entries(soma).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${v.toFixed(0)} ms ${k}`).join("\n"));
await b.close();
