---
description: เพิ่มปลั๊กอินใหม่ใน repo นี้และลงทะเบียนใน marketplace
argument-hint: "<plugin-name>"
---

เพิ่มปลั๊กอินชื่อ `$ARGUMENTS` ตามขั้นตอนใน @docs/add-a-plugin.md

- ถ้าไม่มีชื่อ หรือยังไม่รู้ว่าปลั๊กอินทำอะไร ให้ถามก่อนสร้างไฟล์
- ชื่อต้องเป็น kebab-case และยังไม่มีใน `plugins/`
- สร้างเฉพาะส่วนประกอบที่ปลั๊กอินใช้จริง
- ส่วน Cursor ทำเมื่อผู้ใช้ต้องการให้ใช้กับ Cursor
- จบด้วย `bash .claude/skills/pluginspector/smoke.sh . $ARGUMENTS` และรายงานผล
