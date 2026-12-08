# Pota Yıldızı — kullanılan ücretsiz asetler

Hepsi ticari kullanıma açık lisanslarla dağıtılıyor. Lisans metinleri `licenses/` klasöründe.

| Klasör | İçerik | Kaynak | Lisans |
|---|---|---|---|
| `ui/` | Paneller, butonlar, etiketler, çubuklar, yıldızlar, onay kutuları (oyunun renklerine göre yeniden boyandı) | Kenney UI Pack 2.0 — kenney.nl/assets/ui-pack | CC0 (kamu malı) |
| `ic/` | Beyaz simgeler (ayar, artı, ses, ileri sar) | Kenney Game Icons — kenney.nl/assets/game-icons | CC0 (kamu malı) |
| `em/` | 3D ikonlar (top, ayakkabı, kupa, para, maskotlar…) 160 piksele küçültüldü | Microsoft Fluent Emoji — github.com/microsoft/fluentui-emoji | MIT |
| `fonts/` | Baloo 2 (değişken ağırlık, Türkçe destekli) | Google Fonts — Ek Type | SIL Open Font License 1.1 |
| `sfx/` | 19 ses: file, çember, pota tahtası, top sekmesi (3), smaç, blok, pas, ayakkabı, düdük, korna, tezahürat (2), seyirci, salon uğultusu, para, seviye, yağmur (rain.mp3, 8 Aralık 2026, 18 sn dikişsiz döngü) | ElevenLabs Sound Effects v3 ile üretildi (kendi hesabından) | ElevenLabs kullanım koşulları: ücretli planda ticari kullanım hakkı var |

Notlar:
- `ui/` görselleri `tools/build_assets.py` ile Kenney'nin vektör dosyalarından üretilir (renk takımları dosyanın başında).
- Fluent Emoji MIT lisansı, telif bildirimi ile lisans metninin dağıtımda yer almasını ister; `licenses/FluentEmoji-MIT.txt` bu yüzden pakette kalmalı.
- Sesler ElevenLabs hesabındaki "Basketball game sound effects" akışında duruyor; her sesin ikinci denemesi de orada. Beğenmediğin bir ses oradan yeniden üretilip `sfx/` içindeki aynı adlı dosyanın yerine konabilir.
- Ses dosyası yüklenemezse oyun kodla üretilen yedek sesi çalar; kilitlenmez.
- Oyun içinde: Ayarlar → Emeği geçenler, Ayarlar → Sesleri dene.
