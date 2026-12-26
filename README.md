# กะลาแลนด์ (Kalaland)

เว็บเกมจำลองชีวิต เส้นสาย ธุรกิจ และเหตุการณ์เหนือความคาดหมาย — พร้อมระบบ **Admin Dashboard แนวนอน** และ **ระบบควบคุมการสุ่ม Event 7 รูปแบบ**

- **หน้าเกม (GitHub Pages)**: `https://nongdeaw18.github.io/kalaland/`
- **แดชบอร์ดแอดมิน**: `https://nongdeaw18.github.io/kalaland/admin.html`

## โครงสร้างหลัก
- `index.html` — ตัวเกมหลัก (ทำงานแบบ Static 100% บันทึกเซฟผ่าน `localStorage` ไม่ต้องใช้ Backend)
- `admin.html` — แดชบอร์ดจัดการข้อมูลเกมแนวนอน 4 คอลัมน์ + Live Preview:
  - อาชีพ & NPC (Bubble) 89 อาชีพ Lv.1–5
  - Event พิเศษ (ดี / ไม่ดี / เหนือความคาดหมาย) 125 อีเวนต์ + พื้นหลังสุ่มกลุ่ม `Gemini*` ก่อน
  - **`🎛️ ควบคุมการสุ่ม Event`**: 7 วิธีสุ่ม + 3 Template (`ง่าย` / `ปานกลาง Hybrid` / `ยาก`) + รอบสับลำดับอัตโนมัติ (5 นาที) + จำลองคิว 10 Event
  - ไอเทมเสริม 30 ชิ้น & ของแต่งกิจการ 10 ชิ้น (ตีบวกสูงสุด +5 + Add Integrity)
  - ชุดตัวละคร & แฟชั่น (ชาย/หญิง) และหน้า **`🪪 เลือกตัวละคร`** (แก้ไขไอคอน/ชื่อ/สถานะเริ่มต้นได้ครบ)
- `data/` — ฐานข้อมูล JSON (`tracks.json`, `careers.json`, `events.json`, `event-director.json`, `items.json`, `business_upgrades.json`, `identities.json`, `character-packs.json`, `npc-names.json`, `assets-manifest.json`)
- `server.js` / `start-local.cmd` — เซิร์ฟเวอร์ทดสอบในเครื่องแบบรวดเร็ว (HTTP/1.1)

## วิธีรันทดสอบในเครื่อง
ดับเบิลคลิก `start-local.cmd` หรือรัน:
```bash
node server.js 8082 .
```
แล้วเปิด `http://127.0.0.1:8082/` (ตัวเกม) หรือ `http://127.0.0.1:8082/admin.html` (แอดมิน)

## ขั้นตอนเสริม: เชื่อมต่อ Firebase (ไม่บังคับ)
ค่าเริ่มต้นของโปรเจกต์ **ไม่ได้เชื่อมต่อ Firebase** เพื่อให้เล่นได้ทันทีบน GitHub Pages โดยไม่มีข้อผิดพลาด
หากต้องการเพิ่มระบบ Cloud Save / Online Leaderboard ภายหลัง:
1. สร้างโปรเจกต์ใน Firebase Console และเปิด Realtime Database / Authentication
2. กรอก `apiKey`, `databaseURL` และ `accountsURL` ในไฟล์ `js/firebase-config.js`
3. คอมมิตและพุชขึ้น GitHub อีกครั้ง
