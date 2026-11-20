"""
Sitenin büyük görsellerini gerçek ürün fotoğraflarından oluşturur:
raya takılı spotlar + duvara düşen sıcak ışık huzmeleri.

Kullanım (.venv içindeki Python ile; rembg ve numpy gerekir):
    .venv/bin/python araclar/ana-gorsel.py

Spotlar orijinal fotoğraflardan yapay zekâ ile kesilir (araclar/urun-fotografi.py ile aynı yöntem).
Üretilen görseller (her birinin -800 telefon sürümüyle):
    gorseller/arka-plan/karsilama-1.webp   ana sayfa karşılama slaytı 1 (1920x1080)
    gorseller/arka-plan/karsilama-2.webp   ana sayfa karşılama slaytı 2 (1920x1080)
    gorseller/arka-plan/ana-gorsel.webp    tanıtım bölümü (1200x1100)
"""
import importlib.util
import os

import numpy as np
from PIL import Image, ImageFilter, ImageOps

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
spec = importlib.util.spec_from_file_location("urun", os.path.join(KOK, "araclar", "urun-fotografi.py"))
urun = importlib.util.module_from_spec(spec)
spec.loader.exec_module(urun)

O = "gorseller-orijinal/whatsapp-2/WhatsApp Image 2026-11-04 at "
BEYAZ_1010 = O + "21.52.37 (1).jpeg"     # beyaz BL.1010.P
BEYAZ_SOLA = O + "21.52.37 (3).jpeg"     # beyaz, sola bakan
BEYAZ_OVAL = O + "21.52.36 (1).jpeg"
SIYAH = O + "21.52.37.jpeg"
SIYAH_OVAL = O + "21.52.36.jpeg"

SICAK_DUVAR = ((186, 176, 163), (158, 148, 136))   # üst, alt
NOTR_DUVAR = ((178, 176, 172), (150, 148, 145))

SAHNELER = [
    # Karşılama: spotlar sağda, solda yazı için boş duvar
    dict(cikti="karsilama-1.webp", boyut=(1920, 1080), ray_y=130, spot_h=300, duvar=SICAK_DUVAR,
         spotlar=[(BEYAZ_1010, 820), (SIYAH, 1110), (BEYAZ_OVAL, 1400), (BEYAZ_SOLA, 1700)]),
    dict(cikti="karsilama-2.webp", boyut=(1920, 1080), ray_y=130, spot_h=330, duvar=NOTR_DUVAR,
         spotlar=[(SIYAH_OVAL, 960), (BEYAZ_SOLA, 1290), (SIYAH, 1620)]),
    # Tanıtım bölümü (fotoğraf + yazı yan yana)
    dict(cikti="ana-gorsel.webp", boyut=(1200, 1100), ray_y=150, spot_h=300, duvar=SICAK_DUVAR,
         spotlar=[(BEYAZ_1010, 250), (SIYAH, 600), (BEYAZ_SOLA, 950)]),
]

_kesilmis = {}


def kes(yol):
    """Spotu arka planından ayırır (aynı fotoğraf bir kez kesilir)."""
    if yol in _kesilmis:
        return _kesilmis[yol]
    g = ImageOps.exif_transpose(Image.open(os.path.join(KOK, yol))).convert("RGB")
    maske = urun.maske_yz(g)
    kutu = maske.point(lambda a: 255 if a > 40 else 0).getbbox()
    g, maske = g.crop(kutu), maske.crop(kutu)
    g = urun.iyilestir(g, maske, acik_urun=urun.parlaklik(g, maske) >= 0.5)
    g.putalpha(maske)
    _kesilmis[yol] = g
    return g


def duvar(w, h, ray_y, renkler):
    y = np.linspace(0, 1, h)[:, None]
    x = np.linspace(-1, 1, w)[None, :]
    ust, alt = (np.array(r, float) for r in renkler)
    renk = ust * (1 - y[..., None]) + alt * y[..., None]
    renk = renk * (1 - 0.10 * (x ** 2)[..., None] - 0.06 * (y ** 2)[..., None])   # kenarlar hafif koyu
    tavan = (np.arange(h) < ray_y - 18)[:, None, None]
    renk = np.where(tavan, renk * 1.10 + 14, renk)                                 # tavan biraz açık
    return renk + np.random.default_rng(7).normal(0, 2.2, (h, w, 1))               # ince sıva dokusu


def huzme(w, h, cx, y0):
    """Spotun altından duvara yayılan ışık: koni + parabolik 'scallop' havuzu."""
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    d = np.clip(yy - y0, 0, None)
    koni = np.exp(-((xx - cx) / (30 + d * 0.36)) ** 2 * 2.0) * (yy > y0)
    sinir = y0 + 110 + (xx - cx) ** 2 / 210
    yumusak = 1 / (1 + np.exp(-(yy - sinir) / 14))
    havuz = koni * yumusak * 0.92 * np.exp(-((yy - (y0 + 360)) / 330) ** 2)
    return koni * 0.30 * np.exp(-d / 900) + havuz


def sahne_olustur(cikti, boyut, ray_y, spot_h, duvar_renk, spotlar):
    w, h = boyut
    zemin = duvar(w, h, ray_y, duvar_renk)
    isik = np.zeros((h, w))
    yerlesim = []
    for yol, cx in spotlar:
        s = kes(yol)
        s = s.resize((round(s.width * spot_h / s.height), spot_h), Image.LANCZOS)
        x, y = round(cx - s.width / 2), ray_y - 4
        yerlesim.append((s, x, y))
        # Huzme başlangıcı: spotun alt %40'ının (lensli baş) yatay ağırlık merkezi
        alt_alfa = np.array(s.getchannel("A"), float)[int(s.height * 0.6):]
        sutun = alt_alfa.sum(axis=0)
        bas_x = x + float((sutun * np.arange(s.width)).sum() / max(sutun.sum(), 1))
        isik += huzme(w, h, bas_x, y + s.height - 40)

    isik = np.clip(isik, 0, 1)
    isik = np.array(Image.fromarray((isik * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), float) / 255
    sicak = np.array([255, 236, 204], float)
    tuval = Image.fromarray(np.clip(zemin + (sicak - zemin) * isik[..., None] * 0.95, 0, 255).astype(np.uint8)).convert("RGBA")

    # Ray: koyu profil, üstünde ince parlama, altında yumuşak gölge
    golge = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    golge.paste(Image.new("RGBA", (w, 26), (0, 0, 0, 70)), (0, ray_y - 18))
    tuval = Image.alpha_composite(tuval, golge.filter(ImageFilter.GaussianBlur(10)))
    ray = Image.new("RGBA", (w, 26), (36, 38, 43, 255))
    ray.paste(Image.new("RGBA", (w, 3), (92, 96, 104, 255)), (0, 3))
    tuval.alpha_composite(ray, (0, ray_y - 26))

    # Spotlar ve duvardaki yumuşak gölgeleri
    for s, x, y in yerlesim:
        g = Image.new("RGBA", s.size, (40, 30, 20, 0))
        g.putalpha(s.getchannel("A").point(lambda a: a * 55 // 255))
        katman = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        katman.paste(g, (x + 22, y + 26))
        tuval = Image.alpha_composite(tuval, katman.filter(ImageFilter.GaussianBlur(16)))
        tuval.alpha_composite(s, (x, y))

    son = tuval.convert("RGB")
    hedef = os.path.join(KOK, "gorseller", "arka-plan", cikti)
    os.makedirs(os.path.dirname(hedef), exist_ok=True)
    urun.sikistirarak_kaydet(son, hedef, 86)
    kucuk = hedef[:-5] + "-800.webp"
    urun.sikistirarak_kaydet(son.resize((800, round(h * 800 / w)), Image.LANCZOS), kucuk, 84)
    print(f"gorseller/arka-plan/{cikti}: {w}x{h}, {os.path.getsize(hedef) // 1024} KB")


def main():
    for s in SAHNELER:
        sahne_olustur(s["cikti"], s["boyut"], s["ray_y"], s["spot_h"], s["duvar"], s["spotlar"])


if __name__ == "__main__":
    main()
