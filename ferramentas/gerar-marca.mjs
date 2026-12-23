/**
 * Gera os arquivos da marca a partir de conteudo/marca.json (e da cena 3D em execução):
 *   public/marca/simbolo.svg, simbolo-branco.svg, simbolo-preto.svg, logo.svg
 *   public/marca/icone-192.png, icone-512.png, app/icon.svg, app/apple-icon.png, app/favicon.ico
 *   public/marca/simbolo-parado.webp (T renderizado) e compartilhar.jpg (Open Graph)
 *   public/marca/reflexos.webp (luz do estúdio já calculada)
 * Precisa de "npm run dev" ligado (porta 3210, ou outra em PORTA) para as três últimas.
 *
 *   npm run marca
 */
import { chromium } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const RAIZ = path.resolve(import.meta.dirname, "..");
const M = path.join(RAIZ, "public", "marca");
await mkdir(M, { recursive: true });
const marca = JSON.parse(await readFile(path.join(RAIZ, "conteudo", "marca.json"), "utf8"));
const { largura: L, altura: A } = marca;
const ordem = [...marca.pecas].sort((a, b) => a.ordem - b.ordem);
const pol = (cor) => ordem.map((p) => `<polygon fill="${cor ?? p.cor}" points="${p.pontos.map((q) => q.join(",")).join(" ")}"/>`).join("");
const svg = (cor) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" role="img" aria-label="TITANIA Studios">${pol(cor)}</svg>\n`;
await writeFile(path.join(M, "simbolo.svg"), svg());
await writeFile(path.join(M, "simbolo-branco.svg"), svg("#F5F5F7"));
await writeFile(path.join(M, "simbolo-preto.svg"), svg("#030305"));

const lado = Math.max(L, A) * 1.5;
const icone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}"><rect width="${lado}" height="${lado}" fill="#030305"/><g transform="translate(${(lado - L) / 2} ${(lado - A) / 2})">${pol()}</g></svg>\n`;
await writeFile(path.join(RAIZ, "app", "icon.svg"), icone);
const png = (n) => sharp(Buffer.from(icone), { density: 300 }).resize(n, n).png().toBuffer();
await writeFile(path.join(M, "icone-192.png"), await png(192));
await writeFile(path.join(M, "icone-512.png"), await png(512));
await writeFile(path.join(RAIZ, "app", "apple-icon.png"), await png(180));
// ICO com PNGs de 16, 32 e 48 px.
const partes = await Promise.all([16, 32, 48].map(async (n) => [n, await png(n)]));
const cab = Buffer.alloc(6 + 16 * partes.length);
cab.writeUInt16LE(1, 2);
cab.writeUInt16LE(partes.length, 4);
let pos = cab.length;
partes.forEach(([n, b], i) => {
  const o = 6 + i * 16;
  cab.writeUInt8(n, o);
  cab.writeUInt8(n, o + 1);
  cab.writeUInt16LE(1, o + 4);
  cab.writeUInt16LE(32, o + 6);
  cab.writeUInt32LE(b.length, o + 8);
  cab.writeUInt32LE(pos, o + 12);
  pos += b.length;
});
await writeFile(path.join(RAIZ, "app", "favicon.ico"), Buffer.concat([cab, ...partes.map((p) => p[1])]));

const PORTA = process.env.PORTA ?? "3210";
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
// Reflexos do estúdio de luz, calculados uma vez.
{
  const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem("titania-qualidade", "alta"));
  // Na primeira vez o arquivo ainda não existe: a cena desiste do 3D, mas o cálculo continua disponível.
  await p.route("**/marca/reflexos.webp", (r) => r.abort());
  await p.goto(`http://localhost:${PORTA}/`, { waitUntil: "load" });
  await p.waitForFunction(() => window.__lerReflexos, null, { timeout: 20000 });
  const { largura: l, altura: a, lado, niveis, dados } = await p.evaluate(() => window.__lerReflexos(window.__cena.renderer));
  const meio = (h) => { const e = (h >> 10) & 31, f = h & 1023; return e === 0 ? f * 2 ** -24 : (1 + f / 1024) * 2 ** (e - 15); };
  // Curva de quarta potência até 16: poucos erros nos claros, nenhum degrau visível nos escuros.
  const px = Buffer.alloc(l * a * 3);
  for (let i = 0; i < l * a; i++) for (let k = 0; k < 3; k++) px[i * 3 + k] = Math.round(255 * (Math.min(16, meio(dados[i * 4 + k])) / 16) ** 0.25);
  await sharp(px, { raw: { width: l, height: a, channels: 3 } }).webp({ quality: 90, smartSubsample: true, effort: 6 }).toFile(path.join(M, "reflexos.webp"));
  console.log(`reflexos: faces de ${lado} px em ${niveis} níveis`);
  await p.close();
}
async function foto(w, h, pose, comTexto) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.addInitScript(() => {
    sessionStorage.setItem("titania-abertura", "1");
    localStorage.setItem("titania-qualidade", "alta");
  });
  await p.goto(`http://localhost:${PORTA}/`, { waitUntil: "load" });
  await p.waitForFunction(() => document.documentElement.dataset.palco === "on", null, { timeout: 20000 });
  await p.evaluate(([pose, comTexto]) => {
    const c = window.__cena;
    window.__estado.calmo = false;
    if (!comTexto) {
      c.fundo.visible = false;
      c.lascas.objeto.visible = false;
      c.feixes.objeto.scale.setScalar(0);
    }
    Object.assign(c, { medir() {} });
    const quadro = c.quadro;
    c.quadro = () => { Object.assign(c.pose, pose); quadro(); };
    document.querySelectorAll("#conteudo,.rodape,.cabecalho,.capitulos,.rastro,.abertura,nextjs-portal").forEach((e) => (e.style.display = "none"));
    if (comTexto) {
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;left:64px;bottom:58px;z-index:5;font-family:var(--fonte-titulo);color:#f5f5f7;line-height:1";
      d.innerHTML = '<div style="font-size:92px;font-weight:840;font-stretch:125%;letter-spacing:-.02em">TITANIA</div><div style="font-size:44px;font-weight:360;color:#c6a8ff;margin-top:10px">Studios</div>';
      document.body.append(d);
    }
  }, [pose, comTexto]);
  await p.waitForTimeout(1500);
  const r = await p.screenshot({ type: "png" });
  await p.close();
  return r;
}
const base = { z: 0, rz: 0, separacao: 0, moldura: 0, luz: 1, apagar: 0 };
// Fundo preto vira transparência: o canal mais forte define a opacidade, e a cor é corrigida por ela.
const { data, info } = await sharp(await foto(1200, 1200, { ...base, x: 0, y: 0, escala: 1.42, rx: 0.1, ry: -0.42, feixes: 0 }, false)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const forte = Math.max(data[i], data[i + 1], data[i + 2]);
  const a = Math.min(1, Math.max(0, (forte - 7) / 90));
  for (let k = 0; k < 3; k++) data[i + k] = a > 0 ? Math.min(255, data[i + k] / Math.max(a, forte / 255)) : 0;
  data[i + 3] = Math.round(a * 255);
}
await sharp(data, { raw: info }).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(M, "simbolo-parado.webp"));
await sharp(await foto(1200, 630, { ...base, x: 0.46, y: 0, escala: 1.42, rx: 0.1, ry: -0.42, feixes: 0.5 }, true)).jpeg({ quality: 88 }).toFile(path.join(M, "compartilhar.jpg"));
await b.close();
console.log(`marca gerada (${marca.oficial ? "OFICIAL" : "PROVISÓRIA"}), ${marca.pecas.length} peças`);
