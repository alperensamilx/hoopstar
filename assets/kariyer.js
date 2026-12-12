/* NSB · Kariyer ekranı (12 Ara 2026; kullanıcı: "kariyer sekmesini de yeniden yapalım, aynı tarzı koruyalım, yerlerini değiştirmek,
   yeniden tasarlamak istediğin şeyler varsa sana bırakıyorum, yeni eklediğin şeylerden koymak istersen"):
   köşeli beyaz paneller; oyuncu kartı yerine kendi oyuncunun boydan çizimi (üstündeki aksesuarlarla), yetenek çubukları; hazırsa ücretsiz sandık kısayolu.
   Oyunun kendi içeriğini taşır ve boyar, kural ve veri değiştirmez. arayuz.js'ten sonra yüklenir. */
(() => {
  "use strict";
  if(window.KR || !window.AZ || !AZ.RETRO) return;
  const T = (tr, en) => (typeof Lg === "function" ? Lg(tr, en) : tr);
  const TIER = { bronz: "#b8733f", gumus: "#7f8cab", altin: "#d99a12", platin: "#2f9d98", efsane: "#e0452a", elmas: "#6a5cff" };
  const R = "#career.az-rt #vHub ";
  const pn = (img, a, b, c) => `border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:${a}px ${b}px ${c}px;border-image:url(assets/ui/${img}.png) 40 40 56 fill/${a}px ${b}px ${c}px stretch`;
  const W = pn("pn-white", 12, 12, 17), WS = pn("pn-white", 8, 8, 12);
  document.head.insertAdjacentHTML("beforeend", `<style id="krCss">
  ${R}.pcard{display:none}
  /* oyuncu paneli */
  ${R}.kr-hero{${W};color:var(--ink);font-family:var(--ui);display:grid;grid-template-columns:112px 1fr;gap:0 12px;padding:1px 0 0;margin-bottom:8px}
  ${R}.kr-stage{position:relative;height:128px;background:linear-gradient(180deg,#232c6e,#141a45 62%,#3b2a1c 62%,#5a3f28);box-shadow:0 0 0 2px #1b2550;overflow:hidden}
  ${R}.kr-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.06) 0 2px,transparent 2px 13px)}
  ${R}.kr-stage canvas{position:absolute;left:50%;bottom:-3px;height:138px;width:auto;transform:translateX(-50%)}
  ${R}.kr-no{position:absolute;left:4px;top:3px;font:800 italic 20px/1 var(--display);color:rgba(255,255,255,.38)}
  ${R}.kr-id{min-width:0;display:flex;flex-direction:column}
  ${R}.kr-top{display:flex;align-items:flex-start;gap:8px}
  ${R}.kr-ovr{flex:none;width:62px;padding:3px 0 5px;text-align:center;color:#fff;background:var(--tc);box-shadow:0 0 0 2px #1b2550,0 4px 0 #1b2550,inset 0 3px 0 rgba(255,255,255,.3);cursor:pointer}
  ${R}.kr-ovr b{display:block;font:800 italic 40px/.95 var(--display);text-shadow:0 3px 0 rgba(0,0,0,.25)}
  ${R}.kr-ovr small{display:block;font:800 9.5px/1 var(--display);letter-spacing:1.6px}
  ${R}.kr-tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
  ${R}.kr-tags span{font:800 italic 12.5px/1 var(--display);letter-spacing:.8px;padding:4px 7px 3px;background:#1b2550;color:#fff;white-space:nowrap}
  ${R}.kr-tags span.tier{background:var(--tc)}
  ${R}.kr-tags img{width:14px!important;height:14px!important;vertical-align:-3px!important;margin-right:3px}
  ${R}.kr-name{display:block;margin-top:auto;padding-top:8px;font:800 italic 25px/1 var(--display);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  ${R}.kr-team{display:flex;align-items:center;gap:5px;margin-top:3px;font-weight:700;font-size:12.5px;color:var(--ink2)}
  ${R}.kr-team svg{width:18px;height:18px;flex:none}
  ${R}.kr-attrs{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:10px}
  ${R}.kr-attrs div{padding:4px 5px 5px;background:#1b2550;color:#fff;text-align:center}
  ${R}.kr-attrs b{display:block;font:800 22px/1 var(--display)}
  ${R}.kr-attrs small{display:block;font:800 10px/1.2 var(--display);letter-spacing:1.1px;color:#aebcf2}
  ${R}.kr-attrs i{display:block;height:5px;margin-top:4px;background:#0d1330;position:relative}
  ${R}.kr-attrs i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--v);background:linear-gradient(180deg,#ffd95e,#f0a400)}
  /* seviye şeridi ve durum karoları */
  ${R}.tierbar{${WS};color:var(--ink);padding:0 4px!important;margin:0 0 8px!important}
  ${R}.tierbar .tb-tx b{color:#c47a00} ${R}.tierbar .tb-go{color:var(--ink);opacity:.7}
  ${R}.y-st{${WS};color:var(--ink);padding:0 1px 1px}
  ${R}.y-st small{color:var(--ink2)}
  /* maç kartı */
  ${R}.mcard{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.mcard .ribbon>b{color:var(--ink);text-shadow:none}
  ${R}.mc-vs{border-image:none;border:0;border-radius:0;background:linear-gradient(180deg,#27317a,#161c4c);box-shadow:0 0 0 2px #1b2550,inset 0 3px 0 rgba(255,255,255,.12);color:#fff;padding:9px 4px 9px!important;position:relative;overflow:hidden}
  ${R}.mc-vs::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.05) 0 2px,transparent 2px 13px);pointer-events:none}
  ${R}.mc-vs .tm b{text-shadow:0 2px 0 rgba(0,0,0,.4)} ${R}.mc-vs .tm small{color:#c9d6ff}
  ${R}.day small{color:var(--ink2)} ${R}.day.cur small,${R}.day.match.cur small{color:var(--ink)}
  ${R}.day span{opacity:.8} ${R}.dl{background:#c9d1ea;box-shadow:none} ${R}.dl.done{background:#1b2550;box-shadow:none}
  /* 12 Ara 2026 (kullanıcı: "maça çık butonunu kaldıralım kariyerden"): maça alt bardaki MAÇ düğmesinden çıkılır; burada hafta günleri ve durum notu kalır */
  ${R}.y-go .btn[data-act="play"]{display:none}
  ${R}.y-go{gap:10px} ${R}.kr-note{flex:1;min-width:0;font:700 12.5px/1.3 var(--ui);color:var(--ink2);text-align:right}
  /* kısayol karoları, sandık, sponsor */
  ${R}.y-tile{border-image-source:url(assets/ui/pn-white.png);background:none;color:var(--ink)}
  ${R}.y-tile small{color:#c47a00}
  ${R}.kr-chest{${WS};display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:10px 0 0;padding:0 4px 0 0;color:var(--ink);font-family:var(--ui);text-align:left;cursor:pointer}
  ${R}.kr-chest img{width:64px;height:48px;flex:none;margin:-4px 0}
  ${R}.kr-chest div{flex:1;min-width:0} ${R}.kr-chest b{display:block;font:800 16px/1.1 var(--display);letter-spacing:.4px;text-transform:uppercase}
  ${R}.kr-chest small{display:block;font-weight:700;font-size:11.5px;color:var(--ink2)}
  ${R}.kr-chest em{flex:none;font:800 13px/1 var(--ui);font-style:normal;padding:8px 12px 7px;color:#06321f;background:linear-gradient(180deg,#2ee59d,#0f9f63);box-shadow:0 3px 0 #0a6a41}
  ${R}.y-spon{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.y-spon small{color:var(--ink2)!important} ${R}.y-spon>i,${R}.y-spon>span:last-child{color:var(--ink)}
  /* bugün, milli takım, sezon */
  ${R}.y-card:not(.y-ft){border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.y-card:not(.y-ft) h6 span{color:#c47a00} ${R}.y-card:not(.y-ft) p{color:var(--ink2)}
  ${R}.natc{${W};box-shadow:none!important;color:var(--ink);padding:0 2px}
  ${R}.natc small{color:var(--ink2)} ${R}.natc small b{color:var(--ink)} ${R}.natc .rel-h span{color:var(--ink2)}
  ${R}.season{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.season .ribbon>b{color:var(--ink);text-shadow:none}
  ${R}.season .stats5>div{border-image:none;border:0;border-radius:0;background:#1b2550;color:#fff;padding:6px 0 5px}
  ${R}.season .stats5 small{color:#aebcf2}
  ${R}.season .goal{color:var(--ink2)} ${R}.season .goal b{color:var(--ink)}
  </style>`);


  /* 12 Ara 2026 (kullanıcı: "kariyer sayfası çok renksiz soluk geldi" → üç örnekten "B olsun"): gece arenası. Koyu paneller, neon vurgular, spot ışıklı sahne. */
  document.head.insertAdjacentHTML("beforeend", `<style id="krB">
  ${R}.kr-hero,${R}.tierbar,${R}.y-st,${R}.mcard,${R}.y-tile,${R}.kr-chest,${R}.y-spon,${R}.y-card:not(.y-ft),${R}.natc,${R}.season,${R}.newsbox{border-image-source:url(assets/ui/pn-navy.png)!important;color:#fff!important}
  ${R}small,${R}.kr-team,${R}.kr-note,${R}.goal,${R}.y-card:not(.y-ft) p,${R}.nw p{color:#aebcf2!important}
  ${R}.ribbon>b,${R}.tb-go,${R}.goal b,${R}.natc small b,${R}.y-spon>i{color:#fff!important}
  ${R}.kr-stage{background:radial-gradient(ellipse 70% 90% at 50% 0,rgba(45,226,230,.55),rgba(45,226,230,0) 62%),linear-gradient(180deg,#0a0f2c 0,#131a4a 66%,#3a2a66 66%,#241a44 100%);box-shadow:0 0 0 2px #2de2e6,0 0 14px rgba(45,226,230,.55)}
  ${R}.kr-stage::before{display:none}
  ${R}.kr-ovr{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  ${R}.kr-name{color:#fff;text-shadow:0 0 12px rgba(45,226,230,.75)}
  ${R}.kr-tags span{background:#0d1330;box-shadow:inset 0 0 0 1.5px #2de2e6}
  ${R}.kr-attrs div{background:#0d1330;box-shadow:inset 0 -3px 0 var(--c)}
  ${R}.kr-attrs div:nth-child(1){--c:#f0641e}${R}.kr-attrs div:nth-child(2){--c:#7b4be0}${R}.kr-attrs div:nth-child(3){--c:#2f86e6}${R}.kr-attrs div:nth-child(4){--c:#1f9d63}${R}.kr-attrs div:nth-child(5){--c:#e0a10c}
  ${R}.kr-attrs b{color:var(--c);filter:brightness(1.5)} ${R}.kr-attrs i{display:none}
  ${R}.mc-vs{background:radial-gradient(ellipse 60% 120% at 50% 0,rgba(255,138,26,.5),transparent 70%),#0a0f2c;box-shadow:0 0 0 2px #ff8a1a,0 0 14px rgba(255,138,26,.5)}
  ${R}.y-st .y-top b{color:#2de2e6} ${R}.y-tile small{color:#ff8a1a!important} ${R}.tierbar .tb-tx b{color:#ffd15c}
  ${R}.dl{background:#3a4680} ${R}.dl.done{background:#2de2e6} ${R}.day small{color:#aebcf2!important}
  ${R}.season .stats5>div{background:#0d1330;box-shadow:inset 0 -3px 0 #2de2e6}
  ${R}.y-ft small{color:#6b4a00!important}
  </style>`);


  /* 12 Ara 2026 (kullanıcı: "kariyer sayfasında da o fotoğraf olsun ve yukarıdaki profil kartını geliştirelim"): boydan çizim yerine eski yüzlü portre;
     kart: seviye renginde çerçeveli portre ve seviye rozeti, büyük yetenek kutusu, renkli yetenek çubukları, seviye ilerlemesi kartın içinde. */
  document.head.insertAdjacentHTML("beforeend", `<style id="krP">
  ${R}.kr-hero{grid-template-columns:118px 1fr;gap:0 12px;padding:2px 1px 1px}
  ${R}.kr-stage{height:136px;background:radial-gradient(ellipse 80% 70% at 50% 8%,color-mix(in srgb,var(--tc) 75%,#fff 0%),transparent 68%),linear-gradient(180deg,#0a0f2c,#161d52);box-shadow:0 0 0 2px var(--tc),0 0 16px color-mix(in srgb,var(--tc) 70%,transparent)}
  ${R}.kr-stage::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 2px,transparent 2px 14px);pointer-events:none}
  ${R}.kr-stage .avatar{position:absolute;left:50%;bottom:-6px;width:128px;height:auto;transform:translateX(-50%);filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
  ${R}.kr-no{left:5px;top:4px;font-size:22px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.45);z-index:2}
  ${R}.kr-tb{position:absolute;right:3px;top:3px;width:30px;height:30px;z-index:2;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
  ${R}.kr-ovr{width:70px;padding:5px 0 6px} ${R}.kr-ovr b{font-size:46px}
  ${R}.kr-name{font-size:27px;padding-top:6px}
  ${R}.kr-sub{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  ${R}.kr-sub span{font:800 11.5px/1 var(--ui);padding:4px 7px 3px;background:#0d1330;color:#cfd9ff!important;box-shadow:inset 0 0 0 1.5px #3a4680;white-space:nowrap}
  ${R}.kr-sub span b{color:#ffd15c}
  ${R}.kr-attrs{margin-top:11px}
  ${R}.kr-attrs div{box-shadow:inset 0 0 0 1.5px #2a3470;padding:5px 5px 6px}
  ${R}.kr-attrs i{display:block;height:5px;margin-top:5px;background:#232c63} ${R}.kr-attrs i::after{background:var(--c);filter:brightness(1.35)}
  ${R}.kr-hero .tierbar{grid-column:1/-1;border:0!important;border-image:none!important;background:#0d1330!important;box-shadow:inset 0 0 0 1.5px #2a3470!important;margin:7px 0 0!important;padding:6px 9px!important;border-radius:0!important;width:100%;box-sizing:border-box}
  ${R}.kr-hero .tierbar img{width:26px;height:26px}
  </style>`);

  function paint(){
    const v = document.getElementById("vHub"), pc = v && v.querySelector(".pcard"); if(!pc || v.querySelector(".kr-hero")) return;
    const q = s => pc.querySelector(s), tx = s => (q(s) ? q(s).textContent.trim() : "");
    const tier = pc.dataset.tier || "bronz", tags = q(".pc-tags") ? q(".pc-tags").innerHTML : "", team = q(".pc-name small") ? q(".pc-name small").innerHTML : "";
    const attrs = [...pc.querySelectorAll(".pc-attrs div")].map(d => { const n = d.querySelector("b").textContent, l = d.querySelector("small").textContent;
      return `<div><small>${l}</small><b>${n}</b><i style="--v:${Math.max(3, Math.min(100, parseFloat(n) || 0))}%"></i></div>`; }).join("");
    const h = document.createElement("section"); h.className = "kr-hero"; h.style.setProperty("--tc", "#2de2e6");   // 12 Ara 2026: seviye (bronz, gümüş…) kalktı, çerçeve hep neon
    const av = q("svg.avatar"), lg = (typeof LEAGUES !== "undefined" && S && LEAGUES[S.league]) ? LEAGUES[S.league].name : "";
    h.innerHTML = `<div class="kr-stage">${av ? av.outerHTML : ""}<i class="kr-no">#${tx(".pc-num")}</i></div>
      <div class="kr-id"><div class="kr-top"><div class="kr-ovr" data-act="skillhelp" role="button"><b>${tx(".ovr")}</b><small>${tx(".pc-left > small")}</small></div><div class="kr-tags">${tags}</div></div>
        <b class="kr-name">${tx(".pc-name b")}</b><small class="kr-team">${team}</small>
        <div class="kr-sub">${lg ? `<span>${lg}</span>` : ""}${S ? `<span>${T("Sezon", "Season")} <b>${S.season}</b> · ${T("Hafta", "Week")} <b>${S.week}</b></span>` : ""}</div></div>
      <div class="kr-attrs">${attrs}</div>`;
    pc.parentNode.insertBefore(h, pc);
    { const tb = v.querySelector(".tierbar"); if(tb) h.appendChild(tb); }   // seviye ilerlemesi kartın içine taşınır (dokununca seviye listesi yine açılır)
    { const go = v.querySelector(".y-go"), pb = go && go.querySelector('.btn[data-act="play"]'), sm = pb && pb.querySelector("small");
      if(go && sm && sm.textContent.trim()){ const n = document.createElement("span"); n.className = "kr-note"; n.textContent = sm.textContent.trim(); go.appendChild(n); } }
    /* ücretsiz sandık hazırsa kısayol */
    try { const k = Object.keys(AZ.CH).find(x => AZ.CH[x].free), tiles = v.querySelector(".y-tiles");
      if(k && tiles && AZ.freeReady()){ const b = document.createElement("button"); b.className = "kr-chest";
        b.innerHTML = `<img src="${AZ.chest(k, 0)}" alt=""><div><b>${AZ.CH[k].nm}</b><small>${T("Bu haftaki ücretsiz kutun hazır", "Your free box this week is ready")}</small></div><em>${T("AÇ", "OPEN")}</em>`;
        b.addEventListener("click", () => AZ.openChest(k)); tiles.parentNode.insertBefore(b, tiles.nextSibling); } } catch(e){ console.error("[kariyer] sandık", e); }
  }
  const f = window.renderHub;
  if(typeof f === "function") window.renderHub = function(){ const r = f.apply(this, arguments); try { paint(); } catch(e){ console.error("[kariyer]", e); } return r; };
  window.KR = { v: 1, paint };
  paint();
})();
