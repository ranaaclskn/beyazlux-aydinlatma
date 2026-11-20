// =========================================
// PROJE DETAY SAYFASI (proje.html?id=...)
// Hangi projenin gösterileceği adresteki ?id= kısmından okunur.
// Tek bir proje.html dosyası tüm projeler için çalışır.
// =========================================

const projeId = new URLSearchParams(location.search).get("id");
const detayAlani = document.getElementById("proje-detay");
const baslikAlani = document.querySelector(".sayfa-basligi");

const TUR_ADLARI = {
  ofis: "Ofis", magaza: "Mağaza & Showroom", otel: "Otel & Restoran",
  konut: "Konut", endustriyel: "Endüstriyel", dis: "Dış Mekân",
};

// urunler: katalogdaki ürünler (id -> ürün); projenin "urunler" listesindeki adları bulmak için
function projeyiGoster(proje, urunler = {}) {
  document.title = proje.ad + " | Beyazlux Aydınlatma";
  baslikAlani.querySelector("h1").textContent = proje.ad;
  baslikAlani.querySelector(".yol-son").textContent = proje.ad;
  baslikAlani.querySelector("h1 + p").textContent = proje.kisaAciklama;

  const aciklama = [].concat(proje.aciklama).map((p) => `<p>${guvenli(p)}</p>`).join("");
  const satir = (ad, deger) => (deger ? `<dt>${ad}</dt><dd>${guvenli(deger)}</dd>` : "");

  // Kullanılan ürünler: her biri ürün kataloğundaki kendi kartına gider
  const kullanilan = (proje.urunler || []).filter((id) => urunler[id]);
  const urunListesi = kullanilan.length
    ? `<dt>Kullanılan ürünler</dt>
        <dd><ul class="hizmet-etiketleri">${kullanilan.map((id) =>
          `<li><a class="etiket etiket--urun" href="urunler.html#urun-${encodeURIComponent(id)}">${guvenli(urunler[id].ad)}</a></li>`).join("")}</ul></dd>`
    : "";

  detayAlani.innerHTML = `
    <div>
      ${proje.ornek ? '<p><span class="etiket etiket--ornek">Örnek içerik</span> Bu proje sayfa düzenini göstermek için eklenmiş örnek bir kayıttır.</p>' : ""}
      <div class="proje-gorsel proje-gorsel--buyuk">${projeGorseli(proje, "(max-width: 960px) 100vw, 66vw")}</div>
      <h2 class="proje-hakkinda">Proje hakkında</h2>
      ${aciklama}
    </div>
    <aside class="proje-kunye">
      <dl>
        ${satir("Mekân türü", TUR_ADLARI[proje.tur])}
        ${satir("Konum", proje.konum)}
        ${satir("Yıl", proje.yil)}
        ${satir("Alan", proje.alan)}
        ${satir("Armatür sayısı", proje.armatur)}
        ${satir("Enerji tasarrufu", proje.tasarruf)}
        ${urunListesi}
      </dl>
      <a class="dugme" href="iletisim.html#teklif">Benzer bir proje için teklif alın</a>
    </aside>`;
}

Promise.all([veriGetir("projeler"), veriGetir("urunler").catch(() => [])])
  .then(([projeler, urunler]) => {
    const proje = projeler.find((p) => p.id === projeId);
    if (!proje) {
      detayAlani.innerHTML = '<p class="sonuc-yok">Proje bulunamadı. <a href="projeler.html">Tüm projelere dönün</a>.</p>';
      return;
    }
    projeyiGoster(proje, Object.fromEntries(urunler.map((u) => [u.id, u])));
  })
  .catch(() => {
    detayAlani.innerHTML = '<p class="sonuc-yok">Proje şu an yüklenemedi.</p>';
  });
