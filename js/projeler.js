// =========================================
// PROJE LİSTESİ (projeler.html)
// Kartlar veri/projeler.json dosyasından oluşturulur.
// Sayfa açılınca ilk 6 proje gelir; aşağı kaydırıp listenin sonuna
// yaklaşınca sıradaki 6 proje eklenir. Büyük / küçük kart düzeni
// eklenen kartlarda da sürer (bkz. css: .proje-izgara).
// Soldaki kutucuklar projeleri süzer:
//   - Mekân türü: projedeki "tur" bilgisi (ofis, magaza, otel...).
//     Adresteki ?tur=ofis gibi bir bilgi o kutucuğu işaretli açar.
//   - Şehir: projelerdeki "sehir" bilgisinden kendiliğinden oluşur.
// Bir grupta hiçbir kutucuk işaretli değilse o grup süzmez; işaretliyse
// projenin işaretlenenlerden en az birine uyması gerekir.
// =========================================

const projeListesi = document.getElementById("proje-listesi");
const dahaFazla = document.getElementById("daha-fazla");
const isListesi = document.getElementById("is-listesi");
const sehirListesi = document.getElementById("sehir-listesi");
const temizle = document.getElementById("suzgec-temizle");
const SAYFA_BOYU = 6;
const ISLER = {
  ofis: "Ofis", magaza: "Mağaza & Showroom", otel: "Otel & Restoran",
  konut: "Konut", endustriyel: "Endüstriyel", dis: "Dış Mekân",
};

// Seçeneklerin solundaki ince çizgili simgeler (renk yazıdan gelir)
const svg = (ic) => `<svg class="secim-simge" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
const SIMGELER = {
  tur: svg('<path d="M12 3v4"/><path d="M6 13c0-3.3 2.7-6 6-6s6 2.7 6 6z"/><path d="M10 16a2 2 0 0 0 4 0"/><path d="M12 20v1M7 19l-1 1M17 19l1 1"/>'),
  sehir: svg('<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 0 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
};

let tumProjeler = [];
let gorunenler = [];
let gosterilen = 0;
const seciliIsler = new Set();
const seciliSehirler = new Set();

const adrestekiTur = new URLSearchParams(location.search).get("tur");
if (adrestekiTur in ISLER) seciliIsler.add(adrestekiTur);

// Sıradaki grubu listenin sonuna ekler; hepsi gösterildiyse false döner
function sonrakileriGoster() {
  const grup = gorunenler.slice(gosterilen, gosterilen + SAYFA_BOYU);
  projeListesi.insertAdjacentHTML("beforeend", grup.map(projeKartiOlustur).join(""));
  gosterilen += grup.length;

  const bitti = gosterilen >= gorunenler.length;
  dahaFazla.hidden = bitti;
  return !bitti;
}

// İşaretçi ekrana 400px yaklaşınca yeni grup eklenir
const gozcu = new IntersectionObserver((girdiler) => {
  if (girdiler.some((g) => g.isIntersecting) && !sonrakileriGoster()) gozcu.disconnect();
}, { rootMargin: "400px 0px" });

// İşaretli işlere ve şehirlere uyan projelerle listeyi baştan kurar
function listeyiKur() {
  gozcu.disconnect();
  projeListesi.innerHTML = "";
  gosterilen = 0;
  gorunenler = tumProjeler.filter((p) =>
    (!seciliIsler.size || seciliIsler.has(p.tur)) &&
    (!seciliSehirler.size || seciliSehirler.has(p.sehir)));
  temizle.hidden = !seciliIsler.size && !seciliSehirler.size;

  if (!gorunenler.length) {
    projeListesi.innerHTML = '<p class="sonuc-yok">Seçiminize uyan proje yok.</p>';
    dahaFazla.hidden = true;
    return;
  }
  if (sonrakileriGoster()) gozcu.observe(dahaFazla);
}

// Bir seçim grubunu çizer: secenekler [{ deger, ad, sayi, simge }], secililer bir Set.
// Her satır gizli bir kutucuktur; satıra tıklayınca işaretlenir ya da kalkar.
// Kutucuk değişince seçim güncellenir ve liste yeniden kurulur.
function kutulariOlustur(kapsayici, secenekler, secililer) {
  kapsayici.innerHTML = secenekler
    .map(({ deger, ad, sayi, simge }) => `
      <label class="secim">
        <input type="checkbox" value="${guvenli(deger)}"${secililer.has(deger) ? " checked" : ""}>
        ${simge}
        <span class="secim-ad">${guvenli(ad)}</span>
        <span class="secim-sayi">${sayi}</span>
      </label>`)
    .join("");

  kapsayici.querySelectorAll("input").forEach((kutu) => {
    kutu.addEventListener("change", () => {
      if (kutu.checked) secililer.add(kutu.value);
      else secililer.delete(kutu.value);
      listeyiKur();
    });
  });
}

// Her seçeneğin yanında kaç proje olduğu yazar
function secimleriOlustur() {
  const isSayisi = (tur) => tumProjeler.filter((p) => p.tur === tur).length;
  kutulariOlustur(isListesi,
    Object.entries(ISLER).filter(([deger]) => isSayisi(deger)).map(([deger, ad]) => ({ deger, ad, sayi: isSayisi(deger), simge: SIMGELER.tur })),
    seciliIsler);

  const sehirSayisi = {};
  for (const p of tumProjeler) if (p.sehir) sehirSayisi[p.sehir] = (sehirSayisi[p.sehir] || 0) + 1;
  kutulariOlustur(sehirListesi,
    Object.keys(sehirSayisi)
      .sort((a, b) => a.localeCompare(b, "tr"))
      .map((sehir) => ({ deger: sehir, ad: sehir, sayi: sehirSayisi[sehir], simge: SIMGELER.sehir })),
    seciliSehirler);
}

// "Seçimi temizle": bütün kutucuklar boşalır, tüm projeler görünür
temizle.addEventListener("click", () => {
  seciliIsler.clear();
  seciliSehirler.clear();
  secimleriOlustur();
  listeyiKur();
});

veriGetir("projeler")
  .then((projeler) => {
    tumProjeler = projeler;
    if (!projeler.length) {
      projeListesi.innerHTML = '<p class="sonuc-yok">Henüz proje eklenmedi.</p>';
      return;
    }
    secimleriOlustur();
    listeyiKur();
  })
  .catch(() => {
    projeListesi.innerHTML = '<p class="sonuc-yok">Projeler şu an yüklenemedi.</p>';
  });
