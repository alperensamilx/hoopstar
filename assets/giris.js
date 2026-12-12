/* NSB · Giriş ve kayıt ekranları (12 Ara 2026; kullanıcı: "kayıt sahnesini de güncelleyelim, ilk girişi de, hikâyeyi de")
   · Giriş: spot ışıklı boş zemin yerine canlı mahalle sahası (gün batımı); oyuncun topla sahada durur, logo gökyüzünün üstünde.
   · Kayıt: kahverengi kart yerine Kariyer ekranındaki oyuncu paneli (boydan çizim, yetenek kutuları); alanlar köşeli beyaz panelde.
   Kural ve veri değiştirmez; oyunun kendi alanlarını ve düğmelerini taşır, boyar. arayuz.js'ten sonra yüklenir. */
(() => {
  "use strict";
  if(window.GZ || typeof renderTitle !== "function") return;
  const $i = id => document.getElementById(id);
  const TIER = { bronz: "#b8733f", gumus: "#7f8cab", altin: "#d99a12", platin: "#2f9d98", efsane: "#e0452a", elmas: "#6a5cff" };
  const pn = (img, a, b, c) => `border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:${a}px ${b}px ${c}px;border-image:url(assets/ui/${img}.png) 40 40 56 fill/${a}px ${b}px ${c}px stretch`;
  const W = pn("pn-white", 12, 12, 17);
  const INK = "#1b2550", INK2 = "#5b678f";
  document.head.insertAdjacentHTML("beforeend", `<style id="gzCss">
  /* ---- giriş ---- */
  #title.gz{background:linear-gradient(180deg,var(--gz-sky0,#241a44) 0,var(--gz-sky,#5b3a6b) var(--gz-top,150px),var(--gz-gr,#191b27) var(--gz-bot,520px),#11121b 100%)}
  #title.gz .spot,#title.gz .floor,#title.gz .dust{display:none!important}
  #title.gz .hero{visibility:hidden!important;flex:1 1 0;max-height:none;min-height:120px;margin:0}
  #title.gz .gz-scene{position:absolute;left:0;width:100%;z-index:0;display:block;
    -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 56px,#000 calc(100% - 30px),transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 56px,#000 calc(100% - 30px),transparent 100%)}
  #title.gz .logo,#title.gz .title-actions,#title.gz .title-top{position:relative;z-index:2}
  #title.gz .title-top{position:absolute}
  #title.gz .logo{filter:drop-shadow(0 6px 14px rgba(10,6,30,.45))}
  /* ---- kayıt ---- */
  #create.gz .pcard{display:none}
  #create.gz .gz-hero{${W};color:${INK};font-family:var(--ui);display:grid;grid-template-columns:104px 1fr;gap:0 12px;padding:1px 0 0}
  #create.gz .gz-stage{position:relative;height:118px;background:linear-gradient(180deg,#f7a35c 0,#e8746a 34%,#7a4b86 62%,#4b4a55 62%,#3a3a44);box-shadow:0 0 0 2px ${INK};overflow:hidden}
  #create.gz .gz-stage::before{content:"";position:absolute;left:0;right:0;top:38%;height:24%;background:repeating-linear-gradient(90deg,rgba(40,24,70,.55) 0 9px,rgba(40,24,70,.3) 9px 13px,rgba(40,24,70,.62) 13px 24px,transparent 24px 27px)}
  #create.gz .gz-stage canvas{position:absolute;left:50%;bottom:-3px;height:128px;width:auto;transform:translateX(-50%)}
  #create.gz .gz-no{position:absolute;left:4px;top:3px;font:800 italic 19px/1 var(--display);color:rgba(255,255,255,.75);text-shadow:0 2px 0 rgba(0,0,0,.3)}
  #create.gz .gz-id{min-width:0;display:flex;flex-direction:column}
  #create.gz .gz-top{display:flex;align-items:flex-start;gap:8px}
  #create.gz .gz-ovr{flex:none;width:60px;padding:3px 0 5px;text-align:center;color:#fff;background:var(--tc);box-shadow:0 0 0 2px ${INK},0 4px 0 ${INK},inset 0 3px 0 rgba(255,255,255,.3)}
  #create.gz .gz-ovr b{display:block;font:800 italic 38px/.95 var(--display);text-shadow:0 3px 0 rgba(0,0,0,.25)}
  #create.gz .gz-ovr small{display:block;font:800 9.5px/1 var(--display);letter-spacing:1.6px}
  #create.gz .gz-tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
  #create.gz .gz-tags span{font:800 italic 12.5px/1 var(--display);letter-spacing:.8px;padding:4px 7px 3px;background:${INK};color:#fff;white-space:nowrap;border-radius:0;box-shadow:none}
  #create.gz .gz-tags span.tier{background:var(--tc)}
  #create.gz .gz-tags img{width:14px!important;height:14px!important;vertical-align:-3px!important;margin-right:3px}
  #create.gz .gz-name{display:block;margin-top:auto;padding-top:6px;font:800 italic 24px/1 var(--display);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #create.gz .gz-team{display:flex;align-items:center;gap:5px;margin-top:3px;font-weight:700;font-size:12.5px;color:${INK2}}
  #create.gz .gz-team svg{width:20px;height:auto;flex:none}
  #create.gz .gz-attrs{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:9px}
  #create.gz .gz-attrs div{padding:4px 5px 5px;background:${INK};color:#fff;text-align:center}
  #create.gz .gz-attrs b{display:block;font:800 21px/1 var(--display)}
  #create.gz .gz-attrs small{display:block;font:800 10px/1.2 var(--display);letter-spacing:1.1px;color:#aebcf2}
  #create.gz .gz-attrs i{display:block;height:5px;margin-top:4px;background:#0d1330;position:relative}
  #create.gz .gz-attrs i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--v);background:linear-gradient(180deg,#ffd95e,#f0a400)}
  #create.gz .gz-form{${W};color:${INK};margin-top:8px;padding:0 1px 2px}
  #create.gz .gz-form>.frow:first-child .field{margin-top:0}
  #create.gz .field label{color:${INK2}}
  #create.gz .inrow input{border-radius:0;color:${INK};background:#fff;box-shadow:inset 0 0 0 2px ${INK},inset 0 5px 0 rgba(27,37,80,.08)}
  #create.gz .inrow input:focus{box-shadow:inset 0 0 0 3px #f07b1d}
  #create.gz .stepper button{border-radius:0;color:#fff;background:${INK};box-shadow:inset 0 3px 0 rgba(255,255,255,.18),0 3px 0 #0d1330}
  #create.gz .stepper b{color:${INK}}
  #create.gz .selw{border-radius:0;background:#fff;box-shadow:inset 0 0 0 2px ${INK},inset 0 5px 0 rgba(27,37,80,.08)}
  #create.gz .selw::after{border-color:${INK}}
  #create.gz .selw select{color:${INK}}
  #create.gz .selw:focus-within{box-shadow:inset 0 0 0 3px #f07b1d}
  #create.gz .swatches button{border-radius:0;box-shadow:0 0 0 2px ${INK},inset 0 -4px 0 rgba(0,0,0,.18)}
  #create.gz .swatches button.on{box-shadow:0 0 0 2px #fff,0 0 0 5px #f07b1d,inset 0 -4px 0 rgba(0,0,0,.18)}
  #create.gz .styles button{border-radius:0;color:${INK};background:#eef1fb;box-shadow:inset 0 0 0 2px #c3cbe6,0 3px 0 #c3cbe6}
  #create.gz .styles button.on{color:#fff;background:linear-gradient(180deg,#ff9a3d,#ea6a10);box-shadow:inset 0 0 0 2px #a84300,inset 0 5px 0 rgba(255,255,255,.28),0 3px 0 #a84300}
  #create.gz .styles small{color:${INK2}} #create.gz .styles button.on small{color:#fff3e4}
  #create.gz .styles button.on b{text-shadow:0 2px 0 rgba(0,0,0,.2)}

  /* 12 Ara 2026 (kullanıcı: üç örnekten "B olsun"): gece arenası. Koyu paneller, neon vurgular. */
  #create.gz .gz-hero,#create.gz .gz-form{border-image-source:url(assets/ui/pn-navy.png)!important;color:#fff!important}
  #create.gz .gz-team,#create.gz .field label,#create.gz .styles small{color:#aebcf2!important}
  #create.gz .gz-stage{background:radial-gradient(ellipse 70% 90% at 50% 0,rgba(45,226,230,.55),rgba(45,226,230,0) 62%),linear-gradient(180deg,#0a0f2c 0,#131a4a 66%,#3a2a66 66%,#241a44 100%);box-shadow:0 0 0 2px #2de2e6,0 0 14px rgba(45,226,230,.55)}
  #create.gz .gz-stage::before{display:none}
  #create.gz .gz-ovr{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  #create.gz .gz-name{color:#fff;text-shadow:0 0 12px rgba(45,226,230,.75)}
  #create.gz .gz-tags span{background:#0d1330;box-shadow:inset 0 0 0 1.5px #2de2e6}
  #create.gz .gz-attrs div{background:#0d1330;box-shadow:inset 0 -3px 0 var(--c)}
  #create.gz .gz-attrs div:nth-child(1){--c:#f0641e}#create.gz .gz-attrs div:nth-child(2){--c:#7b4be0}#create.gz .gz-attrs div:nth-child(3){--c:#2f86e6}#create.gz .gz-attrs div:nth-child(4){--c:#1f9d63}#create.gz .gz-attrs div:nth-child(5){--c:#e0a10c}
  #create.gz .gz-attrs b{color:var(--c);filter:brightness(1.5)} #create.gz .gz-attrs i{display:none}
  #create.gz .inrow input,#create.gz .selw{background:#0d1330;color:#fff;box-shadow:inset 0 0 0 2px #2de2e6}
  #create.gz .inrow input:focus,#create.gz .selw:focus-within{box-shadow:inset 0 0 0 3px #ff8a1a}
  #create.gz .selw select{color:#fff} #create.gz .selw::after{border-color:#fff}
  #create.gz .stepper button{background:#0d1330;box-shadow:inset 0 0 0 2px #2de2e6} #create.gz .stepper b{color:#fff}
  #create.gz .swatches button{box-shadow:0 0 0 2px #3a4680} #create.gz .swatches button.on{box-shadow:0 0 0 2px #0d1330,0 0 0 5px #2de2e6,0 0 14px 4px rgba(45,226,230,.6)}
  #create.gz .styles button{background:#0d1330;color:#fff;box-shadow:inset 0 0 0 2px #3a4680}
  #create.gz .styles button.on{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:inset 0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  #create.gz .styles button.on small{color:#fff3e4!important}
  </style>`);

  /* ---------- giriş: canlı saha ---------- */
  let dummy = null, raf = 0, lastT = 0, sampled = false;
  const hex = d => "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("");
  const dark = (d, k) => [d[0], d[1], d[2]].map(v => Math.round(v*k));
  function scene(){ const t = $i("title"); let c = t.querySelector(".gz-scene"); if(!c){ c = document.createElement("canvas"); c.className = "gz-scene"; t.insertBefore(c, t.firstChild); } return c; }
  function fit(){
    const t = $i("title"), a = $i("titleActions"), c = scene(); if(!t.clientHeight || !a) return null;
    const top = Math.round(Math.min(170, t.clientHeight*0.2)), bot = a.offsetTop - 2, h = Math.max(120, bot - top), w = t.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.style.top = top + "px"; c.style.height = h + "px";
    const cw = Math.round(w*dpr), ch = Math.round(h*dpr); if(c.width !== cw || c.height !== ch){ c.width = cw; c.height = ch; sampled = false; }
    t.style.setProperty("--gz-top", (top + 50) + "px"); t.style.setProperty("--gz-bot", (bot - 6) + "px");
    return { c, range: Math.max(405, 300*h/w) };
  }
  function draw(dt){
    const f = fit(); if(!f || typeof scenePreview !== "function") return;
    const had = S;
    try {
      if(!had){ dummy = dummy || newCareer({ name: "", num: 4, skin: SKINS[2], style: "sutor", nation: "Türkiye", lgNat: "Türkiye" }); S = dummy; }
      scenePreview(f.c, { v: 0, hour: 17.2, tod: "evening", wx: "clear", y0: 600 - f.range, dt });
    } catch(e){ console.error("[giris] sahne", e); }
    finally { if(!had) S = null; }
    if(!sampled){ try { const g = f.c.getContext("2d"), a = g.getImageData(f.c.width >> 1, 3, 1, 1).data, b = g.getImageData(8, f.c.height - 4, 1, 1).data, t = $i("title");
      t.style.setProperty("--gz-sky", hex(a)); t.style.setProperty("--gz-sky0", hex(dark(a, .5))); t.style.setProperty("--gz-gr", hex(dark(b, .42))); sampled = true; } catch(_){} }
  }
  function loop(ts){
    raf = 0; const t = $i("title"); if(!t || !t.classList.contains("on") || !t.classList.contains("gz")) return;
    if(!document.hidden && ts - lastT > 30){ const dt = Math.min(0.1, (ts - lastT)/1000 || 1/60); lastT = ts; draw(dt); }
    raf = requestAnimationFrame(loop);
  }
  function startTitle(){ const t = $i("title"); if(!t) return; t.classList.add("gz"); const old = t.querySelector(".gz-scene"); if(old && old._pm) old._pm = null;   // kariyer değiştiyse forma renkleri yenilensin
    sampled = false; draw(1/60); if(!raf) raf = requestAnimationFrame(loop); }
  const rT = window.renderTitle;
  window.renderTitle = function(){ const r = rT.apply(this, arguments); try { startTitle(); } catch(e){ console.error("[giris]", e); } return r; };
  const sh = window.show;
  if(typeof sh === "function") window.show = function(id){ const r = sh.apply(this, arguments); if(id === "title"){ try { startTitle(); } catch(e){ console.error("[giris]", e); } } return r; };
  window.addEventListener("resize", () => { if(document.querySelector("#title.on.gz")) draw(1/60); });

  /* ---------- kayıt: oyuncu paneli ve beyaz form ---------- */
  function wrapForm(){
    const cr = $i("create"), ct = cr && cr.querySelector(".content"); if(!ct || ct.querySelector(".gz-form")) return;
    cr.classList.add("gz");
    const f = document.createElement("div"); f.className = "gz-form";
    [...ct.children].forEach(n => { if(n.id !== "cPreview") f.appendChild(n); });
    ct.appendChild(f);
  }
  function paintCreate(){
    wrapForm();
    const pv = $i("cPreview"), pc = pv && pv.querySelector(".pcard"); if(!pc || pv.querySelector(".gz-hero")) return;
    const q = s => pc.querySelector(s), tx = s => (q(s) ? q(s).textContent.trim() : "");
    const tier = pc.dataset.tier || "bronz", tags = q(".pc-tags") ? q(".pc-tags").innerHTML : "", team = q(".pc-name small") ? q(".pc-name small").innerHTML : "";
    const attrs = [...pc.querySelectorAll(".pc-attrs div")].map(d => { const n = d.querySelector("b").textContent, l = d.querySelector("small").textContent;
      return `<div><small>${l}</small><b>${n}</b><i style="--v:${Math.max(3, Math.min(100, parseFloat(n) || 0))}%"></i></div>`; }).join("");
    const h = document.createElement("section"); h.className = "gz-hero"; h.style.setProperty("--tc", TIER[tier] || TIER.bronz);
    h.innerHTML = `<div class="gz-stage"><canvas width="300" height="330"></canvas><i class="gz-no">#${C.num}</i></div>
      <div class="gz-id"><div class="gz-top"><div class="gz-ovr"><b>${tx(".ovr")}</b><small>${tx(".pc-left > small")}</small></div><div class="gz-tags">${tags}</div></div>
        <b class="gz-name">${tx(".pc-name b")}</b><small class="gz-team">${team}</small></div>
      <div class="gz-attrs">${attrs}</div>`;
    pv.appendChild(h);
    const cv = h.querySelector("canvas"), g = cv.getContext("2d"), old = ctx, edit = createMode === "edit" && S;
    const col = edit ? teamColors(S.team) : ["#ff7a1a", "#1b2550"];
    ctx = g; try { g.setTransform(2.4, 0, 0, 2.4, 0, 0); drawPerson(62.5, 124, col[0], C.skin, "pose", String(C.num), col[1], edit ? S.acc : null); }
    catch(e){ console.error("[giris] önizleme", e); } finally { ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  const rC = window.renderCreate;
  if(typeof rC === "function") window.renderCreate = function(){ const r = rC.apply(this, arguments); try { paintCreate(); } catch(e){ console.error("[giris] kayıt", e); } return r; };

  window.GZ = { v: 1, startTitle, paintCreate };
  try { if(document.querySelector("#title.on")) startTitle(); } catch(e){ console.error("[giris]", e); }
})();
