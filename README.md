# Beyazlux Aydınlatma — Web Sitesi (Taslak)

Beyazlux Aydınlatma (2012, İstanbul) için responsive, aydınlık tonlarda kurumsal web sitesi taslağı.
Merkez ve üretim Bayrampaşa'da, mağaza Şişhane'de. Katalog talepleri e-posta ile alınır.
Saf HTML, CSS ve JavaScript; derleme adımı yok.

## Sayfalar

| Dosya | İçerik |
|---|---|
| `index.html` | Ana sayfa: ana görsel, kategoriler, sayfalara kısa bağlantılar, öne çıkan ürünler/projeler |
| `hakkimizda.html` | Hakkımızda: firma, neden Beyazlux, merkez ve mağaza |
| `urunler.html` | Ürün kataloğu — kategori filtresi ve arama |
| `hizmetler.html` | Hizmetler: üretim, mağaza satışı, proje bazında satış, katalog; çalışma süreci |
| `projeler.html` | Yapılan projeler — tür filtresi ve detay penceresi |
| `iletisim.html` | İletişim bilgileri, teklif formu, harita alanı |

## Yapı

```
assets/
  css/style.css        # Tüm stiller; renkler :root içinde (marka: kırmızı / yeşil / mavi)
  js/data.js           # Ürün, kategori ve proje verisi (buradan düzenlenir)
  js/main.js           # Menü, filtreler, modal, sayaçlar, form doğrulama
gorseller/             # Web için küçültülmüş görseller (WebP); her fotoğrafın telefon için -800 sürümü var
  logo/                # logo-yatay.webp, favicon.png, apple-touch-icon.png
  urunler/  projeler/  arka-plan/
  KAYNAK.md            # Görsellerin nereden geldiği
gorseller-orijinal/    # Orijinal büyük dosyalar — git'e girmez (.gitignore)
araclar/
  gorsel-kucult.py     # Fotoğrafı WebP'ye çevirir ve küçültür (+ -800 kopyası)
  urun-fotografi.py    # Ürün fotoğrafını güzelleştirir, gri stüdyo zeminine koyar (+ -800 kopyası)
  ana-gorsel.py        # Ana sayfa görseli: gerçek spotlar raya dizilir, duvara ışık huzmesi çizilir
```

## Ürün fotoğrafları (stüdyo görünümü)

`araclar/urun-fotografi.py` ürün fotoğraflarını otomatik güzelleştirir:

- Arka planı siler, ürünü kırpar; kontrast, beyaz dengesi, netlik ve gürültüyü düzeltir.
- **Beyaz / açık ürünleri koyu gri**, **siyah / koyu ürünleri açık gri** stüdyo zeminine koyar
  (ürün rengi otomatik ölçülür; `--zemin koyu` ya da `--zemin acik` ile elle seçilebilir).
- 1600×1200 (kartlarla aynı 4:3 oran) WebP + telefon için `-800` sürümü yazar.

Arka plan yapay zekâ (rembg, ISNet modeli) ile silinir; beyaz zemindeki beyaz ürünler ve renkli
duvar önündeki ray spotlar da temiz çıkar. Bir kez kurulum gerekir (git'e girmeyen `.venv/` klasörüne):

```bash
python3 -m venv .venv && .venv/bin/pip install "rembg[cpu]"
```

İlk çalıştırmada model (~180 MB) `.venv/rembg-modeller/` içine iner. Fotoğraf başına ~10 sn sürer.

```bash
# Klasördeki tüm fotoğraflar (dosya adları web'e uygun hâle getirilir: "Aura Sarkıt.jpg" -> aura-sarkit.webp)
.venv/bin/python araclar/urun-fotografi.py gorseller-orijinal/urunler/ gorseller/urunler/

# Tek fotoğraf, zemini elle seçerek
.venv/bin/python araclar/urun-fotografi.py gorseller-orijinal/urunler/aura.jpg gorseller/urunler/aura-sarkit-40.webp --zemin koyu
```

rembg kurulu değilse (ya da `--klasik` verilirse) düz zeminlerde çalışan renk farkı yöntemi kullanılır;
orada zemin tam silinmiyorsa `--esik 80`, ürünün kenarı yeniyorsa `--esik 40` deneyin.

**Çekim önerisi:** düz ve ürünle zıt renkte zemin (beyaz ürün → koyu zemin, siyah ürün → açık zemin),
yumuşak ışık, ürünün tamamı kadrajda.

## Fotoğraf ekleme

1. Orijinal fotoğrafı `gorseller-orijinal/` klasörüne koyun.
2. Küçültüp WebP'ye çevirin (Pillow gerekir: `pip install pillow`):

   ```bash
   python3 araclar/gorsel-kucult.py gorseller-orijinal/aura.jpg gorseller/urunler/aura-sarkit-40.webp
   ```

   Yanına telefonlar için `aura-sarkit-40-800.webp` da yazılır. Dosyalar 300 KB altına sıkıştırılır.
3. `assets/js/data.js` içindeki kayda yalnız ana dosyayı yazın: `gorsel: 'urunler/aura-sarkit-40.webp'`.
   Site `srcset` ile ekrana uygun olanı seçer; fotoğrafı olmayan kayıtta ikon / illüstrasyon görünür.
4. Kaynağını `gorseller/KAYNAK.md` tablosuna ekleyin.
5. Bir fotoğrafı değiştirirken yeni bir dosya adı kullanın (tarayıcı önbelleği eskisini göstermesin).

## Yerelde çalıştırma

```bash
python3 -m http.server 5510
```

Ardından http://localhost:5510 adresini açın.

## Yapılacaklar

- [ ] Telefon, e-posta, tam adresler (Bayrampaşa / Şişhane), WhatsApp ve sosyal medya bilgilerini güncelle (4 HTML dosyasının header/footer'ı)
- [x] İlk 10 ürünün fotoğrafları eklendi (ray spot + gömme spot)
- [ ] Bu ürünlerin kodları ve teknik değerleri (`data.js` → TODO)
- [ ] Diğer kategorilerin gerçek ürünleri ve proje fotoğrafları
- [ ] `data.js` içindeki örnek ürün ve projeleri gerçek verilerle değiştir
- [ ] Proje illüstrasyonlarını gerçek fotoğraflarla değiştir
- [ ] İletişim formunu bir backend'e bağla (`main.js` → `TASLAK` yorumu)
- [ ] Merkez ve mağaza için Google Maps iframe'lerini `iletisim.html` içindeki iki `.map` alanına ekle
