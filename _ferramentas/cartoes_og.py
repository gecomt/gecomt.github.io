#!/usr/bin/env python3
"""Gera a imagem de compartilhamento (og.png, 1200 x 630) de cada post do blog.

Roda automaticamente antes de cada renderização do site (pre-render em _quarto.yml).
Para cada blog/posts/<pasta>/index.qmd cria ou atualiza <pasta>/og.png com o título,
o tema principal, a data e o autor do post, no padrão visual do GECOMT.
A imagem só é refeita quando esses dados mudam (assinatura gravada no próprio PNG).

Requer Pillow (pip install pillow). Sem Pillow, o script avisa e não interrompe a
renderização. O caminho da imagem é definido em blog/posts/_metadata.yml
(open-graph.image e twitter-card.image).
"""
import hashlib
import re
import sys
import textwrap
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
    from PIL.PngImagePlugin import PngInfo
except ImportError:  # não impede a renderização
    print("[cartoes_og] Pillow não instalado; imagens de compartilhamento não atualizadas.")
    sys.exit(0)

RAIZ = Path(__file__).resolve().parent.parent
FERR = RAIZ / "_ferramentas"
FONTES = FERR / "fontes"
W, H = 1200, 630
NAVY0, NAVY, NAVY2 = (15, 42, 72), (19, 51, 85), (27, 68, 114)
GOLD, SILVER, WHITE = (243, 192, 67), (189, 195, 200), (255, 255, 255)
GENERICAS = {"Anúncio", "GECOMT"}
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
         "agosto", "setembro", "outubro", "novembro", "dezembro"]


def fonte(nome, tam):
    return ImageFont.truetype(str(FONTES / f"Poppins-{nome}.ttf"), tam)


def campo(yaml, chave):
    """Leitura simples do cabeçalho YAML (sem dependências)."""
    m = re.search(rf"^{chave}:\s*(.+)$", yaml, re.M)
    if not m:
        return ""
    v = m.group(1).strip()
    if v.startswith("[") and v.endswith("]"):
        return [x.strip().strip("\"'") for x in v[1:-1].split(",") if x.strip()]
    return v.strip("\"'")


def fundo():
    # gradiente radial calculado em baixa resolução e ampliado (rápido)
    w, h = W // 6, H // 6
    im = Image.new("RGB", (w, h))
    px = im.load()
    cx, cy, rmax = w * 0.3, h * 0.35, (w ** 2 + h ** 2) ** 0.5 * 0.75
    for y in range(h):
        for x in range(w):
            t = min(1, ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / rmax)
            px[x, y] = tuple(int(NAVY2[i] * (1 - t) + NAVY0[i] * t) for i in range(3))
    return im.resize((W, H), Image.BICUBIC).convert("RGBA")


def cartao(titulo, tema, data, autor):
    im = fundo()
    marca = Image.open(FERR / "emblema_mono.png").convert("RGBA")
    marca.putalpha(marca.split()[-1].point(lambda v: int(v * 0.07)))
    im.alpha_composite(marca, (W - 520, H - 520))

    d = ImageDraw.Draw(im)
    x = 80
    if tema:
        f = fonte("Medium", 26)
        tw = d.textlength(tema, font=f)
        d.rounded_rectangle((x, 72, x + tw + 40, 72 + 50), radius=25, fill=GOLD)
        d.text((x + 20, 80), tema, font=f, fill=NAVY)

    # título: reduz a fonte até caber em 4 linhas
    for tam, larg in ((66, 28), (58, 32), (50, 37), (44, 42)):
        linhas = textwrap.wrap(titulo, larg)
        if len(linhas) <= 4:
            break
    linhas = linhas[:4]
    ft = fonte("Bold", tam)
    y = 160
    for l in linhas:
        d.text((x, y), l, font=ft, fill=WHITE)
        y += int(tam * 1.25)

    meta = " · ".join(v for v in (autor, data) if v)
    if meta:
        d.text((x, H - 168), meta, font=fonte("Regular", 26), fill=SILVER)

    emb = Image.open(FERR / "emblema.png").convert("RGBA")
    emb = emb.resize((int(emb.width * 64 / emb.height), 64), Image.LANCZOS)
    im.alpha_composite(emb, (x, H - 108))
    d.text((x + emb.width + 18, H - 98), "Blog do GECOMT", font=fonte("Bold", 32), fill=WHITE)
    d.text((W - 80 - d.textlength("gecomt.github.io", font=fonte("Medium", 24)), H - 92),
           "gecomt.github.io", font=fonte("Medium", 24), fill=GOLD)
    d.rectangle((0, H - 8, W, H), fill=GOLD)
    return im.convert("RGB")


def main():
    feitos = 0
    for qmd in sorted((RAIZ / "blog" / "posts").glob("*/index.qmd")):
        texto = qmd.read_text(encoding="utf-8")
        m = re.match(r"^---\n(.*?)\n---", texto, re.S)
        if not m:
            continue
        y = m.group(1)
        titulo = campo(y, "title")
        cats = campo(y, "categories") or []
        if isinstance(cats, str):
            cats = [cats]
        tema = next((c for c in cats if c not in GENERICAS), cats[0] if cats else "")
        autor = campo(y, "author") or "Equipe GECOMT"
        if isinstance(autor, list):
            autor = ", ".join(autor)
        dm = re.match(r"(\d{4})-(\d{2})-(\d{2})", campo(y, "date") or "")
        data = f"{int(dm.group(3))} de {MESES[int(dm.group(2)) - 1]} de {dm.group(1)}" if dm else ""

        assinatura = hashlib.sha1("|".join(["v2", titulo, tema, data, autor]).encode()).hexdigest()
        destino = qmd.parent / "og.png"
        if destino.exists():
            try:
                if Image.open(destino).info.get("gecomt-og") == assinatura:
                    continue
            except Exception:
                pass
        info = PngInfo()
        info.add_text("gecomt-og", assinatura)
        cartao(titulo, tema, data, autor).save(destino, optimize=True, pnginfo=info)
        feitos += 1
        print(f"[cartoes_og] {destino.relative_to(RAIZ)}")
    if not feitos:
        print("[cartoes_og] imagens de compartilhamento em dia.")


if __name__ == "__main__":
    main()
