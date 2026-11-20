"""
Ana sayfanın üst görselini (hero) gerçek ürün fotoğraflarından oluşturur:
raya takılı spotlar + duvara düşen sıcak ışık huzmeleri.

Kullanım (.venv içindeki Python ile; rembg ve numpy gerekir):
    .venv/bin/python araclar/ana-gorsel.py

Spotlar SPOTLAR listesindeki orijinal fotoğraflardan yapay zekâ ile kesilir
(araclar/urun-fotografi.py ile aynı yöntem). Çıktı:
    gorseller/arka-plan/ana-gorsel.webp  (1200x1100) + ana-gorsel-800.webp
"""
import importlib.util
import os

import numpy as np
from PIL import Image, ImageFilter, ImageOps

KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
spec = importlib.util.spec_from_file_location("urun", os.path.join(KOK, "araclar", "urun-fotografi.py"))
urun = importlib.util.module_from_spec(spec)
spec.loader.exec_module(urun)

W, H = 1200, 1100
RAY_Y = 150            # rayın alt kenarı
SPOT_YUKSEKLIK = 300   # her spotun sahnedeki yüksekliği (px)

# (orijinal fotoğraf, yatay merkez, aynala)
SPOTLAR = [
    ("gorseller-orijinal/whatsapp-2/WhatsApp Image 2026-11-04 at 21.52.37 (1).jpeg", 250, False),  # beyaz BL.1010.P
    ("gorseller-orijinal/whatsapp-2/WhatsApp Image 2026-11-04 at 21.52.37.jpeg", 600, False),      # siyah
    ("gorseller-orijinal/whatsapp-2/WhatsApp Image 2026-11-04 at 21.52.37 (3).jpeg", 950, False),  # beyaz, sola bakan
]
CIKTI = os.path.join(KOK, "gorseller", "arka-plan", "ana-gorsel.webp")


def kes(yol):
    g = ImageOps.exif_transpose(Image.open(os.path.join(KOK, yol))).convert("RGB")
    maske = urun.maske_yz(g)
    kutu = maske.point(lambda a: 255 if a > 40 else 0).getbbox()
    g, maske = g.crop(kutu), maske.crop(kutu)
    acik = urun.parlaklik(g, maske) >= 0.5
    g = urun.iyilestir(g, maske, acik_urun=acik)
    g.putalpha(maske)
    return g


def duvar():
    y = np.linspace(0, 1, H)[:, None]
    x = np.linspace(-1, 1, W)[None, :]
    ust = np.array([186, 176, 163], float)     # sıcak greige duvar (ışık öne çıksın diye hafif koyu)
    alt = np.array([158, 148, 136], float)
    renk = ust * (1 - y[..., None]) + alt * y[..., None]
    vinyet = 1 - 0.10 * (x ** 2)[..., None] - 0.06 * (y ** 2)[..., None]
    renk = renk * vinyet
    # Tavan: rayın üstü biraz daha açık
    tavan = (np.arange(H) < RAY_Y - 18)[:, None, None]
    renk = np.where(tavan, renk * 1.10 + 14, renk)
    # İnce sıva dokusu
    rng = np.random.default_rng(7)
    doku = rng.normal(0, 2.2, (H, W, 1))
    return renk + doku


def huzme(cx, y0):
    """Spotun altından duvara yayılan ışık: koni + parabolik 'scallop' havuzu."""
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    d = np.clip(yy - y0, 0, None)
    asagi = (yy > y0).astype(float)
    genislik = 30 + d * 0.36
    koni = np.exp(-((xx - cx) / genislik) ** 2 * 2.0) * asagi
    koni_isik = koni * 0.30 * np.exp(-d / 900)
    # Scallop: üst kenarı parabol, aşağı doğru sönen parlak havuz
    sinir = y0 + 110 + (xx - cx) ** 2 / 210
    yumusak = 1 / (1 + np.exp(-(yy - sinir) / 14))
    havuz = koni * yumusak * 0.92 * np.exp(-((yy - (y0 + 360)) / 330) ** 2)
    return koni_isik + havuz


def main():
    zemin = duvar()
    isik = np.zeros((H, W))
    spotlar = []
    for yol, cx, ayna in SPOTLAR:
        s = kes(yol)
        if ayna:
            s = ImageOps.mirror(s)
        oran = SPOT_YUKSEKLIK / s.height
        s = s.resize((round(s.width * oran), SPOT_YUKSEKLIK), Image.LANCZOS)
        x, y = round(cx - s.width / 2), RAY_Y - 4
        spotlar.append((s, x, y))
        # Huzme başlangıcı: spotun alt %40'ının (lensli baş) yatay ağırlık merkezi
        alt_alfa = np.array(s.getchannel("A"), float)[int(s.height * 0.6):]
        sutun = alt_alfa.sum(axis=0)
        bas_x = x + float((sutun * np.arange(s.width)).sum() / max(sutun.sum(), 1))
        isik += huzme(bas_x, y + s.height - 40)

    isik = np.clip(isik, 0, 1)
    isik = np.array(Image.fromarray((isik * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), float) / 255
    sicak = np.array([255, 236, 204], float)
    sahne = zemin + (sicak - zemin) * isik[..., None] * 0.95
    sahne = Image.fromarray(np.clip(sahne, 0, 255).astype(np.uint8)).convert("RGBA")

    # Ray: koyu profil + üstte ince parlama
    ray = Image.new("RGBA", (W, 26), (36, 38, 43, 255))
    parlama = Image.new("RGBA", (W, 3), (92, 96, 104, 255))
    ray.paste(parlama, (0, 3))
    golge = Image.new("RGBA", (W, 26), (0, 0, 0, 0))
    golge.putalpha(Image.new("L", (W, 26), 70))
    sahne.alpha_composite(Image.new("RGBA", (W, 20), (0, 0, 0, 0)), (0, 0))
    golge_katman = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    golge_katman.paste(golge, (0, RAY_Y - 18))
    sahne = Image.alpha_composite(sahne, golge_katman.filter(ImageFilter.GaussianBlur(10)))
    sahne.alpha_composite(ray, (0, RAY_Y - 26))

    # Spotlar ve duvardaki yumuşak gölgeleri
    for s, x, y in spotlar:
        g = Image.new("RGBA", s.size, (40, 30, 20, 0))
        g.putalpha(s.getchannel("A").point(lambda a: a * 55 // 255))
        katman = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        katman.paste(g, (x + 22, y + 26))
        sahne = Image.alpha_composite(sahne, katman.filter(ImageFilter.GaussianBlur(16)))
        sahne.alpha_composite(s, (x, y))

    son = sahne.convert("RGB")
    os.makedirs(os.path.dirname(CIKTI), exist_ok=True)
    urun.sikistirarak_kaydet(son, CIKTI, 86)
    kucuk = CIKTI[:-5] + "-800.webp"
    urun.sikistirarak_kaydet(son.resize((800, round(H * 800 / W)), Image.LANCZOS), kucuk, 84)
    print(CIKTI, os.path.getsize(CIKTI) // 1024, "KB;", kucuk, os.path.getsize(kucuk) // 1024, "KB")


if __name__ == "__main__":
    main()
