/**
 * Lê conteudo/projetos.ts, acha cada arquivo em originais/ e gera as versões leves:
 *   imagens → public/m/<nome>-<resumo>-<largura>.avif e .webp
 *   vídeos  → public/m/<nome>-<resumo>.mp4 (H.264, início rápido) + capa .webp
 * O índice fica em conteudo/midias.json. Os originais nunca são alterados.
 *
 *   npm run midias
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { PROJETOS } from "../conteudo/projetos.ts";
import { EXTRAS } from "../conteudo/textos.ts";

const RAIZ = path.resolve(import.meta.dirname, "..");
const ORIGENS = path.join(RAIZ, "originais");
const SAIDA = path.join(RAIZ, "public", "m");
const INDICE = path.join(RAIZ, "conteudo", "midias.json");
const LARGURAS = [480, 960, 1600];

/** Recortes que tiram o contador de FPS e a carteira das fotos feitas no Studio. */
const RECORTES = {};

const curto = (b) => createHash("sha1").update(b).digest("hex").slice(0, 8);
const nomeLimpo = (a) => a.replace(/^(roblox|capturas)\//, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase();

async function achar(arquivo, exts) {
  for (const e of exts) {
    const p = path.join(ORIGENS, `${arquivo}.${e}`);
    if (existsSync(p)) return p;
  }
  return null;
}

const imagens = new Set(EXTRAS);
const videos = new Map();
for (const p of PROJETOS) {
  for (const i of [p.capa, ...p.galeria, ...(p.comparacoes ?? []).flatMap((c) => [c.antes, c.depois])]) imagens.add(i.arquivo);
  if (p.capaEmPe) imagens.add(p.capaEmPe);
  for (const t of Object.values(p.telas ?? {})) imagens.add(t);
  for (const v of p.videos ?? []) videos.set(v.arquivo, v.formato);
}

// Numa cópia do repositório sem os originais, seguir adiante apagaria todas as imagens do site.
if (!existsSync(ORIGENS)) {
  console.error("A pasta originais/ não está aqui. Nada foi alterado em public/m/.");
  process.exit(1);
}

await mkdir(SAIDA, { recursive: true });
const indice = {};
const usados = new Set();
const faltando = [];

async function fazerImagem(arquivo) {
  const origem = await achar(arquivo, ["png", "jpg", "jpeg", "webp"]);
  if (!origem) return faltando.push(arquivo);
  const bruto = await readFile(origem);
  const recorte = RECORTES[arquivo];
  const base = () => (recorte ? sharp(bruto).extract(recorte) : sharp(bruto));
  const { width, height } = recorte ?? (await sharp(bruto).metadata());
  const id = `${nomeLimpo(arquivo)}-${curto(Buffer.concat([bruto, Buffer.from(JSON.stringify(recorte ?? 0))]))}`;
  const larguras = [...new Set([...LARGURAS.filter((l) => l < width), Math.min(width, 1920)])];
  for (const l of larguras) {
    for (const [ext, op] of [["avif", { quality: 58, effort: 4 }], ["webp", { quality: 80 }]]) {
      const nome = `${id}-${l}.${ext}`;
      usados.add(nome);
      const destino = path.join(SAIDA, nome);
      if (!existsSync(destino)) await base().resize({ width: l, withoutEnlargement: true })[ext](op).toFile(destino);
    }
  }
  const { dominant: d } = await base().resize(64).stats();
  indice[arquivo] = { id, w: width, h: height, larguras, cor: `#${[d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, "0")).join("")}` };
}

async function fazerVideo([arquivo, formato]) {
  const origem = await achar(arquivo, ["mp4", "mov", "webm"]);
  if (!origem) return faltando.push(arquivo);
  const id = `${nomeLimpo(arquivo)}-${curto(await readFile(origem))}`;
  const largura = formato === "movel" ? 480 : 1280;
  const mp4 = path.join(SAIDA, `${id}.mp4`);
  const capa = path.join(SAIDA, `${id}.webp`);
  usados.add(`${id}.mp4`).add(`${id}.webp`);
  if (!existsSync(mp4)) {
    const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", origem, "-an", "-vf", `scale=${largura}:-2:flags=lanczos`, "-c:v", "libx264", "-crf", "27", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
  }
  const quadro = spawnSync("ffmpeg", ["-loglevel", "error", "-i", mp4, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 64e6 }).stdout;
  const meta = await sharp(quadro).metadata();
  if (!existsSync(capa)) await sharp(quadro).webp({ quality: 74 }).toFile(capa);
  indice[arquivo] = { id, w: meta.width, h: meta.height, video: true };
}

const fila = [...imagens];
await Promise.all(Array.from({ length: 4 }, async () => { while (fila.length) await fazerImagem(fila.shift()); }));
for (const v of videos) await fazerVideo(v);

for (const f of await readdir(SAIDA)) if (!usados.has(f)) await rm(path.join(SAIDA, f));
await writeFile(INDICE, `${JSON.stringify(Object.fromEntries(Object.entries(indice).sort()), null, 1)}\n`);
console.log(`${Object.keys(indice).length} mídias, ${usados.size} arquivos em public/m`);
if (faltando.length) {
  console.log(`FALTANDO em originais/:\n  ${faltando.join("\n  ")}`);
  process.exitCode = 1;
}
