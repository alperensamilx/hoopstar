/* NSB · ELMAS KOLEKSİYONU (12 Aralık 2026; kullanıcı: "NSB için elmasla satılacak değerli ayakkabı tasarımları")
   Elmasla satılan 9 özel ayakkabı tasarımı. Bu dosya oyunun iki <script> bloğundan SONRA yüklenir ve kendini bağlar:
     <script src="assets/elmas_ayakkabi.js"></script>      (index.html'de </body>'den hemen önce)
   Ne yapar:
     1) SHOES listesinin sonuna 9 yeni model ekler (dizin 9-17). Eski modellere (Altın, Elmas, Efsane, Kristal dahil) dokunmaz.
        Kayıtlarda modelin DİZİNİ saklanır: sıra değişmez, yeni model hep en sona eklenir, bu dosya bir kez yayınlandıktan sonra kaldırılmaz.
     2) Bu modelleri kendi çizimiyle çizer: saha, dolap önizlemesi ve vitrin aynı çizimi kullanır (gemShoe).
     3) Dolapta ayakkabıları iki gruba ayırır (Mağaza / Elmas Koleksiyonu); koleksiyon modeli iki dokunuşla alınır.
     4) Elmas Mağazası'na "Elmas Koleksiyonu" satırı ekler; satır koleksiyon vitrinini açar (showGemShoes).
   Kural değişmedi: elmas yalnızca süs satar. Bu modeller hız ya da beceri vermez; taraftar etkisi Efsane ile aynıdır
   (accFans'taki Math.min(6, m) bunu kendiliğinden sağlar).
   Oyun olmadan da yüklenebilir (onizleme.html): o zaman yalnızca çizim fonksiyonları kurulur. */
(function(){
  "use strict";
  if(typeof SHOES === "undefined" || window.EA) return;
  const L = (tr, en) => typeof Lg === "function" ? Lg(tr, en) : tr;

  /* ---------- 1) MODELLER ---------- */
  const TIERS = [null,
    {get nm(){ return L("NADİR", "RARE"); }, c:"#58b8ff"},
    {get nm(){ return L("EPİK", "EPIC"); }, c:"#b678ff"},
    {get nm(){ return L("MİTİK", "MYTHIC"); }, c:"#ffc83d"},
    {get nm(){ return L("EŞSİZ", "ULTRA"); }, c:"#ff5a8a"}];
  // [çizim, ad TR, ad EN, elmas, kademe, [iz/toz renkleri], tanıtım TR, tanıtım EN]
  // Fiyat: elmaslı sade modellerin (Altın 120, Elmas 200, Kristal 250, Efsane 350) üstünden başlar. Değiştirmek için yalnızca buradaki sayı değişir.
  const DEFS = [
    ["buz", "Buz", "Ice", 400, 1, ["#dff6ff", "#58b8ff"], "Kırağı tutmuş saya, topukta buz kristalleri", "Frosted upper, ice crystals at the heel"],
    ["lav", "Lav", "Lava", 450, 1, ["#ff7a1f", "#ffd23d"], "Obsidyen saya, çatlaklarından kor sızar", "Obsidian upper, embers glow through the cracks"],
    ["yakut", "Yakut", "Ruby", 550, 2, ["#ff5a7a", "#ffd86b"], "Kesme yakut saya, altın taban ve topuk", "Cut-ruby upper, gold sole and heel"],
    ["galaksi", "Galaksi", "Galaxy", 650, 2, ["#b678ff", "#ff5ad6"], "Bulutsu saya, çevresinde dönen yıldız", "Nebula upper with a star in orbit"],
    ["prizma", "Prizma", "Prism", 750, 2, ["#8ff3ff", "#ff7ad9"], "Işıkla renk değiştiren hologram saya", "Hologram upper that shifts with the light"],
    ["ejder", "Ejder", "Dragon", 900, 3, ["#2ee59d", "#ffd86b"], "Zümrüt pullar, altın dikenler, canlı göz", "Emerald scales, gold spikes, a living eye"],
    ["kanat", "Altın Kanat", "Gold Wing", 1100, 3, ["#ffffff", "#ffc83d"], "Sıçrayınca çırpan altın kanatlar", "Golden wings that beat when you jump"],
    ["kraliyet", "Kraliyet", "Royal", 1300, 3, ["#c77dff", "#ffd86b"], "Mor kadife, kürk yaka, yakut ve taç", "Purple velvet, fur collar, ruby and crown"],
    ["karaelmas", "Kara Elmas", "Black Diamond", 2000, 4, ["#bff6ff", "#ffffff"], "Kesme siyah saya, pırlanta dizili, ışıklı taban", "Faceted black upper set with diamonds, lit sole"],
  ];
  const FIRST = 9;   // yeni modellerin ilk dizini
  if(SHOES.length !== FIRST && !SHOES.some(s => s.fx)) console.warn("elmas ayakkabı: SHOES uzunluğu beklenenden farklı (" + SHOES.length + "); yeni modeller dizin " + SHOES.length + " ve sonrasına eklendi");
  DEFS.forEach(([fx, tr, en, gem, tier, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price:0, gem, c, fx, tier, get ds(){ return L(dtr, den); }}); });
  const gemIds = () => SHOES.map((s, i) => s.gem && s.fx ? i : -1).filter(i => i >= 0);
  // maç içi ışıltı (ana betikteki shoeSparkle): yeni modeller de koşarken ve sıçrarken kendi renginde ışıltı saçar
  if(typeof SHOE_FX === "object" && SHOE_FX) SHOES.forEach((s, i) => { if(s.fx && !SHOE_FX[i]) SHOE_FX[i] = [s.c[0], s.c[1], "#ffffff"]; });

  /* ---------- 2) ÇİZİM ----------
     Koordinatlar ayak bileğine göredir (çağıran fx, fy'ye taşır); burun +x yönünde, zemin y ≈ +5,6. Bir birim sahada yaklaşık bir pikseldir.
     o.big: vitrin ölçeğinde ince ayrıntılar (dikiş, doku) açılır. */
  const TW = (t, p) => { const s = Math.sin(t*2.4 + p*2.1); return s > 0 ? s*s*s : 0; };   // kıvılcım: ara ara parlar
  const path = (c, pts) => { c.beginPath(); for(let i = 0; i < pts.length; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); };
  const poly = (c, pts, fill) => { path(c, pts); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (c, pts, col, w) => { path(c, pts); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i/(st.length - 1), s)); return g; };
  const halo = (c, x, y, r, c0, c1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2); };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill(); };
  const mote = (c, x, y, r, rgb, a) => { halo(c, x, y, r*2.6, `rgba(${rgb},${0.55*a})`, `rgba(${rgb},0)`); dot(c, x, y, r*0.55, `rgba(255,255,255,${0.9*a})`); };   // yumuşak parçacık
  function spark(c, x, y, r, col){   // dört kollu ışıltı
    if(r < 0.08) return; const k = r*0.2; c.fillStyle = col; c.beginPath();
    c.moveTo(x, y - r); c.lineTo(x + k, y - k); c.lineTo(x + r, y); c.lineTo(x + k, y + k); c.lineTo(x, y + r); c.lineTo(x - k, y + k); c.lineTo(x - r, y); c.lineTo(x - k, y - k); c.closePath(); c.fill(); }
  function star5(c, x, y, r, col){ c.fillStyle = col; c.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*0.44 : r; c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath(); c.fill(); }
  function stone(c, x, y, r, body, table){   // kesme taş: üstte tabla, altta sivri uç
    poly(c, [[x - r, y - r*0.2], [x - r*0.55, y - r*0.78], [x + r*0.55, y - r*0.78], [x + r, y - r*0.2], [x, y + r]], body);
    poly(c, [[x - r*0.55, y - r*0.78], [x + r*0.55, y - r*0.78], [x + r*0.32, y - r*0.2], [x - r*0.32, y - r*0.2]], table);
    poly(c, [[x - r*0.32, y - r*0.2], [x + r*0.32, y - r*0.2], [x, y + r]], "rgba(255,255,255,.5)");
    poly(c, [[x + r*0.32, y - r*0.2], [x + r, y - r*0.2], [x, y + r]], "rgba(0,0,0,.14)"); }
  const GOLD = c => grad(c, 0, -6, 0, 2.4, ["#fff3b8", "#ffc83d", "#b8801a"]);
  // gövde parçaları
  const upper = c => { c.beginPath(); c.moveTo(-7.2, 1.8); c.bezierCurveTo(-7.9, -3, -6.7, -7.4, -6.5, -10.3); c.quadraticCurveTo(-6.4, -11.8, -5.3, -11.7); c.quadraticCurveTo(-4.3, -11.6, -4.1, -10.5);
    c.quadraticCurveTo(-1.4, -9.3, 1.3, -10.7); c.lineTo(2.9, -11.1); c.quadraticCurveTo(4.3, -10.4, 4.1, -8.9);
    c.bezierCurveTo(5.4, -5.3, 9.4, -3.7, 13.2, -2.5); c.bezierCurveTo(16.2, -1.6, 17.5, 0.1, 16.7, 1.8); c.closePath(); };
  const mids = c => { c.beginPath(); c.moveTo(-7.9, 1.1); c.lineTo(16.9, 1.1); c.quadraticCurveTo(18, 2.5, 16.6, 4.2); c.lineTo(-7.2, 4.4); c.quadraticCurveTo(-8.7, 2.9, -7.9, 1.1); c.closePath(); };
  const outs = c => { c.beginPath(); c.moveTo(-7.6, 3.9); c.lineTo(17, 3.8); c.quadraticCurveTo(17.1, 5.3, 15.8, 5.5); c.lineTo(-6.6, 5.6); c.quadraticCurveTo(-7.8, 5.3, -7.6, 3.9); c.closePath(); };
  const heelP = c => { c.beginPath(); c.moveTo(-9, -5.6); c.quadraticCurveTo(-3.4, -5.4, -2.6, 2.4); c.lineTo(-9, 2.4); c.closePath(); };
  const toeP = c => { c.beginPath(); c.moveTo(11.3, -4.4); c.quadraticCurveTo(10.1, -0.8, 11.5, 2.4); c.lineTo(18.6, 2.4); c.lineTo(18.6, -4.4); c.closePath(); };
  const LACES = [[4.68, -7.69], [5.92, -6.16], [7.71, -4.8], [9.59, -3.83]];   // bağcıkların boğaz kenarındaki uçları

  const STARS = [[-5, -7.4], [-3.2, -1.2], [-0.6, -6.2], [1.8, -0.4], [3.4, -8.8], [6.8, -1.2], [8.4, -3.7], [11.6, -0.3], [13.6, -1.5], [-5.6, 0.6], [1.4, -3.4], [10, -2.2]];
  const STUDS = [[-5.8, -8.6], [-3.4, -8.9], [-1.2, -8.1], [1, -8.8], [5.9, -4.3], [8.2, -3.1], [10.6, -2.3], [13, -1.4], [15, -0.2]];
  function orbit(c, t, li, front){   // Galaksi: ayakkabının çevresinde dönen kuyruklu yıldız (arka yarı sayanın arkasında kalır)
    for(let k = 4; k >= 0; k--){ const a = t*2.6 + li*Math.PI - k*0.17; if((Math.sin(a) >= 0) !== front) continue;
      const ox = Math.cos(a)*14.5, oy = Math.sin(a)*4.4, x = 4.5 + ox*0.976 + oy*0.218, y = -3 - ox*0.218 + oy*0.976;
      if(k) mote(c, x, y, 0.62 - k*0.09, "190,160,255", 0.85 - k*0.17); else { halo(c, x, y, 2.6, "rgba(255,255,255,.55)", "rgba(160,120,255,0)"); spark(c, x, y, 1.5, "#ffffff"); } } }
  function feather(c, len, w, cols, big){   // +x yönünde uzanan tek tüy: yuvarlak uçlu damla
    c.beginPath(); c.moveTo(0, -0.3); c.bezierCurveTo(len*0.3, -w, len*0.82, -w*0.95, len, 0); c.bezierCurveTo(len*0.84, w*0.62, len*0.32, w*0.55, 0, 0.6); c.closePath();
    c.fillStyle = grad(c, 0, 0, len, 0, cols); c.fill(); c.strokeStyle = "rgba(140,90,5,.75)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke();
    if(big) line(c, [[0.8, 0.1], [len*0.92, 0]], "rgba(150,100,10,.5)", 0.14); }
  function wing(c, t, li, air, big){   // Altın Kanat: topuktan geriye açılan iki katlı kanat; havadayken çırpar
    const flap = air > 4 ? Math.sin(t*17 + li*0.6)*0.36 - 0.06 : Math.sin(t*2.1 + li*0.9)*0.06, rad = Math.PI/180;
    c.save(); c.translate(-5.2, -6.2); c.rotate(flap);
    [[53, 14.4, 1.75], [41, 13.8, 1.8], [29, 12.4, 1.8], [17, 10.4, 1.7], [5, 8, 1.55]].forEach(([deg, len, w]) => { c.save(); c.rotate(Math.PI + deg*rad); feather(c, len, w, ["#fff6d6", "#ffd96b", "#f0a81f"], big); c.restore(); });
    [[48, 7.6, 1.5], [35, 7.1, 1.5], [22, 6.3, 1.45], [9, 5.2, 1.35]].forEach(([deg, len, w]) => { c.save(); c.rotate(Math.PI + deg*rad); feather(c, len, w, ["#ffffff", "#fff3c4", "#ffe08a"], big); c.restore(); });
    c.fillStyle = grad(c, -3.2, -3, 0.8, 1, ["#ffffff", "#ffd96b"]); c.beginPath(); c.ellipse(-1.3, -1.1, 2.5, 1.6, 0.6, 0, Math.PI*2); c.fill();   // omuz
    c.strokeStyle = "rgba(140,90,5,.65)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke();
    c.restore(); }

  const FX = {
    yakut: { shd:"70,0,20", lin:"rgba(255,216,107,.8)", stitch:"rgba(255,224,138,.7)", gl:"#ff3d6a", tr:["#ffd0da", "#e0113a"], out:"#8a5a12", lace:"#ffd86b", heel:GOLD, toe:"rgba(255,255,255,.16)",
      up: c => grad(c, 0, -11, 0, 2, ["#ff7d98", "#e0113a", "#8a0020"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff3b8", "#e0a92e"]),
      pat(c, t, li, big){   // kesme taş yüzeyleri ve üstünden geçen ışık
        const A = [[-8, -12.5], [-0.5, -4.6], [-8, 2.4]], B = [[-0.5, -4.6], [7.5, -3.8], [3, 2.4], [-3.5, 2.4]], C = [[7.5, -3.8], [13.5, -2.4], [10.5, 2.4], [3, 2.4]], D = [[-0.5, -4.6], [5, -12.5], [7.5, -3.8]], E = [[13.5, -2.4], [18, 2.4], [10.5, 2.4]];
        poly(c, A, "rgba(255,255,255,.14)"); poly(c, B, "rgba(255,255,255,.3)"); poly(c, C, "rgba(90,0,20,.3)"); poly(c, D, "rgba(255,255,255,.2)"); poly(c, E, "rgba(255,255,255,.16)");
        [A, B, C, D, E].forEach(p => { path(c, p); c.closePath(); c.strokeStyle = "rgba(255,205,215,.8)"; c.lineWidth = big ? 0.2 : 0.32; c.stroke(); });
        const x0 = -20 + ((t*0.45 + li*0.35) % 2)*22; poly(c, [[x0, 2.6], [x0 + 2, 2.6], [x0 + 10.8, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.3)"); },
      midFx(c){ c.fillStyle = "#e0113a"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      emb(c){ dot(c, 4.5, -2.2, 2.75, "#b8801a"); dot(c, 4.5, -2.2, 2.4, "#ffe08a"); stone(c, 4.5, -2, 1.95, "#e0113a", "#ffb3c2"); },   // altın yuvada yakut
      front(c, t, li){ [[-3.5, -8.2, 0], [9.5, -4.6, 1.3], [14.6, -0.6, 2.6], [2.4, -2, 3.7]].forEach(([x, y, p]) => spark(c, x, y, 2.6*TW(t, p + li), "#fff0f3")); } },

    buz: { shd:"20,80,170", lin:"rgba(34,112,214,.55)", gl:"#8fe0ff", tr:["#ffffff", "#58b8ff"], out:"#2f7fd0", lace:"#ffffff", heel:"rgba(34,112,214,.78)", toe:"rgba(255,255,255,.62)",
      up: c => grad(c, 0, -11, 0, 2, ["#f6fdff", "#a9e2ff", "#4aa8f0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#bfeaff"]),
      pat(c, t, li, big){   // kırağı damarları
        const w = big ? 0.26 : 0.42, col = "rgba(255,255,255,.9)";
        [[[-2.2, 0.8], [0.2, -1.6], [3.2, -1.2], [5.6, -3.2]], [[0.2, -1.6], [-0.6, -4.4], [1.2, -6.4]], [[3.2, -1.2], [4.2, 1]], [[6.8, 1.2], [8.6, -1], [10.8, -1]], [[8.6, -1], [8.2, -2.6]], [[-0.6, -4.4], [-2.6, -5.2]]].forEach(p => line(c, p, col, w));
        if(big) [[-1.4, -7.4], [2.4, -3.2], [6.4, -0.4], [9.6, -2.4], [0.8, 0.6], [-1.8, -2.6]].forEach(([x, y], i) => spark(c, x, y, 0.55 + (i % 2)*0.25, "rgba(255,255,255,.95)")); },
      midFx(c){ [[[-3, 1.1], [-2.1, 2.7], [-3.1, 4.4]], [[5.6, 1.1], [6.7, 2.5], [5.9, 4.4]], [[12.4, 1.1], [13.1, 3], [12.5, 4.4]]].forEach(p => line(c, p, "rgba(70,160,235,.75)", 0.3)); },
      back(c, t, li, air, big){   // topukta buz kristalleri
        [[[-6.3, -9.4], [-9.7, -14], [-5.3, -11.1]], [[-6.7, -8], [-12, -9.7], [-7.1, -5.2]], [[-7.3, -4.6], [-11.6, -3.5], [-7.5, -1.6]]].forEach((p, i) => {
          poly(c, p, grad(c, p[0][0], p[0][1], p[1][0], p[1][1], ["#7fcfff", "#f4fdff"]));
          line(c, [p[1], [(p[0][0] + p[2][0])/2, (p[0][1] + p[2][1])/2]], "rgba(255,255,255,.85)", big ? 0.2 : 0.3);
          spark(c, p[1][0], p[1][1], 1.9*TW(t, i*1.9 + li), "#ffffff"); }); },
      emb(c, t, big){ c.strokeStyle = "#ffffff"; c.lineWidth = big ? 0.34 : 0.5; c.beginPath();
        for(let k = 0; k < 3; k++){ const a = k*Math.PI/3 + Math.PI/6, dx = Math.cos(a)*2.2, dy = Math.sin(a)*2.2; c.moveTo(4.5 - dx, -2.1 - dy); c.lineTo(4.5 + dx, -2.1 + dy);
          if(big) [-1, 1].forEach(s => { const bx = 4.5 + dx*0.62*s, by = -2.1 + dy*0.62*s; [-0.9, 0.9].forEach(q => { c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + q)*0.7*s, by + Math.sin(a + q)*0.7*s); }); }); }
        c.stroke(); },
      front(c, t, li){   // süzülen kar taneleri
        for(let k = 0; k < 3; k++){ const q = (t*0.34 + k/3 + li*0.17) % 1, x = -8 + ((k*9.7 + li*4.3) % 24) + Math.sin(t*1.5 + k*2)*1.5, y = -15 + q*19;
          mote(c, x, y, 0.6, "215,242,255", Math.sin(q*Math.PI)); } } },

    lav: { hl:0.2, stitch:"rgba(255,150,50,.55)", gl:"#ff5a1f", tr:["#ffe066", "#ff3d00"], out:"#170a08", lace:"#ff9a1f", midGlow:1, heel:"rgba(0,0,0,.3)",
      up: c => grad(c, 0, -11, 0, 2, ["#36221d", "#1a0d0b", "#0e0605"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe066", "#ff8a1f", "#ff3d00"]),
      pat(c, t, li){   // obsidyen çatlakları: içinden kor görünür, nefes alır gibi parlar
        c.fillStyle = grad(c, 0, -4.5, 0, 2.2, ["rgba(255,80,20,0)", "rgba(255,80,20,.55)"]); c.fillRect(-9, -4.5, 28, 7);
        const P = [[[-6.8, -7.5], [-4, -5.6], [-4.6, -2.8], [-1.6, -0.6], [-2.2, 2.2]], [[0.8, -10.8], [2.6, -7.4], [1.6, -5], [5, -3.2], [5.6, -0.8], [8.6, 2.2]], [[5, -3.2], [8, -3.5]],
          [[9.6, -3.6], [11.6, -2.2], [11.2, -0.4], [14.4, 0.4], [15.6, 2.2]], [[-4.6, -2.8], [-7.6, -2]], [[1.6, -5], [-0.8, -4.4]]];
        c.globalAlpha = 0.68 + 0.32*Math.sin(t*3 + li*1.7); P.forEach(p => line(c, p, "#ff4a12", 1.1)); c.globalAlpha = 1; P.forEach(p => line(c, p, "#ffd23d", 0.42)); },
      midFx(c, t, li){ for(let k = 0; k < 3; k++){ const x = -8 + ((t*5 + k*9 + li*4) % 27); c.fillStyle = "rgba(255,250,190,.85)"; c.beginPath(); c.ellipse(x, 2.3 + (k % 2)*0.9, 1.7, 0.5, 0, 0, Math.PI*2); c.fill(); } },
      emb(c){ c.fillStyle = grad(c, 0, -5, 0, 0.4, ["#ff3d00", "#ff9a1f"]); c.beginPath(); c.moveTo(4.5, -5); c.bezierCurveTo(6.9, -3, 6.9, -0.9, 5.4, 0); c.bezierCurveTo(4.2, 0.6, 2.5, -0.2, 2.7, -1.8);
        c.bezierCurveTo(2.8, -2.6, 3.5, -2.9, 3.5, -3.7); c.bezierCurveTo(4.1, -3.3, 4.3, -4.1, 4.5, -5); c.closePath(); c.fill();
        c.fillStyle = "#ffe066"; c.beginPath(); c.ellipse(4.6, -1.3, 0.95, 1.35, 0, 0, Math.PI*2); c.fill(); },
      front(c, t, li){   // yükselen korlar
        for(let k = 0; k < 3; k++){ const q = (t*0.6 + k/3 + li*0.21) % 1, x = -5 + ((k*8.3 + li*3.1) % 20) + Math.sin(t*2 + k*2)*1.2;
          mote(c, x, -3 - q*14, 0.7*(1 - q) + 0.3, `255,${Math.round(190 - q*110)},50`, 1 - q); } } },

    galaksi: { hl:0.3, lin:"rgba(143,243,255,.4)", gl:"#a06bff", tr:["#ff5ad6", "#5b2bd6"], out:"#1c0e52", lace:"#8ff3ff", heel:"rgba(6,4,40,.5)",
      up: c => grad(c, -7, -11, 17, 2, ["#0b0a33", "#35209a", "#9a3bd6", "#ff5ad6"]),
      mid: c => grad(c, -8, 0, 17, 0, ["#ffffff", "#d6c8ff", "#ffffff"]),
      pat(c, t, li, big){   // bulutsu ve göz kırpan yıldızlar
        halo(c, 0.5, -3.5, 5.6, "rgba(90,225,255,.6)", "rgba(90,225,255,0)"); halo(c, 10.5, -0.6, 4.6, "rgba(255,180,240,.55)", "rgba(255,180,240,0)");
        STARS.forEach(([x, y], i) => { const a = 0.4 + 0.6*Math.abs(Math.sin(t*1.7 + i*1.9 + li));
          if(big && i % 4 === 0) spark(c, x, y, 0.95*a + 0.25, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.3 : 0.44)*(big ? 1 : 1.25), `rgba(255,255,255,${a})`); }); },
      midFx(c, t, li){ c.fillStyle = "#8ff3ff"; c.beginPath(); c.roundRect(-5.9, 2, 5.2, 1.5, 0.7); c.fill(); c.fillStyle = "rgba(160,107,255,.8)"; c.fillRect(0.5, 2.5, 16, 0.5); },
      back(c, t, li){ orbit(c, t, li, false); },
      emb(c){ star5(c, 4.5, -2.1, 2.3, "#fff3b0"); star5(c, 4.5, -2.1, 1.1, "#ffffff"); },
      front(c, t, li){ orbit(c, t, li, true); } },

    prizma: { shd:"50,0,110", lin:"rgba(255,255,255,.4)", gl:(t, li) => `hsl(${Math.round(t*70 + li*50) % 360},100%,70%)`, tr:["#ff4d6a", "#ffd23d", "#2ee59d", "#58b8ff", "#b678ff"], out:"#dfe5f2", lace:"#ffffff", heel:"rgba(255,255,255,.3)", toe:"rgba(255,255,255,.28)",
      up(c, t, li){ const h = t*70 + li*50, g = c.createLinearGradient(-8, -10, 17, 3); for(let i = 0; i < 6; i++) g.addColorStop(i/5, `hsl(${Math.round(h + i*52) % 360},92%,${i % 2 ? 66 : 58}%)`); return g; },
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#e6eaf6"]),
      pat(c, t, li, big){   // folyo dokusu ve üstünden geçen ışık
        if(big){ c.strokeStyle = "rgba(255,255,255,.17)"; c.lineWidth = 0.16; c.beginPath(); for(let x = -22; x < 20; x += 1.1){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.5); } c.stroke(); }
        const x0 = -18 + ((t*0.5 + li*0.3) % 1.7)*24;
        poly(c, [[x0, 2.6], [x0 + 2.8, 2.6], [x0 + 11.6, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.5)"); poly(c, [[x0 - 3.4, 2.6], [x0 - 2.4, 2.6], [x0 + 6.4, -12.6], [x0 + 5.4, -12.6]], "rgba(255,255,255,.36)"); },
      midFx(c, t, li){ const h = t*70 + li*50, g = c.createLinearGradient(-8, 0, 17, 0); for(let i = 0; i < 6; i++) g.addColorStop(i/5, `hsl(${Math.round(h + 180 + i*60) % 360},95%,62%)`); c.fillStyle = g; c.fillRect(-8.5, 2.6, 27, 0.75); },
      emb(c, t, big){   // yanardöner altıgen taş: her yüzü ayrı renk
        const P = []; for(let i = 0; i < 6; i++){ const a = -Math.PI/2 + i*Math.PI/3; P.push([4.5 + Math.cos(a)*2.4, -2.1 + Math.sin(a)*2.4]); }
        for(let i = 0; i < 6; i++) poly(c, [[4.5, -2.1], P[i], P[(i + 1) % 6]], `hsl(${Math.round(t*70 + i*60) % 360},95%,${i % 2 ? 78 : 66}%)`);
        path(c, P); c.closePath(); c.strokeStyle = "#ffffff"; c.lineWidth = big ? 0.32 : 0.5; c.stroke(); dot(c, 4.5, -2.1, 0.7, "rgba(255,255,255,.9)"); },
      front(c, t, li){ [[-3, -7.6, 0.4], [12.6, -1.6, 2.2]].forEach(([x, y, p], i) => spark(c, x, y, 2.5*TW(t, p + li), `hsl(${Math.round(t*70 + i*140) % 360},100%,88%)`)); } },

    ejder: { hl:0.3, stitch:"rgba(255,224,138,.6)", gl:"#2ee59d", tr:["#c9ffd9", "#19b06a"], out:"#06301f", lace:"#ffd86b", heel:"rgba(2,48,30,.62)",
      up: c => grad(c, 0, -11, 0, 2, ["#25cf7e", "#0f8a55", "#064a31"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe9a6", "#c8901e"]),
      pat(c, t, li, big){   // pullar ve altın karın
        c.lineWidth = big ? 0.26 : 0.4;
        for(let r = 0; r < 6; r++) for(let x = -8 + (r % 2)*1.3; x < 18; x += 2.6){ const y = -10.4 + r*2.1;
          c.strokeStyle = "rgba(2,40,24,.62)"; c.beginPath(); c.arc(x, y, 1.3, 0.2, Math.PI - 0.2); c.stroke();
          if(big){ c.strokeStyle = "rgba(190,255,205,.3)"; c.beginPath(); c.arc(x, y + 0.42, 1.3, 0.6, Math.PI - 0.6); c.stroke(); } }
        c.fillStyle = grad(c, 0, -0.8, 0, 2.2, ["#fff0b0", "#d8a52e"]); c.beginPath(); c.moveTo(-2.6, 2.4); c.quadraticCurveTo(6, -1.3, 17.2, 0.7); c.lineTo(17.2, 2.4); c.closePath(); c.fill();
        c.strokeStyle = "rgba(110,70,0,.5)"; c.lineWidth = big ? 0.2 : 0.3; c.beginPath(); for(let x = -0.6; x < 16; x += 1.7){ c.moveTo(x, 2.4); c.lineTo(x + 0.5, -0.9); } c.stroke(); },
      midFx(c){ c.strokeStyle = "rgba(110,70,0,.55)"; c.lineWidth = 0.3; c.beginPath(); for(let x = -6; x < 17; x += 2.3){ c.moveTo(x, 4.6); c.lineTo(x + 0.9, 3); } c.stroke(); },
      back(c, t, li, air, big){   // sırt dikenleri ve burun pençesi
        [[[-5.6, -11], [-9.6, -13.4], [-6.6, -8.9]], [[-6.6, -8.4], [-11, -9.4], [-7.1, -6]], [[-7.1, -5.4], [-11.2, -5.5], [-7.5, -3]], [[-7.5, -2.4], [-10.6, -1.8], [-7.5, -0.2]]].forEach(p => {
          poly(c, p, grad(c, p[0][0], p[0][1], p[1][0], p[1][1], ["#b8801a", "#fff0b0"])); path(c, p); c.closePath(); c.strokeStyle = "rgba(90,55,0,.6)"; c.lineWidth = big ? 0.18 : 0.26; c.stroke(); });
        poly(c, [[15.4, -1.6], [19.8, 1], [16.2, 1.7]], "#fff3cf"); line(c, [[15.4, -1.6], [19.8, 1]], "rgba(150,100,10,.7)", big ? 0.2 : 0.3); },
      emb(c, t){ const bl = ((t + 1.3) % 4.2) < 0.16 ? 0.12 : 1;   // göz: ara ara kırpar
        halo(c, 4.5, -2.2, 3.4, "rgba(255,210,61,.45)", "rgba(255,210,61,0)");
        c.fillStyle = grad(c, 0, -3.6, 0, -0.8, ["#fff3a0", "#ff9a1f"]); c.beginPath(); c.ellipse(4.5, -2.2, 2.3, 1.4*bl, 0, 0, Math.PI*2); c.fill(); c.strokeStyle = "rgba(20,30,10,.7)"; c.lineWidth = 0.3; c.stroke();
        c.fillStyle = "#160a00"; c.beginPath(); c.ellipse(4.5, -2.2, 0.45, 1.25*bl, 0, 0, Math.PI*2); c.fill(); if(bl > 0.5) dot(c, 3.8, -2.8, 0.33, "#ffffff"); },
      front(c, t, li){   // dikenlerden yükselen yeşil alev
        for(let k = 0; k < 2; k++){ const q = (t*0.55 + k/2 + li*0.3) % 1; mote(c, -9.4 - q*4 + Math.sin(t*3 + k*2)*0.8, -6 - q*9, 0.8*(1 - q) + 0.3, "120,255,170", 1 - q); } } },

    kanat: { shd:"130,90,10", lin:"rgba(205,150,35,.75)", gl:"#ffd86b", tr:["#ffffff", "#ffc83d"], out:"#b8861a", lace:"#ffc83d", heel:GOLD, toe:GOLD,
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#f7f1e1", "#e2d4b0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#f1ead6"]),
      pat(c, t, li, big){   // altın biye ve tüy işlemesi
        c.strokeStyle = "#e0a92e"; c.lineWidth = big ? 0.4 : 0.6; c.beginPath(); c.moveTo(-2.4, -4.8); c.bezierCurveTo(1.6, -2.6, 6.6, -1.4, 11.4, -1.3); c.stroke();
        if(big){ c.strokeStyle = "rgba(200,145,30,.6)"; c.lineWidth = 0.2; [[-1.6, -0.4, 2.6], [1.4, 0.4, 2.2], [7.6, 0.6, 2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y + r, r, -2.2, -0.9); c.stroke(); }); } },
      midFx(c){ c.fillStyle = "#e0a92e"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      back(c, t, li, air, big){ wing(c, t, li, air, big); },
      emb(c, t, big){ c.save(); c.translate(4.4, -1.9); c.rotate(-0.72);   // altın tüy
        c.beginPath(); c.moveTo(-2.4, 0); c.quadraticCurveTo(0, -1.5, 2.6, 0); c.quadraticCurveTo(0, 1.5, -2.4, 0); c.closePath(); c.fillStyle = grad(c, -2.4, 0, 2.6, 0, ["#ffe9a6", "#d8961e"]); c.fill();
        line(c, [[-2.9, 0], [2.4, 0]], "rgba(130,85,5,.8)", big ? 0.2 : 0.3); c.restore(); },
      front(c, t, li){ [[10.2, -3.8, 0.7], [-1.8, -6.6, 2.4]].forEach(([x, y, p]) => spark(c, x, y, 2.4*TW(t, p + li), "#fffbe6")); } },

    kraliyet: { gl:"#c77dff", tr:["#ffd86b", "#7b2cbf"], out:"#240a44", lace:"#ffd86b", heel:GOLD, toe:GOLD, fur:1, stitch:"rgba(120,70,0,.7)",
      up: c => grad(c, 0, -11, 0, 2, ["#8f3ade", "#5a189a", "#370a63"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe9a6", "#d8a52e"]),
      pat(c, t, li, big){   // kapitone kadife: çapraz altın iplik
        c.strokeStyle = "rgba(255,216,107,.36)"; c.lineWidth = big ? 0.2 : 0.3; c.beginPath();
        for(let x = -24; x < 22; x += 2.6){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.5); c.moveTo(x + 14, 2.4); c.lineTo(x + 5, -12.5); } c.stroke(); },
      midFx(c){ c.fillStyle = "#7b2cbf"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      emb(c, t, big){   // taç
        path(c, [[2.3, -0.7], [2, -3.7], [3.5, -2.3], [4.5, -4.6], [5.5, -2.3], [7, -3.7], [6.7, -0.7]]); c.closePath(); c.fillStyle = grad(c, 0, -4.6, 0, -0.7, ["#fff3b8", "#ffb81f"]); c.fill();
        c.strokeStyle = "rgba(110,65,0,.85)"; c.lineWidth = big ? 0.22 : 0.32; c.stroke();
        dot(c, 4.5, -1.5, 0.48, "#ff3d5a"); if(big){ dot(c, 3.1, -1.4, 0.3, "#58b8ff"); dot(c, 5.9, -1.4, 0.3, "#58b8ff"); [[2, -3.7], [4.5, -4.6], [7, -3.7]].forEach(([x, y]) => dot(c, x, y, 0.34, "#ffffff")); } },
      front(c, t, li, air, big){   // kakım kürkü yaka, topukta yakut
        const fy = x => -10.5 + 0.95*Math.max(0, 1 - Math.abs(x + 1.4)/3), band = (dy, col, w) => { c.beginPath(); for(let x = -6.5; x <= 3; x += 0.5) c.lineTo(x, fy(x) + dy); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
        band(0.5, "rgba(40,10,70,.3)", 2.3); band(0, "#fbf6ea", 2.3);
        for(let i = 0; i <= 12; i++){ const x = -6.5 + i*0.79; dot(c, x, fy(x) - 0.75 - (i % 2)*0.2, 0.62, "#ffffff"); dot(c, x + 0.3, fy(x) + 0.85, 0.5, "#f1e8d6"); }   // tüy kabarıklığı
        [-5.2, -2.6, -0.2, 2.1].forEach((x, i) => { c.fillStyle = "#1c1024"; c.beginPath(); c.ellipse(x, fy(x) + 0.1 + (i % 2)*0.25, 0.17, 0.42, 0.35, 0, Math.PI*2); c.fill(); });   // kakım benekleri
        stone(c, -4.9, -2.1, 1.55, "#ff3d5a", "#ffc2cc"); spark(c, -4.9, -2.9, 2.3*TW(t, 0.9 + li), "#ffffff"); spark(c, 13.8, -1.6, 2.1*TW(t, 2.6 + li), "#fffbe6"); } },

    karaelmas: { hl:0.28, gl:"#bff6ff", tr:["#ffffff", "#8ff3ff", "#b678ff"], out:"#bff6ff", lace:"#e6edf7", midGlow:1, toe:"rgba(255,255,255,.08)", stitch:"rgba(191,246,255,.6)",
      up: c => grad(c, 0, -11, 0, 2, ["#30303f", "#16161f", "#08080c"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#a9b7cc"]),
      pat(c, t, li, big){   // kesme siyah taş yüzeyleri
        const A = [[-8, -12.5], [-1, -5], [-8, 2.4]], B = [[-1, -5], [7, -4.2], [2.5, 2.4], [-3.4, 2.4]], C = [[7, -4.2], [13.2, -2.4], [10, 2.4], [2.5, 2.4]], D = [[-1, -5], [5, -12.5], [7, -4.2]], E = [[13.2, -2.4], [18, 2.4], [10, 2.4]];
        poly(c, A, "rgba(255,255,255,.07)"); poly(c, B, "rgba(255,255,255,.15)"); poly(c, C, "rgba(255,255,255,.05)"); poly(c, D, "rgba(255,255,255,.1)"); poly(c, E, "rgba(255,255,255,.12)");
        [A, B, C, D, E].forEach(p => { path(c, p); c.closePath(); c.strokeStyle = "rgba(190,240,255,.42)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke(); });
        const x0 = -20 + ((t*0.4 + li*0.35) % 2.2)*22; poly(c, [[x0, 2.6], [x0 + 1.6, 2.6], [x0 + 10.4, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.2)"); },
      midFx(c, t, li){ c.fillStyle = "#8ff3ff"; c.fillRect(-8.5, 2.45, 27, 0.75); const x = -9 + ((t*9 + li*7) % 32); halo(c, x, 2.8, 3, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); },
      back(c, t, li, air, big){   // pırlanta ışığı
        halo(c, 4.5, -3, 15.5, `rgba(170,238,255,${0.2 + 0.1*Math.sin(t*2.2 + li)})`, "rgba(170,238,255,0)");
        if(big){ c.save(); c.translate(4.5, -3); c.rotate(t*0.25); c.fillStyle = "rgba(255,255,255,.07)"; for(let k = 0; k < 6; k++){ c.rotate(Math.PI/3); c.beginPath(); c.moveTo(0, 0); c.lineTo(19, -1.5); c.lineTo(19, 1.5); c.closePath(); c.fill(); } c.restore(); } },
      emb(c){ stone(c, 4.5, -2.1, 2.3, "#8ff3ff", "#ffffff"); },
      front(c, t, li, air, big){   // topukta iri taş, sayada pırlanta dizisi, havada elmas tozu
        stone(c, -5, -3, 1.75, "#bff6ff", "#ffffff");
        STUDS.forEach(([x, y], i) => { dot(c, x, y, big ? 0.34 : 0.42, "#eafcff"); spark(c, x, y, 2.5*TW(t*1.15, i*1.7 + li*2), i % 3 ? "#ffffff" : `hsl(${(i*70 + Math.round(t*40)) % 360},100%,86%)`); });
        spark(c, -5, -3.6, 3*TW(t, 4.1 + li), "#ffffff");
        for(let k = 0; k < 3; k++){ const q = (t*0.3 + k/3 + li*0.2) % 1; mote(c, -6 + ((k*9.1 + li*5) % 22), -4 - q*12, 0.45, "190,245,255", Math.sin(q*Math.PI)); } } },
  };

  /* Bir ayakkabıyı çizer. ctx bilek noktasına taşınmış (gerekirse çevrilmiş) olmalıdır.
     o = {t: saniye, li: ayak sırası (iki ayak eşzamanlı parlamasın), air: yerden yükseklik, role, big} */
  function gemShoe(m, o){
    const sh = SHOES[m], F = sh && FX[sh.fx]; if(!F) return;
    const c = ctx, t = o.t || 0, li = o.li || 0, air = o.air || 0, big = !!o.big, gl = typeof F.gl === "function" ? F.gl(t, li) : F.gl, fill = v => typeof v === "function" ? v(c) : v;
    c.save(); c.lineJoin = "round"; c.lineCap = "round";
    if(F.back) F.back(c, t, li, air, big);
    if(air > 18 && o.role !== "pose" && !big){ const h = Math.min(70, air*0.45);   // sıçrayış izi
      c.save(); c.globalAlpha = 0.6; c.fillStyle = grad(c, 0, 0, 0, h, F.tr.concat("rgba(0,0,0,0)")); c.fillRect(-5, 0, 14, h); c.restore(); }
    outs(c); c.fillStyle = F.out; c.fill();
    c.save(); if(F.midGlow && !big){ c.shadowColor = gl; c.shadowBlur = 5 + Math.sin(t*4 + li)*2; } mids(c); c.fillStyle = F.mid(c, t, li); c.fill(); c.restore();
    c.save(); mids(c); c.clip();
    if(F.midFx) F.midFx(c, t, li, big);
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-8.5, 1.1, 27, 0.45);
    if(big){ c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 0.18; c.beginPath(); for(let x = -6.4; x < 17; x += 1.15){ c.moveTo(x, 3.75); c.lineTo(x, 4.5); } c.stroke(); }
    c.restore();
    c.save(); if(!big){ c.shadowColor = gl; c.shadowBlur = 8 + Math.sin(t*5 + li)*3; } upper(c); c.fillStyle = F.up(c, t, li); c.fill(); c.restore();   // saya
    c.save(); upper(c); c.clip();
    F.pat(c, t, li, big);
    if(F.heel){ heelP(c); c.fillStyle = fill(F.heel); c.fill(); }
    if(F.toe){ toeP(c); c.fillStyle = fill(F.toe); c.fill(); }
    if(!F.fur){ c.beginPath(); c.moveTo(-6.7, -10.5); c.lineTo(-4.1, -10.6); c.quadraticCurveTo(-1.4, -9.4, 1.3, -10.8); c.lineTo(1.7, -9.5); c.quadraticCurveTo(-1.4, -8, -4.3, -9.2); c.lineTo(-6.6, -9); c.closePath();   // yaka astarı
      c.fillStyle = F.lin || "rgba(0,0,0,.3)"; c.fill(); }
    c.fillStyle = grad(c, 0, -3.4, 0, 2.2, [`rgba(${F.shd || "0,0,0"},0)`, `rgba(${F.shd || "0,0,0"},.2)`]); c.fillRect(-9, -3.4, 28, 6);   // hacim: tabana doğru gölge
    c.fillStyle = grad(c, 0, -11.6, 0, -7, ["rgba(255,255,255,.22)", "rgba(255,255,255,0)"]); c.fillRect(-9, -11.8, 28, 5);
    if(big){ c.setLineDash([0.55, 0.5]); c.lineWidth = 0.2; c.strokeStyle = F.stitch || "rgba(255,255,255,.6)";   // dikişler
      if(F.heel){ c.beginPath(); c.moveTo(-7.4, -5); c.quadraticCurveTo(-3, -4.9, -2.15, 1.7); c.stroke(); }
      if(F.toe){ c.beginPath(); c.moveTo(10.95, -3.1); c.quadraticCurveTo(9.7, -0.7, 11.05, 1.7); c.stroke(); }
      c.beginPath(); c.moveTo(3.5, -7.9); c.bezierCurveTo(4.8, -4.4, 8.8, -2.8, 12.4, -1.7); c.stroke(); c.setLineDash([]); }
    c.restore();
    if(F.emb){ c.save(); c.translate(-2.1, 0.8); F.emb(c, t, big); c.restore(); }   // amblem: yan panelin ortası (bağcık deliklerinden uzak)
    c.strokeStyle = F.lace; c.lineWidth = big ? 0.55 : 0.9;   // bağcıklar
    LACES.forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 0.15, y + 0.2); c.lineTo(x - 1.75, y + 1.55); c.stroke(); });
    if(big) LACES.forEach(([x, y]) => dot(c, x - 1.95, y + 1.72, 0.3, "rgba(0,0,0,.4)"));
    c.strokeStyle = `rgba(255,255,255,${F.hl == null ? 0.5 : F.hl})`; c.lineWidth = big ? 0.45 : 0.7; c.beginPath(); c.moveTo(10.4, -3); c.quadraticCurveTo(14.6, -1.9, 15.7, -0.3); c.stroke();   // burun ve topuk parlaması
    c.beginPath(); c.moveTo(-6, -7.6); c.quadraticCurveTo(-6.5, -4.5, -6.6, -1.6); c.stroke();
    if(F.front) F.front(c, t, li, air, big);
    c.restore();
  }

  /* Vitrin çizimi: tek ayakkabı, büyük, hafif eğik, altında gölge. Zemin saydamdır (arka planı CSS verir). */
  function shoeArt(cv, m, o){
    o = o || {}; const g = cv.getContext("2d"), w = cv.width, h = cv.height, old = ctx;
    const B = SHOES[m].fx === "kanat" ? [-17.5, -18.5, 20, 7.5] : [-13.5, -15.5, 20.5, 7.5];   // çizimin kapladığı kutu: sol, üst, sağ, alt
    const k = Math.min(w/(B[2] - B[0] + 2), h/(B[3] - B[1]))*(o.zoom || 1), cx = w/2 - (B[0] + B[2])/2*k, cy = h/2 - (B[1] + B[3])/2*k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,.34)"; g.beginPath(); g.ellipse(cx + 4.6*k, cy + 6.3*k, 13*k, 1.25*k, 0, 0, Math.PI*2); g.fill();
    ctx = g; try{ g.translate(cx, cy); g.scale(k, k); g.rotate(-0.05); gemShoe(m, {t:o.t == null ? performance.now()/1000 : o.t, li:0, air:o.air || 0, role:"pose", big:k >= 5}); }
    finally{ ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  const THUMBS = {};
  function shoeThumb(m){   // sabit küçük resim (dolap çipi, vitrin ızgarası, Elmas Mağazası satırı)
    if(!THUMBS[m]){ const cv = document.createElement("canvas"); cv.width = 180; cv.height = 120; shoeArt(cv, m, {t:0.62}); THUMBS[m] = cv.toDataURL("image/png"); }
    return THUMBS[m];
  }
  window.EA = {TIERS, FX, gemIds, gemShoe, shoeArt, shoeThumb};
  if(typeof drawShoes !== "function" || typeof renderDolap !== "function") return;   // oyun yok (önizleme sayfası): yalnızca çizim

  /* ---------- 3) OYUNA BAĞLANMA ---------- */
  const css = document.createElement("style");
  css.textContent = `
  #dolap .ea-grp{display:grid;grid-template-columns:1fr 1.6fr;gap:6px;margin:2px 0 8px}
  #dolap .ea-grp button{display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 4px;border-radius:11px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12);color:#cfd6ff;font:800 12.5px/1 var(--ui,inherit);letter-spacing:.3px}
  #dolap .ea-grp button.on{background:rgba(255,200,61,.16);box-shadow:inset 0 0 0 2px #ffc83d;color:#fff}
  #dolap .ea-grp button[data-eag="gem"].on{background:rgba(143,243,255,.15);box-shadow:inset 0 0 0 2px #8ff3ff}
  #dolap .ea-grp img{width:15px;height:15px;margin:0}
  #dolap.ea-std .dol-pv{width:170px;height:187px}
  #dolap .dol-ch.ea-gem{display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:6px;overflow-x:auto;overflow-y:hidden;padding:3px 2px 7px;margin:0 -2px 6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
  #dolap .dol-ch.ea-gem::-webkit-scrollbar{display:none}
  #dolap .dol-ch.ea-gem button{flex:0 0 78px;min-width:0;padding:5px 2px 5px;gap:1px;box-shadow:inset 0 0 0 1.5px var(--tc);background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.03));white-space:nowrap}
  #dolap .dol-ch.ea-gem button.on{box-shadow:inset 0 0 0 2.5px #ffc83d,0 0 10px var(--tc);background:rgba(255,200,61,.14)}
  #dolap .dol-ch.ea-gem i.ea-th{width:66px;height:44px;border-radius:0;background:center/contain no-repeat}
  #dolap .dol-ch.ea-gem em{color:var(--tc);letter-spacing:.5px}
  #dolap .ea-bal{margin:-2px 0 7px;text-align:center;font:700 12px/1.2 var(--ui,inherit);color:#b9c3ee}
  #dolap .ea-vit{display:block;margin:0 auto 8px;padding:4px 12px;border-radius:9px;background:rgba(143,243,255,.12);color:#bff6ff;font:800 12px/1.2 var(--ui,inherit);letter-spacing:.3px}
  #dolap .btn.ea-ask,#eashoes .btn.ea-ask{animation:eaPulse .7s ease-in-out infinite alternate}
  @keyframes eaPulse{from{filter:brightness(1)}to{filter:brightness(1.25)}}
  .gs-row>img.ea-gsi{width:48px;height:32px;margin:0 -7px}
  #eashoes .ea-hero{position:relative;margin:4px 0 6px;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 58%,color-mix(in srgb,var(--tc) 46%,#141a38) 0%,#141a38 72%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tc) 70%,transparent)}
  #eashoes .ea-hc{display:block;width:100%;aspect-ratio:560/330}
  #eashoes .ea-tier{position:absolute;left:9px;bottom:8px;padding:3px 9px;border-radius:8px;background:var(--tc);color:#10142c;font:800 11.5px/1.2 var(--ui,inherit);letter-spacing:.8px}
  #eashoes .ea-own{position:absolute;right:9px;bottom:8px;padding:3px 9px;border-radius:8px;background:rgba(47,211,138,.2);color:#5ff0ad;font:800 11.5px/1.2 var(--ui,inherit)}
  #eashoes .ea-nm{margin:0 0 7px;text-align:center}
  #eashoes .ea-nm b{display:block;font:800 22px/1.1 var(--display,var(--ui,inherit));letter-spacing:.4px;color:#fff}
  #eashoes .ea-nm small{display:block;margin-top:2px;font:600 12.5px/1.25 var(--ui,inherit);color:#b9c3ee}
  #eashoes .ea-act{display:grid;grid-template-columns:1.25fr 1fr;gap:7px;margin:0 0 9px}
  #eashoes .ea-act .btn{width:100%;font-size:14px;letter-spacing:0;white-space:nowrap;padding-left:0;padding-right:0;border-left-width:6px;border-right-width:6px}
  #eashoes .ea-act .btn img.cn{width:15px;height:15px}
  #eashoes .ea-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  #eashoes .ea-grid button{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:4px 2px 6px;border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1.5px var(--tc);color:#fff}
  #eashoes .ea-grid button.on{box-shadow:inset 0 0 0 2.5px #ffc83d,0 0 10px var(--tc);background:rgba(255,200,61,.14)}
  #eashoes .ea-grid img{width:72px;height:48px;object-fit:contain}
  #eashoes .ea-grid img.cn{width:13px;height:13px}
  #eashoes .ea-grid b{font:800 13px/1.15 var(--ui,inherit);white-space:nowrap}
  #eashoes .ea-grid small{display:flex;align-items:center;gap:2px;font:700 11.5px/1.2 var(--ui,inherit);color:#b9c3ee}
  #eashoes .ea-grid small.o{color:#5ff0ad}`;
  document.head.appendChild(css);

  const st = () => S.acc.ayakkabi, owns = i => !!(st() && st().own && st().own.includes(i)), worn = i => !!(st() && st().on && st().m === i);
  const emoH = h => typeof emoHtml === "function" ? emoHtml(h) : h;
  const noGems = () => toast(L("Yeterli elmasın yok.", "Not enough gems."), "bad");

  /* Saha ve önizleme: çizimi olan modelde drawShoes yerine gemShoe. Çevirme (savunma), alev ve ışıltı ana çizimle aynı sırada. */
  const drawShoes0 = window.drawShoes;
  window.drawShoes = function(legs, m, air, role, cols){
    const sh = SHOES[m]; if(!sh || !sh.fx || !FX[sh.fx]) return drawShoes0.apply(this, arguments);
    const dScene = !!(M && (M.type === "defend" || M.type === "block")), left = role === "def" ? !dScene : role === "me" && dScene;
    const t = role === "pose" || !M ? performance.now()/1000 : (M.at || M.t || 0);
    legs.forEach((l, li) => { const fx = l[2], fy = l[3] + 1;
      ctx.save(); if(left){ ctx.translate(fx, 0); ctx.scale(-1, 1); ctx.translate(-fx, 0); }
      if(role === "me" && M && M.fire && typeof shoeFlame === "function") shoeFlame(fx, fy, li);
      if(role === "me" && M && M.ball && typeof shoeSparkle === "function") shoeSparkle(fx, fy, m, air);
      ctx.translate(fx, fy); gemShoe(m, {t, li, air, role});
      ctx.restore(); });
  };

  /* Elmaslı modeli satın al: öder, dolaba ekler, giydirir. */
  function buyGemShoe(m){
    const sh = SHOES[m]; if(!sh || !sh.gem || owns(m) || !gemSpend(sh.gem)) return false;
    const a = S.acc.ayakkabi = S.acc.ayakkabi || {own:[]}; a.own = [...new Set([...(a.own || []), m])]; Object.assign(a, {on:true, m});
    addNews("👟", () => Lg(`Elmas Koleksiyonu'ndan ${sh.nm} ayakkabısını aldın. Tarzın taraftarın gözünden kaçmayacak.`, `You bought the ${sh.nm} sneakers from the Gem Collection. The fans will notice your style.`));
    save(); renderCareer(); SFX.buy(); if(typeof buzz === "function") buzz(15); confetti(90);
    toast(L(`👟 <b>${sh.nm}</b> artık senin!`, `👟 <b>${sh.nm}</b> is yours!`), "good");
    return true;
  }

  /* Dolap: ayakkabı sekmesinde iki grup. Mağaza: oyun parasıyla alınanlar (eski ızgara). Elmas Koleksiyonu: kaydırılan şerit, küçük resimli çipler. */
  let raf = 0;
  function animPv(el){   // önizlemede elmaslı model varsa canlı çizilir (kıvılcım, kanat, yörünge)
    cancelAnimationFrame(raf);
    const step = () => { const cv = el.querySelector(".dol-pv"); if(!cv || !cv.isConnected || !DOL) return; const a = dolapAcc(), s = a.ayakkabi;
      if(!(s && s.on && SHOES[s.m] && SHOES[s.m].fx)) return; drawPreview(cv, a); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  function dolapEA(el){
    animPv(el);
    el.classList.remove("ea-std");
    if(!DOL || DOL.id !== "ayakkabi") return;
    const ch = el.querySelector(".dol-ch"); if(!ch) return;
    const cur = SHOES[DOL.m], inGem = !!(cur && cur.fx);
    if(!DOL.g || (DOL.m >= 0 && inGem !== (DOL.g === "gem"))) DOL.g = inGem ? "gem" : "std";   // seçili model öbür gruptaysa grup onu izler; Sokak (-1) iki grupta da durur
    const gem = DOL.g === "gem";
    el.classList.toggle("ea-std", !gem);
    ch.insertAdjacentHTML("beforebegin", emoH(`<div class="ea-grp"><button data-eag="std" class="${gem ? "" : "on"}">${L("MAĞAZA", "STORE")}</button><button data-eag="gem" class="${gem ? "on" : ""}">${im("gem", "")}${L("ELMAS KOLEKSİYONU", "GEM COLLECTION")}</button></div>`));
    ch.classList.toggle("ea-gem", gem); ch.classList.toggle("y-sh", !gem);
    [...ch.querySelectorAll("button")].forEach(b => { const i = +b.dataset.dm, sh = i >= 0 ? SHOES[i] : null, col = !!(sh && sh.fx);   // koleksiyon: kendi çizimi olan modeller
      if(col !== gem){ b.remove(); return; }
      if(!col) return;
      const ic = b.querySelector("i"), em = b.querySelector("em"), T = TIERS[sh.tier || 1];
      if(ic){ ic.className = "ea-th"; ic.style.cssText = `background-image:url(${shoeThumb(i)})`; }
      if(em) em.textContent = T.nm; else b.insertAdjacentHTML("beforeend", `<em>${T.nm}</em>`);
      b.style.setProperty("--tc", T.c); });
    const sub = el.querySelector(".m-sub");
    if(sub && gem) sub.textContent = L("Özel tasarımlar: Efsane kadar taraftar getirir (+%14), beceri vermez.", "Special designs: same fans as Legend (+14%), no skill boost.");
    if(gem){
      const on = ch.querySelector("button.on"); if(DOL.sx != null) ch.scrollLeft = DOL.sx;   // şerit: seçili çip ortaya gelir, kaydırma yeri korunur
      if(on){ const to = Math.max(0, on.offsetLeft - ch.offsetLeft - (ch.clientWidth - on.offsetWidth)/2); if(DOL.sx == null) ch.scrollLeft = to; else ch.scrollTo({left:to, behavior:"smooth"}); }
      ch.addEventListener("scroll", () => { DOL.sx = ch.scrollLeft; }, {passive:true}); DOL.sx = ch.scrollLeft;
      const act = el.querySelector(".dol-act"), buy = el.querySelector('[data-dact="buy"]');
      if(act && !inGem) act.innerHTML = `<button class="btn grey" disabled>${L("BİR MODEL SEÇ", "PICK A MODEL")}</button>`;   // çıkarınca seçim boşalır: Sokak'ın düğmesi burada anlamsız
      if(act && cur && cur.fx && !owns(DOL.m)){
        if(buy && DOL.ask === DOL.m){ buy.classList.add("ea-ask"); buy.innerHTML = emoH(`${L("ONAYLA", "CONFIRM")} · ${gemTx(cur.gem)}`); }
        act.insertAdjacentHTML("beforebegin", emoH(`<div class="ea-bal">${L("Elmasın", "Your gems")}: ${gemTx(S.gems || 0)}${buy && DOL.ask === DOL.m ? ` → ${gemTx((S.gems || 0) - cur.gem)}` : ""}</div>`)); }
      ch.insertAdjacentHTML("afterend", `<button class="ea-vit" data-eav="1">${L("VİTRİNDE YAKINDAN GÖR ›", "SEE IT UP CLOSE ›")}</button>`);
    }
    if(!el.dataset.ea){ el.dataset.ea = 1; el.addEventListener("click", e => {   // yakalama aşaması: grup, vitrin ve iki dokunuşla satın alma
      if(!DOL || DOL.id !== "ayakkabi") return;
      const gb = e.target.closest("[data-eag]"), vb = e.target.closest("[data-eav]"), bb = e.target.closest('[data-dact="buy"]'), sh = SHOES[DOL.m];
      if(gb){ e.stopPropagation(); const g = gb.dataset.eag, a = st(), ids = gemIds(), w = a && a.on ? a.m : -1;   // grup değişince seçim de o gruba geçer: giyili olan, yoksa ilk alınmamış
        if(g !== DOL.g){ DOL.g = g; DOL.m = g === "gem" ? (ids.includes(w) ? w : ids.find(i => !owns(i)) ?? ids[0]) : (ids.includes(w) ? -1 : w); DOL.off = false; }
        DOL.ask = -1; DOL.sx = null; SFX.tap(); renderDolap(el); }
      else if(vb){ e.stopPropagation(); SFX.tap(); closeModalNow(); showGemShoes(DOL.m); }
      else if(bb && sh && sh.fx){ e.stopPropagation();
        if(DOL.ask !== DOL.m){ DOL.ask = DOL.m; SFX.tap(); } else { DOL.ask = -1; if(!buyGemShoe(DOL.m)) noGems(); }
        renderDolap(el); }
      else if(e.target.closest("[data-dm]")) DOL.ask = -1;
    }, true); }
  }
  const renderDolap0 = window.renderDolap;
  window.renderDolap = function(el){ const r = renderDolap0.apply(this, arguments); try{ dolapEA(el); }catch(e){ console.error("elmas ayakkabı: dolap", e); } return r; };

  /* Vitrin: seçili model büyük ve canlı, altında koleksiyonun tamamı. Buradan alınır, giyilir ya da dolapta denenir. */
  function showGemShoes(first){
    if(!S) return;
    const ids = gemIds(); let sel = ids.includes(first) ? first : st() && st().on && ids.includes(st().m) ? st().m : ids[0], ask = -1, raf2 = 0;
    const html = () => { const sh = SHOES[sel], T = TIERS[sh.tier || 1], o = owns(sel), w = worn(sel), can = (S.gems || 0) >= sh.gem;
      return `<div class="ea-hero" style="--tc:${T.c}"><canvas class="ea-hc" width="560" height="330"></canvas><span class="ea-tier">${T.nm}</span>${o ? `<span class="ea-own">✓ ${L("Senin", "Owned")}</span>` : ""}</div>
        <div class="ea-nm"><b>${sh.nm}</b><small>${sh.ds}</small></div>
        <div class="ea-act">${w ? `<button class="btn grey" disabled>✓ ${L("GİYİLİ", "WEARING")}</button>` : o ? `<button class="btn primary" data-ea="wear">${L("GİY", "WEAR")}</button>`
          : can ? `<button class="btn green ${ask === sel ? "ea-ask" : ""}" data-ea="buy">${ask === sel ? L("ONAYLA", "CONFIRM") : L("SATIN AL", "BUY")} · ${gemTx(sh.gem)}</button>`
          : `<button class="btn primary" data-ea="gems">${L("ELMAS AL", "GET GEMS")} · ${gemTx(sh.gem)}</button>`}<button class="btn ghost" data-ea="try">${L("DOLAPTA DENE", "TRY IT ON")}</button></div>
        <div class="ea-grid">${ids.map(i => { const s = SHOES[i]; return `<button class="${i === sel ? "on" : ""}" data-eas="${i}" style="--tc:${TIERS[s.tier || 1].c}"><img src="${shoeThumb(i)}" alt=""><b>${s.nm}</b><small class="${owns(i) ? "o" : ""}">${worn(i) ? L("Giyili", "Wearing") : owns(i) ? L("Senin", "Owned") : gemTx(s.gem)}</small></button>`; }).join("")}</div>`; };
    showSheet(`<h3>${L("ELMAS KOLEKSİYONU", "GEM COLLECTION")}</h3><div class="m-sub">${L("Özel tasarım ayakkabılar · elmasın", "Special-design sneakers · your gems")}: <span id="eabal"></span></div><div id="eashoes"></div>`,
      [{t:L("KAPAT", "CLOSE"), cls:"ghost"}], {cls:"dolap ea", top:`<span class="tag yellow">${L("VİTRİN", "SHOWCASE")}</span>`, onShow: box => {
        const el = box.querySelector("#eashoes"), bal = box.querySelector("#eabal");
        const draw = () => { el.innerHTML = emoH(html()); bal.innerHTML = emoH(gemTx(S.gems || 0)); cancelAnimationFrame(raf2);
          const cv = el.querySelector(".ea-hc"), step = () => { if(!cv.isConnected) return; shoeArt(cv, sel); raf2 = requestAnimationFrame(step); }; step(); };
        draw();
        el.addEventListener("click", e => { const b = e.target.closest("button"); if(!b || b.disabled) return;
          if(b.dataset.eas != null){ sel = +b.dataset.eas; ask = -1; SFX.tap(); draw(); el.scrollIntoView({block:"start"}); return; }
          const k = b.dataset.ea;
          if(k === "buy"){ if(ask !== sel){ ask = sel; SFX.tap(); } else { ask = -1; if(!buyGemShoe(sel)) noGems(); } draw(); }
          else if(k === "wear"){ Object.assign(st(), {on:true, m:sel}); save(); renderCareer(); SFX.tap(); draw(); }
          else if(k === "try"){ SFX.tap(); closeModalNow(); openDolap("ayakkabi"); DOL.m = sel; DOL.g = "gem"; DOL.off = false; const d = document.getElementById("dolap"); if(d) renderDolap(d); }
          else if(k === "gems"){ SFX.tap(); closeModalNow(); showGemShop(); } }); }});
  }
  window.showGemShoes = showGemShoes;

  /* Elmas Mağazası: "Parlak ayakkabılar" satırının altına "Elmas Koleksiyonu" satırı eklenir; dokununca vitrin açılır.
     Asıl yol gemShopHtml / gemShopClick'i sarmaktır (pencere ve Mağaza'daki Elmas sekmesi aynı içeriği kullanır).
     Bu fonksiyonlar yoksa satır, pencere her açıldığında DOM'a eklenir. Hiçbiri tutmazsa koleksiyona yine dolaptan ulaşılır. */
  const rowHtml = () => { const ids = gemIds(), n = ids.filter(owns).length, ic = `<img class="ea-gsi" src="${shoeThumb(ids[ids.length - 1])}" alt="">`,
    t = L("Elmas Koleksiyonu", "Gem Collection"), sub = L(`${ids.length} özel tasarım ayakkabı · ${n}/${ids.length} senin`, `${ids.length} special-design sneakers · ${n}/${ids.length} owned`);
    return `<button class="gs-row" data-g="ea-shoes">${ic}<div><b>${t}</b><small>${sub}</small></div><em class="p">›</em></button>`; };
  const SHOE_ROW = /<button class="gs-row[^"]*" data-g="shoe">[\s\S]*?<\/button>/;
  if(typeof gemShopHtml === "function" && typeof gemShopClick === "function"){
    const html0 = window.gemShopHtml, click0 = window.gemShopClick;
    window.gemShopHtml = function(){ const h = html0.apply(this, arguments); try{ return SHOE_ROW.test(h) ? h.replace(SHOE_ROW, m => m + rowHtml()) : h; }catch(e){ console.error("elmas ayakkabı: mağaza", e); return h; } };
    window.gemShopClick = function(e, re, inSheet){ const b = e.target.closest("[data-g]");
      if(b && b.dataset.g === "ea-shoes"){ SFX.tap(); if(inSheet) closeModalNow(); showGemShoes(); return; }
      return click0.apply(this, arguments); };
  } else {
    const addRow = () => { document.querySelectorAll('[data-g="shoe"]').forEach(r => { if(r.nextElementSibling && r.nextElementSibling.dataset.g === "ea-shoes") return;
      r.insertAdjacentHTML("afterend", emoH(rowHtml())); r.nextElementSibling.addEventListener("click", e => { e.stopPropagation(); SFX.tap(); if(e.currentTarget.closest("#modal")) closeModalNow(); showGemShoes(); }); }); };
    ["nextModal", "showGemShopRe", "renderShop"].forEach(name => { const f = window[name]; if(typeof f !== "function") return;
      window[name] = function(){ const r = f.apply(this, arguments); try{ addRow(); }catch(e){ console.error("elmas ayakkabı: mağaza", e); } return r; }; });
  }
})();
