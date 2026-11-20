/* =========================================================
   Beyazlux — İçerik verisi
   Ürünleri, kategorileri ve projeleri buradan düzenleyin.
   NOT: Aşağıdaki tüm ürün adları, değerler ve projeler
   ÖRNEK (taslak) verilerdir; gerçek bilgilerle değiştirin.

   FOTOĞRAF EKLEME (ottopeyzaj ile aynı düzen):
   1) Orijinali gorseller-orijinal/ klasörüne koyun (git'e girmez).
   2) Ürün fotoğrafı: python3 araclar/urun-fotografi.py gorseller-orijinal/urunler/ gorseller/urunler/
      → arka plan silinir, foto iyileştirilir; beyaz ürün koyu gri, siyah ürün açık gri zemine konur.
      Proje / mekân fotoğrafı: python3 araclar/gorsel-kucult.py kaynak.jpg gorseller/projeler/ad.webp
      → her ikisi de ad.webp (1600px) + ad-800.webp (telefon) üretir.
   3) Kayda yalnız ana dosyayı yazın:  gorsel: 'urunler/aura-sarkit-40.webp'
      Proje fotoğrafları için gorseller/projeler/ kullanılır.
   Fotoğrafı olmayan kayıtta ikon / ışık illüstrasyonu gösterilir.
   ========================================================= */

const ICONS = {
  sarkit: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M24 4v12"/><path d="M21 16h6"/><path d="M10 32c0-8 6-16 14-16s14 8 14 16z"/><path d="M20 32a4 4 0 0 0 8 0"/><path d="M24 40v3M16 39l-2 3M32 39l2 3" opacity=".55"/></svg>',
  spot: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3.5" fill="currentColor"/></svg>',
  lineer: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6v12M36 6v12"/><rect x="4" y="18" width="40" height="7" rx="2"/><path d="M8 25h32" opacity=".5"/><path d="M12 31l-2 6M24 31v6M36 31l2 6" opacity=".55"/></svg>',
  ray: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h40"/><path d="M14 9v6M33 9v6"/><rect x="9" y="15" width="10" height="15" rx="3" transform="rotate(-18 14 22)"/><rect x="28" y="15" width="10" height="15" rx="3" transform="rotate(18 33 22)"/><path d="M14 34l-3 7M35 34l3 7" opacity=".55"/></svg>',
  panel: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="7" width="34" height="34" rx="3"/><rect x="12" y="12" width="24" height="24" rx="1.5"/><path d="M24 12v24M12 24h24" opacity=".4"/></svg>',
  serit: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 30c6-14 14 10 20-2s14-10 20 0"/><circle cx="10" cy="23" r="1.6" fill="currentColor"/><circle cx="19" cy="31" r="1.6" fill="currentColor"/><circle cx="28" cy="24" r="1.6" fill="currentColor"/><circle cx="38" cy="22" r="1.6" fill="currentColor"/></svg>',
  dis: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="8" width="12" height="32" rx="3"/><path d="M18 16h12"/><path d="M21 12h6" opacity=".5"/><path d="M12 42h24"/><path d="M12 14l-4-2M36 14l4-2M12 20H7M36 20h5" opacity=".55"/></svg>',
  projektor: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="32" height="22" rx="3"/><rect x="13" y="13" width="22" height="12" rx="1.5"/><path d="M24 30v6M24 36l-8 6M24 36l8 6"/></svg>'
};

const CATEGORIES = [
  { id: 'sarkit', name: 'Sarkıt Armatürler' },
  { id: 'spot', name: 'Gömme Spotlar' },
  { id: 'lineer', name: 'Lineer Sistemler' },
  { id: 'ray', name: 'Ray Spotlar' },
  { id: 'panel', name: 'LED Paneller' },
  { id: 'serit', name: 'LED Şerit & Profil' },
  { id: 'dis', name: 'Dış Mekân' },
  { id: 'projektor', name: 'Projektörler' }
];

/* tone: 'warm' (sıcak beyaz) veya 'cool' (gün ışığı) — kart arka planını belirler */
const PRODUCTS = [
  /* ---- Gerçek ürünler (fotoğraflar 04.11.2026 WhatsApp çekimleri, araclar/urun-fotografi.py ile işlendi) ----
     TODO: ürün kodları (BL.xxxx), güç / lümen / renk sıcaklığı / IP değerleri. Teknik değer
     girilmeyen kartta özellik satırı gizlenir. */
  { code: 'BL.1010.P', name: 'Kanatlı Ray Spot – Beyaz', cat: 'ray', gorsel: 'urunler/kanatli-ray-spot-beyaz-bl1010p.webp', featured: true },
  { code: '', name: 'Kanatlı Ray Spot – Siyah', cat: 'ray', gorsel: 'urunler/kanatli-ray-spot-siyah.webp', featured: true },
  { code: '', name: 'Oval Gövdeli Ray Spot – Beyaz', cat: 'ray', gorsel: 'urunler/kanatli-ray-spot-oval-beyaz.webp' },
  { code: '', name: 'Oval Gövdeli Ray Spot – Siyah', cat: 'ray', gorsel: 'urunler/kanatli-ray-spot-oval-siyah.webp' },
  { code: '', name: 'Kanatlı Ray Spot – Koyu Renk', cat: 'ray', gorsel: 'urunler/kanatli-ray-spot-koyu.webp' },
  { code: '', name: 'Silindir Ray Spot', cat: 'ray', gorsel: 'urunler/silindir-ray-spot.webp' },
  { code: '', name: 'Uzun Silindir Ray Spot', cat: 'ray', gorsel: 'urunler/uzun-silindir-ray-spot.webp' },
  { code: '', name: 'Yönlendirilebilir Gömme Spot – Yuvarlak', cat: 'spot', gorsel: 'urunler/yonlendirilebilir-gomme-spot-yuvarlak.webp', featured: true },
  { code: '', name: 'Yönlendirilebilir Gömme Spot – Kare', cat: 'spot', gorsel: 'urunler/yonlendirilebilir-gomme-spot-kare.webp', featured: true },
  { code: '', name: 'Eğilebilir Gömme Spot (Gimbal)', cat: 'spot', gorsel: 'urunler/egilebilir-gomme-spot.webp' },

  /* ---- Aşağıdakiler ÖRNEK veridir (gerçek ürün ve fotoğraf gelince değiştirin) ---- */
  { code: 'BLX-SR-40', name: 'Aura Sarkıt Ø40', cat: 'sarkit', w: '32W', lm: '3600', cct: '3000K', ip: 'IP20', tone: 'warm' },
  { code: 'BLX-SR-60R', name: 'Halo Ring Ø60', cat: 'sarkit', w: '48W', lm: '5200', cct: '3/4K', ip: 'IP20', tone: 'warm' },
  { code: 'BLX-LN-120', name: 'Line 120 Lineer', cat: 'lineer', w: '40W', lm: '4800', cct: '4000K', ip: 'IP20', tone: 'cool' },
  { code: 'BLX-LN-UD', name: 'Line Up & Down', cat: 'lineer', w: '60W', lm: '7200', cct: '4000K', ip: 'IP20', tone: 'cool' },
  { code: 'BLX-PN-6060', name: 'Panel 60×60 Backlit', cat: 'panel', w: '36W', lm: '4300', cct: '4000K', ip: 'IP40', tone: 'cool' },
  { code: 'BLX-ST-24', name: 'Flex 24V Şerit LED', cat: 'serit', w: '14.4W/m', lm: '1400', cct: '2700K', ip: 'IP20', tone: 'warm' },
  { code: 'BLX-DM-80', name: 'Bollard 80 Peyzaj', cat: 'dis', w: '9W', lm: '700', cct: '3000K', ip: 'IP65', tone: 'warm' },
  { code: 'BLX-DM-UD', name: 'Wall Up-Down Aplik', cat: 'dis', w: '2×6W', lm: '980', cct: '3000K', ip: 'IP65', tone: 'warm' },
  { code: 'BLX-PJ-100', name: 'Flood 100 Projektör', cat: 'projektor', w: '100W', lm: '13000', cct: '4000K', ip: 'IP66', tone: 'cool' }
];

const PROJECT_TYPES = [
  { id: 'ofis', name: 'Ofis' },
  { id: 'magaza', name: 'Mağaza & Showroom' },
  { id: 'otel', name: 'Otel & Restoran' },
  { id: 'konut', name: 'Konut' },
  { id: 'endustriyel', name: 'Endüstriyel' },
  { id: 'dis', name: 'Dış Mekân & Cephe' }
];

const PROJECTS = [
  { title: 'Kurumsal Genel Merkez Ofisi', type: 'ofis', location: 'İstanbul, Maslak', year: 2025, area: '6.200 m²', fixtures: '1.850', saving: '%42',
    desc: 'Açık ofis, toplantı ve yönetim katlarında UGR<19 lineer sistemler ve DALI kontrollü aydınlatma. Gün ışığı sensörleriyle enerji tüketimi önemli ölçüde düşürüldü.',
    products: ['Line 120 Lineer', 'Panel 60×60 Backlit', 'Deep Antiglare 15'] },
  { title: 'Butik Mağaza Zinciri', type: 'magaza', location: 'İstanbul, Nişantaşı', year: 2025, area: '850 m²', fixtures: '420', saving: '%35',
    desc: 'Ürünleri öne çıkaran CRI 90+ ray spotlar ve vitrin vurgu aydınlatması. 6 şubede standart aydınlatma kurgusu uygulandı.',
    products: ['Track 30 Ray Spot', 'Track Zoom 20', 'Flex 24V Şerit LED'] },
  { title: 'Sahil Otel Lobi & Restoran', type: 'otel', location: 'Muğla, Bodrum', year: 2024, area: '2.400 m²', fixtures: '760', saving: '%38',
    desc: 'Lobi, restoran ve teras alanlarında sıcak atmosfer yaratan dekoratif sarkıtlar ve sahne senaryolu dimmer sistemi.',
    products: ['Aura Sarkıt Ø40', 'Halo Ring Ø60', 'Wall Up-Down Aplik'] },
  { title: 'Bahçeli Villa Aydınlatması', type: 'konut', location: 'İzmir, Urla', year: 2024, area: '540 m²', fixtures: '210', saving: '%30',
    desc: 'İç mekânda 2700K sıcak ışık, gizli şerit LED detayları ve bahçede peyzaj aydınlatması ile bütüncül konut projesi.',
    products: ['Dot Gömme Spot 10', 'Flex 24V Şerit LED', 'Bollard 80 Peyzaj'] },
  { title: 'Lojistik Dağıtım Deposu', type: 'endustriyel', location: 'Kocaeli, Gebze', year: 2023, area: '18.000 m²', fixtures: '640', saving: '%58',
    desc: 'Metal halide armatürlerin yüksek verimli LED high-bay sistemlerle değiştirilmesi. Raf aralarında hareket sensörlü kontrol.',
    products: ['Flood 100 Projektör', 'Line Up & Down'] },
  { title: 'Tarihi Bina Cephe Aydınlatması', type: 'dis', location: 'Ankara, Ulus', year: 2023, area: '1.100 m² cephe', fixtures: '180', saving: '%45',
    desc: 'Tescilli yapının dokusuna zarar vermeden, cephe yıkama ve vurgu armatürleriyle gece kimliği kazandırıldı.',
    products: ['Flood 100 Projektör', 'Wall Up-Down Aplik'] },
  { title: 'Mobilya Showroom', type: 'magaza', location: 'Bursa, Nilüfer', year: 2024, area: '1.600 m²', fixtures: '520', saving: '%33',
    desc: 'Teşhir alanlarına göre ayarlanabilir ray spotlar ve gün ışığına yakın genel aydınlatma.',
    products: ['Track 30 Ray Spot', 'Panel 60×60 Backlit'] },
  { title: 'Teknoloji Şirketi Ofisi', type: 'ofis', location: 'Ankara, Çankaya', year: 2022, area: '2.800 m²', fixtures: '690', saving: '%40',
    desc: 'Çalışan konforu odaklı, insan merkezli (HCL) aydınlatma ile gün boyu değişen renk sıcaklığı.',
    products: ['Line 120 Lineer', 'Halo Ring Ø60'] },
  { title: 'Rezidans Peyzaj Aydınlatması', type: 'dis', location: 'İstanbul, Beykoz', year: 2025, area: '9.000 m²', fixtures: '310', saving: '%36',
    desc: 'Yürüyüş yolları, havuz çevresi ve ağaç vurgularıyla güvenli ve estetik bir gece peyzajı.',
    products: ['Bollard 80 Peyzaj', 'Wall Up-Down Aplik', 'Flex 24V Şerit LED'] }
];
