/**
 * Converte as animações R6 do jogo para a web e separa o fuzil da arena.
 *
 *   node ferramentas/preparar-animacoes.mjs [caminho/para/folha.glb]
 *
 * Entrada: originais/animacoes/<nome>.txt, calculadas pelos próprios módulos do jogo
 * (CamaAcordarEB, SentarEB, SentarChaoEB, ConsumoEB, CafeteriaEB, ArsenalArenaEB) a 20 quadros
 * por segundo. Cada linha traz sete blocos separados por ";": tronco, cabeça, braço direito,
 * braço esquerdo, perna direita, perna esquerda e o objeto na mão ("-" quando não há).
 * Cada bloco é posição (studs) e quaternion em relação à raiz do personagem, com -Z à frente.
 *
 * Saída: public/animacoes/r6.bin (Int16) e conteudo/animacoes.json (onde cada uma começa).
 */
import { spawnSync } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";

const RAIZ = path.resolve(import.meta.dirname, "..");
const POS = 4000;
const GIRO = 30000;
const FPS_ORIGEM = 20;
/** Movimentos lentos ficam com metade dos quadros: a curva entre eles é refeita no navegador. */
const LISTA = [
  { nome: "acordar", passo: 2 },
  { nome: "banco", passo: 2, volta: true },
  { nome: "chao", passo: 1, volta: true },
  { nome: "cafe", passo: 2, volta: true },
  { nome: "atendente", passo: 2 },
  { nome: "arma", passo: 1 },
];

const numeros = [];
const lista = {};
for (const { nome, passo, volta = false } of LISTA) {
  const [cabeca, ...linhas] = (await readFile(path.join(RAIZ, "originais/animacoes", `${nome}.txt`), "utf8")).trim().split("\n");
  const decimal = cabeca.includes("decimal");
  const quadros = linhas.filter((_, i) => i % passo === 0).map((l) => l.split(";").map((b) => (b === "-" ? null : b.split(" ").map(Number))));
  const comObjeto = quadros.map((q) => q[6] !== null);
  const primeiro = comObjeto.indexOf(true);
  const partes = primeiro < 0 ? 6 : 7;
  const fps = FPS_ORIGEM / passo;
  const inicio = numeros.length;
  const antes = [];
  quadros.forEach((q, i) => {
    for (let p = 0; p < partes; p++) {
      // Sem objeto neste quadro: repete o vizinho, que fica invisível.
      const bruto = q[p] ?? quadros[i < primeiro ? primeiro : comObjeto.lastIndexOf(true)][p];
      const v = decimal ? bruto.map((x, k) => Math.round(x * (k < 3 ? POS : GIRO))) : [...bruto];
      const a = antes[p];
      if (a && v[3] * a[3] + v[4] * a[4] + v[5] * a[5] + v[6] * a[6] < 0) for (let k = 3; k < 7; k++) v[k] = -v[k];
      antes[p] = v;
      numeros.push(...v);
    }
  });
  lista[nome] = {
    inicio,
    quadros: quadros.length,
    fps,
    partes,
    volta,
    objeto: primeiro < 0 ? null : [primeiro / fps, comObjeto.lastIndexOf(true) / fps],
  };
}
if (numeros.some((n) => !Number.isInteger(n) || Math.abs(n) > 32767)) throw new Error("Há valores que não cabem em Int16.");
await mkdir(path.join(RAIZ, "public/animacoes"), { recursive: true });
await writeFile(path.join(RAIZ, "public/animacoes/r6.bin"), Buffer.from(Int16Array.from(numeros).buffer));
await writeFile(path.join(RAIZ, "conteudo/animacoes.json"), `${JSON.stringify({ posicao: POS, giro: GIRO, lista }, null, 1)}\n`);
console.log(`${LISTA.length} animações, ${(numeros.length * 2 / 1024).toFixed(0)} KB`);

const folha = process.argv[2];
if (folha) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const doc = await io.read(folha);
  for (const n of doc.getRoot().listNodes()) if (n.getMesh() && n.getName() !== "jogo:arma_onca") n.dispose();
  for (const n of doc.getRoot().listNodes()) if (n.getMesh()) n.setTranslation([0, 0, 0]);
  // Sem texturas: a cena usa o próprio metal e só precisa da cor de cada parte.
  const cores = { arma_preta: "17161d", arma_metal: "8b90a6", arma_verde: "4c6b38", arma_lente: "54dfff" };
  const linear = (h) => { const v = parseInt(h, 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  for (const m of doc.getRoot().listMaterials()) m.setBaseColorFactor([...(cores[m.getName()] ?? "17161d").match(/../g).map(linear), 1]).setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null).setOcclusionTexture(null);
  for (const t of doc.getRoot().listTextures()) t.dispose();
  const tmp = path.join(RAIZ, "originais/animacoes/_onca.glb");
  await io.write(tmp, doc);
  const r = spawnSync(process.execPath, ["node_modules/@gltf-transform/cli/bin/cli.js", "optimize", tmp, "public/modelos/onca.glb", "--compress", "meshopt", "--palette", "false", "--join", "true"], { cwd: RAIZ, encoding: "utf8" });
  await rm(tmp);
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  console.log(r.stdout.trim().split("\n").at(-1));
}
