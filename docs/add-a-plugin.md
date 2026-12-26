# Add a plugin

เพิ่มปลั๊กอินใหม่ภายใต้ `plugins/` และลงทะเบียนปลั๊กอินใน `.cursor-plugin/marketplace.json`


## Claude Code

ทำเพิ่มจากขั้นตอนของ Cursor ด้านล่าง หรือทำอย่างเดียวถ้าปลั๊กอินใช้กับ Claude Code เท่านั้น

### C1. Manifest

`plugins/my-new-plugin/.claude-plugin/plugin.json`

```json
{
  "$schema": "https://json.schemastore.org/claude-code-plugin-manifest.json",
  "name": "my-new-plugin",
  "version": "0.1.0",
  "description": "ปลั๊กอินนี้ทำอะไร",
  "author": { "name": "ชื่อผู้เขียน" },
  "network": { "hosts": [] }
}
```

ใส่ `network.hosts` ทุกปลั๊กอิน คือ host ที่ปลั๊กอินเรียกออกไป ถ้าไม่เรียกอะไรใส่ `[]`

### C2. ส่วนประกอบ

| ส่วน | ที่อยู่ | ต่างจาก Cursor |
| --- | --- | --- |
| skills | `skills/<name>/SKILL.md` | เหมือนกัน |
| agents | `agents/*.md` | เหมือนกัน |
| commands | `commands/*.md` | เหมือนกัน |
| hooks | `hooks/hooks.json` | ชื่อ event คนละชุด (Claude: `PreToolUse`, `SessionEnd`) ส่วนของ Cursor เช่น `beforeShellExecution`, `sessionEnd` จะถูกข้าม |
| MCP | `.mcp.json` หรือ `mcpServers` ใน `plugin.json` | Cursor ใช้ `mcp.json` |
| rules | ไม่มี | `.mdc` ใช้ได้เฉพาะ Cursor |

### C3. ลงทะเบียน

เพิ่มใน `.claude-plugin/marketplace.json`:

```json
{ "name": "my-new-plugin", "source": "./plugins/my-new-plugin", "description": "ปลั๊กอินนี้ทำอะไร" }
```

### C4. ตรวจ

ต้องมี `node`, `claude` และ `bun`

```bash
node scripts/validate-claude.mjs
```

สคีมาอยู่ที่ `schema/claude.schema.plugin.json` และ `schema/claude.schema.marketplace.json` คัดลอกมาจาก [SchemaStore](https://www.schemastore.org/)

ก่อนส่งเข้า plugin directory ของ Claude:

```bash
claude plugin validate plugins/my-new-plugin --profile directory
```

---

## Cursor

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