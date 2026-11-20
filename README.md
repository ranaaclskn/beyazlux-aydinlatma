# Beyazlux Aydınlatma — Web Sitesi (Taslak)

Beyazlux Aydınlatma için responsive, aydınlık tonlarda kurumsal web sitesi taslağı. Saf HTML, CSS ve JavaScript; derleme adımı yok.

## Sayfalar

| Dosya | İçerik |
|---|---|
| `index.html` | Ana sayfa: hero, kategoriler, hakkımızda, öne çıkan ürünler/projeler, süreç, yorumlar |
| `urunler.html` | Ürün kataloğu — kategori filtresi ve arama |
| `projeler.html` | Yapılan projeler — tür filtresi ve detay penceresi |
| `iletisim.html` | İletişim bilgileri, teklif formu, harita alanı |

## Yapı

```
assets/
  css/style.css   # Tüm stiller; renkler :root içinde
  js/data.js      # Ürün, kategori ve proje verisi (buradan düzenlenir)
  js/main.js      # Menü, filtreler, modal, sayaçlar, form doğrulama
  img/favicon.svg
```

## Yerelde çalıştırma

```bash
python3 -m http.server 5510
```

Ardından http://localhost:5510 adresini açın.

## Yapılacaklar

- [ ] Telefon, e-posta, adres, WhatsApp ve sosyal medya bilgilerini güncelle (4 HTML dosyasının header/footer'ı)
- [ ] `data.js` içindeki örnek ürün ve projeleri gerçek verilerle değiştir
- [ ] Proje illüstrasyonlarını gerçek fotoğraflarla değiştir
- [ ] İletişim formunu bir backend'e bağla (`main.js` → `TASLAK` yorumu)
- [ ] Google Maps iframe'ini `iletisim.html` içindeki `.map` alanına ekle
