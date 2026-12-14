# Beyazlux Aydınlatma — Web Sitesi

Beyazlux Aydınlatma (2012, İstanbul) kurumsal web sitesi. Merkez ve üretim Bayrampaşa'da, mağaza Şişhane'de;
katalog talepleri e-posta ile alınır. Sayfa düzeni ve kod yapısı **ottopeyzaj.com** sitesiyle aynıdır; görünüm ise aydınlatma markasına göredir:
sıcak beyaz zeminler, ışık rengi (amber) vurgular, logodaki yeşil düğmeler ve kırmızı-yeşil-mavi noktalar,
modern düz yazı tipi (Inter).

Saf HTML, CSS ve JavaScript; derleme adımı yok.

## Sayfalar

| Dosya | İçerik |
|---|---|
| `index.html` | Karşılama slaytı, tanıtım, kullanım alanları, hizmetler (I–IV), öne çıkan ürünler, ürün şeridi, ışık renkleri (2700K–6500K), çalışma süreci, konumlar |
| `urunler.html` | Ürün kataloğu — kategori süzgeci ve arama (`veri/urunler.json`) |
| `hizmetler.html` | Hizmetler: üretim, mağaza satışı, proje bazında satış, katalog ve danışmanlık |
| `projeler.html` | Projeler — mekân türü ve şehir süzgeci (`veri/projeler.json`) |
| `proje.html` | Proje ayrıntısı (`proje.html?id=...`) |
| `hakkimizda.html` | Biz kimiz, ürün grupları, çalışma yaklaşımı, konumlar |
| `iletisim.html` | İletişim bilgileri ve teklif / katalog formu |
| `kvkk.html`, `404.html` | KVKK metni (hazırlanıyor), bulunamayan sayfa |

## Yapı

```
css/style.css          Tüm stiller; renkler :root içinde (--krem, --orta, --vurgu, --isik ...), aydınlık tema 23. bölümde
js/script.js           Ortak: FIRMA bilgileri, menü, veri okuma, ürün/proje kartları, form
js/anasayfa.js         Karşılama slaytı, öne çıkanlar, ürün şeridi
js/urunler.js          Ürün kataloğu süzgeci ve arama
js/projeler.js         Proje listesi ve süzgeç
js/proje-detay.js      Proje ayrıntısı
veri/urunler.json      Ürünler
veri/projeler.json     Projeler ("ornek": true olanlar örnek içeriktir)
fonts/                 Inter (kendi sunucumuzdan)
gorseller/             Web için WebP görseller; her birinin telefon için -800 sürümü var
  logo/                logo-yatay.webp, favicon
  urunler/             Ürün fotoğrafları (gri stüdyo zemini)
  arka-plan/           Karşılama ve sayfa başlığı görselleri
  KAYNAK.md            Görsellerin nereden geldiği
gorseller-orijinal/    Orijinal fotoğraflar — git'e girmez
araclar/               Görsel araçları (aşağıda)
```

## Firma bilgileri

Telefon, WhatsApp, e-posta, adres, LinkedIn ve Instagram **yalnız `js/script.js` içindeki `FIRMA`** nesnesinde yazılır;
sayfalardaki ilgili alanlar buradan doldurulur. Boş bırakılan bilgi sitede görünmez (ör. telefon girilene kadar
telefon satırı ve WhatsApp düğmesi gizlidir).

## İçerik ekleme

1. **Ürün:** fotoğrafı `gorseller-orijinal/` içine koyun ve işleyin (bkz. aşağıda), sonra
   `veri/urunler.json` dosyasına kayıt ekleyin. `ozellikler` içindeki `guc`, `aki`, `renk`, `ip` alanlarından
   doldurulanlar kartta listelenir. Ana sayfada `"onecikan": true` olanlar görünür.
2. **Proje:** `veri/projeler.json` dosyasına kayıt ekleyin. `tur`: `ofis`, `magaza`, `otel`, `konut`,
   `endustriyel`, `dis`. Fotoğraf varsa `"foto": "gorseller/projeler/ad.webp"` yazın; yoksa mekân türüne göre
   çizilmiş ışık illüstrasyonu görünür. Gerçek projeler gelince `"ornek": true` kayıtları silin.

## Görsel araçları

Bir kez kurulum (git'e girmeyen `.venv/` klasörüne; yapay zekâ modeli ilk çalıştırmada ~180 MB iner):

```bash
python3 -m venv .venv && .venv/bin/pip install "rembg[cpu]"
```

- **Ürün fotoğrafı:** arka planı yapay zekâ ile siler, fotoğrafı iyileştirir; beyaz ürünü koyu gri,
  siyah ürünü açık gri stüdyo zeminine koyar (1600×1200 WebP + `-800`):

  ```bash
  .venv/bin/python araclar/urun-fotografi.py gorseller-orijinal/urunler/ gorseller/urunler/
  ```

- **Karşılama ve tanıtım görselleri:** gerçek spotlar raya dizilir, duvara ışık huzmesi çizilir:

  ```bash
  .venv/bin/python araclar/ana-gorsel.py
  ```

- **Diğer fotoğraflar** (proje, mekân): küçültüp WebP'ye çevirir:

  ```bash
  python3 araclar/gorsel-kucult.py kaynak.jpg gorseller/projeler/ad.webp
  ```

Bir fotoğrafı değiştirirken yeni dosya adı kullanın; kaynağını `gorseller/KAYNAK.md` tablosuna yazın.

## Yerelde çalıştırma

```bash
python3 -m http.server 5510
```

Ardından http://localhost:5510 adresini açın (veriler `fetch` ile okunduğu için dosyayı doğrudan açmak çalışmaz).

## Dallar ve yayın (Cloudflare Workers)

Site Cloudflare'de statik dosya olarak yayında (Worker kodu yok, ayarlar `wrangler.jsonc` içinde).
Yayın ottopeyzaj'daki gibi GitHub Actions ile otomatik (`.github/workflows/yayinla.yml`):

| Dal | Ne olur? |
|---|---|
| `main` | Ana kod. Push yayın başlatmaz. |
| `development*` | Push → deneme sitesi https://beyazlux-dev.ottopeyzaj1.workers.dev |
| `production*` | Push → müşteri sitesi https://beyazlux.ottopeyzaj1.workers.dev |

Yayından önce `veri/*.json` dosyaları kontrol edilir; bozuksa yayın yapılmaz.

Gerekli GitHub secret'ları (ottopeyzaj'dakiyle aynı değerler): `CLOUDFLARE_API_TOKEN`
("Edit Cloudflare Workers" şablonu), `CLOUDFLARE_ACCOUNT_ID`.
Elle yayın: GitHub → Actions → "Cloudflare'e yayınla" → Run workflow (yalnız development / production dallarından).

- `.assetsignore`: yüklenmeyecek dosyalar (araçlar, orijinal görseller, `.github`, README...).
- `_headers`: güvenlik ve önbellek başlıkları. Önizleme sürecinde `X-Robots-Tag: noindex` var,
  site Google'da çıkmaz. Gerçek alan adına geçince canlı adres için bu satır kaldırılır ve
  `wrangler.jsonc`'ye `routes` eklenir.

## Yapılacaklar

- [ ] Yeni ürünlerin fotoğrafları: BL.1060.P, BL.2263 sarkıt, tüp LED sarkıt, 8 duvar apliği
- [ ] Hegzagon Lineer Armatür (LinkedIn'de var): fotoğraf ve bilgiler gelince ürünlere ekle
- [ ] Ürün kodları ve teknik değerler (`veri/urunler.json`)
- [ ] Gerçek projeler ve fotoğrafları (`veri/projeler.json`, `gorseller/projeler/`)
- [ ] KVKK aydınlatma metni (`kvkk.html`)
- [ ] Form için sunucu (şimdilik talep ziyaretçinin e-posta programında hazırlanıyor)
- [x] Yayın: ottopeyzaj gibi Cloudflare + GitHub Actions (alan adı hâlâ bekliyor)
