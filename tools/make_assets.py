#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 129 (PIL, determinístico).

Print: dashboard preto com lima neon, anel de foco como herói,
pílulas de sessão e cartões de vidro com os números da demo real.
GIF: o anel enchendo e o relógio contando a sessão simulada.
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(RAIZ, "assets")
SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
SANS_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

FUNDO = (5, 7, 5)
LIMA = (182, 255, 46)
TEXTO = (242, 255, 224)
SUAVE = (157, 179, 138)
VIDRO = (22, 28, 18)
ROSA = (255, 77, 109)


def fonte(tamanho, negrito=False):
    return ImageFont.truetype(SANS_B if negrito else SANS, tamanho)


def cartao(d, caixa, raio=26):
    d.rounded_rectangle(caixa, radius=raio, fill=VIDRO, outline=(52, 68, 34), width=2)


def pilula(d, x, y, texto, ativa=False):
    f = fonte(17, ativa)
    largura = int(d.textlength(texto, font=f)) + 38
    d.rounded_rectangle([x, y, x + largura, y + 42], radius=21,
                        fill=LIMA if ativa else VIDRO,
                        outline=None if ativa else (70, 92, 44), width=2)
    d.text((x + 19, y + 10), texto, font=f, fill=(16, 21, 3) if ativa else TEXTO)
    return x + largura + 12


def anel(d, cx, cy, r, fracao, largura=22):
    d.arc([cx - r, cy - r, cx + r, cy + r], 0, 360, fill=(38, 50, 26), width=largura)
    if fracao > 0:
        d.arc([cx - r, cy - r, cx + r, cy + r], -90, -90 + 360 * fracao,
              fill=LIMA, width=largura)
        ang = math.radians(-90 + 360 * fracao)
        px, py = cx + r * math.cos(ang), cy + r * math.sin(ang)
        d.ellipse([px - 13, py - 13, px + 13, py + 13], fill=LIMA)


def cena(fracao=0.72, relogio="07:00", registro=3):
    img = Image.new("RGB", (1280, 800), FUNDO)
    d = ImageDraw.Draw(img)
    d.ellipse([-260, -300, 560, 260], fill=(16, 26, 8))
    d.text((48, 40), "ARA 129 · ", font=fonte(34, True), fill=TEXTO)
    d.text((48 + d.textlength("ARA 129 · ", font=fonte(34, True)), 40),
           "Foco & Atenção", font=fonte(34, True), fill=LIMA)
    d.text((48, 88), "Treine concentração, registre distrações, suba a nota.",
           font=fonte(18), fill=SUAVE)
    x = 820
    for texto, ativa in [("25 min", True), ("50 min", False), ("90 min", False)]:
        x = pilula(d, x, 42, texto, ativa)
    cartao(d, [48, 150, 560, 700])
    anel(d, 304, 400, 168, fracao)
    d.text((304, 352), "FOCANDO", font=fonte(16, True), fill=LIMA, anchor="mm")
    d.text((304, 412), relogio, font=fonte(72, True), fill=TEXTO, anchor="mm")
    d.text((304, 462), "simulação acelerada 60×", font=fonte(16), fill=SUAVE, anchor="mm")
    pilula(d, 190, 612, "Pausar", True)
    pilula(d, 330, 612, "Zerar")
    cartao(d, [592, 150, 1232, 420])
    numeros = [("182", "min de foco efetivo"), ("11,2%", "taxa de distração"),
               ("77", "nota de foco / 100"), (str(registro), "distrações na sessão")]
    for i, (valor, rotulo) in enumerate(numeros):
        cx = 640 + (i % 2) * 320
        cy = 190 + (i // 2) * 125
        d.text((cx, cy), valor, font=fonte(52, True), fill=LIMA)
        d.text((cx, cy + 62), rotulo.upper(), font=fonte(14), fill=SUAVE)
    cartao(d, [592, 446, 1232, 700])
    d.text((640, 478), "Bateu a distração? Registre sem sair do bloco",
           font=fonte(20, True), fill=TEXTO)
    x = 640
    for tipo in ["celular", "aba nova", "barulho", "pessoas"]:
        f = fonte(16)
        largura = int(d.textlength(tipo, font=f)) + 36
        d.rounded_rectangle([x, 522, x + largura, 562], radius=20,
                            fill=(42, 20, 26), outline=ROSA, width=2)
        d.text((x + 18, 532), tipo, font=f, fill=(255, 215, 222))
        x += largura + 12
    linhas = [("celular", "4 min"), ("aba nova", "3 min"), ("celular", "6 min")][:registro]
    for i, (tipo, minutos) in enumerate(linhas):
        y = 586 + i * 40
        d.rounded_rectangle([640, y, 1184, y + 32], radius=10, fill=(16, 22, 13))
        d.text((656, y + 6), tipo, font=fonte(16), fill=TEXTO)
        d.text((1168, y + 6), minutos, font=fonte(16), fill=ROSA, anchor="ra")
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    cena().save(os.path.join(ASSETS, "print.png"))
    quadros = []
    for i in range(24):
        fracao = i / 23
        restante = int(25 * 60 * (1 - fracao))
        relogio = f"{restante // 60:02d}:{restante % 60:02d}"
        quadro = cena(fracao, relogio, registro=min(3, i // 8)).resize((640, 400))
        quadros.append(quadro)
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=110, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
