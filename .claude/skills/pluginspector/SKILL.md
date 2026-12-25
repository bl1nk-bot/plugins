---
name: pluginspector
argument-hint: "[repo] [plugin]"
description: ใช้เมื่อต้องตรวจว่าปลั๊กอินใน repo นี้ยังผ่านการตรวจ เทสต์ และติดตั้งได้จริง เช่นก่อน commit หรือหลังแก้ manifest, hook, MCP server หรือสกิล
---

# pluginspector: ตรวจและลองติดตั้งปลั๊กอิน

repo นี้ไม่มี server หรือ GUI ให้รัน สิ่งที่ "รันได้" คือการตรวจ เทสต์ และติดตั้งผ่าน marketplace

```bash
bash "${CLAUDE_SKILL_DIR}/smoke.sh" $ARGUMENTS
```

ไม่ใส่ argument จะตรวจ repo ของสกิลนี้ทั้งหมด `repo` คือ path ของ marketplace repo ใดก็ได้ `plugin` คือชื่อปลั๊กอินเดียวที่จะตรวจ

ต้องมี `node` และ `claude` ใน PATH การติดตั้งใช้ `CLAUDE_CONFIG_DIR` ชั่วคราวและลบทิ้งเมื่อจบ จึงไม่แตะปลั๊กอินที่ติดตั้งอยู่

ผ่านเมื่อบรรทัดสุดท้ายเป็น `0 failed` ข้อที่ `FAIL` จะพิมพ์ output ท้าย 20 บรรทัดให้

การตรวจ**รันโค้ดของ repo นั้นจริง** (เทสต์และ MCP server) ใช้กับ repo ที่เชื่อถือเท่านั้น

## สิ่งที่ไม่ได้ตรวจ

- MCP server ต่อกับบริการจริงได้ไหม (ต้องใช้ key, login และ host ที่เปิดแล้ว) server แบบ stdio เช็กแค่ว่าเปิดได้และตอบรายการ tool ส่วนแบบ remote ข้าม
- hook และแถบของ `skill-meter` ในเซสชันโต้ตอบจริง

ถ้าจะบอกว่าสองข้อนี้ใช้ได้ ต้องลองในเซสชันจริง
