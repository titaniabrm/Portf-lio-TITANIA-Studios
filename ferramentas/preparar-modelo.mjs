/**
 * Deixa um modelo do jogo pronto para a web: pinta pelas cores do montador e comprime.
 *   node ferramentas/preparar-modelo.mjs originais/3d/jogo/torre.glb originais/3d/jogo/cores.json torre
 * As malhas exportadas para o Roblox não levam cor: ela é aplicada lá pelo nome (V__vermelho__0).
 */
import { spawnSync } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";

const [, , origem, arquivoCores, nome] = process.argv;
const cores = JSON.parse(await readFile(arquivoCores, "utf8"));
const io = new NodeIO();
const doc = await io.read(origem);
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const materiais = new Map();
const semCor = new Set();
for (const malha of doc.getRoot().listMeshes()) {
  const chave = malha.getName().split("__")[1] ?? "";
  const cor = cores[chave];
  if (!cor) semCor.add(chave);
  if (!materiais.has(chave)) {
    const rgb = (cor ?? "9a9a9a").match(/../g).map((h) => linear(parseInt(h, 16) / 255));
    const metal = /aco|alum|cont|chapa|grade|ferrugem/.test(chave);
    const m = doc.createMaterial(chave).setBaseColorFactor([...rgb, 1]).setMetallicFactor(metal ? 0.35 : 0).setRoughnessFactor(metal ? 0.55 : 0.85);
    if (chave.startsWith("luz")) m.setEmissiveFactor(rgb);
    materiais.set(chave, m);
  }
  for (const p of malha.listPrimitives()) p.setMaterial(materiais.get(chave)).setAttribute("COLOR_0", null);
}
const tmp = path.join(path.dirname(origem), `_${nome}.glb`);
await io.write(tmp, doc);
const saida = path.join("public", "modelos", `${nome}.glb`);
const r = spawnSync(process.execPath, ["node_modules/@gltf-transform/cli/bin/cli.js", "optimize", tmp, saida, "--compress", "meshopt", "--simplify", "true", "--simplify-error", "0.0004", "--palette", "false"], { encoding: "utf8" });
await rm(tmp);
if (r.status !== 0) throw new Error(r.stderr || r.stdout);
console.log(r.stdout.trim().split("\n").at(-1), semCor.size ? `| sem cor: ${[...semCor].join(", ")}` : "| todas as peças com cor");
