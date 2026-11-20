"""
Fotoğrafları web için küçültür.

Kullanım:
    python3 araclar/gorsel-kucult.py KAYNAK_DOSYA HEDEF_DOSYA [EN_GENİŞLİK]

Örnek:
    python3 araclar/gorsel-kucult.py ~/Indirilenler/bahce.jpg gorseller/projeler/bahce.webp 1600

- Fotoğraf en fazla EN_GENİŞLİK piksel genişliğe indirilir (varsayılan 1600).
- .webp hedefte (fotoğraflar için önerilen) yanına telefonlar için 800 piksellik
  bir kopya da yazılır: bahce.webp + bahce-800.webp. Site, ekrana uygun olanı seçer.
- .webp ve .jpg hedefte kalite 300 KB altına inene kadar düşürülür.
- .png ve saydam kaynaklı .webp hedefte saydamlık korunur (logolar için).
"""
import os
import sys

from PIL import Image, ImageOps

HEDEF_BOYUT = 300 * 1024  # 300 KB
KUCUK_GENISLIK = 800      # Telefonlar için kopya


def genislige_indir(gorsel, en_genislik):
    if gorsel.width <= en_genislik:
        return gorsel
    oran = en_genislik / gorsel.width
    return gorsel.resize((en_genislik, round(gorsel.height * oran)), Image.LANCZOS)


def sikistirarak_kaydet(gorsel, hedef, bicim, kalite):
    # Dosya 300 KB'ın altına inene kadar kaliteyi düşür (en az 50)
    while True:
        if bicim == "WEBP":
            gorsel.save(hedef, "WEBP", quality=kalite, method=6)
        else:
            gorsel.save(hedef, "JPEG", quality=kalite, optimize=True, progressive=True)
        if os.path.getsize(hedef) <= HEDEF_BOYUT or kalite <= 50:
            break
        kalite -= 5


def kucult(kaynak, hedef, en_genislik=1600):
    gorsel = ImageOps.exif_transpose(Image.open(kaynak))  # Telefon fotoğrafı yan dönmesin
    gorsel = genislige_indir(gorsel, en_genislik)

    os.makedirs(os.path.dirname(hedef) or ".", exist_ok=True)
    uzanti = hedef.lower().rsplit(".", 1)[-1]

    if uzanti == "png":
        gorsel.save(hedef, optimize=True)
    elif uzanti == "webp":
        # Saydam görsellerde (logo vb.) saydamlık korunur, diğerleri RGB'ye çevrilir
        saydam = gorsel.mode in ("RGBA", "LA") or "transparency" in gorsel.info
        gorsel = gorsel.convert("RGBA" if saydam else "RGB")
        sikistirarak_kaydet(gorsel, hedef, "WEBP", 80)
        kucuk_hedef = hedef[:-5] + f"-{KUCUK_GENISLIK}.webp"
        sikistirarak_kaydet(genislige_indir(gorsel, KUCUK_GENISLIK), kucuk_hedef, "WEBP", 78)
        print(f"{kucuk_hedef}: {os.path.getsize(kucuk_hedef) // 1024} KB")
    else:
        sikistirarak_kaydet(gorsel.convert("RGB"), hedef, "JPEG", 85)

    print(f"{hedef}: {gorsel.width}x{gorsel.height}, {os.path.getsize(hedef) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    kucult(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1600)
