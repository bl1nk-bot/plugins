# skill-meter

แถบเหนือช่องพิมพ์ของ Claude Code: สกิลที่ใช้ จำนวนครั้ง โทเคนโดยประมาณ ปุ่ม ✓ ✗ ให้คุณตัดสิน และ jev ประเมินว่าสกิล/tool ที่เรียกเหมาะกับคำสั่งไหม

## ติดตั้ง

```bash
claude plugin marketplace add <path ของ repo นี้>
claude plugin install skill-meter@bl1nk-plugins
```

คำสั่ง: `/skill-mark`, `/skill-board`

## ต้องมี

- `node` 22.24 ขึ้นไป
- jev: `NEON_AI_GATEWAY_BASE_URL` + `NEON_AI_GATEWAY_TOKEN` หรือ `JEV_API_KEY` (ตั้งในหน้าตั้งค่าปลั๊กอินได้)

## ยังไม่มี

ส่งผลเข้า LaunchDarkly (trace, ป้าย, dataset)
