/* NSB · MAĞAZA (yeniden tasarım, 12 Aralık 2026)
   Kullanıcı: "bütün mağaza sekmesini yeniden çizip tasarla; sekme, alt sekme, lüks: istediğini kaldır; performanstaki içecekler çok saçma durdu,
   yine birkaç çeşit içecek olsun; oyunun bütünlüğünü bozmadan."

   Bu dosya oyunun üstüne takılır (index.html'de tek satır: <script src="assets/magaza.js"></script>, elmas_ayakkabi.js'ten sonra).
   Oyunun kendi renderShop'u çalışır (Yaşam sekmesini ve Mağaza'yı çizer); sonra buradaki paint() Mağaza'nın içini yeni düzenle değiştirir.
   Ekonomi, fiyatlar ve satın alma aynı kalır: düğmeler yine data-buy / data-act / data-accopen taşır, oyunun kendi tıklama işleyicisi çalışır.

   Yeni düzen
     Performans : İçecek Dolabı (iki içecek; tek ve 4'lü aynı kartta, kutular çizim) + Antrenman + Toparlanma listeleri
     Aksesuar   : oyuncunun üstündekilerle önizleme, dört yuva, top deseni, Elmas Koleksiyonu vitrini
     Lüks       : koleksiyon özeti, üç basamaklı merdivenler (Garaj, Ev, Tekne), Günlük ve Büyük Oyuncaklar listeleri
     Sosyal     : moral kartı aynı; sevgili, aile, arkadaş hediyeleri liste olarak
     Elmas      : oyunun kendi Elmas Mağazası (dokunulmadı)
   Satıştan kalkanlar (GONE): Yarış Atı, Altın Spor Araba, Elmas Saat. Daha önce alan oyuncuda kalır, etkileri sürer ve Lüks'te "Eski koleksiyon" altında görünür.
   Elmas Mağazası'ndaki "Elmasla lüks" satırı da kalkar (gittiği yer artık yok). */
(function(){
  "use strict";
  if(typeof renderShop !== "function" || typeof SHOP === "undefined" || typeof shopImg !== "function") return;

  const T = (tr, en) => Lg(tr, en);
  const item = id => SHOP.find(x => x.id === id);
  const GONE = ["at", "altinAraba", "elmasSaat"];
  const PERF = [[() => T("ANTRENMAN", "TRAINING"), ["top", "kosu", "agirlik", "video", "hoca"]], [() => T("TOPARLANMA VE SAĞLIK", "RECOVERY & HEALTH"), ["yatak", "diyet", "buz", "fizyo"]]];
  const LADS = [[() => T("GARAJ", "GARAGE"), ["araba", "sporaraba", "suv"]], [() => T("EV", "HOME"), ["ev", "buyukev", "villa"]], [() => T("TEKNE", "BOATS"), ["yat", "motoryat"]]];
  const LUX = [[() => T("GÜNLÜK", "EVERYDAY"), ["kulaklik", "telefon", "kamera", "evsinema", "kiyafet", "saat"]], [() => T("BÜYÜK OYUNCAKLAR", "BIG TOYS"), ["motor", "tablo", "heli", "jet", "ada"]]];
  const SOC = ["kiz", "aile", "dost"];

  /* ---------- stil ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .mz-list{margin-top:10px;padding:0 2px}
  .mz-row{display:flex;align-items:center;gap:10px;padding:10px 0;min-width:0}
  .mz-row+.mz-row{border-top:2px solid #e4e9fb}
  .mz-row[data-accopen],.mz-row[data-act]{cursor:pointer}
  .mz-ic{position:relative;flex:none;width:58px;height:54px;display:grid;place-items:center;background:radial-gradient(closest-side,#dbe3ff,rgba(219,227,255,0))}
  .mz-ic img,.mz-ic svg{width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 3px 2px rgba(40,50,110,.28))}
  .mz-ic img.shop-img.wide{width:64px;height:44px;max-width:none}
  .mz-ic>i{position:absolute;right:-4px;bottom:-2px;padding:0 5px;border-radius:7px;background:#2f6bff;color:#fff;font:800 11px/1.5 var(--ui);font-style:normal}
  .mz-row.lock .mz-ic img{filter:grayscale(.8);opacity:.55}
  .mz-tx{flex:1;min-width:0}
  .mz-tx>b{display:block;font:800 14.5px/1.12 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:var(--ink)}
  .mz-tx>small{display:block;margin-top:3px;font:600 11.5px/1.25 var(--ui);color:var(--ink2)}
  .mz-ch{display:flex;flex-wrap:wrap;gap:3px;margin-top:4px}
  .mz-ch span{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:7px;background:#e3e9ff;color:#1b2550;font:800 11.5px/1.35 'Barlow Condensed',var(--ui);letter-spacing:.2px;max-width:100%;box-sizing:border-box}
  .mz-ch span.neg{background:#ffe9e0;color:#b93a0c}
  .mz-ch span img{width:11px;height:11px}
  .mz-act{flex:none;width:106px;text-align:center}
  .mz-act .btn{width:100%;font-size:16px;white-space:nowrap}
  .mz-ok{display:inline-flex;align-items:center;justify-content:center;gap:4px;font:800 12px/1.1 var(--ui);letter-spacing:.3px;color:#12915e;text-transform:uppercase}
  .mz-ok img{width:18px;height:18px;flex:none}
  .mz-lk{display:inline-flex;align-items:center;gap:3px;padding:3px 8px 3px 6px;border-radius:8px;background:#1b2550;color:#fff;font:800 10.5px/1.25 'Barlow Condensed',var(--ui);letter-spacing:.4px;text-transform:uppercase}
  .mz-lk img{width:12px;height:12px;flex:none}
  .mz-need>i{display:block;height:5px;margin:5px 2px 0;border-radius:3px;background:#dfe4f6;overflow:hidden}
  .mz-need>i>u{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#ffb020,#ffd95e)}
  .mz-go{flex:none;font:800 22px/1 var(--ui);color:#9aa6d6}
  .mz-tg{display:inline-block;padding:1px 7px;border-radius:7px;background:#19b877;color:#fff;font:800 10.5px/1.4 var(--ui);letter-spacing:.4px;text-transform:uppercase;vertical-align:1px;margin-right:5px}

  /* İçecek Dolabı */
  .mz-cool{position:relative;margin-top:6px;padding:12px 12px 14px;border-radius:20px;overflow:hidden;font-family:var(--ui);
    background:radial-gradient(120% 70% at 50% 0,rgba(110,200,255,.30),rgba(110,200,255,0) 60%),linear-gradient(180deg,#16306e,#0d1a45 70%,#0a1338);
    box-shadow:inset 0 0 0 2px rgba(160,215,255,.38),inset 0 -8px 0 rgba(0,0,0,.22),0 6px 0 #070d28}
  .mz-cool::before{content:"";position:absolute;left:8px;right:8px;top:6px;height:34%;border-radius:14px 14px 60% 60%;background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,0));pointer-events:none}
  .mz-cool header{position:relative;display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 4px 8px}
  .mz-cool header>b{font:800 17px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .mz-cool header>span{font:700 12px/1.2 var(--ui);color:#a9c8ff;text-align:right}
  .mz-cool header>span b{color:#fff}
  .mz-drs{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .mz-dr{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;padding:4px 8px 9px;border-radius:16px;background:rgba(6,12,40,.42);box-shadow:inset 0 0 0 2px rgba(255,255,255,.09)}
  .mz-dr.sup{background:linear-gradient(180deg,rgba(120,50,220,.30),rgba(6,12,40,.45));box-shadow:inset 0 0 0 2px rgba(214,160,255,.32)}
  .mz-can{position:relative;width:100px;height:115px}
  .mz-can canvas{width:100px;height:115px;display:block}
  .mz-can>i{position:absolute;right:-12px;top:10px;padding:1px 7px;border-radius:9px;background:#fff;color:#16204a;font:800 13px/1.4 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mz-dr>b{font:800 15px/1.05 var(--ui);letter-spacing:.3px;text-transform:uppercase;color:#fff}
  .mz-dr>p{margin:3px 0 4px;font:700 11.5px/1.25 var(--ui);color:#b9cdfa}
  .mz-dr.sup>p{color:#e2c8ff}
  .mz-db{position:relative;width:100%;margin-top:6px}
  .mz-db .btn{display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;box-sizing:border-box;padding-left:10px;padding-right:10px;font-size:15px;white-space:nowrap}
  .mz-db .btn>span{font-size:12px;letter-spacing:.3px;opacity:.95}
  .mz-db>em{position:absolute;right:-5px;top:-8px;z-index:2;padding:0 6px;border-radius:7px;background:#ff4d6a;color:#fff;font:800 10.5px/1.5 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.25);transform:rotate(4deg)}
  .mz-db .mz-need>i{background:rgba(255,255,255,.14)}
  .mz-db .mz-ok{color:#7df0bd;padding:6px 0}

  /* Aksesuar: üstündekiler */
  .mz-style{display:flex;align-items:stretch;gap:12px;margin-top:6px;padding:10px;border-radius:20px;font-family:var(--ui);
    background:linear-gradient(135deg,#243a8f,#141d4f 62%,#0e1438);box-shadow:inset 0 0 0 2px rgba(157,186,255,.35),0 6px 0 #070d28}
  .mz-style canvas{flex:none;width:112px;height:123px;border-radius:14px;box-shadow:0 0 0 2px rgba(255,255,255,.14)}
  .mz-style>div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
  .mz-style small{font:800 11.5px/1 var(--ui);letter-spacing:1px;color:#9fb6ff}
  .mz-style>div>b{margin-top:3px;font:800 25px/1 var(--display,var(--ui));color:#ffe08a;text-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mz-style>div>b span{font:800 13px/1 var(--ui);color:#fff;letter-spacing:.3px}
  .mz-style p{margin:6px 0 8px;font:600 12px/1.3 var(--ui);color:#c3ccf5}
  .mz-dots{display:flex;gap:5px}
  .mz-dots span{flex:1;display:grid;place-items:center;height:30px;border-radius:9px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-dots span img{width:22px;height:22px;object-fit:contain;opacity:.35;filter:grayscale(1)}
  .mz-dots span.on{background:rgba(46,229,157,.16);box-shadow:inset 0 0 0 2px rgba(46,229,157,.6)}
  .mz-dots span.on img{opacity:1;filter:none}
  .mz-ea{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin-top:12px;padding:10px 12px;border:0;border-radius:18px;text-align:left;cursor:pointer;font-family:var(--ui);color:#fff;
    background:radial-gradient(90% 140% at 0 50%,rgba(143,243,255,.26),rgba(143,243,255,0) 60%),linear-gradient(120deg,#2a1466,#161046 55%,#0c1238);
    box-shadow:inset 0 0 0 2px rgba(190,170,255,.5),0 5px 0 #070d28}
  .mz-ea .mz-th{flex:none;display:flex}
  .mz-ea .mz-th img{width:66px;height:44px;margin-right:-24px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))}
  .mz-ea .mz-th img:last-child{margin-right:0}
  .mz-ea>span{flex:1;min-width:0;font:600 12px/1.3 var(--ui);color:#cfc6ff}
  .mz-ea>span b{display:block;font:800 16px/1.1 var(--display,var(--ui));letter-spacing:.5px;color:#fff}
  .mz-ea>i{font:800 22px/1 var(--ui);font-style:normal;color:#b9a8ff}

  /* Lüks: özet ve merdivenler */
  .mz-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px;font-family:var(--ui)}
  .mz-sum div{padding:8px 4px 7px;border-radius:14px;text-align:center;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-sum small{display:block;font:800 10.5px/1.1 var(--ui);letter-spacing:.6px;color:#9fb6ff;text-transform:uppercase}
  .mz-sum b{display:inline-flex;align-items:center;gap:3px;margin-top:4px;font:800 19px/1 var(--display,var(--ui));color:#fff}
  .mz-sum b.pos{color:#7df0bd}.mz-sum b.neg{color:#ffb199}
  .mz-sum b img{width:15px;height:15px}
  .mz-lad{margin-top:10px;padding:2px 2px 0}
  .mz-lh{display:flex;align-items:center;justify-content:space-between}
  .mz-lh b{font:800 15px/1 var(--display,var(--ui));letter-spacing:.8px;color:var(--ink)}
  .mz-lh span{padding:1px 8px;border-radius:8px;background:#e3e9ff;font:800 12px/1.5 var(--ui);color:#3a4680}
  .mz-steps{display:flex;align-items:center;gap:2px;margin:8px 0 2px}
  .mz-stp{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;padding:6px 2px 5px;border-radius:13px;background:#eef1fc;box-shadow:inset 0 0 0 2px #dfe5fa}
  .mz-stp>span{position:relative;display:grid;place-items:center;width:100%;height:46px}
  .mz-stp>span>img{width:44px;height:44px;object-fit:contain}
  .mz-stp>span>img.shop-img.wide{width:64px;height:44px;max-width:92%}
  .mz-stp>span>i{position:absolute;right:2px;top:-4px;width:18px;height:18px}
  .mz-stp>span>i img{width:18px;height:18px;display:block}
  .mz-stp small{margin-top:2px;font:800 10.5px/1.1 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:#3a4680;text-align:center}
  .mz-stp.own{background:#e3f8ee;box-shadow:inset 0 0 0 2px #9fe3c2}
  .mz-stp.nx{background:#fff6dc;box-shadow:inset 0 0 0 2px #ffc83d,0 3px 0 #e9b52c}
  .mz-stp.lk>span>img{filter:grayscale(.85);opacity:.5}
  .mz-ar{flex:none;font:800 18px/1 var(--ui);font-style:normal;color:#b3bde4}
  .mz-lad .mz-row{border-top:2px solid #e4e9fb;margin-top:8px;padding-bottom:6px}
  `;
  document.head.appendChild(css);

  /* ---------- ortak parçalar ---------- */
  const icon = it => it.img ? shopImg(it.img) : it.em ? im(it.em, "") : emo(it.ic, "");
  function state(it){
    const have = it.use ? (S.items[it.pack ? it.pack.id : it.id] || 0) : owns(it.id), price = priceOf(it);
    const can = it.gem ? (S.gems || 0) >= it.gem : S.money >= price, owned = !it.use && have;
    const lockBy = !owned && it.need && !owns(it.need) ? item(it.need) : null;
    return {have, price, can, owned, lockBy, up:owned && SHOP.some(x => x.need === it.id && owns(x.id)), full:bagFull(it), used:giftUsed(it)};
  }
  const ok = t => `<span class="mz-ok"><img src="assets/ui/check-on.png" alt="">${t}</span>`;
  function act(it, s, lab){
    lab = lab || "";
    if(s.up) return ok(T("YÜKSELTİLDİ", "UPGRADED"));
    if(s.owned) return ok(it.gift ? T("VERİLDİ", "GIVEN") : T("SAHİPSİN", "OWNED"));
    if(s.used) return ok(it.gift.done ? it.gift.done : it.gift.cool === "week" ? T("BU HAFTA VERDİN", "GIVEN THIS WEEK") : T("BU SEZON GİTTİLER", "DONE THIS SEASON"));
    if(s.lockBy) return `<span class="mz-lk"><img src="assets/em/lock.png" alt="">${T(`Önce ${s.lockBy.nm}`, `${s.lockBy.nm} first`)}</span>`;
    if(s.full) return ok(T("ÇANTA DOLU", "BAG FULL"));
    if(it.gem) return s.can ? `<button class="btn green sm" data-buy="${it.id}">${lab}<b>${gemTx(it.gem)}</b></button>` : `<button class="btn primary sm" data-act="gems">${lab}<b>${gemTx(it.gem)}</b></button>`;
    if(s.can) return `<button class="btn green sm" data-buy="${it.id}">${lab}<b>${fmt(s.price)}</b></button>`;
    return `<div class="mz-need"><button class="btn grey sm" disabled>${lab}<b>${fmt(s.price)}</b></button><i><u style="width:${Math.round(Math.min(1, S.money/s.price)*100)}%"></u></i></div>`;
  }
  /* Açıklama kısa parçalardan oluşuyorsa etiketlere bölünür ("+40 taraftar" · "her hafta +1 moral"); uzun cümleyse düz yazı kalır. */
  function fx(it){
    const d = String(it.desc), parts = d.split(/,\s+|\s+·\s+/).map(x => x.trim()).filter(Boolean);
    const up = UPKEEP[it.id] ? `<span class="neg">−${fmt(UPKEEP[it.id])}${T(" /hafta", " /week")}</span>` : "";
    if(parts.every(p => p.length <= 25)) return `<div class="mz-ch">${parts.map(p => `<span>${p}</span>`).join("")}${up}</div>`;
    return `<small>${d}</small>${up ? `<div class="mz-ch">${up}</div>` : ""}`;
  }
  function row(id){
    const it = item(id); if(!it) return ""; const s = state(it);
    return `<div class="mz-row${s.lockBy ? " lock" : ""}"><span class="mz-ic">${icon(it)}</span><div class="mz-tx"><b>${it.nm}</b>${fx(it)}</div><div class="mz-act">${act(it, s)}</div></div>`;
  }
  const list = ids => `<section class="pn white mz-list">${ids.map(row).join("")}</section>`;
  const sec = t => `<div class="sec"><span class="tag royal">${t}</span></div>`;
  const hint = t => `<p class="hint">${t}</p>`;

  /* ---------- İçecek Dolabı ---------- */
  function canArt(cv, kind){
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, sup = kind === "sup";
    g.clearRect(0, 0, W, H);
    const C = sup ? {d:"#2a0a5c", m:"#8a35f0", l:"#e6b8ff", band:"#ffcf40", bolt:["#fff3a8", "#ffb400"], halo:"rgba(190,120,255,.55)"}
                  : {d:"#0a1f70", m:"#2b67ff", l:"#a8cbff", band:"#ffffff", bolt:["#fff7b0", "#ffc21a"], halo:"rgba(110,190,255,.45)"};
    const x0 = 58, x1 = 142, y0 = 36, y1 = 204, cx = 100;
    const halo = g.createRadialGradient(cx, 120, 10, cx, 120, 105); halo.addColorStop(0, C.halo); halo.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,.4)"; g.beginPath(); g.ellipse(cx, y1 + 9, 50, 8, 0, 0, Math.PI*2); g.fill();
    // gövde: silindir gölgelendirme
    const body = () => { g.beginPath(); g.moveTo(x0, y0 + 6); g.lineTo(x0, y1 - 8); g.quadraticCurveTo(x0, y1 + 4, x0 + 12, y1 + 5); g.lineTo(x1 - 12, y1 + 5); g.quadraticCurveTo(x1, y1 + 4, x1, y1 - 8); g.lineTo(x1, y0 + 6); g.closePath(); };
    const sh = g.createLinearGradient(x0, 0, x1, 0); sh.addColorStop(0, C.d); sh.addColorStop(.22, C.m); sh.addColorStop(.4, C.l); sh.addColorStop(.58, C.m); sh.addColorStop(1, C.d);
    body(); g.fillStyle = sh; g.fill();
    g.save(); body(); g.clip();
    // çapraz şeritler ve bant
    g.globalAlpha = .16; g.fillStyle = "#fff"; for(let i = -2; i < 8; i++){ g.beginPath(); g.moveTo(x0 + i*26, y1 + 10); g.lineTo(x0 + i*26 + 10, y1 + 10); g.lineTo(x0 + i*26 + 70, y0); g.lineTo(x0 + i*26 + 60, y0); g.fill(); }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x0, y1 - 30, x1 - x0, 40);
    g.fillStyle = C.band; g.globalAlpha = sup ? .95 : .85; g.fillRect(x0, y1 - 33, x1 - x0, 4); g.fillRect(x0, y0 + 16, x1 - x0, 3); g.globalAlpha = 1;
    if(sup){ g.fillStyle = "#ffe27a"; [[70, 70, 4], [128, 92, 3], [74, 150, 3], [130, 160, 4], [120, 58, 2.5]].forEach(([sx, sy, r]) => { g.beginPath(); for(let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k % 2 ? r*.38 : r; g.lineTo(sx + Math.cos(a)*rr, sy + Math.sin(a)*rr); } g.fill(); }); }
    g.restore();
    // şimşek
    g.save(); g.translate(cx, 112); if(sup){ g.shadowColor = "#ffd84a"; g.shadowBlur = 16; }
    const bg = g.createLinearGradient(0, -34, 0, 34); bg.addColorStop(0, C.bolt[0]); bg.addColorStop(1, C.bolt[1]);
    g.beginPath(); g.moveTo(8, -36); g.lineTo(-17, 6); g.lineTo(-3, 6); g.lineTo(-9, 36); g.lineTo(17, -8); g.lineTo(3, -8); g.closePath();
    g.fillStyle = bg; g.fill(); g.shadowBlur = 0; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = sup ? "#5a1f00" : "#0a1a5c"; g.stroke(); g.restore();
    // parlama
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x0 + 9, y0 + 14); g.lineTo(x0 + 17, y0 + 14); g.lineTo(x0 + 17, y1 - 14); g.lineTo(x0 + 9, y1 - 14); g.closePath(); g.fill();
    // kapak
    const lid = g.createLinearGradient(x0, 0, x1, 0); lid.addColorStop(0, "#7f8aa8"); lid.addColorStop(.35, "#f4f7ff"); lid.addColorStop(.7, "#b9c2dc"); lid.addColorStop(1, "#6d7896");
    g.fillStyle = lid; g.beginPath(); g.moveTo(x0, y0 + 8); g.lineTo(x0 + 7, y0 - 4); g.lineTo(x1 - 7, y0 - 4); g.lineTo(x1, y0 + 8); g.closePath(); g.fill();
    g.fillStyle = "#dfe5f7"; g.beginPath(); g.ellipse(cx, y0 - 4, 35, 7, 0, 0, Math.PI*2); g.fill();
    g.fillStyle = "#98a3c2"; g.beginPath(); g.ellipse(cx, y0 - 3, 28, 4.6, 0, 0, Math.PI*2); g.fill();
    g.fillStyle = "#eef2ff"; g.beginPath(); g.ellipse(cx + 4, y0 - 4, 10, 3, -.1, 0, Math.PI*2); g.fill();
    g.fillStyle = "#5f6a8c"; g.beginPath(); g.ellipse(cx + 7, y0 - 4, 3.4, 1.4, 0, 0, Math.PI*2); g.fill();
    // buğu damlaları
    g.fillStyle = "rgba(255,255,255,.5)"; [[68, 96, 2.2], [134, 128, 2], [66, 172, 1.8], [128, 74, 1.6], [136, 184, 2.3], [72, 132, 1.5]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(dx, dy, r, r*1.35, 0, 0, Math.PI*2); g.fill(); });
  }
  function cooler(){
    const e1 = item("icecek"), e4 = item("icecek4"), e4g = item("icecek4g"), s1 = item("super"), s4 = item("super4"); if(!e1 || !s1) return "";
    const nE = S.items.icecek || 0, nS = S.items.super || 0, lab = t => `<span>${t}</span>`;
    const one = T("1 ADET", "SINGLE"), four = T("4'LÜ", "4-PACK");
    const off = e4 ? Math.round((1 - priceOf(e4)/(4*priceOf(e1)))*100) : 0, offS = s4 ? Math.round((1 - s4.gem/(4*s1.gem))*100) : 0;
    const b = (it, t, tag) => it ? `<div class="mz-db">${tag > 0 ? `<em>−%${tag}</em>` : ""}${act(it, state(it), lab(t))}</div>` : "";
    const col = (k, nm, eff, n, btns) => `<div class="mz-dr ${k}"><div class="mz-can"><canvas data-can="${k}" width="200" height="230"></canvas>${n ? `<i>×${n}</i>` : ""}</div><b>${nm}</b><p>${eff}</p>${btns}</div>`;
    return `<section class="mz-cool"><header><b>${T("İÇECEK DOLABI", "DRINK FRIDGE")}</b><span>${T(`Çantanda <b>${nE}</b> enerji · <b>${nS}</b> süper`, `Bag: <b>${nE}</b> energy · <b>${nS}</b> super`)}</span></header>
      <div class="mz-drs">${col("ene", T("Enerji İçeceği", "Energy Drink"), T(`+${DRINK_E} enerji · gün harcamaz`, `+${DRINK_E} energy · no day used`), nE, b(e1, one) + b(e4, four, off) + b(e4g, four))}
      ${col("sup", T("Süper İçecek", "Super Drink"), T("Enerji tam dolar · +5 moral", "Full energy · +5 morale"), nS, b(s1, one) + b(s4, four, offS))}</div></section>`;
  }

  /* ---------- sekmeler ---------- */
  function perf(){
    return hint(T("Enerji, antrenman ve sağlık: maça hazır çık.", "Energy, training and health: be ready for game day.")) + cooler()
      + PERF.map(([t, ids]) => sec(t()) + list(ids)).join("");
  }
  function ladder(title, ids){
    const its = ids.map(item).filter(Boolean); if(!its.length) return "";
    const top = its.reduce((a, x, i) => owns(x.id) ? i : a, -1), nx = its[top + 1], cur = nx || its[top];
    const mark = i => i <= top ? `<i><img src="assets/ui/check-on.png" alt=""></i>` : i > top + 1 ? `<i><img src="assets/em/lock.png" alt=""></i>` : "";
    return `<section class="pn white mz-lad"><div class="mz-lh"><b>${title}</b><span>${top + 1}/${its.length}</span></div>
      <div class="mz-steps">${its.map((x, i) => `<div class="mz-stp ${i <= top ? "own" : i === top + 1 ? "nx" : "lk"}"><span>${icon(x)}${mark(i)}</span><small>${x.nm}</small></div>`).join(`<i class="mz-ar">›</i>`)}</div>
      <div class="mz-row"><div class="mz-tx"><b>${nx ? T(`Sıradaki: ${cur.nm}`, `Next: ${cur.nm}`) : cur.nm}</b>${fx(cur)}</div><div class="mz-act">${nx ? act(cur, state(cur)) : ok(T("EN ÜST SEVİYE", "TOP LEVEL"))}</div></div></section>`;
  }
  function lux(){
    const all = LADS.concat(LUX).reduce((a, x) => a.concat(x[1]), []), n = all.filter(owns).length, wm = weeklyMorale();
    const up = SHOP.reduce((t, x) => t + (typeof upkeepOf === "function" ? upkeepOf(x.id) : 0), 0), old = GONE.filter(owns);
    return hint(T("Emeğinin karşılığını al: kendine aldıkların taraftar ve her hafta moral getirir.", "Enjoy what you earned: treats for yourself bring fans and weekly morale."))
      + `<section class="mz-sum"><div><small>${T("Koleksiyon", "Collection")}</small><b>${n}/${all.length}</b></div><div><small>${T("Haftalık moral", "Weekly morale")}</small><b class="${wm ? "pos" : ""}">+${wm}</b></div><div><small>${T("Haftalık masraf", "Weekly upkeep")}</small><b class="${up ? "neg" : ""}">${up ? "−" : ""}${fmt(up)}</b></div></section>`
      + LADS.map(([t, ids]) => ladder(t(), ids)).join("") + LUX.map(([t, ids]) => sec(t()) + list(ids)).join("")
      + (old.length ? sec(T("ESKİ KOLEKSİYON", "LEGACY")) + hint(T("Artık satılmıyor; sende kalır, etkisi sürer.", "No longer sold; yours to keep, still in effect.")) + list(old) : "");
  }
  function acc(){
    const on = a => typeof accOn === "function" ? accOn(a.id) : !!(S.acc[a.id] && S.acc[a.id].on), pct = Math.round(accFans()*100);
    const rows = ACC.map(a => { const st = S.acc[a.id], owned = a.shoes ? true : !!st;
      const sub = a.shoes ? T(`${(st && st.own || []).length + 1}/${SHOES.length + 1} model`, `${(st && st.own || []).length + 1}/${SHOES.length + 1} models`)
        : a.models ? T(`${a.models.length} model · ${ACC_COLS.length} renk`, `${a.models.length} styles · ${ACC_COLS.length} colors`) : T(`${ACC_COLS.length} renk`, `${ACC_COLS.length} colors`);
      const cheap = a.shoes ? 0 : a.price;
      return `<div class="mz-row" data-accopen="${a.id}" role="button" tabindex="0"><span class="mz-ic">${a.img ? shopImg(a.img) : im(a.ic, "")}</span>
        <div class="mz-tx"><b>${a.nm}</b><small>${on(a) ? `<span class="mz-tg">${T("TAKILI", "ON")}</span>` : ""}${sub}</small></div>
        <div class="mz-act"><span class="btn ${owned ? "primary" : "green"} sm">${owned ? T("DOLABI AÇ", "OPEN") : fmt(cheap)}</span></div></div>`; }).join("");
    const ball = `<div class="mz-row" data-act="balls" role="button" tabindex="0"><span class="mz-ic">${ballSvg(ballSkin(), 46)}</span>
      <div class="mz-tx"><b>${T("Top Deseni", "Ball Skin")}</b><small>${S.balls.own.length}/${BALLS.length} ${T("açık", "unlocked")}</small></div><div class="mz-act"><span class="btn primary sm">${T("SEÇ", "PICK")}</span></div></div>`;
    let ea = "";
    if(window.EA && typeof window.showGemShoes === "function"){ const ids = window.EA.gemIds(), pick = [ids[ids.length - 1], ids[Math.floor(ids.length/2)], ids[0]].filter(x => x != null);
      ea = `<button class="mz-ea" data-mz="ea"><span class="mz-th">${pick.map(i => `<img src="${window.EA.shoeThumb(i)}" alt="">`).join("")}</span>
        <span><b>${T("ELMAS KOLEKSİYONU", "GEM COLLECTION")}</b>${T(`${ids.length} tema · ayakkabı, bandana, bileklik, çorap`, `${ids.length} themes · shoes, headband, wristbands, socks`)}</span><i>›</i></button>`; }
    return `<section class="mz-style"><canvas id="mzPv" width="300" height="330"></canvas><div><small>${T("TARZIN", "YOUR STYLE")}</small><b>+%${pct} <span>${T("taraftar", "fans")}</span></b>
      <p>${T("Üstündekiler maç sonu taraftar kazancını artırır ve maçta oyuncunda görünür.", "What you wear adds to the fans you win after a game and shows on your player.")}</p>
      <div class="mz-dots">${ACC.map(a => `<span class="${on(a) ? "on" : ""}">${a.img ? shopImg(a.img) : im(a.ic, "")}</span>`).join("")}</div></div></section>
      ${ea}<section class="pn white mz-list">${rows}${ball}</section>`;
  }
  /* Sosyal: moral kartı ve ilişki metinleri oyunun çizdiğinden alınır (sevgili durumu, kavga uyarısı gibi mantık orada); kartlar listeye çevrilir. */
  function social(v){
    const mo = v.querySelector(".shop-mo"), secs = [...v.querySelectorAll(".sec")];
    let h = mo ? mo.outerHTML : "";
    secs.forEach((s, i) => { const hn = s.nextElementSibling, isH = hn && hn.matches(".hint"), gr = isH ? hn.nextElementSibling : hn;
      h += s.outerHTML + (isH ? hn.outerHTML : "") + (gr && gr.matches(".sgrid") && SOC[i] && SHOP_CAT[SOC[i]] ? list(SHOP_CAT[SOC[i]]) : ""); });
    return secs.length ? h : null;
  }

  /* ---------- boyama ---------- */
  function paint(){
    const v = document.getElementById("vShop"); if(!v || !S) return;
    const tab = SHOP_TAB;
    if(tab === "gem") return;
    const tabs = v.querySelector(".stabs"), go = v.querySelector(".gs-go");
    const body = tab === "family" ? social(v) : tab === "kendine" ? lux() : tab === "acc" ? acc() : perf();
    if(body == null || !tabs) return;
    v.innerHTML = `${tabs.outerHTML}<div class="mz">${body}</div>${go ? go.outerHTML : ""}`;
    v.querySelectorAll("canvas[data-can]").forEach(c => canArt(c, c.dataset.can));
    const pv = document.getElementById("mzPv"); if(pv && typeof drawPreview === "function") drawPreview(pv, S.acc);
  }
  const orig = window.renderShop;
  window.renderShop = function(){
    const r = orig.apply(this, arguments);
    try{ paint(); }catch(e){ console.error("[magaza]", e); }
    return r;
  };
  document.addEventListener("click", e => { const b = e.target.closest('[data-mz="ea"]'); if(b && typeof window.showGemShoes === "function"){ try{ SFX.tap(); }catch(_){} window.showGemShoes(); } });

  /* Elmas Mağazası: "Elmasla lüks" satırı kalkar (Altın Spor Araba ve Elmas Saat satıştan kalktı). */
  if(typeof window.gemShopHtml === "function"){ const og = window.gemShopHtml;
    window.gemShopHtml = function(){ let h = og.apply(this, arguments);
      try{ const d = document.createElement("div"); d.innerHTML = h; const r = d.querySelector('[data-g="lux"]'); if(r){ r.remove(); h = d.innerHTML; } }catch(e){}
      return h; }; }

  window.MZ = {paint, canArt, GONE};
})();
