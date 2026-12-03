# Add a plugin

เพิ่มปลั๊กอินใหม่ภายใต้ `plugins/` และลงทะเบียนปลั๊กอินใน `.cursor-plugin/marketplace.json`

## 1. Create plugin directory

สร้างโฟลเดอร์ใหม่:

```text
plugins/my-new-plugin/
```

เพิ่มไฟล์ manifest ที่จำเป็น:

```text
plugins/my-new-plugin/.cursor-plugin/plugin.json
```

ตัวอย่างไฟล์ manifest:

```json
{
  "name": "my-new-plugin",
  "displayName": "My New Plugin",
  "version": "0.1.0",
  "description": "Describe what this plugin does",
  "author": {
    "name": "Your Org"
  },
  "logo": "assets/logo.svg"
}
```

## 2. Add plugin components

เพิ่มเฉพาะองค์ประกอบที่จำเป็น:

- `rules/` ที่มีไฟล์ `.mdc` (ต้องมี YAML frontmatter)
- `skills/<skill-name>/SKILL.md` (ต้องมี YAML frontmatter)
- `agents/*.md` (ต้องมี YAML frontmatter)
- `commands/*.(md|mdc|markdown|txt)` (แนะนำให้มี frontmatter)
- `hooks/hooks.json` และ `scripts/*` สำหรับ hooks อัตโนมัติ
- `mcp.json` สำหรับกำหนดเซิร์ฟเวอร์ MCP
- `assets/logo.svg` สำหรับแสดงใน marketplace

## 3. Register in marketplace manifest

แก้ไข `.cursor-plugin/marketplace.json` แล้วเพิ่มรายการใหม่ต่อท้าย:

```json
{
  "name": "my-new-plugin",
  "source": "./plugins/my-new-plugin",
  "description": "Describe your plugin"
}
```

`source` คือพาธสัมพัทธ์จาก root ของ repository ไปยังโฟลเดอร์ปลั๊กอิน

## 4. Validate

```bash
node scripts/validate-template.mjs
```

แก้ไขข้อผิดพลาดทั้งหมดที่รายงานก่อน commit

## 5. Common pitfalls

- ชื่อ `name` ของปลั๊กอินไม่ได้อยู่ในรูปแบบ kebab-case
- พาธ `source` ในไฟล์ manifest ของ marketplace ไม่ตรงกับชื่อโฟลเดอร์
- ไม่มีไฟล์ `.cursor-plugin/plugin.json` ในโฟลเดอร์ปลั๊กอิน
- ไม่มี frontmatter keys (`name`, `description`) ใน skills, agents หรือ commands
- ไฟล์ rule ไม่มี frontmatter `description`
- ใช้ชื่อไฟล์อื่นที่ไม่ใช่ `mcp.json` สำหรับกำหนดเซิร์ฟเวอร์ MCP
- พาธสัมพัทธ์ของ `logo`, `hooks` หรือ `mcpServers` ในไฟล์ manifest ไม่ถูกต้อง