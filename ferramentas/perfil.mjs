/** Mostra as tarefas longas do carregamento e as funções que mais ocupam a CPU: node ferramentas/perfil.mjs [lentidão] [largura] */
import { chromium } from "playwright";
const lento = Number(process.argv[2] ?? 4);
const l = Number(process.argv[3] ?? 412);
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const c = await b.newContext({ viewport: { width: l, height: 850 }, isMobile: l < 900, hasTouch: l < 900 });
await c.addInitScript(() => {
  window.__t = [];
  new PerformanceObserver((x) => x.getEntries().forEach((e) => window.__t.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true });
});
const p = await c.newPage();
const s = await c.newCDPSession(p);
await s.send("Emulation.setCPUThrottlingRate", { rate: lento });
await s.send("Profiler.enable");
await s.send("Profiler.setSamplingInterval", { interval: 400 });
await s.send("Profiler.start");
await p.goto(`http://localhost:${process.env.PORTA ?? 3210}/`, { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 9000));
const { profile } = await s.send("Profiler.stop");
const t = await p.evaluate(() => window.__t);
console.log("tarefas longas (início, duração ms):", t.map((x) => x.join("+")).join("  "));
console.log("TBT aproximado:", t.reduce((a, [, d]) => a + Math.max(0, d - 50), 0), "ms");
const nos = new Map(profile.nodes.map((n) => [n.id, n]));
const pai = new Map();
for (const n of profile.nodes) for (const f of n.children ?? []) pai.set(f, n.id);
const propria = {};
const total = {};
profile.samples.forEach((id, i) => {
  const dt = (profile.timeDeltas[i] ?? 0) / 1000;
  const nome = (n) => `${n.callFrame.functionName || "(anônima)"} ${n.callFrame.url.split("/").pop().slice(0, 16)}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`;
  propria[nome(nos.get(id))] = (propria[nome(nos.get(id))] ?? 0) + dt;
  const vistos = new Set();
  for (let k = id; k; k = pai.get(k)) { const x = nome(nos.get(k)); if (!vistos.has(x)) { vistos.add(x); total[x] = (total[x] ?? 0) + dt; } }
});
const top = (o, n) => Object.entries(o).filter(([k]) => !/^\((idle|program|root)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, n).map(([k, v]) => `${v.toFixed(0).padStart(6)} ms  ${k}`).join("\n");
// Por tarefa longa: o que rodou dentro dela, com um trecho do código para reconhecer a função.
const origem = await p.evaluate(() => performance.timeOrigin);
const { result } = await s.send("Runtime.evaluate", { expression: "performance.now()" });
void origem;
const fimPagina = result.value;
const duracao = (profile.endTime - profile.startTime) / 1000;
const codigo = new Map();
async function trecho(cf) {
  if (!cf.url.startsWith("http")) return "";
  if (!codigo.has(cf.url)) codigo.set(cf.url, (await (await fetch(cf.url)).text()).split("\n"));
  return (codigo.get(cf.url)[cf.lineNumber] ?? "").slice(Math.max(0, cf.columnNumber - 12), cf.columnNumber + 60);
}
if (process.argv[4] === "tarefas") {
  for (const [ini, dur] of t.filter((x) => x[1] > 120)) {
    let rel = duracao - fimPagina; // início da página dentro do perfil
    let relogio = 0;
    const soma = new Map();
    profile.samples.forEach((id, i) => {
      relogio += (profile.timeDeltas[i] ?? 0) / 1000;
      const na = relogio - rel;
      if (na < ini || na > ini + dur) return;
      const vistos = new Set();
      for (let k = id; k; k = pai.get(k)) if (!vistos.has(k)) { vistos.add(k); soma.set(k, (soma.get(k) ?? 0) + (profile.timeDeltas[i] ?? 0) / 1000); }
    });
    console.log(`\n--- tarefa ${ini} ms, dura ${dur} ms`);
    const porFuncao = new Map();
    for (const [k, v] of soma) { const cf = nos.get(k).callFrame; if (/^\(/.test(cf.functionName) && !cf.url) continue; const n = `${cf.url}:${cf.lineNumber}:${cf.columnNumber}`; const a = porFuncao.get(n) ?? [0, cf]; a[0] = Math.max(a[0], v); porFuncao.set(n, a); }
    for (const [v, cf] of [...porFuncao.values()].sort((a, b) => b[0] - a[0]).slice(0, 16)) console.log(`${v.toFixed(0).padStart(5)} ms ${cf.functionName || "(anônima)"}  ${(await trecho(cf)).replace(/\s+/g, " ")}`);
  }
  await b.close();
  process.exit();
}
console.log("própria:\n" + top(propria, 14));
console.log("acumulada:\n" + top(total, 26));
await b.close();
