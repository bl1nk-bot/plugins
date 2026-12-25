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

## MCP 3 ตัว

| ชื่อ | หน้าที่ |
| --- | --- |
| `jev` | `jev_choice`, `jev_noul`, `jev_score` |
| `LaunchDarkly` | ติดป้าย และเอาเข้า dataset (ต้อง login) |
| `meter` | `send_turn` ส่ง trace, `list_misses` ค้นข้อที่เคยพลาด |

## การประเมินด้วย jev

หลังเทิร์นที่มีการใช้ tool ข้อความถัดไปของคุณจะแนบคำสะกิดให้เอเจนต์รัน `skill-meter:skill-evaluator` (Haiku) เบื้องหลัง ตัวนี้ตั้งคำถามแล้วเรียก MCP `jev_choice`, `jev_noul`, `jev_score` ผลขึ้นบนแถบ

## LaunchDarkly

ตั้ง `ld_client_id` แล้ว เทิร์นที่คุณกด ✗ จะถูกส่งเป็น trace รวมข้อความที่คุณพิมพ์ ติดป้าย `incorrect` และเข้า dataset ถ้าตั้ง `ld_dataset_id` ไม่ตั้ง `ld_client_id` จะไม่ส่งอะไรออก

ต้อง login MCP `LaunchDarkly` และอนุญาต host `otel.observability.app.launchdarkly.com`
