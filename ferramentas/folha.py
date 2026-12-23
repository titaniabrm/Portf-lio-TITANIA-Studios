"""Junta capturas em uma folha para revisão: python folha.py saida.jpg largura colunas a.jpg b.jpg ..."""
import sys
from PIL import Image
s, l, c, *f = sys.argv[1:]
l, c = int(l), int(c)
ims = [Image.open(x).convert("RGB") for x in f]
ims = [i.resize((l, round(i.height * l / i.width)), Image.LANCZOS) for i in ims]
linhas = [ims[i : i + c] for i in range(0, len(ims), c)]
folha = Image.new("RGB", (l * c + 8 * (c - 1), sum(max(i.height for i in r) + 8 for r in linhas)), "#555")
y = 0
for r in linhas:
    for k, i in enumerate(r):
        folha.paste(i, (k * (l + 8), y))
    y += max(i.height for i in r) + 8
folha.save(s, quality=82)
