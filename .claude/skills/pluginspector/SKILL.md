---
name: pluginspector
argument-hint: "[repo] [plugin] [--fix]"
description: ใช้เมื่อต้องตรวจว่าปลั๊กอินใน repo นี้ยังผ่านการตรวจ เทสต์ และติดตั้งได้จริง เช่นก่อน commit หรือหลังแก้ manifest, hook, MCP server หรือสกิล
---

# pluginspector: ตรวจและลองติดตั้งปลั๊กอิน

repo นี้ไม่มี server หรือ GUI ให้รัน สิ่งที่ "รันได้" คือการตรวจ เทสต์ และติดตั้งผ่าน marketplace

```bash
bun "${CLAUDE_SKILL_DIR}/../../../tools/pluginspector/cli.ts" $ARGUMENTS
```

ไม่ใส่ argument จะตรวจ repo ที่อยู่ปัจจุบันทั้งหมด `repo` คือ path ของ marketplace repo ใดก็ได้ `plugin` คือชื่อปลั๊กอินเดียวที่จะตรวจ `--fix` คัดลอก license ที่ repo ประกาศไว้แล้วใส่ใน `plugin.json` ที่ยังไม่มี

ต้องมี `bun`, `node` และ `claude` ใน PATH การติดตั้งใช้ `CLAUDE_CONFIG_DIR` ชั่วคราวและลบทิ้งเมื่อจบ จึงไม่แตะปลั๊กอินที่ติดตั้งอยู่

ผ่านเมื่อบรรทัดสุดท้ายเป็น `0 error`

| ระดับ | สี | หมายถึง |
| --- | --- | --- |
| `ERROR` | แดง | ข้อบังคับ: โหลด เทสต์ หรือติดตั้งไม่ผ่าน พิมพ์ output ท้าย 20 บรรทัดให้ |
| `WARN` | เหลือง | ข้อกำหนด: ชื่อ การลงทะเบียน คำเตือนของ validator |
| `NOTE` | น้ำเงิน | คำแนะนำ: README, คำเตือนของ plugin directory, ส่วนที่ไม่ได้ตรวจ |

มีแค่ `ERROR` ที่ทำให้ exit ไม่เป็น 0 ตั้ง `NO_COLOR` เพื่อปิดสี

การตรวจ**รันโค้ดของ repo นั้นจริง** (เทสต์และ MCP server) ใช้กับ repo ที่เชื่อถือเท่านั้น

## สิ่งที่ไม่ได้ตรวจ

- MCP server ต่อกับบริการจริงได้ไหม (ต้องใช้ key, login และ host ที่เปิดแล้ว) server แบบ stdio เช็กแค่ว่าเปิดได้และตอบรายการ tool ส่วนแบบ remote ข้าม
- hook และแถบของ `skill-meter` ในเซสชันโต้ตอบจริง

ถ้าจะบอกว่าสองข้อนี้ใช้ได้ ต้องลองในเซสชันจริง
