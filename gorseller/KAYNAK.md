# Görseller

Web için küçültülmüş görseller burada durur. Orijinaller `gorseller-orijinal/` klasöründedir (git'e girmez).

| Dosya | Kaynak | Not |
|---|---|---|
| logo/logo-yatay.webp | Firma logosu (Beyazlux, 20.11.2026'da iletildi) | Beyaz zemin saydamlaştırıldı, WebP (saydam) |
| logo/favicon.png, logo/apple-touch-icon.png | Logodaki RGB nokta kümesinden kırpıldı | Tarayıcı sekmesi ve telefon ana ekranı |

Yeni fotoğraf eklendikçe bu tabloya kaynağını (kendi çekimimiz, üretici görseli, stok + lisans) yazın.

## Ürün fotoğrafları

Firma tarafından WhatsApp ile iletilen çekimler (04.11.2026). Orijinaller `gorseller-orijinal/whatsapp-1/` ve
`whatsapp-2/` içinde. Hepsi `.venv/bin/python araclar/urun-fotografi.py` ile işlendi (yapay zekâ ile arka plan
silme, beyaz ürün koyu gri / koyu ürün açık gri zemin).

| Dosya | Orijinal (WhatsApp Image 2026-11-04 at …) |
|---|---|
| urunler/kanatli-ray-spot-beyaz-bl1010p.webp | whatsapp-2 / 21.52.37 (1).jpeg |
| urunler/kanatli-ray-spot-oval-beyaz.webp | whatsapp-2 / 21.52.36 (1).jpeg |
| urunler/kanatli-ray-spot-siyah.webp | whatsapp-2 / 21.52.37.jpeg |
| urunler/kanatli-ray-spot-oval-siyah.webp | whatsapp-2 / 21.52.36.jpeg |
| urunler/kanatli-ray-spot-koyu.webp | whatsapp-1 / 21.59.26 (3).jpeg |
| urunler/silindir-ray-spot.webp | whatsapp-1 / 21.59.26 (1).jpeg |
| urunler/uzun-silindir-ray-spot.webp | whatsapp-1 / 21.59.26 (2).jpeg |
| urunler/yonlendirilebilir-gomme-spot-yuvarlak.webp | whatsapp-2 / 21.52.38 (1).jpeg |
| urunler/yonlendirilebilir-gomme-spot-kare.webp | whatsapp-2 / 21.52.38 (2).jpeg |
| urunler/egilebilir-gomme-spot.webp | whatsapp-2 / 21.52.38.jpeg |

Kullanılmayanlar: aynı ürünlerin başka açıları (whatsapp-1 / 21.59.26.jpeg, whatsapp-2 / 21.52.37 (2) ve
21.52.37 (3)) ve logolu hazır stüdyo görseli BL.1010.P (whatsapp-2 / 21.52.39.jpeg).

## Karşılama ve tanıtım görselleri

`.venv/bin/python araclar/ana-gorsel.py` ile üretildi: spotlar firmanın ürün fotoğraflarından yapay zekâ ile
kesilip raya yerleştirildi; duvar ve ışık huzmeleri programla çizildi.

| Dosya | Kullanılan spotlar (whatsapp-2 / …) | Nerede |
|---|---|---|
| arka-plan/karsilama-1.webp (+ -800) | 21.52.37 (1), 21.52.37, 21.52.36 (1), 21.52.37 (3) | Ana sayfa slayt 1, sayfa başlıkları |
| arka-plan/karsilama-2.webp (+ -800) | 21.52.36, 21.52.37 (3), 21.52.37 | Ana sayfa slayt 2, sayfa başlıkları, katalog çağrısı |
| arka-plan/ana-gorsel.webp (+ -800) | 21.52.37 (1), 21.52.37, 21.52.37 (3) | Ana sayfa tanıtım, Hizmetler II |
