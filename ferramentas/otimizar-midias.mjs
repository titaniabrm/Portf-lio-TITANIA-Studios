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
const LARGURAS = [480, 960, 1600, 2560];
const PERFIL_MIDIA = "hd-v2";

/** Recortes cirúrgicos de artefatos de captura (os arquivos originais permanecem intactos). */
const RECORTES = {
  "discord/comandos-1": { left: 0, top: 0, width: 534, height: 416 },
};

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
const filmes = new Map();
for (const p of PROJETOS) {
  for (const i of [p.capa, ...p.galeria, ...(p.comparacoes ?? []).flatMap((c) => [c.antes, c.depois])]) imagens.add(i.arquivo);
  if (p.capaEmPe) imagens.add(p.capaEmPe);
  for (const t of Object.values(p.telas ?? {})) imagens.add(t);
  for (const v of p.videos ?? []) videos.set(v.arquivo, v.formato);
  if (p.filme) {
    videos.set(p.filme.arquivo, "cinema");
    filmes.set(p.filme.arquivo, p.filme);
  }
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
  const id = `${nomeLimpo(arquivo)}-${curto(Buffer.concat([bruto, Buffer.from(JSON.stringify(recorte ?? 0) + PERFIL_MIDIA)]))}`;
  const larguras = [...new Set([...LARGURAS.filter((l) => l < width), Math.min(width, 3840)])];
  for (const l of larguras) {
    const qAvif = l <= 960 ? 68 : 74;
    const qWebp = l <= 960 ? 84 : 89;
    for (const [ext, op] of [
      ["avif", { quality: qAvif, effort: 5, chromaSubsampling: l >= 1600 ? "4:4:4" : "4:2:0" }],
      ["webp", { quality: qWebp, smartSubsample: true, effort: 5 }],
    ]) {
      const nome = `${id}-${l}.${ext}`;
      usados.add(nome);
      const destino = path.join(SAIDA, nome);
      if (!existsSync(destino)) await base().resize({ width: l, withoutEnlargement: true, kernel: sharp.kernel.lanczos3 })[ext](op).toFile(destino);
    }
  }
  const { dominant: d } = await base().resize(64).stats();
  indice[arquivo] = { id, w: width, h: height, larguras, cor: `#${[d.r, d.g, d.b].map((v) => v.toString(16).padStart(2, "0")).join("")}` };
}

async function fazerVideo([arquivo, formato]) {
  const origem = await achar(arquivo, ["mp4", "mov", "webm"]);
  if (!origem) return faltando.push(arquivo);
  // O corte dos capítulos faz parte do vídeo gerado: mudou, muda o nome.
  const id = `${nomeLimpo(arquivo)}-${curto(Buffer.concat([await readFile(origem), Buffer.from((formato === "cinema" ? JSON.stringify(filmes.get(arquivo).capitulos) : "") + PERFIL_MIDIA)]))}`;
  const largura = { movel: 640, desktop: 1600, cinema: 1888 }[formato];
  const cinema = formato === "cinema";
  const filme = filmes.get(arquivo);
  const mp4 = path.join(SAIDA, `${id}.mp4`);
  const capa = path.join(SAIDA, `${id}.webp`);
  usados.add(`${id}.mp4`).add(`${id}.webp`);
  // No filme, quadros-chave próximos deixam o salto entre capítulos imediato.
  const saltos = cinema ? ["-g", "45", "-force_key_frames", filme.capitulos.map((c) => c.em).join(",")] : [];
  const codificar = (l, crf, destino) => {
    const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-i", origem, "-an", "-vf", `scale=${l}:-2:flags=lanczos`, "-c:v", "libx264", "-crf", String(crf), "-preset", "slow", ...saltos, "-profile:v", "high", "-pix_fmt", "yuv420p", "-movflags", "+faststart", destino], { encoding: "utf8" });
    if (r.error || r.status !== 0) throw new Error(r.error?.message || r.stderr || "Falha ao codificar vídeo com ffmpeg.");
  };
  if (!existsSync(mp4)) codificar(largura, cinema ? 24 : 23, mp4);
  if (cinema) {
    const menor = path.join(SAIDA, `${id}-m.mp4`);
    usados.add(`${id}-m.mp4`);
    if (!existsSync(menor)) codificar(960, 26, menor);
  }
  const instante = cinema ? String(Math.min(9.3, Math.max(0, (filme?.duracao ?? 9.3) * 0.25))) : "0";
  const cap = spawnSync("ffmpeg", ["-loglevel", "error", "-ss", instante, "-i", mp4, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], { maxBuffer: 64e6 });
  if (cap.error || cap.status !== 0 || !cap.stdout?.length) throw new Error(cap.error?.message || cap.stderr?.toString() || "Falha ao extrair capa do vídeo.");
  const quadro = cap.stdout;
  const meta = await sharp(quadro).metadata();
  if (!existsSync(capa)) await sharp(quadro).webp({ quality: 86, smartSubsample: true }).toFile(capa);
  indice[arquivo] = { id, w: meta.width, h: meta.height, video: true, ...(cinema && { movel: true }) };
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
