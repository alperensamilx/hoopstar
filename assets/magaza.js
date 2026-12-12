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
  const LADS = [[() => T("GARAJ", "GARAGE"), ["araba", "sporaraba", "suv", "hiper"]], [() => T("EV", "HOME"), ["ev", "buyukev", "villa"]], [() => T("TEKNE", "BOATS"), ["yat", "motoryat"]]];
  const LUX = [[() => T("GÜNLÜK", "EVERYDAY"), ["scooter", "kulaklik", "telefon", "kamera", "evsinema", "oyunodasi", "kiyafet", "saat"]], [() => T("BÜYÜK OYUNCAKLAR", "BIG TOYS"), ["motor", "jetski", "tablo", "studyo", "salon", "heli", "jet", "ada"]]];
  const SOC = ["kiz", "aile", "dost"];

  /* ---------- yeni lüksler (12 Aralık 2026; kullanıcı: "lükse yeni şeyler ekle") ----------
     Oyunun SHOP listesine eklenir; satın alma, taraftar (SHOP_FANS) ve masraf (UPKEEP) oyunun kendi kodundan geçer.
     Haftalık moral: index.html'deki weeklyMorale, window.MZ_MORALE()'yi toplar (oyunda bu dosya için eklenen tek satır).
     Hiper Araba garajın 4. basamağıdır: Arazi Aracı'nın +5 morali sürer, üstüne +3 gelir (toplam +8); masrafı Arazi Aracı'nınkinin yerine geçer. */
  const NEW = [
    {id:"scooter", ic:"🛴", price:1800, fans:50, mo:0, tr:["Elektrikli Scooter", "+50 taraftar"], en:["E-Scooter", "+50 fans"]},
    {id:"oyunodasi", ic:"🎮", price:6000, fans:60, mo:1, tr:["Oyun Odası", "+60 taraftar, her hafta +1 moral"], en:["Game Room", "+60 fans, +1 morale every week"]},
    {id:"jetski", ic:"🌊", price:16000, fans:140, mo:1, up:80, tr:["Jet Ski", "+140 taraftar, her hafta +1 moral"], en:["Jet Ski", "+140 fans, +1 morale every week"]},
    {id:"studyo", ic:"🎙", price:45000, fans:300, mo:2, tr:["Müzik Stüdyosu", "+300 taraftar, her hafta +2 moral"], en:["Music Studio", "+300 fans, +2 morale every week"]},
    {id:"salon", ic:"🥊", price:90000, fans:450, mo:3, up:600, tr:["Özel Spor Salonu", "+450 taraftar, her hafta +3 moral"], en:["Private Gym", "+450 fans, +3 morale every week"]},
    {id:"hiper", ic:"🏎️", need:"suv", price:140000, fans:700, mo:3, up:1200, tr:["Hiper Araba", "+700 taraftar, her hafta +8 moral"], en:["Hypercar", "+700 fans, +8 morale every week"]},
  ];
  NEW.forEach(n => { if(item(n.id)) return;
    SHOP.push({id:n.id, ic:n.ic, price:n.price, need:n.need, get nm(){ return T(n.tr[0], n.en[0]); }, get desc(){ return T(n.tr[1], n.en[1]); }});
    SHOP_FANS[n.id] = n.fans; if(n.up) UPKEEP[n.id] = n.up; });
  window.MZ_MORALE = () => NEW.reduce((t, n) => t + (owns(n.id) ? n.mo : 0), 0);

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
  .mz-ic img.mz-art{width:66px;height:50px;filter:none;margin:0 -4px}
  .mz-stp>span>img.mz-art{width:62px;height:46px;max-width:100%}
  .mz-dots span img.mz-art{width:34px;height:26px}
  #vShop .stab img.mz-tab{width:36px;height:27px;margin-bottom:-1px}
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
  .mz-cool{position:relative;margin-top:6px;padding:10px 9px 11px;border-radius:18px;overflow:hidden;font-family:var(--ui);
    background:radial-gradient(120% 70% at 50% 0,rgba(110,200,255,.30),rgba(110,200,255,0) 60%),linear-gradient(180deg,#16306e,#0d1a45 70%,#0a1338);
    box-shadow:inset 0 0 0 2px rgba(160,215,255,.38),inset 0 -8px 0 rgba(0,0,0,.22),0 6px 0 #070d28}
  .mz-cool::before{content:"";position:absolute;left:8px;right:8px;top:6px;height:34%;border-radius:14px 14px 60% 60%;background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,0));pointer-events:none}
  .mz-cool header{position:relative;display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 4px 7px}
  .mz-cool header>b{font:800 15px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .mz-cool header>span{font:700 12px/1.2 var(--ui);color:#a9c8ff;text-align:right}
  .mz-cool header>span b{color:#fff}
  .mz-drs{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .mz-dr{display:flex;flex-direction:column;min-width:0;padding:7px 7px 8px;border-radius:14px;background:rgba(6,12,40,.42);box-shadow:inset 0 0 0 2px rgba(255,255,255,.09)}
  .mz-dr.sup{background:linear-gradient(180deg,rgba(120,50,220,.30),rgba(6,12,40,.45));box-shadow:inset 0 0 0 2px rgba(214,160,255,.32)}
  .mz-dh{display:flex;align-items:center;gap:5px;min-height:54px}
  .mz-can{position:relative;flex:none;width:44px;height:51px}
  .mz-can canvas{width:44px;height:51px;display:block}
  .mz-can>i{position:absolute;left:-4px;top:-3px;padding:0 5px;border-radius:8px;background:#fff;color:#16204a;font:800 11px/1.45 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mz-dh b{display:block;font:800 13.5px/1.05 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:#fff}
  .mz-dh p{margin:3px 0 0;font:700 10.5px/1.2 var(--ui);color:#b9cdfa}
  .mz-dr.sup .mz-dh p{color:#e2c8ff}
  .mz-db{position:relative;width:100%;margin-top:5px}
  .mz-db .btn{display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;box-sizing:border-box;border-width:7px 10px 11px;border-image-width:8px 10px 11px;padding:0 3px;font-size:14px;white-space:nowrap}
  .mz-db .btn>span{font-size:11px;letter-spacing:.3px;opacity:.95}
  .mz-db>em{position:absolute;right:-5px;top:-7px;z-index:2;padding:0 5px;border-radius:7px;background:#ff4d6a;color:#fff;font:800 10px/1.5 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.25);transform:rotate(4deg)}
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

  /* ---------- ÇİZİMLER (12 Aralık 2026; kullanıcı: "mağazadaki bütün çizimleri tekrar yap, senin yapmadığın her şeyi tekrar çiz") ----------
     Her ürünün kendi vektör çizimi (96×72). Ortak dil: lacivert kontur, yumuşak geçişli dolgu, yer gölgesi. Elmas Koleksiyonu çizimleri elmas_ayakkabi.js'tedir. */
  const K = "#1b2550", st = `stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
  const lg = (id, a, b, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const sh = (rx, cx, cy) => `<ellipse cx="${cx || 48}" cy="${cy || 64}" rx="${rx || 34}" ry="3.6" fill="${K}" opacity=".16"/>`;
  const wh = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a2f4a" ${st}/><circle cx="${cx}" cy="${cy}" r="${r*.52}" fill="#d5dcf2"/><circle cx="${cx}" cy="${cy}" r="${r*.18}" fill="${K}"/>`;
  const water = (y, c) => `<path d="M4 ${y} q7.3 -6 14.6 0 t14.6 0 t14.6 0 t14.6 0 t14.6 0 t14.6 0 v${70 - y} h-87.6z" fill="${c || "#4fb3ff"}" ${st}/>`;
  const ol = (d, w, c) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const R = (x, y, w, h, r, f, ex) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${ex == null ? st : ex}/>`;
  const C = (x, y, r, f, ex) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex == null ? st : ex}/>`;
  const P = (d, f, ex) => `<path d="${d}" fill="${f}" ${ex == null ? st : ex}/>`;
  const GL = "#bfe6ff";   // cam
  const bow = (x, y, c) => `<ellipse cx="${x - 7}" cy="${y}" rx="7" ry="4.5" fill="${c}" ${st} transform="rotate(-18 ${x - 7} ${y})"/><ellipse cx="${x + 7}" cy="${y}" rx="7" ry="4.5" fill="${c}" ${st} transform="rotate(18 ${x + 7} ${y})"/>${C(x, y + 1, 3.6, c)}`;
  const ART = {
    /* --- Sekme simgeleri (kullanıcı: "yukarısını da tekrar çiz, sekmelerdekileri") --- */
    t_perf: () => lg("a", "#ffe45e", "#ff9a1a") + P("M56 4 L24 40 H44 L37 68 L72 30 H51Z", "url(#a)", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + `<path d="M50 14 L34 33" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".7"/>`,
    t_soc: () => lg("a", "#ff7a8c", "#e0264a") + P("M48 64 L19 35 Q8 18 25 11 Q40 7 48 23 Q56 7 71 11 Q88 18 77 35Z", "url(#a)", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + `<path d="M24 26 Q24 18 32 17" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`,
    t_gem: () => lg("a", "#c4fbff", "#2f9bff") + P("M18 28 L32 10 H64 L78 28 L48 66Z", "url(#a)", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + `<path d="M18 28 H78 M32 10 L41 28 L48 66 L55 28 L64 10" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>` + P("M32 10 L41 28 H18Z", "#eaffff", 'opacity=".55"'),
    t_acc: () => lg("a", "#ff6b5e", "#d92b2b") + P("M14 54 V20 Q15 16 21 16 H34 L38 31 Q52 38 72 42 Q87 44 87 54Z", "url(#a)", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + C(24, 29, 5, "#fff", "") + `<path d="M40 33.5 l-5 5 M48 37 l-5 5 M56 40 l-5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + P("M9 54 H88 Q90 63 83 63 H14 Q7 63 9 54Z", "#fff", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`),
    t_lux: () => lg("a", "#ffe066", "#f5a400") + P("M5 50 L7 42 Q10 37 24 35 L40 24 Q44 21 54 21 H62 Q68 22 74 33 Q89 35 92 44 V50Z", "url(#a)", `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + P("M43 26.5 H60 Q64 27.5 67 33 L34 34.5Z", GL, "") + C(24, 52, 9.5, "#2a2f4a", `stroke="${K}" stroke-width="3"`) + C(24, 52, 4, "#d5dcf2", "") + C(72, 52, 9.5, "#2a2f4a", `stroke="${K}" stroke-width="3"`) + C(72, 52, 4, "#d5dcf2", ""),

    /* --- Performans --- */
    top: () => lg("a", "#ffb05c", "#e8650f") + sh(30) + C(42, 36, 24, "url(#a)") + `<path d="M42 12 V60 M18 36 H66 M25 19 Q38 36 25 53 M59 19 Q46 36 59 53" fill="none" stroke="${K}" stroke-width="2"/>`
      + P("M70 59 L77 36 L84 59Z", "#ff5a3c") + `<path d="M73.4 50 H80.6" stroke="#fff" stroke-width="3.4"/>` + R(66, 57, 22, 5.5, 2, "#ff5a3c"),
    kosu: () => sh(36) + R(8, 50, 64, 10, 5, "#2a2f4a") + R(15, 52.5, 50, 2.6, 1.3, "#5a6390", "") + ol("M63 52 L73 20", 4, "#9aa6d6") + ol("M71 28 L50 32", 3, "#ff7a1a")
      + `<g transform="rotate(-12 75 14)">${R(62, 7, 26, 15, 4, "#3fa9ff")}${R(66, 11, 10, 3, 1.5, "#fff", "")}${R(66, 16, 16, 2.4, 1.2, "#d6efff", "")}</g>` + R(12, 59, 7, 4, 1.5, "#8f9bc8") + R(60, 59, 7, 4, 1.5, "#8f9bc8"),
    agirlik: () => sh(34, 48, 63) + R(12, 33, 72, 6, 3, "#d5dcf2") + R(22, 17, 11, 38, 4, "#ff5a3c") + R(13, 23, 8, 26, 3, "#3fa9ff") + R(63, 17, 11, 38, 4, "#ff5a3c") + R(75, 23, 8, 26, 3, "#3fa9ff")
      + R(24.5, 21, 2.6, 30, 1.3, "#ffa08c", "") + R(65.5, 21, 2.6, 30, 1.3, "#ffa08c", ""),
    video: () => lg("a", "#2f6bff", "#152a6e") + sh(26) + R(10, 6, 76, 46, 6, "#2a2f4a") + R(14.5, 10.5, 67, 37, 3, "url(#a)", "")
      + `<path d="M14.5 29 H81.5 M48 10.5 V47.5" stroke="#fff" stroke-width="1.6" opacity=".28"/><circle cx="48" cy="29" r="15" fill="none" stroke="#fff" stroke-width="1.6" opacity=".28"/>`
      + C(48, 29, 10, "#ffc83d") + P("M45 23.5 L54.5 29 L45 34.5Z", K, "") + P("M42 52 L40 60 H56 L54 52Z", "#8f9bc8") + R(31, 59, 34, 4.5, 2, "#c9d1ea"),
    hoca: () => sh(28) + R(23, 9, 50, 55, 6, "#c98a4b") + R(28.5, 15, 39, 44, 3, "#fff", "") + R(38, 4, 20, 11, 3.5, "#9aa6d6")
      + `<path d="M35 24 l7 7 m0 -7 l-7 7 M52 44 l7 7 m0 -7 l-7 7" stroke="#ff4d6a" stroke-width="2.8" stroke-linecap="round"/><circle cx="57" cy="27" r="4.4" fill="none" stroke="#2b67ff" stroke-width="2.8"/><circle cx="38" cy="48" r="4.4" fill="none" stroke="#2b67ff" stroke-width="2.8"/>`
      + `<path d="M43 45 Q52 42 55 34" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="3 3"/>` + P("M52 34 L56.5 30.5 L58 36.5Z", K, ""),
    yatak: () => sh(40) + R(7, 18, 9, 42, 3, "#c98a4b") + R(7, 46, 82, 10, 3, "#a86f38") + R(16, 35, 71, 13, 4, "#fff") + R(19, 27, 23, 11, 5, "#dfe8ff") + P("M46 33 H83 Q87 33 87 37 V48 H46Z", "#3fa9ff")
      + `<path d="M52 38 H82" stroke="#8fd0ff" stroke-width="2.6" stroke-linecap="round"/>` + R(9, 56, 5.5, 6, 1.5, "#7a4f26") + R(81.5, 56, 5.5, 6, 1.5, "#7a4f26")
      + `<path d="M60 20 h7 l-7 8 h7 M73 10 h5 l-5 6 h5" fill="none" stroke="#9aa6d6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    diyet: () => sh(30) + C(29, 30, 10, "#4cc76a") + C(46, 25, 12, "#37b257") + C(63, 29, 10.5, "#4cc76a") + C(73, 34, 7, "#37b257") + C(39, 31, 6.5, "#ff4d4d") + ol("M57 17 L62 33", 3.4, "#ff9a2e")
      + P("M13 36 H83 Q81 62 48 62 Q15 62 13 36Z", "#fff") + `<path d="M19 46 Q48 55 77 46" fill="none" stroke="#3fa9ff" stroke-width="3.2" stroke-linecap="round"/>`,
    buz: () => sh(36) + P("M9 27 H87 L83 54 Q82 60 75 60 H21 Q14 60 13 54Z", "#fff") + `<ellipse cx="48" cy="27" rx="39" ry="7.5" fill="#bfeaff" ${st}/>`
      + `<g transform="rotate(-12 31 21)">${R(25, 15, 12, 12, 2.5, "#eefaff")}</g><g transform="rotate(10 49 17)">${R(42, 10, 14, 14, 2.5, "#eefaff")}</g><g transform="rotate(-6 65 21)">${R(59, 15, 12, 12, 2.5, "#eefaff")}</g>`
      + `<path d="M48 39 v15 M41.5 42.8 l13 7.5 M54.5 42.8 l-13 7.5" stroke="#3fa9ff" stroke-width="2.6" stroke-linecap="round"/>` + R(19, 59, 7, 5, 2, "#9aa6d6") + R(70, 59, 7, 5, 2, "#9aa6d6"),
    fizyo: () => lg("a", "#ff7070", "#dc2b2b") + sh(34) + ol("M36 20 V14 Q36 10 40 10 H56 Q60 10 60 14 V20", 3, "#d5dcf2") + R(13, 20, 70, 42, 8, "url(#a)") + R(17, 24, 62, 3, 1.5, "#ffa3a3", "")
      + C(48, 42, 13.5, "#fff") + `<path d="M48 34 V50 M40 42 H56" stroke="#e03131" stroke-width="5.4" stroke-linecap="round"/>`,

    /* --- Lüks: Garaj --- */
    araba: () => lg("a", "#ff7468", "#d92b2b") + sh(40, 48, 62) + P("M10 50 V42 Q12 34 24 32 L34 20 Q36 17 42 17 H58 Q64 17 68 22 L76 32 Q86 34 88 42 V50Z", "url(#a)")
      + P("M37 21 H46 V32 H29Z", GL) + P("M50 21 H59 Q62 21 64 24 L70 32 H50Z", GL) + C(86, 41, 2.8, "#ffe27a") + R(5, 46, 9, 5, 2, "#d5dcf2") + R(82, 46, 10, 5, 2, "#d5dcf2") + wh(26, 52, 8.5) + wh(70, 52, 8.5),
    sporaraba: () => lg("a", "#ffe066", "#f5a400") + sh(42, 48, 62) + P("M5 50 L7 42 Q10 38 24 36 L40 26 Q44 23 54 23 H62 Q68 24 74 34 Q89 36 92 44 V50Z", "url(#a)") + P("M43 27 H60 Q64 28 68 34 L33 35.5Z", GL)
      + P("M3 34 H16 V37.5 H12 V41 H8 V37.5 H3Z", "#2a2f4a") + `<path d="M22 43 H78" stroke="${K}" stroke-width="2" opacity=".35"/>` + C(89.5, 43, 2.4, "#fff") + wh(24, 52, 8.5) + wh(72, 52, 8.5),
    suv: () => lg("a", "#4a5d52", "#27332c") + sh(42, 48, 63) + R(2, 28, 6.5, 18, 3, "#2a2f4a") + ol("M18 8 H64", 2.2, "#9aa6d6")
      + P("M8 50 V30 Q8 26 12 26 L16 14 Q17 11 20 11 H62 Q65 11 66 14 L72 28 L84 30 Q89 31 89 36 V50Z", "url(#a)") + R(20, 15.5, 12.5, 11, 2, GL) + R(35.5, 15.5, 12.5, 11, 2, GL) + P("M51 15.5 H62 L67 26.5 H51Z", GL)
      + R(82, 44, 10, 6, 2, "#d5dcf2") + C(86.5, 36, 2.6, "#ffe27a") + wh(26, 51, 10) + wh(70, 51, 10),
    hiper: () => lg("a", "#b46bff", "#5a22c8") + sh(44, 48, 62) + P("M3 28 H18 V31.5 H14.5 V41 H10 V31.5 H3Z", "#2a2f4a")
      + P("M3 50 L5 44 Q20 40 30 34 Q44 24 60 26 Q72 28 80 38 Q91 40 93 46 V50Z", "url(#a)") + P("M36 33.5 Q46 27.5 58 28.5 Q64 30 68 36.5 L40 37.5Z", "#22305f") + `<path d="M40 34.5 Q47 30.5 55 30.5" fill="none" stroke="#8fb4ff" stroke-width="1.8" stroke-linecap="round"/>`
      + P("M44 42 L61 40 L59 46.5 H44Z", "#2a2f4a") + `<path d="M8 46 H40 M64 46 H90" stroke="#7df0ff" stroke-width="2" stroke-linecap="round"/>` + wh(24, 52, 8.6) + wh(72, 52, 8.6),

    /* --- Lüks: Ev --- */
    ev: () => lg("a", "#ff7468", "#d43a2f") + sh(40) + R(60, 13, 7.5, 14, 1.5, "#b5553f") + R(24, 32, 48, 29, 2, "#fff3dc") + P("M17 35 L48 11 L79 35Z", "url(#a)") + R(43, 43, 10.5, 18, 2, "#a86f38") + C(50.6, 52.5, 1, K, "")
      + R(29, 39, 10, 10, 1.5, GL) + R(57, 39, 10, 10, 1.5, GL) + `<path d="M34 39 v10 M29 44 h10 M62 39 v10 M57 44 h10" stroke="${K}" stroke-width="1.4"/>` + C(18, 57, 6, "#4cc76a") + C(79, 58, 5, "#4cc76a"),
    buyukev: () => lg("a", "#7f93c9", "#52669c") + sh(42) + R(60, 37, 27, 24, 2, "#eef2ff") + P("M56.5 38 L73.5 27 L90.5 38Z", "url(#a)") + R(64, 44.5, 19, 16.5, 2, "#c9d1ea") + `<path d="M64 50 h19 M64 55.5 h19" stroke="${K}" stroke-width="1.3" opacity=".5"/>`
      + R(13, 27, 47, 34, 2, "#fff") + P("M8 29 L36.5 9 L65 29Z", "url(#a)") + R(31, 45, 11, 16, 2, "#a86f38") + R(19, 31.5, 9.5, 9, 1.5, GL) + R(45, 31.5, 9.5, 9, 1.5, GL) + R(17, 46, 9.5, 9, 1.5, GL) + R(46.5, 46, 9.5, 9, 1.5, GL) + C(36.5, 20, 3.2, GL),
    villa: () => sh(42) + R(8, 35, 60, 25, 2, "#fff") + R(13, 40, 32, 15, 1.5, GL) + `<path d="M23.5 40 v15 M34 40 v15" stroke="${K}" stroke-width="1.4"/>` + R(50, 42, 12, 18, 1.5, "#a86f38") + R(5, 32, 66, 5, 2, "#c9d1ea")
      + R(26, 16, 50, 17, 2, "#fff") + R(30, 20, 42, 9.5, 1.5, GL) + `<path d="M44 20 v9.5 M58 20 v9.5" stroke="${K}" stroke-width="1.4"/>` + R(23, 13, 56, 5, 2, "#c9d1ea") + R(58, 54, 34, 9, 4.5, "#4fd0ff") + `<path d="M64 58.5 h8 M78 58.5 h8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`
      + ol("M84 52 Q82 38 86 28", 2.6, "#a86f38") + P("M86 28 Q76 22 70 28 Q78 26 86 28 Q80 16 72 18 Q82 18 86 28 Q88 16 96 20 Q90 20 86 28 Q94 24 96 32 Q92 28 86 28Z", "#37b257"),

    /* --- Lüks: Tekne --- */
    yat: () => lg("a", "#ff8a4c", "#f0462e") + ol("M46 6 V46", 2, "#a86f38") + P("M49.5 9 V42 H78Z", "#fff") + P("M42.5 14 V42 H21Z", "url(#a)") + P("M46 6 L56 9.5 L46 13Z", "#ffc83d") + P("M13 45 H83 L72 60 H25Z", "#fff") + P("M16.5 49.5 H80 L77.5 53 H19Z", "#2b67ff", "") + water(59),
    motoryat: () => sh(0) + ol("M46 22 V12 M40 14 H52", 1.8, "#9aa6d6") + P("M32 32 L34 22 H58 L65 32Z", "#fff") + R(37, 25, 21, 4.4, 1.5, "#22305f", "") + P("M20 44 L23 31 H70 L80 42Z", "#fff") + R(27, 34.5, 42, 5.4, 1.5, "#22305f", "")
      + P("M4 44 L92 40 L81 60 H16Z", "#fff") + P("M6.5 47.5 L89.5 44 L87.5 48 L8.5 51.5Z", "#22305f", "") + `<path d="M10 54.5 L84 52" stroke="#ffc83d" stroke-width="2"/>` + water(59),

    /* --- Lüks: Günlük --- */
    scooter: () => sh(36) + ol("M72 54 L63 14", 3.4, "#19c9b0") + ol("M56 14 H71", 3, "#2a2f4a") + R(20, 49, 48, 6, 3, "#2a2f4a") + P("M10 52 Q18 42 28 50", "#19c9b0") + C(66, 22, 2.6, "#ffe27a") + wh(20, 57, 6.5) + wh(74, 57, 6.5),
    kulaklik: () => lg("a", "#ff7468", "#d92b2b") + sh(30, 48, 65) + ol("M24 42 Q24 11 48 11 Q72 11 72 42", 5, "#2a2f4a") + R(14, 36, 16, 26, 7, "url(#a)") + R(66, 36, 16, 26, 7, "url(#a)") + R(26.5, 40, 6, 18, 3, "#2a2f4a") + R(63.5, 40, 6, 18, 3, "#2a2f4a"),
    telefon: () => lg("a", "#7b5cff", "#2b9bff") + sh(22) + R(31, 5, 34, 60, 7.5, "#2a2f4a") + R(34.5, 9.5, 27, 51, 4, "url(#a)", "") + R(43, 7, 10, 3, 1.5, K, "")
      + [["#ffc83d", 38, 16], ["#2ee59d", 51, 16], ["#ff4d6a", 38, 28], ["#fff", 51, 28], ["#ff7a1a", 38, 40], ["#8ff3ff", 51, 40]].map(([c, x, y]) => R(x, y, 8, 8, 2.4, c, "")).join("") + R(41, 54.5, 14, 2.6, 1.3, "#fff", 'opacity=".8"'),
    kamera: () => lg("a", "#4a5278", "#262b45") + sh(34) + R(32, 14, 22, 12, 3, "#3a4165") + R(12, 22, 72, 39, 7, "url(#a)") + R(12, 30, 72, 4, 0, "#ff7a1a", "") + C(48, 43, 15, "#1b2040") + C(48, 43, 10, "#3fa9ff") + C(44.5, 39.5, 3, "#d6efff", "")
      + R(17, 26, 11, 6.5, 2, "#ffe27a") + C(74, 28.5, 3, "#ff4d6a"),
    evsinema: () => lg("a", "#7b5cff", "#16306e") + sh(40) + R(3, 24, 11, 36, 3, "#2a2f4a") + C(8.5, 34, 2.6, "#9aa6d6", "") + C(8.5, 48, 4, "#9aa6d6", "") + R(82, 24, 11, 36, 3, "#2a2f4a") + C(87.5, 34, 2.6, "#9aa6d6", "") + C(87.5, 48, 4, "#9aa6d6", "")
      + R(18, 8, 60, 40, 4, "#2a2f4a") + R(21.5, 11.5, 53, 33, 2, "url(#a)", "") + C(48, 28, 9, "#fff", 'opacity=".92"') + P("M45.2 23 L54 28 L45.2 33Z", "#7b5cff", "") + R(44, 48, 8, 7, 0, "#8f9bc8") + R(33, 54.5, 30, 4.5, 2, "#c9d1ea"),
    oyunodasi: () => lg("a", "#8a5cff", "#4a2bb8") + sh(32) + P("M18 27 Q18 19 28 19 H68 Q78 19 78 27 L85 51 Q86 60 78 60 Q72 60 66 50 H30 Q24 60 18 60 Q10 60 11 51Z", "url(#a)")
      + `<path d="M30 28 v13 M23.5 34.5 h13" stroke="${K}" stroke-width="5.4" stroke-linecap="round"/><path d="M30 28 v13 M23.5 34.5 h13" stroke="#e8e0ff" stroke-width="2.4" stroke-linecap="round"/>`
      + C(66, 28, 3.4, "#ffc83d") + C(72.5, 34.5, 3.4, "#ff4d6a") + C(59.5, 34.5, 3.4, "#3fa9ff") + C(66, 41, 3.4, "#2ee59d") + R(43, 25, 10, 3.4, 1.7, "#2a2f4a", ""),
    kiyafet: () => lg("a", "#3d5bd9", "#22327f") + sh(30) + `<path d="M48 15 Q48 7 53 7" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/>` + P("M30 21 L16 33 L24 42 L31 36Z", "#fff3dc") + P("M66 21 L80 33 L72 42 L65 36Z", "#fff3dc")
      + P("M30 21 L40 15 Q48 23 56 15 L66 21 V62 H30Z", "url(#a)") + `<path d="M48 22 V62" stroke="${K}" stroke-width="1.6"/>` + R(30, 56, 36, 6, 0, "#ffc83d") + P("M52 30 l2 4 4.4 .5 -3.3 3 1 4.4 -4.1 -2.3 -4.1 2.3 1 -4.4 -3.3 -3 4.4 -.5z", "#ffc83d", `transform="translate(6 2)" stroke="${K}" stroke-width="1.2"`),
    saat: () => lg("a", "#f1f4ff", "#9aa6d6") + sh(18) + R(40, 2, 16, 66, 5, "#5a3a22") + `<path d="M43 8 h10 M43 62 h10" stroke="#3d2513" stroke-width="2"/>` + R(66, 32.5, 5, 7, 2, "#c9d1ea") + C(48, 36, 19, "url(#a)") + C(48, 36, 13.5, "#16306e")
      + `<path d="M48 36 V27 M48 36 L55 40" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M48 24.5 v2 M48 45.5 v2 M36.5 36 h2 M57.5 36 h2" stroke="#ffc83d" stroke-width="2" stroke-linecap="round"/>` + C(48, 36, 1.6, "#ffc83d", ""),

    /* --- Lüks: Büyük oyuncaklar --- */
    motor: () => lg("a", "#ff5a5a", "#c81e1e") + sh(40, 48, 63) + ol("M74 51 L64 21 M58 21 H69", 2.6, "#c9d1ea") + ol("M22 51 L38 36 H58 L74 51", 2.4, "#2a2f4a") + ol("M44 50 H10", 2.2, "#c9d1ea") + R(41, 38, 15, 11, 3, "#9aa6d6")
      + P("M36 31 Q47 22 59 28 L61 37 H38Z", "url(#a)") + P("M21 30 H40 L38 37 H25Z", "#2a2f4a") + C(68, 27, 3.8, "#ffe27a") + wh(22, 51, 10.5) + wh(74, 51, 10.5),
    jetski: () => lg("a", "#2fe0c8", "#0c9c9c") + P("M12 49 Q30 40 46 40 L60 29 H67 L65 40 Q81 42 88 51 Q60 60 18 57Z", "url(#a)") + P("M33 41 L55 38 L57 43 L36 46Z", "#2a2f4a") + ol("M58 30 L64 24", 2.4, "#2a2f4a") + `<path d="M22 51 Q50 56 82 49" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`
      + C(8, 46, 2.4, "#bfeaff", "") + C(4, 52, 1.8, "#bfeaff", "") + C(13, 41, 1.6, "#bfeaff", "") + water(57),
    tablo: () => lg("a", "#ffd95e", "#c98a1a") + lg("b", "#8fd0ff", "#ffd9a8") + sh(34) + `<path d="M48 4 L30 12 M48 4 L66 12" stroke="${K}" stroke-width="1.8"/>` + R(12, 10, 72, 50, 3, "url(#a)") + R(19, 17, 58, 36, 1.5, "url(#b)") + C(62, 28, 6, "#ff7a1a", "")
      + P("M19 53 L34 33 L44 44 L56 30 L77 53Z", "#3d5bd9", "") + P("M34 33 L38 38.5 L30.5 38.5Z", "#fff", ""),
    studyo: () => lg("a", "#f1f4ff", "#9aa6d6") + sh(22, 48, 65) + `<path d="M22 22 Q14 30 22 38 M15 16 Q3 30 15 44 M74 22 Q82 30 74 38 M81 16 Q93 30 81 44" fill="none" stroke="#ff4d6a" stroke-width="2.6" stroke-linecap="round"/>`
      + ol("M32 26 Q32 46 48 46 Q64 46 64 26", 2.4, "#2a2f4a") + R(46, 46, 4.4, 14, 0, "#2a2f4a") + R(34, 58, 28, 5.5, 2.7, "#2a2f4a") + R(38, 5, 20, 32, 10, "url(#a)") + `<path d="M38.5 14 h19 M38.5 20 h19 M38.5 26 h19" stroke="${K}" stroke-width="1.4" opacity=".6"/>` + R(38, 29, 20, 4, 0, "#ff4d6a", ""),
    salon: () => lg("a", "#ff6b6b", "#c92a2a") + sh(38) + R(9, 8, 6, 55, 2, "#9aa6d6") + R(9, 8, 46, 6, 2, "#9aa6d6") + `<path d="M37 14 V21" stroke="${K}" stroke-width="2.4"/>` + R(28, 20, 18, 36, 8, "url(#a)") + R(28, 27, 18, 3.4, 0, "#2a2f4a", "") + R(28, 46, 18, 3.4, 0, "#2a2f4a", "")
      + ol("M67 44 Q67 33 74 33 Q81 33 81 44", 3, "#2a2f4a") + C(74, 51, 11, "#2a2f4a") + C(70.5, 47.5, 2.6, "#5a6390", ""),
    heli: () => lg("a", "#4f9bff", "#1f55c8") + ol("M12 12 H88", 2.4, "#2a2f4a") + R(48, 12, 4.4, 9, 0, "#9aa6d6") + P("M33 29 L7 25 V31 L33 38Z", "url(#a)") + P("M4 16 H11 V34 H4Z", "#ffc83d") + P("M30 31 Q30 20 46 20 H58 Q75 22 77 36 Q77 47 60 47 H40 Q30 45 30 31Z", "url(#a)")
      + P("M57 23.5 Q72 25.5 73.5 36 H57Z", GL) + R(38, 26, 12, 9, 2, GL) + ol("M30 56 H72 M40 47 V56 M62 47 V56", 2, "#9aa6d6"),
    jet: () => lg("a", "#ffffff", "#d5dcf2") + sh(40, 48, 66) + P("M12 32 L7 10 H18 L31 31Z", "#2b67ff") + R(21, 23, 18, 8, 4, "#9aa6d6") + P("M5 38 Q9 30 30 30 H70 Q88 32 93 38 Q88 44 70 44 H20 Q7 44 5 38Z", "url(#a)") + P("M78 32.2 Q86 33.2 89.5 37 H78Z", "#22305f")
      + [44, 51, 58, 65, 72].map(x => C(x, 35.5, 1.9, "#22305f", "")).join("") + `<path d="M10 40.5 H86" stroke="#2b67ff" stroke-width="2"/>` + P("M40 40 H63 L45 60 H34Z", "#c9d1ea"),
    ada: () => `<ellipse cx="48" cy="57" rx="44" ry="10" fill="#4fb3ff" ${st}/>` + C(78, 14, 7.5, "#ffc83d") + P("M14 56 Q48 30 82 56Z", "#ffe08a") + ol("M45 47 Q42 30 49 18", 3, "#a86f38") + P("M49 18 Q38 11 30 18 Q40 16 49 18 Q42 4 33 6 Q45 8 49 18 Q52 4 62 8 Q54 10 49 18 Q60 13 64 22 Q57 18 49 18Z", "#37b257")
      + ol("M64 50 Q64 42 68 36", 2.2, "#a86f38") + P("M68 36 Q61 32 57 37 Q63 35 68 36 Q66 28 60 29 Q66 30 68 36 Q72 29 78 33 Q72 33 68 36Z", "#4cc76a"),

    /* --- Sosyal --- */
    kizSinema: () => lg("a", "#ffd95e", "#ffb020") + sh(30) + `<g transform="rotate(16 74 38)">${R(63, 22, 23, 32, 3.5, "url(#a)")}<path d="M63 33 h23" stroke="${K}" stroke-width="1.6" stroke-dasharray="2.4 2.4"/>${P("M74.5 38 l1.7 3.5 3.8 .5 -2.8 2.6 .7 3.8 -3.4 -1.9 -3.4 1.9 .7 -3.8 -2.8 -2.6 3.8 -.5z", "#ff4d6a", "")}</g>`
      + C(30, 26, 6.5, "#fff3c4") + C(40, 20, 7.5, "#fff9df") + C(51, 23, 7, "#fff3c4") + C(58, 28, 5.5, "#fff9df") + C(36, 29, 6, "#fff9df") + C(47, 29, 6.5, "#fff3c4")
      + P("M26 30 H62 L57 62 H31Z", "#fff") + P("M33 30 H40 L40.5 62 H36.5Z", "#ff4d6a", "") + P("M48 30 H55 L51.5 62 H47.5Z", "#ff4d6a", "") + `<path d="M26 30 H62 L57 62 H31Z" fill="none" ${st}/>`,
    kizYemek: () => sh(34) + C(48, 37, 23, "#fff") + `<circle cx="48" cy="37" r="15.5" fill="none" stroke="#d5dcf2" stroke-width="2"/>` + P("M48 47 L39.5 38.5 Q35.5 32 42 31 Q46 31 48 35 Q50 31 54 31 Q60.5 32 56.5 38.5Z", "#ff4d6a")
      + ol("M12 30 V60 M8 14 V24 Q8 30 12 30 Q16 30 16 24 V14 M12 14 V24", 1.8, "#c9d1ea") + ol("M84 34 V60", 1.8, "#c9d1ea") + P("M84 12 Q79 20 81 34 H87 Q89 20 84 12Z", "#eef2ff"),
    kizHediye: () => lg("a", "#ff8fb3", "#f0508a") + sh(32) + R(22, 30, 52, 32, 4, "url(#a)") + R(43, 30, 10, 32, 0, "#ffc83d") + R(17, 21, 62, 12, 4, "#ff6fa0") + R(43, 21, 10, 12, 0, "#ffc83d") + bow(48, 15, "#ffc83d"),
    kizTatil: () => `<ellipse cx="48" cy="60" rx="42" ry="7" fill="#ffe08a" ${st}/>` + ol("M48 12 L52 58", 2, "#a86f38") + P("M12 34 Q48 -2 84 34 Q72 27 60 34 Q48 27 36 34 Q24 27 12 34Z", "#ff4d6a") + P("M36 34 Q48 27 60 34 Q57 14 48 9 Q39 14 36 34Z", "#fff")
      + ol("M58 54 H84 L90 43", 3, "#ff9a2e") + ol("M62 55 V61 M80 55 V61", 1.8, "#a86f38") + C(18, 55, 5.5, "#3fa9ff") + `<path d="M13 54 Q18 51 23 54" fill="none" stroke="#fff" stroke-width="1.8"/>`,
    kizKolye: () => lg("a", "#b8fbff", "#3fb8ff") + `<path d="M16 8 Q48 62 80 8" fill="none" stroke="${K}" stroke-width="5.4" stroke-linecap="round"/><path d="M16 8 Q48 62 80 8" fill="none" stroke="#ffc83d" stroke-width="2.8" stroke-linecap="round" stroke-dasharray=".1 5"/>`
      + P("M35 43 L41 35 H55 L61 43 L48 60Z", "url(#a)") + `<path d="M35 43 H61 M41 35 L45 43 L48 60 L51 43 L55 35" fill="none" stroke="${K}" stroke-width="1.4"/>` + P("M70 40 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z", "#fff", `stroke="${K}" stroke-width="1"`),
    anneCicek: () => lg("a", "#ffe9c4", "#f2c98a") + sh(22) + ol("M40 30 L46 46 M56 30 L50 46 M48 28 V46", 1.6, "#37b257") + P("M26 34 Q20 28 26 22 Q34 26 34 34Z", "#4cc76a") + P("M70 34 Q76 28 70 22 Q62 26 62 34Z", "#4cc76a")
      + P("M28 36 H68 L53 66 H43Z", "url(#a)") + `<path d="M48 36 V66" stroke="${K}" stroke-width="1.2" opacity=".4"/>`
      + [[36, 26, "#ff6fa0"], [60, 26, "#ff6fa0"], [48, 17, "#ffc83d"], [42, 31, "#fff"], [54, 31, "#b46bff"]].map(([x, y, c]) => C(x, y, 8, c) + C(x, y, 2.8, c === "#ffc83d" ? "#ff7a1a" : "#ffc83d", "")).join("") + bow(48, 50, "#ff4d6a"),
    aileTatil: () => lg("a", "#2fd6c0", "#11958f") + sh(32) + ol("M38 21 V13 H58 V21", 2.6, "#2a2f4a") + R(20, 21, 56, 39, 7, "url(#a)") + R(30, 21, 6, 39, 0, "#0c7a78", "") + R(60, 21, 6, 39, 0, "#0c7a78", "") + `<path d="M20 21 h56" stroke="none"/>`
      + C(48, 37, 8, "#ffc83d") + `<path d="M48 26 v2.4 M48 45.6 v2.4 M37 37 h2.4 M56.6 37 h2.4" stroke="#ffc83d" stroke-width="2" stroke-linecap="round"/>` + P("M44 50 h8 l-1 5 h-6z", "#ff4d6a", `stroke="${K}" stroke-width="1.2"`) + C(29, 62, 3.4, "#2a2f4a") + C(67, 62, 3.4, "#2a2f4a"),
    aileAraba: () => lg("a", "#5aa8ff", "#2460d8") + sh(40, 48, 62) + P("M8 50 V36 Q9 32 14 30 L24 18 Q26 15 30 15 H62 Q66 15 69 18 L78 30 L84 32 Q89 33 89 38 V50Z", "url(#a)") + P("M29 19 H43 V30 H21Z", GL) + P("M47 19 H61 Q64 19 66 21.5 L72 30 H47Z", GL)
      + C(86.5, 38, 2.6, "#ffe27a") + R(4, 45, 9, 5.5, 2, "#d5dcf2") + R(83, 45, 9.5, 5.5, 2, "#d5dcf2") + wh(26, 52, 8.5) + wh(70, 52, 8.5) + bow(46, 10, "#ff4d6a"),
    aileEv: () => lg("a", "#2fd6c0", "#11958f") + sh(40) + R(24, 32, 48, 29, 2, "#fff3dc") + P("M17 35 L48 11 L79 35Z", "url(#a)") + R(42.5, 44, 11, 17, 2, "#a86f38") + R(28.5, 40, 10, 10, 1.5, GL) + R(57.5, 40, 10, 10, 1.5, GL)
      + P("M48 30.5 L43.6 26 Q41.6 22.6 45 22 Q47 22 48 24 Q49 22 51 22 Q54.4 22.6 52.4 26Z", "#ff4d6a", `stroke="${K}" stroke-width="1.4"`) + bow(48, 8, "#ff4d6a") + C(18, 57, 6, "#4cc76a") + C(79, 58, 5, "#4cc76a"),
    dostYemek: () => sh(32) + C(48, 36, 27, "#e9a85a") + C(48, 36, 22, "#ffd95e", "") + `<path d="M48 14 V58 M26 36 H70 M32.5 20.5 L63.5 51.5 M63.5 20.5 L32.5 51.5" stroke="#e9a85a" stroke-width="1.8"/>`
      + [[40, 24], [57, 27], [35, 39], [52, 41], [61, 43], [44, 51]].map(([x, y]) => C(x, y, 3.6, "#e03131", `stroke="${K}" stroke-width="1.2"`)).join("") + [[48, 31], [39, 45], [56, 51]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.6" fill="#37b257" transform="rotate(-30 ${x} ${y})"/>`).join(""),
    dostParti: () => `<path d="M30 39 Q36 50 48 64 M50 35 Q49 50 48 64 M68 41 Q60 52 48 64" fill="none" stroke="${K}" stroke-width="1.6"/>` + `<ellipse cx="29" cy="26" rx="11" ry="13.5" fill="#ff4d6a" ${st}/><ellipse cx="69" cy="28" rx="11" ry="13.5" fill="#3fa9ff" ${st}/><ellipse cx="50" cy="20" rx="12" ry="15" fill="#ffc83d" ${st}/>`
      + `<path d="M24 20 Q26 15 30 14 M45 13 Q47 8 51 7 M64 22 Q66 17 70 16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>`
      + [[12, 50, "#2ee59d", 20], [84, 52, "#ff7a1a", -25], [20, 62, "#b46bff", -15], [76, 62, "#ffc83d", 30], [8, 34, "#3fa9ff", 40], [90, 38, "#ff4d6a", 10]].map(([x, y, c, a]) => `<rect x="${x - 2.5}" y="${y - 1.5}" width="5" height="3" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join(""),
    dostForma: () => lg("a", "#ff9a3c", "#f0620f") + sh(30) + P("M30 12 H40 Q48 21 56 12 H66 L81 23 L73 33 L66 28 V62 H30 V28 L23 33 L15 23Z", "url(#a)") + `<path d="M40 12 Q48 21 56 12" fill="none" stroke="#fff" stroke-width="3"/><path d="M40 12 Q48 21 56 12" fill="none" ${st}/>`
      + R(30, 55, 36, 3.4, 0, "#fff", "") + P("M48 28 l3.2 6.6 7.2 1 -5.2 5 1.2 7.2 -6.4 -3.4 -6.4 3.4 1.2 -7.2 -5.2 -5 7.2 -1z", "#fff", `stroke="${K}" stroke-width="1.4" stroke-linejoin="round"`),

    /* --- Aksesuar (sade modeller) --- */
    ayakkabi: () => lg("a", "#ff6b5e", "#d92b2b") + sh(38, 48, 65) + P("M14 54 V20 Q15 16 21 16 H34 L38 31 Q52 38 72 42 Q87 44 87 54Z", "url(#a)") + P("M66 41 Q86 43 87 54 H62Z", "#fff") + C(24, 29, 5.4, "#fff")
      + `<path d="M39 33 l-5 5 M45 36 l-5 5 M51 38.5 l-5 5 M57 40.5 l-5 5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` + P("M9 54 H88 Q90 62 83 62 H14 Q7 62 9 54Z", "#fff") + `<path d="M12 58 H86" stroke="#ff4d6a" stroke-width="1.8"/>`,
    bandana: () => lg("a", "#4f9bff", "#1f55c8") + sh(32, 46, 62) + P("M80 40 L93 50 L87 56 L77 46Z", "#1f55c8") + P("M78 44 L82 62 L74 60 L73 46Z", "#2b67ff") + P("M8 32 Q46 16 80 32 V46 Q46 30 8 46Z", "url(#a)")
      + `<path d="M10 39 Q46 23 78 39" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` + C(80, 40, 6, "#2b67ff"),
    bileklik: () => sh(28) + R(22, 16, 52, 44, 13, "#fff") + `<ellipse cx="48" cy="19" rx="26" ry="8" fill="#c9d1ea" ${st}/><ellipse cx="48" cy="20" rx="19" ry="4.6" fill="#8f9bc8"/>`
      + `<path d="M22.6 37 Q48 47 73.4 37" fill="none" stroke="#ff4d6a" stroke-width="3.4"/><path d="M22.6 43.5 Q48 53.5 73.4 43.5" fill="none" stroke="#2b67ff" stroke-width="3.4"/>`
      + `<path d="M30 30 v3 M38 32 v3 M48 33 v3 M58 32 v3 M66 30 v3 M34 53 v3 M48 56 v3 M62 53 v3" stroke="#d5dcf2" stroke-width="1.6" stroke-linecap="round"/>`,
    corap: () => { const s = (dx, f) => `<g transform="translate(${dx} 0)">${P("M26 6 H42 V38 Q42 44 48 46 L56 50 Q63 54 59 61 Q55 66 46 63 L31 57 Q25 54 25 47Z", f)}<path d="M26 13 H42" stroke="#ff4d6a" stroke-width="3"/><path d="M26 19 H42" stroke="#2b67ff" stroke-width="3"/>${P("M50 47 L56 50 Q63 54 59 61 Q57 63.5 53 63.8 Q52 55 50 47Z", "#d5dcf2", `stroke="${K}" stroke-width="1.4"`)}</g>`;
      return sh(32) + s(22, "#eef2ff") + s(0, "#fff"); },
  };
  const ARTC = {};
  const artUrl = id => ARTC[id] || (ARTC[id] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72">${ART[id]()}</svg>`));
  const artImg = id => `<img class="mz-art" src="${artUrl(id)}" alt="" draggable="false">`;

  /* ---------- ortak parçalar ---------- */
  const icon = it => ART[it.id] ? artImg(it.id) : it.img ? shopImg(it.img) : it.em ? im(it.em, "") : emo(it.ic, "");
  const accIcon = a => ART[a.id] ? artImg(a.id) : a.img ? shopImg(a.img) : im(a.ic, "");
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
    const col = (k, nm, eff, n, btns) => `<div class="mz-dr ${k}"><div class="mz-dh"><div class="mz-can"><canvas data-can="${k}" width="200" height="230"></canvas>${n ? `<i>×${n}</i>` : ""}</div><div><b>${nm}</b><p>${eff}</p></div></div>${btns}</div>`;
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
      return `<div class="mz-row" data-accopen="${a.id}" role="button" tabindex="0"><span class="mz-ic">${accIcon(a)}</span>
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
      <div class="mz-dots">${ACC.map(a => `<span class="${on(a) ? "on" : ""}">${accIcon(a)}</span>`).join("")}</div></div></section>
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
  const TABS = {perf:"t_perf", acc:"t_acc", kendine:"t_lux", family:"t_soc", gem:"t_gem"};
  function tabIcons(v){ v.querySelectorAll(".stabs .stab").forEach(b => { const k = TABS[b.dataset.stab], i = b.querySelector("img"); if(k && i){ i.src = artUrl(k); i.classList.add("mz-tab"); } }); }
  function paint(){
    const v = document.getElementById("vShop"); if(!v || !S) return;
    const tab = SHOP_TAB;
    if(tab === "gem"){ tabIcons(v); return; }
    const tabs = v.querySelector(".stabs"), go = v.querySelector(".gs-go");
    const body = tab === "family" ? social(v) : tab === "kendine" ? lux() : tab === "acc" ? acc() : perf();
    if(body == null || !tabs) return;
    v.innerHTML = `${tabs.outerHTML}<div class="mz">${body}</div>${go ? go.outerHTML : ""}`;
    tabIcons(v);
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

  window.MZ = {paint, canArt, GONE, ART, artUrl, NEW};
})();
