# agents-compatibility

ชุด Agent สำหรับตรวจสอบ repository ในมุมต่าง ๆ โดยแยกหน้าที่และคะแนนของแต่ละการตรวจสอบออกจากกัน

## Agent ที่มีให้

- `compatibility-scan-review`: เรียกใช้ `agent-compatibility` CLI และรายงานคะแนน Compatibility แบบ deterministic ตามผลจริง
- `docs-reliability-review`: ทดลองทำตามเอกสารตั้งค่าและเรียกใช้งาน แล้วประเมินความน่าเชื่อถือของเอกสาร
- `startup-review`: ทดลองเตรียมสภาพแวดล้อมและเริ่ม repository แบบ cold start พร้อมรายงานอุปสรรคที่พบ
- `validation-review`: ตรวจและทดลองกระบวนการตรวจสอบการเปลี่ยนแปลงขนาดเล็ก เช่น test, lint, check และ typecheck

ไฟล์ prompt อยู่ใน `agents/` แต่ละไฟล์ระบุเงื่อนไขการเรียกใช้ ขั้นตอน และรูปแบบผลลัพธ์ของตนเอง โปรดใช้ Agent เฉพาะด้านตามคำถาม และอย่ารวมคะแนนคนละประเภทเข้าด้วยกัน
