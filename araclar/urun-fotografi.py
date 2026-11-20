"""
Ürün fotoğraflarını güzelleştirip stüdyo zemini üzerine yerleştirir.

  - Beyaz / açık renkli ürün  -> KOYU GRİ zemin
  - Siyah / koyu renkli ürün  -> AÇIK GRİ zemin
  (ürünün rengi otomatik ölçülür, istenirse --zemin ile elle seçilir)

Kullanım (yapay zekâ ile arka plan silme için .venv içindeki Python kullanılır):
    .venv/bin/python araclar/urun-fotografi.py KAYNAK HEDEF [--zemin otomatik|koyu|acik] [--klasik] [--esik 60]

Kurulum (bir kez):
    python3 -m venv .venv && .venv/bin/pip install "rembg[cpu]"
    İlk çalıştırmada yapay zekâ modeli (~180 MB) .venv/rembg-modeller/ içine iner.

Örnekler:
    # Tek fotoğraf
    .venv/bin/python araclar/urun-fotografi.py gorseller-orijinal/urunler/aura.jpg gorseller/urunler/aura-sarkit-40.webp

    # Bir klasördeki bütün fotoğraflar (dosya adları web'e uygun hâle getirilir)
    .venv/bin/python araclar/urun-fotografi.py gorseller-orijinal/urunler/ gorseller/urunler/

Yapılanlar:
  1. Arka plan silinir. rembg kuruluysa yapay zekâ (ISNet modeli) ürünü şeklinden tanıyıp keser;
     beyaz zemindeki beyaz ürün gibi zor durumlarda da çalışır. Kurulu değilse ya da --klasik
     verilirse, düz zeminlerde çalışan renk farkı yöntemi kullanılır.
     Her iki yöntemde de karenin üstünü boydan boya kaplayan ray silinir, küçük kalıntılar atılır.
  2. Ürün kırpılır; kontrast, beyaz dengesi, canlılık ve netlik hafifçe iyileştirilir.
  3. 1600x1200 (4:3, sitedeki kartlarla aynı oran) stüdyo zeminine ortalanır, altına yumuşak gölge eklenir.
  4. WebP olarak kaydedilir; yanına telefonlar için -800 sürümü yazılır (gorsel-kucult.py ile aynı düzen).

En iyi sonuç için: ürünü düz, ürünle zıt renkte bir zeminde (beyaz ürün -> koyu zemin
ya da tersi), gün ışığında veya tek yönlü yumuşak ışıkla, ürünün tamamı kadrajda olacak şekilde çekin.
"""
import argparse
import os
import re
import sys

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

TUVAL = (1600, 1200)        # Kartlardaki 4:3 oran
KUCUK_GENISLIK = 800        # Telefon sürümü
HEDEF_BOYUT = 300 * 1024    # En fazla 300 KB
MASKE_GENISLIK = 900        # Arka plan maskesi bu genişlikte hesaplanır (hız için)
UZANTILAR = (".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff", ".bmp")
YZ_MODEL = "isnet-general-use"
# Model dosyası depo içinde, git dışında dursun (.venv/ .gitignore'da)
os.environ.setdefault("U2NET_HOME", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".venv", "rembg-modeller"))

ZEMINLER = {
    # merkez rengi, kenar rengi, gölge koyuluğu
    "koyu": ((64, 69, 77), (34, 37, 42), 150),
    "acik": ((250, 251, 252), (225, 228, 233), 90),
}


# ---------------------------------------------------------------- arka plan
def maske_duz_zemin(gorsel, esik):
    """Kenarlardan flood-fill ile zemini bulur. 255 = ürün, 0 = zemin."""
    oran = min(1.0, MASKE_GENISLIK / gorsel.width)
    kucuk = gorsel.resize((max(1, round(gorsel.width * oran)), max(1, round(gorsel.height * oran))), Image.LANCZOS)
    kucuk = kucuk.filter(ImageFilter.MedianFilter(5))  # gürültü ve doku dolgunun önünü kesmesin
    w, h = kucuk.size
    isaret = (255, 0, 255)

    # Kenar boyunca tohumlar: degrade zeminlerde her bölge kendi rengiyle dolar
    adim = max(8, min(w, h) // 30)
    tohumlar = [(x, 0) for x in range(0, w, adim)] + [(x, h - 1) for x in range(0, w, adim)] \
             + [(0, y) for y in range(0, h, adim)] + [(w - 1, y) for y in range(0, h, adim)]
    # Kenara değen ürün parçalarından (ray, kablo) dolum başlamasın: yalnız zemin rengine
    # benzeyen tohumlar kullanılır. Zemin rengi = kenar piksellerinin medyanı.
    kenar = [kucuk.getpixel(xy) for xy in tohumlar]
    zemin = tuple(sorted(c[i] for c in kenar)[len(kenar) // 2] for i in range(3))
    uzak = lambda c: sum(abs(c[i] - zemin[i]) for i in range(3)) > esik * 2.5
    calisma = kucuk.copy()
    for xy in tohumlar:
        renk = calisma.getpixel(xy)
        if renk != isaret and not uzak(renk):
            ImageDraw.floodfill(calisma, xy, isaret, thresh=esik)

    # İşaret rengine boyanan pikseller zemin (0), geri kalanı ürün (255)
    fark = ImageChops.difference(calisma, Image.new("RGB", (w, h), isaret))
    maske = fark.convert("L").point(lambda v: 0 if v == 0 else 255)
    maske = ray_kes(maske)
    # Küçük lekeleri temizle, ürüne ait olmayan adacıkları at, kenarı yumuşat
    maske = maske.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    maske = ImageChops.multiply(maske, buyuk_parcalar(maske))
    maske = maske.resize(gorsel.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    return maske


def ray_kes(maske):
    """Ray spot fotoğraflarında karenin üstünü boydan boya kaplayan rayı siler;
    ürünün rayla birleşen adaptörü kalır. Yalnız üst %30'daki, genişliğin %60'ından
    fazlasını kaplayan satırlara dokunur."""
    w, h = maske.size
    veri = bytearray(maske.tobytes())
    for y in range(int(h * 0.3)):
        satir = veri[y * w:(y + 1) * w]
        if satir.count(255) > w * 0.6:
            veri[y * w:(y + 1) * w] = bytes(w)
    return Image.frombytes("L", (w, h), bytes(veri))


def buyuk_parcalar(maske, oran=0.03):
    """Maskeyi parçalara ayırır; en büyük parçanın %3'ünden küçük olanları (toz, gürültü) atar."""
    k = maske.resize((300, max(1, round(maske.height * 300 / maske.width))), Image.NEAREST)
    w, h = k.size
    veri = list(k.point(lambda v: 1 if v > 127 else 0).tobytes())
    etiket = [0] * (w * h)
    alanlar = {}
    no = 0
    for bas in range(w * h):
        if not veri[bas] or etiket[bas]:
            continue
        no += 1
        yigin, alan = [bas], 0
        etiket[bas] = no
        while yigin:
            i = yigin.pop()
            alan += 1
            x, y = i % w, i // w
            for j in (i - 1 if x > 0 else -1, i + 1 if x < w - 1 else -1, i - w if y > 0 else -1, i + w if y < h - 1 else -1):
                if j >= 0 and veri[j] and not etiket[j]:
                    etiket[j] = no
                    yigin.append(j)
        alanlar[no] = alan
    if not alanlar:
        return Image.new("L", maske.size, 255)
    sinir = max(alanlar.values()) * oran
    tut = Image.frombytes("L", (w, h), bytes(255 if e and alanlar[e] >= sinir else 0 for e in etiket))
    return tut.resize(maske.size, Image.NEAREST).filter(ImageFilter.MaxFilter(7))


_oturum = None


def yz_var():
    try:
        import rembg  # noqa: F401
        return True
    except ImportError:
        return False


def maske_yz(gorsel):
    """Yapay zekâ ile ürün maskesi; sonra ray ve kalıntı temizliği."""
    global _oturum
    from rembg import new_session, remove
    if _oturum is None:
        _oturum = new_session(YZ_MODEL)
    alfa = remove(gorsel, session=_oturum, only_mask=True)
    if alfa.mode != "L":
        alfa = alfa.convert("L")
    # Temizlik küçük boyutta yapılır, sonuç tam boy alfaya uygulanır
    oran = min(1.0, MASKE_GENISLIK / gorsel.width)
    k = alfa.resize((max(1, round(gorsel.width * oran)), max(1, round(gorsel.height * oran))), Image.LANCZOS)
    k = ray_kes(k.point(lambda a: 255 if a > 100 else 0))
    k = ImageChops.multiply(k, buyuk_parcalar(k)).filter(ImageFilter.MaxFilter(5))
    return ImageChops.multiply(alfa, k.resize(gorsel.size, Image.LANCZOS))


def zemin_duz_mu(gorsel):
    """Kenar piksellerinin ne kadar tek düze olduğuna bakar (uyarı için)."""
    k = gorsel.resize((120, 90))
    w, h = k.size
    kenar = [k.getpixel((x, 0)) for x in range(w)] + [k.getpixel((x, h - 1)) for x in range(w)] \
          + [k.getpixel((0, y)) for y in range(h)] + [k.getpixel((w - 1, y)) for y in range(h)]
    ort = [sum(c[i] for c in kenar) / len(kenar) for i in range(3)]
    sapma = sum(sum(abs(c[i] - ort[i]) for i in range(3)) for c in kenar) / len(kenar)
    return sapma < 45, sapma


# ---------------------------------------------------------------- iyileştirme
def parlaklik(rgb, maske):
    """Ürün piksellerinin ortalama parlaklığı (0-1)."""
    l = rgb.convert("L")
    hist = l.histogram(mask=maske.point(lambda a: 255 if a > 128 else 0))
    toplam = sum(hist) or 1
    return sum(i * n for i, n in enumerate(hist)) / toplam / 255


def beyaz_dengesi(rgb, maske):
    """Ürünün en parlak kısımlarını nötr griye çeker (renk kaymasını giderir), en fazla %10."""
    l = rgb.convert("L")
    ikili = maske.point(lambda a: 255 if a > 200 else 0)
    hist = l.histogram(mask=ikili)
    toplam = sum(hist)
    if toplam < 500:
        return rgb
    # En parlak %8'lik dilimin sınırı
    say, sinir = 0, 255
    for i in range(255, -1, -1):
        say += hist[i]
        if say >= toplam * 0.08:
            sinir = i
            break
    parlak = Image.composite(ikili, Image.new("L", rgb.size, 0), l.point(lambda v: 255 if v >= sinir else 0))
    kanallar = rgb.split()
    ortalamalar = []
    for k in kanallar:
        hk = k.histogram(mask=parlak)
        n = sum(hk) or 1
        ortalamalar.append(sum(i * c for i, c in enumerate(hk)) / n)
    gri = sum(ortalamalar) / 3
    if gri < 60:  # koyu ürünlerde parlama azdır; dokunma
        return rgb
    kazanc = [max(0.9, min(1.1, gri / max(o, 1))) for o in ortalamalar]
    return Image.merge("RGB", [k.point(lambda v, g=g: min(255, round(v * g))) for k, g in zip(kanallar, kazanc)])


def seviyeler(rgb, maske):
    """Ölçülü kontrast germe: yalnız gerçekten koyu/açık tonları siyaha/beyaza çeker.
    (Tek renkli ürünlerde tam otomatik kontrast gürültüyü ve renk kaymasını büyütür.)"""
    ikili = maske.point(lambda a: 255 if a > 128 else 0)
    hist = rgb.convert("L").histogram(mask=ikili)
    toplam = sum(hist)
    if toplam < 500:
        return rgb
    def yuzdelik(o):
        say = 0
        for i, n in enumerate(hist):
            say += n
            if say >= toplam * o:
                return i
        return 255
    alt = min(yuzdelik(0.005), 40)      # en fazla 40'ı siyaha çek
    ust = max(yuzdelik(0.995), 215)     # en az 215'i beyaza çek
    lut = [max(0, min(255, round((v - alt) * 255 / max(1, ust - alt)))) for v in range(256)]
    return rgb.point(lut * 3)


def iyilestir(rgb, maske, acik_urun):
    rgb = rgb.filter(ImageFilter.MedianFilter(3))   # telefon gürültüsünü hafiflet
    rgb = beyaz_dengesi(rgb, maske)
    rgb = seviyeler(rgb, maske)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
    rgb = ImageEnhance.Color(rgb).enhance(1.05)
    if acik_urun:
        # Beyaz ürün gri/bulanık görünmesin
        p = parlaklik(rgb, maske)
        if p < 0.86:
            rgb = ImageEnhance.Brightness(rgb).enhance(min(1.15, 0.88 / max(p, 0.3)))
    return rgb.filter(ImageFilter.UnsharpMask(radius=2, percent=70, threshold=3))


# ---------------------------------------------------------------- kompozisyon
def studyo_zemini(tur):
    merkez, kenar, _ = ZEMINLER[tur]
    w, h = TUVAL
    # Merkezden kenara yumuşak ışık (radyal degrade)
    kucuk = Image.radial_gradient("L").resize((w, h))   # 0 merkez, 255 kenar
    kucuk = kucuk.point(lambda v: min(255, round(v * 1.15)))
    a = Image.new("RGB", (w, h), merkez)
    b = Image.new("RGB", (w, h), kenar)
    return Image.composite(b, a, kucuk.filter(ImageFilter.GaussianBlur(40)))


def yerlestir(urun, maske, tur):
    _, _, golge_koyu = ZEMINLER[tur]
    w, h = TUVAL
    kutu = (round(w * 0.64), round(h * 0.70))
    oran = min(kutu[0] / urun.width, kutu[1] / urun.height)
    yeni = (max(1, round(urun.width * oran)), max(1, round(urun.height * oran)))
    urun, maske = urun.resize(yeni, Image.LANCZOS), maske.resize(yeni, Image.LANCZOS)
    x = (w - yeni[0]) // 2
    y = round(h * 0.47 - yeni[1] / 2)

    tuval = studyo_zemini(tur).convert("RGBA")

    # Zemin gölgesi: ürünün altında yayvan, yumuşak elips
    golge = Image.new("L", TUVAL, 0)
    alt = y + yeni[1]
    gw, gh = yeni[0] * 0.75, max(14, yeni[1] * 0.06)
    ImageDraw.Draw(golge).ellipse((w / 2 - gw / 2, alt - gh / 2, w / 2 + gw / 2, alt + gh / 2), fill=golge_koyu)
    golge = golge.filter(ImageFilter.GaussianBlur(28))
    # Temas gölgesi: ürün şeklinin hafif aşağı kaymış, bulanık hâli
    temas = Image.new("L", TUVAL, 0)
    temas.paste(maske.point(lambda a: a * golge_koyu // 400), (x, y + 10))
    golge = ImageChops.lighter(golge, temas.filter(ImageFilter.GaussianBlur(14)))
    siyah = Image.new("RGBA", TUVAL, (0, 0, 0, 255))
    siyah.putalpha(golge)
    tuval = Image.alpha_composite(tuval, siyah)

    katman = Image.new("RGBA", TUVAL, (0, 0, 0, 0))
    katman.paste(urun.convert("RGBA"), (x, y), maske)
    return Image.alpha_composite(tuval, katman).convert("RGB")


# ---------------------------------------------------------------- kayıt
def sikistirarak_kaydet(gorsel, hedef, kalite):
    while True:
        gorsel.save(hedef, "WEBP", quality=kalite, method=6)
        if os.path.getsize(hedef) <= HEDEF_BOYUT or kalite <= 50:
            break
        kalite -= 5


def kaydet(gorsel, hedef):
    os.makedirs(os.path.dirname(hedef) or ".", exist_ok=True)
    sikistirarak_kaydet(gorsel, hedef, 86)
    kucuk = hedef[:-5] + f"-{KUCUK_GENISLIK}.webp"
    sikistirarak_kaydet(gorsel.resize((KUCUK_GENISLIK, round(gorsel.height * KUCUK_GENISLIK / gorsel.width)), Image.LANCZOS), kucuk, 84)
    return os.path.getsize(hedef) // 1024, os.path.getsize(kucuk) // 1024


def dosya_adi(ad):
    tablo = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
    ad = os.path.splitext(os.path.basename(ad))[0].translate(tablo).lower()
    return re.sub(r"[^a-z0-9]+", "-", ad).strip("-") or "urun"


# ---------------------------------------------------------------- ana akış
def isle(kaynak, hedef, zemin="otomatik", esik=60, yz=True):
    gorsel = ImageOps.exif_transpose(Image.open(kaynak)).convert("RGB")

    if not yz:
        duz, sapma = zemin_duz_mu(gorsel)
        if not duz:
            print(f"  ! {os.path.basename(kaynak)}: zemin düz görünmüyor (sapma {sapma:.0f}). "
                  "Sonuç kötüyse rembg kurun (bkz. Kurulum).")
    maske = maske_yz(gorsel) if yz else maske_duz_zemin(gorsel, esik)

    kutu = maske.point(lambda a: 255 if a > 40 else 0).getbbox()
    if not kutu:
        print(f"  ! {os.path.basename(kaynak)}: ürün bulunamadı (zemin ile ürün çok benzer olabilir). --esik düşürün ya da rembg kurun.")
        return
    pay = 6
    kutu = (max(0, kutu[0] - pay), max(0, kutu[1] - pay), min(gorsel.width, kutu[2] + pay), min(gorsel.height, kutu[3] + pay))
    urun, maske = gorsel.crop(kutu), maske.crop(kutu)

    p = parlaklik(urun, maske)
    tur = zemin if zemin in ZEMINLER else ("koyu" if p >= 0.5 else "acik")
    urun = iyilestir(urun, maske, acik_urun=(tur == "koyu"))
    sonuc = yerlestir(urun, maske, tur)
    kb, kb_kucuk = kaydet(sonuc, hedef)
    print(f"  {os.path.basename(kaynak)} -> {hedef}  (ürün parlaklığı {p:.2f}, {tur} zemin, {kb} KB / {kb_kucuk} KB)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("kaynak", help="Fotoğraf dosyası ya da klasör")
    ap.add_argument("hedef", help=".webp dosyası ya da klasör")
    ap.add_argument("--zemin", choices=["otomatik", "koyu", "acik"], default="otomatik",
                    help="koyu = beyaz ürünler için, acik = siyah ürünler için (varsayılan: otomatik)")
    ap.add_argument("--esik", type=int, default=60,
                    help="Zemin silme hassasiyeti (varsayılan 60). Zemin kalıyorsa artırın, ürün siliniyorsa azaltın.")
    ap.add_argument("--klasik", action="store_true", help="Yapay zekâ yerine renk farkı yöntemini kullan")
    a = ap.parse_args()
    a.yz = not a.klasik and yz_var()
    print("Arka plan silme:", "yapay zekâ (" + YZ_MODEL + ")" if a.yz else "renk farkı (klasik)")

    if os.path.isdir(a.kaynak):
        dosyalar = sorted(f for f in os.listdir(a.kaynak) if f.lower().endswith(UZANTILAR))
        if not dosyalar:
            sys.exit("Klasörde fotoğraf yok.")
        print(f"{len(dosyalar)} fotoğraf işleniyor…")
        for f in dosyalar:
            isle(os.path.join(a.kaynak, f), os.path.join(a.hedef, dosya_adi(f) + ".webp"), a.zemin, a.esik, a.yz)
    else:
        if not a.hedef.lower().endswith(".webp"):
            sys.exit("Hedef .webp ile bitmeli.")
        isle(a.kaynak, a.hedef, a.zemin, a.esik, a.yz)


if __name__ == "__main__":
    main()
