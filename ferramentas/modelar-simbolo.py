"""
Transforma conteudo/marca.json no símbolo 3D: um objeto por peça, com chanfro.

  blender --background --factory-startup --python ferramentas/modelar-simbolo.py

Gera originais/3d/simbolo-t.blend (editável) e public/modelos/simbolo.glb (web).
Cada nó guarda a cor e a ordem de sobreposição em "extras".
"""
import json
import os

import bmesh
import bpy
from mathutils import Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALTURA = 3.2  # altura final, em unidades da cena
FUNDO = 0.17  # espessura, em fração da altura
CHANFRO = 0.011
DEGRAU = 0.028  # quanto cada nível de sobreposição avança

with open(os.path.join(RAIZ, "conteudo", "marca.json"), encoding="utf-8") as f:
    marca = json.load(f)

bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
escala = ALTURA / marca["altura"]
meia_l, meia_a = marca["largura"] / 2, marca["altura"] / 2


def linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(cor):
    m = bpy.data.materials.new(cor)
    m.use_nodes = True
    no = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    rgb = [linear(int(cor[i : i + 2], 16) / 255) for i in (1, 3, 5)]
    no.inputs["Base Color"].default_value = (*rgb, 1)
    no.inputs["Metallic"].default_value = 0.4
    no.inputs["Roughness"].default_value = 0.34
    return m


for p in marca["pecas"]:
    pts = [Vector(((x - meia_l) * escala, 0, (meia_a - y) * escala)) for x, y in p["pontos"]]
    area2 = sum(a.x * b.z - b.x * a.z for a, b in zip(pts, pts[1:] + pts[:1]))
    if area2 < 0:
        pts.reverse()
    centro = sum(pts, Vector()) / len(pts)
    fundo = FUNDO * ALTURA
    bm = bmesh.new()
    frente = [bm.verts.new(v - centro + Vector((0, -fundo / 2, 0))) for v in pts]
    face = bm.faces.new(frente)
    face.normal_update()
    if face.normal.y > 0:
        face.normal_flip()
    ext = bmesh.ops.extrude_face_region(bm, geom=[face], use_keep_orig=True)
    bmesh.ops.translate(bm, verts=[g for g in ext["geom"] if isinstance(g, bmesh.types.BMVert)], vec=(0, fundo, 0))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    malha = bpy.data.meshes.new(p["id"])
    bm.to_mesh(malha)
    bm.free()
    ob = bpy.data.objects.new(p["id"], malha)
    cena.collection.objects.link(ob)
    ob.location = centro + Vector((0, -p["ordem"] * DEGRAU * ALTURA, 0))
    ob["cor"] = p["cor"]
    ob["ordem"] = p["ordem"]
    malha.materials.append(material(p["cor"]))
    bev = ob.modifiers.new("Chanfro", "BEVEL")
    bev.width = CHANFRO * ALTURA
    bev.segments = 4
    bev.limit_method = "ANGLE"
    bev.harden_normals = True
    for f in malha.polygons:
        f.use_smooth = True
    ob.modifiers.new("Normais", "WEIGHTED_NORMAL").keep_sharp = True

for d in ("originais/3d", "public/modelos"):
    os.makedirs(os.path.join(RAIZ, d), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(RAIZ, "originais", "3d", "simbolo-t.blend"))
bpy.ops.export_scene.gltf(
    filepath=os.path.join(RAIZ, "public", "modelos", "simbolo.glb"),
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    export_extras=True,
    export_texcoords=False,
    export_animations=False,
)
print("PECAS", len(marca["pecas"]))
