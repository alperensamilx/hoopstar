/* NSB · Hediye bağlantısı (12 Ara 2026; kullanıcı: "3m altın 1m elmas da olsun webde de").
   Kayıt cihazda durduğu için dışarıdan verilemez: adresin sonuna ?hediye=KOD yazılınca o cihazdaki kayda bir kez uygulanır. */
(() => {
  "use strict";
  const CODES = { "K7M3Q9XA": { money: 3000000, gems: 1000000 } };
  const MSG = "nsb_hediye_msg", say = t => { try { sessionStorage.setItem(MSG, t); } catch(e){} };
  const show = () => { let t = null; try { t = sessionStorage.getItem(MSG); sessionStorage.removeItem(MSG); } catch(e){} if(!t) return;
    const d = document.createElement("div"); d.textContent = t;
    d.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;max-width:86vw;padding:10px 16px;background:#fff;color:#141b3c;border:3px solid #141b3c;box-shadow:0 4px 0 #141b3c;font:800 15px/1.3 system-ui,sans-serif;text-align:center";
    document.body.appendChild(d); setTimeout(() => d.remove(), 5000); };
  show();
  const q = new URLSearchParams(location.search), code = q.get("hediye"); if(!code) return;
  const clean = () => { q.delete("hediye"); const s = q.toString(); location.replace(location.pathname + (s ? "?" + s : "")); };
  const g = CODES[code], KEY = "potaYildizi_v1", FLAG = "nsb_hediye_" + code;
  try {
    if(!g) return clean();
    /* 12 Ara 2026 (kullanıcı: "elmas ve altın yüklenmemiş hâlâ web'e"): hediye bir kez alındıktan sonra yeni kariyer başlatılınca bağlantı "zaten alındı" deyip
       hiçbir şey vermiyordu. Hediye bakiyeyi yalnızca tavana tamamladığı için (üstüne eklemez) tekrar kullanılabilir; "zaten alındı" engeli kalktı. */
    const raw = localStorage.getItem(KEY); if(!raw){ say("Önce bir kariyer başlat, sonra bu bağlantıyı yeniden aç."); return clean(); }
    const s = JSON.parse(raw); if((s.money || 0) >= g.money && (s.gems || 0) >= g.gems){ say("Altının ve elmasın zaten dolu."); return clean(); }
    s.money = Math.max(s.money || 0, g.money); s.gems = Math.max(s.gems || 0, g.gems);
    localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(FLAG, "1");
    say("Hediye eklendi: 3.000.000 altın ve 1.000.000 elmas."); clean();
  } catch(e){ say("Hediye eklenemedi."); show(); }
})();
