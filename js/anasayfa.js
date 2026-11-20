// =========================================
// ANA SAYFA: karşılama slaytı, öne çıkan ürünler ve projeler, ürün şeridi
// =========================================

const urunVerisi = veriGetir("urunler");

// Öne çıkan ürünler: veri/urunler.json içinde "onecikan": true olanlar
urunVerisi.then((urunler) => {
  document.getElementById("onecikan-urunler").innerHTML =
    urunler.filter((u) => u.onecikan).slice(0, 4).map((u) => urunKartiOlustur(u)).join("");
});

// Öne çıkan projeler: veri/projeler.json içinde "onecikan": true olanlar
veriGetir("projeler").then((projeler) => {
  const onecikanlar = projeler.filter((p) => p.onecikan).slice(0, 3);
  if (!onecikanlar.length) return;
  document.getElementById("onecikan-projeler").innerHTML = onecikanlar.map(projeKartiOlustur).join("");
  document.getElementById("projeler-bolumu").hidden = false;
});

// Karşılama alanındaki arka plan slaytı: 6 saniyede bir sıradaki fotoğrafa geçer.
// Sıradaki fotoğraf geçişten önce yüklenir; hareketi azaltma ayarı açıksa slayt dönmez.
const slaytlar = [...document.querySelectorAll(".hero-slayt div")];

function slaytYukle(slayt) {
  if (slayt.dataset.arka) {
    slayt.style.backgroundImage = `url("${slayt.dataset.arka}")`;
    delete slayt.dataset.arka;
  }
}

if (slaytlar.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let sira = 0;
  slaytYukle(slaytlar[1]);
  setInterval(() => {
    slaytlar[sira].classList.remove("aktif");
    sira = (sira + 1) % slaytlar.length;
    slaytlar[sira].classList.add("aktif");
    slaytYukle(slaytlar[(sira + 1) % slaytlar.length]);   // bir sonrakini şimdiden hazırla
  }, 6000);
}

// "Ürünlerimizden kareler" şeridi: tüm ürün fotoğrafları sağdan sola kayar. Liste iki kez
// yazılır ki kayma kesintisiz dönsün; ikinci kopya ekran okuyuculardan gizlenir.
urunVerisi.then((urunler) => {
  const kareler = urunler.filter((u) => u.foto);
  if (kareler.length < 4) return;
  const kart = (urun, kopya) => `
    <a href="urunler.html#urun-${encodeURIComponent(urun.id)}" ${kopya ? 'aria-hidden="true" tabindex="-1"' : ""}>
      <img src="${guvenli(urun.foto.replace(/\.webp$/, "-800.webp"))}" alt="${kopya ? "" : guvenli(urun.ad)}" loading="lazy">
      <span>${guvenli(urun.ad)}</span>
    </a>`;
  document.getElementById("serit-ic").innerHTML =
    kareler.map((u) => kart(u, false)).join("") + kareler.map((u) => kart(u, true)).join("");
  document.getElementById("serit-bolumu").hidden = false;
});
