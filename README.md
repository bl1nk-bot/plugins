# Cursor plugin template

สร้างและเผยแพร่ปลั๊กอิน Marketplace จากที่ repo เพียงแห่งเดียว

มีปลั๊กอินเริ่มต้นให้สองตัว:

- **starter-simple**: มีเฉพาะกฎ (rules) และทักษะ (skills)
- **starter-advanced**: มีกฎ ทักษะ เอเจนต์ (agents) คำสั่ง (commands) ฮุก (hooks) MCP และสคริปต์ (scripts)

## Claude Code

repo นี้เป็น marketplace ของ Claude Code ด้วย ชื่อ `bl1nk-plugins`

```bash
claude plugin marketplace add bl1nk-bot/plugins
```

```bash
claude plugin install skill-meter@bl1nk-plugins
```

ปลั๊กอิน: `agent-compatibility`, `agents-compatibility`, `bl1nk-work`, `diagram-design`, `ethos`, `skill-meter` (`starter-*` เป็นเทมเพลตของ Cursor จึงไม่ได้ลงไว้)

วิธีเพิ่มปลั๊กอิน: พิมพ์ `/add-plugin <ชื่อ>` ใน Claude Code (ขั้นตอนอยู่ที่ `docs/add-a-plugin.md`)

## เริ่มต้นใช้งาน

1. `.cursor-plugin/marketplace.json`: กำหนดค่า `name`, `owner` และ `metadata` ของ marketplace
2. `plugins/*/.cursor-plugin/plugin.json`: กำหนดค่า `name` (ตัวพิมพ์เล็กแบบ kebab-case), `displayName`, `author`, `description`, `keywords`, `license` และ `version`
3. แทนที่กฎ ทักษะ เอเจนต์ คำสั่ง ฮุก สคริปต์ และโลโก้ตัวอย่าง (placeholder) ด้วยของจริง

หากต้องการเพิ่มปลั๊กอินอื่น ดูรายละเอียดได้ที่ `docs/add-a-plugin.md`

## ปลั๊กอินเดี่ยว กับ ปลั๊กอินหลายตัว

เทมเพลตนี้ตั้งค่าเริ่มต้นเป็น **หลายปลั๊กอิน**

หากต้องการ **ปลั๊กอินเดี่ยว** ให้ย้ายเนื้อหาในโฟลเดอร์ปลั๊กอินของคุณไปไว้ที่รากของที่เก็บ คงไฟล์ `.cursor-plugin/plugin.json` ไว้เพียงไฟล์เดียว และลบ `.cursor-plugin/marketplace.json` ออก

## รายการตรวจสอบก่อนส่ง

- ปลั๊กอินแต่ละตัวมีไฟล์ `.cursor-plugin/plugin.json` ที่ถูกต้อง
- ชื่อปลั๊กอินไม่ซ้ำกัน เป็นตัวพิมพ์เล็ก และใช้รูปแบบ kebab-case
- รายการใน `.cursor-plugin/marketplace.json` ชี้ไปยังโฟลเดอร์ปลั๊กอินที่มีอยู่จริง
- มีข้อมูลเมทาดาทา frontmatter ครบในไฟล์กฎ ทักษะ เอเจนต์ และคำสั่ง
- โลโก้ถูกคอมมิตและอ้างอิงด้วยพาธแบบสัมพัทธ์ (relative path)
- คำสั่ง `node scripts/validate-template.mjs` ผ่านการตรวจสอบ
- มีลิงก์ที่เก็บพร้อมสำหรับส่งให้ทีม Cursor (ทาง Slack หรือ `kniparko@anysphere.com`)
