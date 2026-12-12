/* NSB · Top desenleri (12 Ara 2026; kullanıcı: "top desenlerini de tekrar tasarlayabilir misin, her topun kendi efekti, animasyonu, izi olsun").
   On topun her biri baştan çizildi: yüzey deseni (topla birlikte döner), topun çevresindeki efekt (dönmez), uçarken arkasında bıraktığı şerit iz,
   kendi parçacıkları ve basket patlaması. Sıra ve adlar aynı (kayıtlar topu dizinle tutar). index.html'deki drawBall, ballSvg, trailTick, drawTrail
   ve skinBurst'ün yerine geçer; BALLS ve TRAIL_FX'i yerinde günceller. Mağaza ve dolaptaki küçük resimler de canlıdır (tuval). */
(() => {
  "use strict";
  if(typeof BALLS === "undefined" || typeof TRAIL_FX === "undefined") return;
  const KEYS = ["classic", "street", "retro", "neon", "night", "gold", "diamond", "lava", "ice", "galaxy"];
  BALLS.forEach((b, i) => { b.k = KEYS[i] || "classic"; b.fx = b.k; });
  const TAU = Math.PI*2, hr = i => { const v = Math.sin(i*12.9898 + 4.1)*43758.5453; return v - Math.floor(v); }, now = () => performance.now()/1000;
  const rg = (g, x, y, r0, r1, st) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach((c, i) => q.addColorStop(i/(st.length - 1), c)); return q; };
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i/(st.length - 1), c)); return q; };
  const disc = (g, fill, r) => { g.fillStyle = fill; g.beginPath(); g.arc(0, 0, r || 10.2, 0, TAU); g.fill(); };
  const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const pl = (g, pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const seams = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.moveTo(0, -10); g.lineTo(0, 10); g.stroke();
    g.beginPath(); g.arc(-11, 0, 8, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(11, 0, 8, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); };
  const spark = (g, x, y, r, col, rot) => { if(r <= 0.05) return; g.fillStyle = col; g.beginPath(); for(let i = 0; i < 8; i++){ const a = (rot || 0) + i*Math.PI/4, q = i % 2 ? r*0.3 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); g.fill(); };
  const star5 = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*0.42 : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); g.fill(); };
  const flame = (g, x, y, h, w, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w*1.2, y - h*0.45, x + w, y, x, y); g.bezierCurveTo(x - w, y, x - w*1.2, y - h*0.45, x, y - h); g.fill(); };
  const halo = (g, r, c0, c1) => { g.fillStyle = rg(g, 0, 0, 6, r, [c0, c1]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); };
  const tw = (t, i, sp) => Math.max(0, Math.sin(t*(sp || 3) + i*2.3));
  const hsl = (h, s, l, a) => `hsla(${((Math.round(h) % 360) + 360) % 360},${s}%,${l}%,${a})`;
  const CRACK = [[[-10, -2], [-6, -1], [-3, -3.5], [0, -1.5], [3.5, -3], [6.5, -0.5], [10, -1.5]], [[-3, -3.5], [-4, -7], [-2, -10]], [[0, -1.5], [-1, 2.5], [-4.5, 4.5], [-5.5, 9]], [[3.5, -3], [5, -6.5], [4, -10]], [[-1, 2.5], [2.5, 5], [2, 10]], [[6.5, -0.5], [7.5, 3.5], [10, 5.5]]];
  const FACET = (() => { const A = [], B = []; for(let i = 0; i < 8; i++){ const a = i*Math.PI/4, b = a + Math.PI/8; A.push([Math.cos(a)*4.6, Math.sin(a)*4.6]); B.push([Math.cos(b)*11, Math.sin(b)*11]); }
    const T = []; for(let i = 0; i < 8; i++){ const j = (i + 1) % 8; T.push([[0, 0], A[i], A[j]]); T.push([A[i], B[i], A[j]]); T.push([B[i], A[j], B[j]]); } return T; })();

  /* Her top: paint = yüzey (10 birim yarıçap, daireye kırpılı, topla döner) · back/front = çevre efekti (dönmez) · hi = parlama gücü
     rib = uçuş şeridi: [genişlik, renk(u, t), karışım, şerit sayısı] (u: 0 kuyruk … 1 top) */
  const ART = {
    classic: { hi:0.5,   // Klasik: pütürlü turuncu deri, uçarken beyaz hız çizgileri
      paint(g, t, big){ disc(g, rg(g, -3, -3, 1, 15, ["#ffb45a", "#f07b22", "#c4520c"]));
        if(big) for(let i = 0; i < 90; i++){ const a = hr(i)*TAU, r = Math.sqrt(hr(i + 50))*9.6; dot(g, Math.cos(a)*r, Math.sin(a)*r, 0.28, i % 3 ? "rgba(110,45,4,.3)" : "rgba(255,225,170,.3)"); }
        seams(g, "#3a1a06", 1.2); },
      rib:[0.75, u => `rgba(255,255,255,${0.26*u})`] },
    street: { hi:0.3,   // Sokak: aşınmış koyu kauçuk, tebeşir karalaması, arkasında toz bulutu
      paint(g, t, big){ disc(g, rg(g, -3, -3, 1, 15, ["#ab5c36", "#7a3a1e", "#45200f"]));
        g.fillStyle = "rgba(233,201,160,.42)"; g.beginPath(); g.ellipse(4, -4.5, 4.2, 2.4, -0.5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-4.5, 4.5, 3.2, 1.8, 0.4, 0, TAU); g.fill();
        g.fillStyle = "rgba(30,14,6,.4)"; g.beginPath(); g.ellipse(5, 5, 2.4, 1.4, 0, 0, TAU); g.fill();
        seams(g, "#120a06", 1.9);
        pl(g, [[-7, -5.5], [-4.6, -2.6], [-7, -2], [-4, 0.4]], "rgba(120,225,255,.9)", 0.75); pl(g, [[3, 2.6], [6.6, 2.2]], "rgba(255,232,120,.9)", 0.8); pl(g, [[4.8, 1], [4.8, 4.4]], "rgba(255,232,120,.9)", 0.8);
        if(big) for(let i = 0; i < 40; i++){ const a = hr(i + 7)*TAU, r = Math.sqrt(hr(i + 70))*9.6; dot(g, Math.cos(a)*r, Math.sin(a)*r, 0.3, "rgba(0,0,0,.3)"); } },
      rib:[0.9, u => `rgba(170,140,110,${0.2*u})`] },
    retro: { hi:0.45,   // Retro: kırmızı-beyaz-mavi dilimler, ortada yıldız; arkasında üç renkli şerit
      paint(g, t, big){ disc(g, "#fbf6ea"); g.fillStyle = "#e8261c"; g.beginPath(); g.ellipse(-12.5, 0, 8.6, 14, 0, 0, TAU); g.fill(); g.fillStyle = "#2546c8"; g.beginPath(); g.ellipse(12.5, 0, 8.6, 14, 0, 0, TAU); g.fill();
        g.strokeStyle = "#1b2550"; g.lineWidth = 0.7; g.beginPath(); g.ellipse(-12.5, 0, 8.6, 14, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(12.5, 0, 8.6, 14, 0, 0, TAU); g.stroke();
        g.fillStyle = "#e8261c"; g.fillRect(-4, -10.5, 1.1, 21); g.fillStyle = "#2546c8"; g.fillRect(2.9, -10.5, 1.1, 21);
        star5(g, 0, 0, 3, "#1b2550"); star5(g, 0, 0, 1.9, "#ffcf40"); },
      rib:[1.05, (u, t, s) => `rgba(${["232,38,28", "255,255,255", "37,70,200"][s]},${0.8*u})`, 0, 3] },
    neon: { hi:0.22,   // Neon: siyah top, atan neon kanallar ve pembe halka; arkasında çift ışık çizgisi, halkalar
      paint(g, t, big){ disc(g, rg(g, -3, -3, 1, 15, ["#232e3a", "#0b0f14", "#040608"])); const p = 0.65 + 0.35*Math.sin(t*6), q = 0.65 + 0.35*Math.sin(t*6 + 2.2);
        g.shadowColor = "#ff3df0"; g.shadowBlur = 5; g.strokeStyle = `rgba(255,61,240,${q})`; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 6.3, 0, TAU); g.stroke();
        g.shadowColor = "#d9ff3a"; g.shadowBlur = 7; seams(g, `rgba(217,255,58,${p})`, 1.5); g.shadowBlur = 0; seams(g, `rgba(255,255,255,${p*0.85})`, 0.45); },
      back(g, t){ halo(g, 16.5, `rgba(217,255,58,${0.3 + 0.16*Math.sin(t*6)})`, "rgba(217,255,58,0)"); },
      rib:[0.7, (u, t, s) => `rgba(${s ? "255,61,240" : "217,255,58"},${0.85*u})`, 1, 2] },
    night: { hi:0.28,   // Gece: lacivert gök, hilal, göz kırpan yıldızlar; çevresinde dönen iki yıldız, arkasında yıldız tozu
      paint(g, t, big){ disc(g, lin(g, 0, -10, 0, 10, ["#40309a", "#1c1450", "#090720"]));
        for(let i = 0; i < 16; i++){ const a = hr(i + 3)*TAU, r = 2.5 + hr(i + 30)*7; dot(g, Math.cos(a)*r, Math.sin(a)*r, 0.28 + hr(i)*0.4, `rgba(${i % 3 ? "255,255,255" : "200,180,255"},${0.25 + 0.75*tw(t, i, 2.4)})`); }
        dot(g, -3, -2.6, 3.4, "#ffe9a8"); dot(g, -1.6, -3.5, 3, "#2a1e72"); seams(g, "rgba(169,139,255,.5)", 0.75); },
      back(g, t){ halo(g, 16, "rgba(123,92,255,.42)", "rgba(123,92,255,0)"); },
      front(g, t){ for(let i = 0; i < 2; i++){ const a = t*1.6 + i*Math.PI; spark(g, Math.cos(a)*13.5, Math.sin(a)*5.5 - 1, 1.5 + 0.5*Math.sin(t*5 + i), i ? "#d8ccff" : "#ffffff", t); } },
      rib:[0.95, u => `rgba(123,92,255,${0.55*u})`, 1] },
    gold: { hi:0.6,   // Altın: cilalı altın, oyma kanallar, yıldız arma, üstünden geçen parlama; çevresinde ışıltılar
      paint(g, t, big){ disc(g, lin(g, -8, -8, 8, 8, ["#fff8cc", "#ffd24a", "#e2a01e", "#96640a"]));
        g.strokeStyle = "rgba(138,90,8,.6)"; g.lineWidth = 0.55; g.beginPath(); g.arc(0, 0, 6.6, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, 8.6, 0, TAU); g.stroke();
        seams(g, "#8a5a08", 1.15); g.save(); g.translate(0.35, 0.35); seams(g, "rgba(255,248,200,.55)", 0.35); g.restore();
        star5(g, 0, 0, 3.6, "#8a5a08"); star5(g, 0, 0, 2.8, "#fff3b0"); },
      over(g, t){ const x = ((t*0.55) % 1.7)*34 - 24; g.save(); g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.clip(); g.rotate(-0.6); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x, -14, 3.2, 28); g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x + 4.6, -14, 1.2, 28); g.restore(); },
      back(g, t){ halo(g, 16, "rgba(255,216,107,.45)", "rgba(255,216,107,0)"); },
      front(g, t){ [[-11.5, -7, 0], [12, -3, 1.7], [-8, 10, 3.1], [9, 9.5, 4.4]].forEach(([x, y, p], i) => spark(g, x, y, 2.6*tw(t, p, 3.4), i % 2 ? "#fff3c2" : "#ffffff", 0)); },
      rib:[0.95, u => `rgba(255,208,90,${0.6*u})`, 1] },
    diamond: { hi:0.4,   // Elmas: kesme yüzeyler sırayla parlar; gökkuşağı yansımaları, arkasında prizma kırıkları
      paint(g, t, big){ const P = ["#f4fdff", "#cdf3ff", "#9fe2ff", "#6cc8f5", "#4aa8e0"];
        FACET.forEach((f, i) => { g.beginPath(); f.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = P[(i*3 + (i % 2)*2) % 5]; g.fill();
          const s = Math.max(0, Math.sin(t*2.6 + i*1.9)); if(s > 0.02){ g.fillStyle = `rgba(255,255,255,${0.6*s})`; g.fill(); }
          g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 0.3; g.stroke(); });
        g.fillStyle = hsl(t*80, 100, 80, 0.22); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 11, t*0.7, t*0.7 + 0.9); g.closePath(); g.fill(); },
      back(g, t){ halo(g, 16.5, "rgba(143,243,255,.5)", "rgba(143,243,255,0)"); g.save(); g.rotate(t*0.5); g.fillStyle = "rgba(255,255,255,.2)"; for(let i = 0; i < 4; i++){ g.rotate(Math.PI/2); g.beginPath(); g.moveTo(0, 0); g.lineTo(17, -1.3); g.lineTo(17, 1.3); g.closePath(); g.fill(); } g.restore(); },
      front(g, t){ [[-5, -5.5, 0.4], [5.5, 2, 2.2], [-2, 6, 3.9], [11.5, -8.5, 5]].forEach(([x, y, p]) => spark(g, x, y, 3*tw(t, p, 3.8), "#ffffff", 0)); },
      rib:[0.95, (u, t) => hsl(180 + u*150 + t*120, 100, 76, 0.6*u), 1] },
    lava: { hi:0.18,   // Lav: kara kaya, atan magma çatlakları; üstünde yalayan alevler, arkasında ateş, kor ve duman
      paint(g, t, big){ disc(g, rg(g, 0, 0, 0, 10.5, ["#431408", "#1c0a06", "#080302"])); const p = 0.72 + 0.28*Math.sin(t*4.2);
        disc(g, rg(g, 0, 0, 0, 10.5, [`rgba(255,120,20,${0.5*p})`, "rgba(255,120,20,0)"]));
        g.shadowColor = "#ff7a1a"; g.shadowBlur = 5; CRACK.forEach(c => pl(g, c, "#ff3a0a", 2*p)); g.shadowBlur = 0;
        CRACK.forEach(c => pl(g, c, "#ffa21a", 1.05)); CRACK.forEach((c, i) => pl(g, c, `rgba(255,244,170,${0.6 + 0.4*Math.sin(t*6 + i)})`, 0.42));
        if(big) [[-6.5, -6], [6.5, -6.5], [-7, 3], [4.5, 2], [-2, 7.5], [6.5, 7]].forEach(([x, y], i) => { g.fillStyle = "rgba(255,255,255,.05)"; g.beginPath(); g.ellipse(x, y, 2, 1.2, i, 0, TAU); g.fill(); }); },
      back(g, t){ halo(g, 18, `rgba(255,110,30,${0.5 + 0.12*Math.sin(t*5)})`, "rgba(255,110,30,0)");
        for(let i = 0; i < 9; i++){ const a = -Math.PI + (i + 0.5)*Math.PI/9, h = 5.5 + 3.4*Math.sin(t*9 + i*2.3) + (i % 2)*1.4, x = Math.cos(a)*8.6, y = Math.sin(a)*8.6 + 2;
          flame(g, x, y, h + 5, 2.5, "rgba(255,80,20,.9)"); flame(g, x, y, h + 2.4, 1.5, "rgba(255,190,60,.95)"); } },
      front(g, t){ for(let i = 0; i < 4; i++){ const q = (t*0.9 + i/4) % 1; dot(g, -7 + i*4.6 + Math.sin(t*3 + i)*1.2, -9 - q*8, 0.6*(1 - q) + 0.2, `rgba(255,${200 - q*90},80,${1 - q})`); } },
      rib:[1.35, u => u > 0.62 ? `rgba(255,232,150,${0.8*u})` : u > 0.3 ? `rgba(255,110,25,${0.75*u})` : `rgba(150,40,15,${0.6*u + 0.05})`, 1] },
    ice: { hi:0.55,   // Buz: buzlu cam, çatlaklar, kar tanesi arma; çevresinde dönen taneler ve soğuk buğu
      paint(g, t, big){ disc(g, rg(g, -3, -3, 1, 15, ["#ffffff", "#d4f0ff", "#7fc0f2", "#3f86d0"]));
        [[[-10, -4], [-4, -2.5], [-1.5, -7], [1, -10]], [[-4, -2.5], [-6, 3], [-10, 5]], [[10, -3], [5, -1], [6.5, 4.5], [3, 10]], [[5, -1], [2, -5]], [[-6, 3], [-2.5, 6.5], [-3, 10]]].forEach(c => { pl(g, c, "rgba(40,110,190,.35)", 0.9); pl(g, c, "rgba(255,255,255,.9)", 0.4); });
        g.save(); g.rotate(t*0.25); for(let i = 0; i < 6; i++){ g.rotate(Math.PI/3); pl(g, [[0, 0], [0, -4.6]], "#ffffff", 0.85); pl(g, [[-1.3, -4], [0, -2.8], [1.3, -4]], "#ffffff", 0.55); pl(g, [[-0.9, -2.3], [0, -1.5], [0.9, -2.3]], "#ffffff", 0.45); } g.restore();
        dot(g, 0, 0, 0.9, "#3f86d0"); },
      back(g, t){ halo(g, 16.5, "rgba(190,232,255,.55)", "rgba(190,232,255,0)"); },
      front(g, t){ for(let i = 0; i < 3; i++){ const a = -t*1.2 + i*TAU/3, x = Math.cos(a)*13.5, y = Math.sin(a)*6 + 1; g.save(); g.translate(x, y); g.rotate(t + i); for(let k = 0; k < 3; k++){ g.rotate(Math.PI/3); pl(g, [[-1.5, 0], [1.5, 0]], "#ffffff", 0.45); } g.restore(); }
        [[-5.5, -5, 0.6], [5, 5.5, 2.8]].forEach(([x, y, p]) => spark(g, x, y, 2.4*tw(t, p, 3), "#ffffff", 0)); },
      rib:[1.15, u => `rgba(200,236,255,${0.5*u})`, 0] },
    galaxy: { hi:0.2,   // Galaksi: dönen sarmal kollar, bulutsu, yıldızlar; çevresinde halka ve gezegen, arkasında renk değiştiren kuyruk
      paint(g, t, big){ disc(g, "#120830"); disc(g, rg(g, -3.5, -2.5, 0, 10, ["rgba(255,90,214,.8)", "rgba(255,90,214,0)"])); disc(g, rg(g, 4, 3.5, 0, 9, ["rgba(90,200,255,.75)", "rgba(90,200,255,0)"]));
        g.save(); g.rotate(-t*0.9); for(let arm = 0; arm < 2; arm++) for(let s = 0; s <= 1.001; s += 0.045){ const r = 1 + s*8.6, a = arm*Math.PI + s*4.6; dot(g, Math.cos(a)*r, Math.sin(a)*r, 0.9 - s*0.45, `rgba(255,${235 - s*90},255,${0.95 - s*0.6})`); } g.restore();
        disc(g, rg(g, 0, 0, 0, 3.2, ["rgba(255,255,255,1)", "rgba(255,220,255,0)"]), 3.2);
        for(let i = 0; i < 12; i++){ const a = hr(i + 11)*TAU, r = 3 + hr(i + 40)*6.5; dot(g, Math.cos(a)*r, Math.sin(a)*r, 0.3, `rgba(255,255,255,${0.3 + 0.7*tw(t, i, 2.8)})`); } },
      ring(g, t, front){ g.save(); g.rotate(-0.38); g.strokeStyle = "rgba(255,150,235,.9)"; g.lineWidth = 0.75; g.beginPath(); g.ellipse(0, 0, 15.5, 4.6, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke();
        g.strokeStyle = "rgba(143,243,255,.6)"; g.lineWidth = 0.35; g.beginPath(); g.ellipse(0, 0, 17, 5.4, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke();
        const a = t*2; if((Math.sin(a) >= 0) === front){ const x = Math.cos(a)*15.5, y = Math.sin(a)*4.6; g.fillStyle = rg(g, x, y, 0, 3.4, ["rgba(143,243,255,.8)", "rgba(143,243,255,0)"]); g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); dot(g, x, y, 1.25, "#eaffff"); } g.restore(); },
      back(g, t){ halo(g, 17, "rgba(160,107,255,.5)", "rgba(160,107,255,0)"); this.ring(g, t, false); },
      front(g, t){ this.ring(g, t, true); },
      rib:[1.1, (u, t) => hsl(275 + u*90 + t*70, 100, 70, 0.65*u), 1] },
  };
  function shade(g, hi){ const q = g.createRadialGradient(-3.6, -4.2, 0.5, -1, -1, 13.5); q.addColorStop(0, `rgba(255,255,255,${hi})`); q.addColorStop(0.36, "rgba(255,255,255,0)"); q.addColorStop(0.62, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.36)");
    g.fillStyle = q; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 0.5; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.stroke(); }
  // topu (0,0)'a çizer: R yarıçap, ang dönüş, t zaman
  function ballAt(g, sk, R, t, ang){ const A = ART[sk && sk.k] || ART.classic, big = R >= 16; g.save(); g.scale(R/10, R/10);
    if(A.back) A.back(g, t, big);
    g.save(); g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.clip(); g.rotate(ang || 0); A.paint(g, t, big); g.restore(); g.shadowBlur = 0;
    shade(g, A.hi); if(A.over) A.over(g, t, big); if(A.front) A.front(g, t, big); g.restore(); }

  window.drawBall = function(b){ if(!b) return; ctx.save(); ctx.translate(b.x, b.y);
    if(typeof M !== "undefined" && M && M.ballGlow && !b.held){ ctx.fillStyle = rg(ctx, 0, 0, BALL_R*0.6, BALL_R*2.1, ["rgba(93,255,180,.75)", "rgba(93,255,180,0)"]); ctx.beginPath(); ctx.arc(0, 0, BALL_R*2.1, 0, TAU); ctx.fill(); }   // mükemmel bırakılan top yeşil parlar
    ballAt(ctx, ballSkin(), BALL_R, now(), b.ang || 0); ctx.restore(); };

  /* ---- uçuş izi: şerit + parçacık ---- */
  Object.assign(TRAIL_FX, {
    classic:{cols:["#ffb45a", "#f07b22", "#fff0d0"], rate:0, up:0, life:[0.3, 0.6], r:[1.4, 2.6], shape:"dot"},
    street: {cols:["#b8a590", "#8a7a6a", "#d8c8b0"], rate:26, up:-14, life:[0.5, 0.95], r:[2.4, 4.4], shape:"puff"},
    retro:  {cols:["#e8261c", "#ffffff", "#2546c8"], rate:20, up:0, life:[0.4, 0.7], r:[1.4, 2.4], shape:"star5"},
    neon:   {cols:["#d9ff3a", "#ff3df0"], rate:14, up:0, life:[0.3, 0.55], r:[2.4, 3.6], shape:"ring", glow:true},
    night:  {cols:["#a98bff", "#ffffff", "#d8ccff"], rate:42, up:34, life:[0.45, 0.9], r:[1.3, 2.6], shape:"star", glow:true},
    gold:   {cols:["#ffd86b", "#fff3c2", "#ffc83d"], rate:42, up:26, life:[0.4, 0.8], r:[1.4, 3], shape:"star", glow:true},
    diamond:{cols:["#bff6ff", "#ffffff", "#ffd0f5", "#d6ffd8", "#fff3b0"], rate:42, up:8, life:[0.4, 0.8], r:[1.8, 3.4], shape:"shard", glow:true},
    lava:   {cols:["#ff5a1f", "#ffb03d", "#ffe08a"], rate:62, up:-58, life:[0.35, 0.75], r:[1.8, 3.6], shape:"flame", glow:true},
    ice:    {cols:["#e6f8ff", "#a9dcff", "#ffffff"], rate:44, up:20, life:[0.45, 0.9], r:[2, 3.6], shape:"flake"},
    galaxy: {cols:["#ff5ad6", "#a06bff", "#8ff3ff", "#ffffff"], rate:52, up:0, life:[0.5, 1], r:[1.6, 3.2], shape:"star", glow:true},
  });
  const tick0 = window.trailTick;
  window.trailTick = function(dt){ if(tick0) tick0(dt); if(typeof M === "undefined" || !M) return;
    const b = M.ball, H = M.bh || (M.bh = []), fly = b && !b.held && (Math.abs(b.vx || 0) + Math.abs(b.vy || 0)) > 120;
    if(fly){ const l = H[H.length - 1]; if(l && Math.hypot(l[0] - b.x, l[1] - b.y) > 90) H.length = 0; H.push([b.x, b.y]); if(H.length > 15) H.shift();
      if(ballSkin().k === "lava" && M.trail && M.trail.length < 140 && Math.random() < dt*22) M.trail.push({x:b.x + rnd(-4, 4), y:b.y + rnd(-4, 4), vx:rnd(-12, 12), vy:-30, t:0, life:rnd(0.6, 1.1), r:rnd(3, 5), col:"#3a2a26", shape:"puff", rot:0}); }
    else if(H.length){ H.shift(); if(H.length) H.shift(); } };
  function ribbon(H){ const sk = ballSkin(), A = ART[sk.k] || ART.classic, rb = A.rib; if(!rb || H.length < 3) return; const n = H.length, t = now(), ns = rb[3] || 1;
    ctx.save(); if(rb[2]) ctx.globalCompositeOperation = "lighter";
    for(let s = 0; s < ns; s++){ const off = ns > 1 ? (s - (ns - 1)/2)/ns : 0, wk = rb[0]/ns;
      for(let i = 1; i < n; i++){ const u0 = (i - 1)/(n - 1), u1 = i/(n - 1), [x0, y0] = H[i - 1], [x1, y1] = H[i], dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy/d, ny = dx/d,
          wob = sk.k === "lava" ? Math.sin(t*14 + i*1.3)*1.4 : sk.k === "neon" && ns > 1 ? Math.sin(t*10 + i*0.9 + s*Math.PI)*2.2 : 0,
          c0 = off*BALL_R*2*rb[0]*u0 + wob*u0, c1 = off*BALL_R*2*rb[0]*u1 + wob*u1, w0 = BALL_R*wk*u0, w1 = BALL_R*wk*u1;
        ctx.fillStyle = rb[1](u1, t, s); ctx.beginPath(); ctx.moveTo(x0 + nx*(c0 - w0), y0 + ny*(c0 - w0)); ctx.lineTo(x1 + nx*(c1 - w1), y1 + ny*(c1 - w1)); ctx.lineTo(x1 + nx*(c1 + w1), y1 + ny*(c1 + w1)); ctx.lineTo(x0 + nx*(c0 + w0), y0 + ny*(c0 + w0)); ctx.closePath(); ctx.fill(); } }
    ctx.restore(); }
  window.drawTrail = function(){ if(typeof M === "undefined" || !M) return;
    if(M.bh && M.bh.length > 2) ribbon(M.bh);
    if(!M.trail || !M.trail.length) return;
    ctx.save();
    for(const p of M.trail){ const k = Math.min(1, Math.max(0, 1 - p.t/p.life)), plain = p.shape === "puff"; ctx.globalCompositeOperation = plain ? "source-over" : "lighter"; ctx.globalAlpha = k*(plain ? 0.42 : 0.9); ctx.fillStyle = p.col;
      if(p.glow){ ctx.shadowColor = p.col; ctx.shadowBlur = 6; } else ctx.shadowBlur = 0;
      const r = p.r*(0.5 + 0.5*k);
      if(p.shape === "star") spark(ctx, p.x, p.y, r*2.2, p.col, p.rot);
      else if(p.shape === "star5"){ ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); star5(ctx, 0, 0, r*1.7, p.col); ctx.restore(); }
      else if(p.shape === "flake"){ ctx.strokeStyle = p.col; ctx.lineWidth = 1.1; ctx.beginPath(); for(let i = 0; i < 3; i++){ const a = p.rot + i*Math.PI/3; ctx.moveTo(p.x - Math.cos(a)*r*1.5, p.y - Math.sin(a)*r*1.5); ctx.lineTo(p.x + Math.cos(a)*r*1.5, p.y + Math.sin(a)*r*1.5); } ctx.stroke(); }
      else if(p.shape === "puff"){ ctx.beginPath(); ctx.arc(p.x, p.y, p.r*(1 + (1 - k)*1.6), 0, TAU); ctx.fill(); }
      else if(p.shape === "flame") flame(ctx, p.x, p.y + r, r*3, r*0.9, p.col);
      else if(p.shape === "shard"){ ctx.beginPath(); for(let i = 0; i < 3; i++){ const a = p.rot + i*TAU/3; ctx.lineTo(p.x + Math.cos(a)*r*(i ? 1.1 : 2.2), p.y + Math.sin(a)*r*(i ? 1.1 : 2.2)); } ctx.closePath(); ctx.fill(); }
      else if(p.shape === "ring"){ ctx.strokeStyle = p.col; ctx.lineWidth = p.lw || 1.3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r*(1 + (1 - k)*(p.g || 2.4)), 0, TAU); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); } }
    ctx.restore(); };
  const burst0 = window.skinBurst;
  window.skinBurst = function(x, y){ if(burst0) burst0(x, y); if(typeof M === "undefined" || !M) return; const F = TRAIL_FX[ballSkin().k]; if(!F) return; M.trail = M.trail || [];
    [0, 0.12].forEach((d, i) => M.trail.push({x, y, vx:0, vy:0, t:-d, life:0.55, r:7, g:7 + i*3, lw:2.4 - i, col:F.cols[i % F.cols.length], shape:"ring", glow:true, rot:0})); };

  /* ---- küçük resimler: canlı tuval ---- */
  window.ballSvg = function(b, sz){ const i = Math.max(0, BALLS.indexOf(b)), px = Math.round(Math.max(64, sz*3));
    return `<canvas class="ballsvg" data-bi="${i}" width="${px}" height="${px}" style="width:${sz}px;height:${sz}px;flex:none" aria-hidden="true"></canvas>`; };
  function paintThumbs(){ if(document.hidden) return; const L = document.querySelectorAll("canvas.ballsvg[data-bi]"); if(!L.length) return; const t = now();
    L.forEach(cv => { if(!cv.offsetParent && cv._p) return; cv._p = 1; const g = cv.getContext("2d"), w = cv.width; g.clearRect(0, 0, w, w); g.save(); g.translate(w/2, w/2); ballAt(g, BALLS[+cv.dataset.bi], w*0.3, t, 0.35 + t*0.25); g.restore(); }); }
  setInterval(paintThumbs, 60);
  window.TOP = {ART, ballAt, paintThumbs};
})();
