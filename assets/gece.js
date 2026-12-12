/* NSB · Gece arenası tasarımı, diğer sekmeler (12 Ara 2026; kullanıcı: "B olsun" → "diğer sekmeleri de B tasarımına çevireyim mi?" → "Evet, çevir")
   Antrenman, Mağaza, Yaşam ve Sponsor sekmelerindeki beyaz paneller koyu lacivert olur, yazılar beyaza döner, vurgular neon turkuaz ve turuncu.
   Yalnızca renk ve çerçeve değiştirir; içerik, yerleşim ve kurallar aynıdır. En son yüklenir. */
(() => {
  "use strict";
  if(window.GC || !window.AZ || !AZ.RETRO) return;
  const V = "#career.az-rt :is(#vTrain,#vShop,#vLife,#vSpon)", P = V + " ", N = "#2de2e6", O = "#ff8a1a", D = "#0d1330";
  const NV = "border-image-source:url(assets/ui/pn-navy.png)!important;background-color:transparent!important;color:#fff";
  document.head.insertAdjacentHTML("beforeend", `<style id="gcCss">
  ${V}{--ink:#fff;--ink2:#aebcf2}
  ${P}.pn.white,${P}.mz-cool,${P}.cz-panel.rt,${P}.mz-style,${P}.mz-sum div,${P}.yz-week div,${P}.mz-seg,${P}.yz-hero,${P}.gs-tab .gs-bal,${P}.gs-tab .gs-row{${NV}}
  #career.az-rt #vShop .stab.on{border-image-source:url(assets/ui/pn-orange.png)!important;color:#fff!important}
  ${P}.mz-dr{background:${D}!important;box-shadow:inset 0 0 0 2px ${N}}
  ${P}.mz-dr.sup,${P}.mz-dr:not(.ene){box-shadow:inset 0 0 0 2px #b78bff}
  ${P}.cz-c{background:${D}!important;color:#fff}
  ${P}.shop-mo .vh span,${P}.shop-mo small{color:#aebcf2!important}
  ${P}.shop-mo .vh b{color:${N}!important}
  ${P}.y-more{color:${N}!important}
  </style>`);
  window.GC = { v: 1 };
})();
