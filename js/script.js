// =========================================
// FİRMA BİLGİLERİ
// Telefon, WhatsApp vb. sadece burada yazılır; sayfalardaki
// data-firma="..." alanları buradan otomatik doldurulur.
// Boş bırakılan bilgi sayfada görünmez (iletişim sayfasında satırı gizli kalır).
// =========================================

// Mağaza adresi Google'daki işletme kaydıyla aynı yazılır
const MAGAZA_ADRESI = "Bereketzade Mah., Okçumusa Cad., Erseven Han, 34421 Beyoğlu / İstanbul";
const MERKEZ_ADRESI = "Altıntepsi Mah., Gaziosmanpaşa Sok. No: 75/A, Bayrampaşa / İstanbul";

const FIRMA = {
  telefon: "0541 693 63 37",         // Instagram profili ve ürün afişlerinden
  whatsapp: "905416936337",          // Sadece rakam, ülke koduyla
  eposta: "info@beyazlux.com.tr",
  magazaAdresi: MAGAZA_ADRESI,
  merkezAdresi: MERKEZ_ADRESI,
  // Birden fazla adres alt alta yazılır (\n yeni satır demek)
  adres: "Mağaza (Şişhane): " + MAGAZA_ADRESI + "\n" +
         "Merkez ve üretim (Bayrampaşa): " + MERKEZ_ADRESI,
  // "Yol tarifi" bağlantıları mağazayı Google Haritalar'da açar
  harita: "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent("Beyazlux Aydınlatma, Erseven Han, Okçumusa Caddesi, Bereketzade, 34421 Beyoğlu, İstanbul"),
  calismaSaatleri: "",
  instagram: "https://www.instagram.com/beyazluxlighting/",
  linkedin: "https://www.linkedin.com/services/page/b14799325494583366/",
};

// Bu alanlar bağlantıdır: yazısı (ör. "LinkedIn") kalır, sadece adresi doldurulur
const BAGLANTI_ALANLARI = ["instagram", "linkedin", "harita"];

function firmaBilgileriniDoldur() {
  document.querySelectorAll("[data-firma]").forEach((alan) => {
    const deger = FIRMA[alan.dataset.firma];
    // Bilgi yoksa iletişim listesindeki satır gizli kalır
    if (!deger) {
      if (alan.closest("[data-firma-satiri]")) alan.closest("[data-firma-satiri]").hidden = true;
      return;
    }

    if (BAGLANTI_ALANLARI.includes(alan.dataset.firma)) alan.href = deger;
    else alan.textContent = deger;
    if (alan.closest("[data-firma-satiri]")) alan.closest("[data-firma-satiri]").hidden = false;
    // 0212... -> tel:+90212... (yurt dışından aranınca da çalışsın)
    if (alan.dataset.firma === "telefon") alan.href = "tel:" + deger.replace(/\s/g, "").replace(/^0/, "+90");
    if (alan.dataset.firma === "eposta") alan.href = "mailto:" + deger;
  });

  // Katalog talebi bağlantıları: konu satırı hazır e-posta açılır
  document.querySelectorAll("[data-katalog]").forEach((baglanti) => {
    if (FIRMA.eposta) baglanti.href = "mailto:" + FIRMA.eposta + "?subject=" + encodeURIComponent("Katalog Talebi");
  });

  // WhatsApp bağlantıları: numara yoksa düğme gizlenir.
  // Sohbet hazır bir selamla açılır, ziyaretçi sadece gönder'e basar.
  const whatsappMesaji = encodeURIComponent("Merhaba, web sitenizden ulaşıyorum.");
  document.querySelectorAll("[data-whatsapp]").forEach((baglanti) => {
    if (FIRMA.whatsapp) {
      baglanti.href = "https://wa.me/" + FIRMA.whatsapp + "?text=" + whatsappMesaji;
      baglanti.target = "_blank";
      baglanti.rel = "noopener";
    } else {
      (baglanti.closest("[data-firma-satiri]") || baglanti).hidden = true;
    }
  });
}

firmaBilgileriniDoldur();

// Alt bölümdeki yıl kendiliğinden güncellensin
document.querySelectorAll(".yil").forEach((alan) => {
  alan.textContent = new Date().getFullYear();
});

// Google'ın firmayı tanıması için firma bilgisi (schema.org işaretlemesi).
// Sadece ana sayfaya eklenir; FIRMA'da boş olan bilgiler eklenmez.
function firmaIsaretlemesiEkle() {
  const site = location.origin + "/";
  const bilgi = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Beyazlux Aydınlatma",
    alternateName: "BeyazLux Lighting",
    description: "2012'den bu yana İstanbul Bayrampaşa'da aydınlatma ürünleri üretimi ve satışı; Şişhane'de mağaza.",
    foundingDate: "2012",
    url: site,
    logo: site + "gorseller/logo/logo-yatay.webp",
    image: site + "gorseller/arka-plan/karsilama-1.webp",
  };
  if (FIRMA.telefon) bilgi.telephone = FIRMA.telefon;
  if (FIRMA.eposta) bilgi.email = FIRMA.eposta;
  if (FIRMA.magazaAdresi) {
    bilgi.address = {
      "@type": "PostalAddress",
      streetAddress: "Bereketzade Mah., Okçumusa Cad., Erseven Han",
      postalCode: "34421",
      addressLocality: "Beyoğlu",
      addressRegion: "İstanbul",
      addressCountry: "TR",
    };
  }
  if (FIRMA.harita) bilgi.hasMap = FIRMA.harita;
  const profiller = [FIRMA.instagram, FIRMA.linkedin].filter(Boolean);
  if (profiller.length) bilgi.sameAs = profiller;

  const etiket = document.createElement("script");
  etiket.type = "application/ld+json";
  etiket.textContent = JSON.stringify(bilgi);
  document.head.appendChild(etiket);
}

// Karşılama alanı (.hero) sadece ana sayfada var
if (document.querySelector(".hero")) firmaIsaretlemesiEkle();


// =========================================
// HAMBURGER MENÜ (tablet ve telefon görünümü)
// =========================================

const menuDugmesi = document.querySelector(".menu-dugmesi");
const anaMenu = document.getElementById("ana-menu");

function menuyuAyarla(acik) {
  anaMenu.classList.toggle("acik", acik);
  menuDugmesi.setAttribute("aria-expanded", acik);
  menuDugmesi.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
}

menuDugmesi.addEventListener("click", () => {
  menuyuAyarla(!anaMenu.classList.contains("acik"));
});

anaMenu.querySelectorAll("a").forEach((baglanti) => {
  baglanti.addEventListener("click", () => menuyuAyarla(false));
});

document.addEventListener("keydown", (olay) => {
  if (olay.key === "Escape") menuyuAyarla(false);
});


// =========================================
// VERİ OKUMA (ürünler ve projeler)
// veri/ klasöründeki .json dosyalarından okunur.
// =========================================

async function veriGetir(ad) {
  const yanit = await fetch("veri/" + ad + ".json");
  if (!yanit.ok) throw new Error(ad + " verisi okunamadı");
  return yanit.json();
}

// Veriyi HTML'e koymadan önce < > & " ' karakterlerini zararsız hale getirir (XSS koruması).
function guvenli(metin) {
  return String(metin ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const SPOT_SIMGESI = `
  <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
    <circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="3"/>
  </svg>`;

// .webp fotoğrafların yanında telefonlar için -800.webp kopyası da var
// (araclar/gorsel-kucult.py ve araclar/urun-fotografi.py üretir). Tarayıcı ekrana uygun olanı seçer.
function kaynakSeti(dosya, boyutlar = "(max-width: 640px) 100vw, 33vw") {
  if (!dosya.endsWith(".webp")) return "";
  const kucuk = dosya.replace(/\.webp$/, "-800.webp");
  return `srcset="${guvenli(kucuk)} 800w, ${guvenli(dosya)} 1600w" sizes="${boyutlar}"`;
}

// Ürün kartı. Teknik değerlerden yalnız girilmiş olanlar listelenir.
// projeler: bu ürünün kullanıldığı projeler ([{id, ad}]), ürünler sayfasında doldurulur
const OZELLIK_ADLARI = {
  guc: "Güç", aki: "Işık akısı", renk: "Renk sıcaklığı", ip: "Koruma", led: "LED", surucu: "Sürücü",
  hareket: "Hareket", ray: "Ray uyumu", duy: "Duy", govde: "Gövde", secenekler: "Seçenekler",
  olcu: "Ölçü", garanti: "Garanti",
};

// Fotoğrafı henüz olmayan ürünlerde kategoriye göre çizgi simge gösterilir
const cizgi = (ic) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic}</svg>`;
const KATEGORI_SIMGELERI = {
  "Ray Spotlar": cizgi('<path d="M4 9h40"/><path d="M14 9v6M33 9v6"/><rect x="9" y="15" width="10" height="15" rx="3" transform="rotate(-18 14 22)"/><rect x="28" y="15" width="10" height="15" rx="3" transform="rotate(18 33 22)"/>'),
  "Gömme Spotlar": cizgi('<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="3"/>'),
  "Sarkıt Armatürler": cizgi('<path d="M24 4v20"/><path d="M18 4h12"/><rect x="19" y="24" width="10" height="16" rx="3"/><path d="M21 44h6" opacity=".6"/>'),
  "Bahçe ve Duvar Aplikleri": cizgi('<rect x="18" y="10" width="12" height="26" rx="3"/><path d="M14 10v26"/><path d="M20 40l-3 5M24 40v5M28 40l3 5" opacity=".6"/>'),
};

function urunKartiOlustur(urun, projeler = []) {
  const gorsel = urun.foto
    ? `<img src="${guvenli(urun.foto)}" ${kaynakSeti(urun.foto)} alt="${guvenli(urun.ad)}" loading="lazy">`
    : KATEGORI_SIMGELERI[urun.kategori] || SPOT_SIMGESI;
  const ozellikler = Object.entries(OZELLIK_ADLARI)
    .filter(([anahtar]) => urun.ozellikler?.[anahtar])
    .map(([anahtar, ad]) => `<dt>${ad}</dt><dd>${guvenli(urun.ozellikler[anahtar])}</dd>`)
    .join("");
  const teklifAdresi = "iletisim.html?urun=" + encodeURIComponent(urun.kod ? urun.kod + " – " + urun.ad : urun.ad) + "#teklif";

  return `
    <article class="urun-kart" id="urun-${guvenli(urun.id)}">
      <div class="urun-gorsel">${gorsel}</div>
      <div class="urun-icerik">
        <div><span class="etiket">${guvenli(urun.kategori)}</span></div>
        <h3>${guvenli(urun.ad)}</h3>
        ${urun.kod ? `<p class="latin-ad">Ürün kodu: ${guvenli(urun.kod)}</p>` : '<p class="latin-ad"></p>'}
        ${urun.aciklama ? `<p>${guvenli(urun.aciklama)}</p>` : ""}
        ${ozellikler ? `<dl class="urun-ozellik">${ozellikler}</dl>` : ""}
        ${projeler.length ? `<p class="urun-projeler">Kullanıldığı proje: ${projeler.map((p) =>
          `<a href="proje.html?id=${encodeURIComponent(p.id)}">${guvenli(p.ad)}</a>`).join(", ")}</p>` : ""}
        <p class="urun-teklif"><a class="ok-baglanti" href="${teklifAdresi}">Teklif isteyin &rarr;</a></p>
      </div>
    </article>`;
}

// Projelerin fotoğrafı yoksa mekân türüne göre çizilmiş ışık illüstrasyonu gösterilir (bkz. css: .sahne)
function projeGorseli(proje, boyutlar) {
  if (proje.foto) return `<img src="${guvenli(proje.foto)}" ${kaynakSeti(proje.foto, boyutlar)} alt="${guvenli(proje.ad)}" loading="lazy">`;
  return `<div class="sahne sahne--${guvenli(proje.tur)}" aria-hidden="true"><span class="sahne-obj o1"></span><span class="sahne-obj o2"></span></div>`;
}

// Proje kartı: büyük görsel, başlık, kısa açıklama ve konum.
// Izgarada kartlar büyük / küçük sırayla dizilir (bkz. css: .proje-izgara).
function projeKartiOlustur(proje) {
  const ornek = proje.ornek ? ' <span class="etiket etiket--ornek">Örnek içerik</span>' : "";
  return `
    <article class="proje-kart">
      <a href="proje.html?id=${encodeURIComponent(proje.id)}">
        <div class="proje-gorsel">${projeGorseli(proje, "(max-width: 640px) 100vw, 66vw")}</div>
        <div class="proje-bilgi">
          <h3>${guvenli(proje.ad)}${ornek}</h3>
          <p class="proje-ozet">${guvenli(proje.kisaAciklama)}</p>
          ${proje.konum ? `<p class="proje-konum">${guvenli(proje.konum)}</p>` : ""}
        </div>
      </a>
    </article>`;
}


// =========================================
// TEKLİF FORMU (iletisim.html)
// Sunucu (ör. /api/teklif) kurulana kadar form bilgileri e-posta olarak hazırlanır:
// ziyaretçi "E-postayla gönder" düğmesine basınca kendi e-posta programı açılır.
// WhatsApp numarası girilmişse WhatsApp ile gönderme de önerilir.
// =========================================

const teklifFormu = document.getElementById("teklif-formu");

if (teklifFormu) {
  const formMesaji = teklifFormu.querySelector(".form-mesaj");
  const adres = new URLSearchParams(location.search);

  // Ürün kartından ?urun=..., katalog bağlantısından ?konu=katalog ile gelindiyse formu hazırla
  if (adres.get("urun")) {
    teklifFormu.elements.konu.value = "Ürün fiyat teklifi";
    teklifFormu.elements.mesaj.value = `"${adres.get("urun")}" ürünü için fiyat teklifi almak istiyorum.\nAdet: `;
  }
  if (adres.get("konu") === "katalog") {
    teklifFormu.elements.konu.value = "Katalog talebi";
    teklifFormu.elements.mesaj.value = "Güncel ürün kataloğunuzu e-posta ile almak istiyorum.";
  }
  const secilenHizmet = adres.get("hizmet");
  if (secilenHizmet) teklifFormu.elements.konu.value = secilenHizmet;

  function mesajGoster(tur, baslik, ...icerik) {
    formMesaji.className = "form-mesaj form-mesaj--" + tur;
    const b = document.createElement("strong");
    b.textContent = baslik;
    formMesaji.replaceChildren(b, ...icerik);
    formMesaji.scrollIntoView({ behavior: "smooth", block: "center" });
    formMesaji.focus({ preventScroll: true });
  }

  function eksikAlanlar() {
    return [...teklifFormu.querySelectorAll(":invalid")].map((alan) =>
      alan.type === "checkbox"
        ? "KVKK Aydınlatma Metni onayı"
        : teklifFormu.querySelector(`label[for="${alan.id}"]`).textContent.replace("*", "").trim()
    );
  }

  teklifFormu.addEventListener("submit", (olay) => {
    olay.preventDefault();
    teklifFormu.classList.add("denendi");  // Hatalı alanlar kırmızı görünsün

    if (!teklifFormu.checkValidity()) {
      const liste = document.createElement("ul");
      liste.append(...eksikAlanlar().map((ad) => Object.assign(document.createElement("li"), { textContent: ad })));
      mesajGoster("hata", "Talebiniz gönderilmedi. Lütfen şu alanları doldurun:", liste);
      return;
    }

    const f = teklifFormu.elements;
    const bilgiler = [
      "Ad Soyad: " + f.ad.value,
      "Telefon: " + f.telefon.value,
      f.eposta.value && "E-posta: " + f.eposta.value,
      f.firma.value && "Firma: " + f.firma.value,
    ].filter(Boolean);
    const mesaj = ["Merhaba,", "", f.mesaj.value, "", ...bilgiler].join("\n");

    const dugmeler = [];
    if (FIRMA.eposta) {
      dugmeler.push(Object.assign(document.createElement("a"), {
        className: "dugme",
        href: "mailto:" + FIRMA.eposta + "?subject=" + encodeURIComponent(f.konu.value + " – " + f.ad.value) + "&body=" + encodeURIComponent(mesaj),
        textContent: "E-postayla gönder",
      }));
    }
    if (FIRMA.whatsapp) {
      dugmeler.push(Object.assign(document.createElement("a"), {
        className: "dugme dugme--cizgi",
        href: "https://wa.me/" + FIRMA.whatsapp + "?text=" + encodeURIComponent(f.konu.value + "\n" + mesaj),
        target: "_blank",
        rel: "noopener",
        textContent: "WhatsApp'ta gönder",
      }));
    }
    const kutu = document.createElement("p");
    kutu.className = "form-dugmeleri";
    kutu.append(...dugmeler);
    mesajGoster("uyari", "Talebiniz hazır.",
      " Aşağıdaki düğmeye basınca bilgileriniz e-posta programınızda hazır açılır; göndermeniz yeterli.", kutu);
  });
}
