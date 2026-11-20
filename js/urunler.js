// =========================================
// ÜRÜN KATALOĞU (urunler.html)
// Kartlar veri/urunler.json dosyasından oluşturulur.
// Kategori süzgeci ve arama kutusu birlikte çalışır.
// =========================================

const urunListesi = document.getElementById("urun-listesi");
const urunSuzgecleri = document.getElementById("urun-suzgecleri");
const urunArama = document.getElementById("urun-arama");

let tumUrunler = [];
let urunProjeleri = {};   // ürün id -> o ürünün kullanıldığı projeler
let seciliKategori = new URLSearchParams(location.search).get("kategori") || "Tümü";

// Türkçe harflere uygun küçük harf (İ → i, I → ı)
function kucukHarf(metin) {
  return metin.toLocaleLowerCase("tr");
}

function urunleriGoster() {
  const aranan = kucukHarf(urunArama.value.trim());

  const gorunenler = tumUrunler.filter((urun) => {
    const kategoriUygun = seciliKategori === "Tümü" || urun.kategori === seciliKategori;
    const aramaUygun = kucukHarf(urun.ad + " " + urun.kod + " " + urun.kategori).includes(aranan);
    return kategoriUygun && aramaUygun;
  });

  urunListesi.innerHTML = gorunenler.length
    ? gorunenler.map((u) => urunKartiOlustur(u, urunProjeleri[u.id])).join("")
    : '<p class="sonuc-yok">Aradığınız ürün bulunamadı.</p>';
}

function suzgecleriOlustur() {
  // Kategoriler ürünlerden toplanır; yeni kategori eklenince düğme kendiliğinden çıkar
  const kategoriler = ["Tümü", ...new Set(tumUrunler.map((u) => u.kategori))];
  if (!kategoriler.includes(seciliKategori)) seciliKategori = "Tümü";

  urunSuzgecleri.innerHTML = kategoriler
    .map((k) => `<button class="suzgec" type="button" aria-pressed="${k === seciliKategori}">${guvenli(k)}</button>`)
    .join("");

  urunSuzgecleri.querySelectorAll(".suzgec").forEach((dugme) => {
    dugme.addEventListener("click", () => {
      seciliKategori = dugme.textContent;
      urunSuzgecleri.querySelectorAll(".suzgec").forEach((d) => d.setAttribute("aria-pressed", d === dugme));
      urunleriGoster();
    });
  });
}

urunArama.addEventListener("input", urunleriGoster);

// Başka sayfadan urunler.html#urun-... ile gelindiyse o karta git ve vurgula
function adrestekiUruneGit() {
  const kart = location.hash && document.getElementById(location.hash.slice(1));
  if (!kart) return;
  kart.scrollIntoView({ block: "center" });
  kart.classList.add("vurgulu");
}

// Projeler okunamazsa katalog yine gösterilir, sadece "Kullanıldığı proje" satırı çıkmaz
Promise.all([veriGetir("urunler"), veriGetir("projeler").catch(() => [])])
  .then(([urunler, projeler]) => {
    tumUrunler = urunler;
    for (const p of projeler) {
      if (p.ornek) continue;   // örnek projeler ürün kartında gösterilmez
      for (const id of p.urunler || []) (urunProjeleri[id] ||= []).push({ id: p.id, ad: p.ad });
    }
    suzgecleriOlustur();
    urunleriGoster();
    adrestekiUruneGit();
  })
  .catch(() => {
    urunListesi.innerHTML = '<p class="sonuc-yok">Ürünler şu an yüklenemedi.</p>';
  });
