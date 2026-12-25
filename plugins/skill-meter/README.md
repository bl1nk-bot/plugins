# skill-meter

แถบเหนือช่องพิมพ์ของ Claude Code: สกิลที่ใช้ จำนวนครั้ง โทเคนโดยประมาณ ปุ่ม ✓ ✗ ให้คุณตัดสิน และ jev ประเมินว่าสกิล/tool ที่เรียกเหมาะกับคำสั่งไหม

## ติดตั้ง

```bash
claude plugin marketplace add bl1nk-bot/plugins
claude plugin install skill-meter@bl1nk-plugins
```

ตั้งค่า (ไม่บังคับ) ใส่ตอนติดตั้งด้วย `--config ชื่อ=ค่า` หรือสั่งใน Claude Code ว่า `/plugin configure skill-meter@bl1nk-plugins`

ใส่ค่าเป็นตัวแปรก็ได้ (`JEV_API_KEY`, `JEV_PROVIDER`, `JEV_BASE_URL`, `JEV_MODEL`, `LD_PROJECT`) หรือแก้ `env` ใน `.mcp.json` ถ้าขาด tool จะตอบ error บอกเอเจนต์ให้ถามคุณ

| ชื่อ | ใช้ทำอะไร |
| --- | --- |
| `provider`, `api_key`, `base_url`, `model` | ผู้ให้บริการ `jev` |
| `ld_project`, `ld_environment`, `ld_dataset_id` | ส่งเทิร์นที่กด ✗ เข้า LaunchDarkly

คำสั่ง: `/skill-mark`, `/skill-board`

## ต้องมี

- `node` 22.24 ขึ้นไป
- jev: `NEON_AI_GATEWAY_BASE_URL` + `NEON_AI_GATEWAY_TOKEN` หรือ `JEV_API_KEY` (ตั้งในหน้าตั้งค่าปลั๊กอินได้)

## MCP 3 ตัว

| ชื่อ | หน้าที่ |
| --- | --- |
| `jev` | `jev_choice`, `jev_noul`, `jev_score` |
| `LaunchDarkly` | ติดป้าย และเอาเข้า dataset (ต้อง login) |
| `meter` | `send_turn` ส่ง trace, `list_misses` ค้นข้อที่เคยพลาด, `show_board` แสดงเป็นบอร์ด (ในแอปที่รองรับ MCP Apps) |

## การประเมินด้วย jev

หลังเทิร์นที่มีการใช้ tool ข้อความถัดไปของคุณจะแนบคำสะกิดให้เอเจนต์รัน `skill-meter:skill-evaluator` (Haiku) เบื้องหลัง ปลั๊กอินใส่ข้อมูลเทิร์นให้จากที่บันทึกไว้ (เอเจนต์หลักไม่ได้เล่าเอง) และถามคำถามประจำเรื่อง tool เหมาะไหมเอง ส่วน evaluator ตั้งคำถามเฉพาะเรื่องแล้วให้เหตุผล (`jev` ไม่ให้เหตุผลเอง) ผลกับเหตุผลขึ้นบนแถบ

## LaunchDarkly

login MCP `LaunchDarkly` แล้วตั้ง `ld_project` เทิร์นที่คุณกด ✗ จะถูกส่งเป็น trace รวมข้อความที่คุณพิมพ์ ติดป้าย `incorrect` และเข้า dataset `skill-meter misses` ไม่ตั้ง `ld_project` จะไม่ส่งอะไรออก

ไม่ต้องใส่ key หรือ ID ปลั๊กอินอ่านจากบัญชีที่ login

ถ้าตั้ง `ld_project` evaluator จะอ่านคำสั่งจาก config `skill-meter-evaluator` ซึ่งอยู่ใน graph `skill-meter` ปลั๊กอินสร้าง config, graph และ dataset ให้เองถ้ายังไม่มี (สกิล `skill-meter:graph` ให้เอเจนต์ตรวจหรือแก้ตามคำสั่ง)

## สกิลให้เอเจนต์ใช้

- `skill-meter:review-misses` ดูข้อที่เคยพลาดก่อนเลือกสกิลหรือ tool
- `skill-meter:graph` ตรวจ สร้าง หรือแก้ graph ตามคำสั่ง

## Resources ให้คุณหยิบ

MCP `meter` ส่งรายการคู่มือเข้าแอป เลือกแนบจากแอป (ใน Claude Code พิมพ์ `@` แล้วเลือก) มี: ติดตั้งและตั้งค่า, ต่อไม่ติด, มาร์กข้อที่พลาด, เมื่อไรประเมินและส่งข้อมูล, ตัวอย่าง tool, รูปแบบข้อมูล

## Host ที่ต้องเปิด

`plugin.json` ประกาศ host ไว้ที่ `network.hosts` เพื่อบอกให้รู้เท่านั้น ไม่ได้เปิดหรือบล็อกให้ ถ้าเครื่องหรือสภาพแวดล้อมจำกัดเครือข่าย ให้เปิดเองตามส่วนที่ใช้

| ใช้อะไร | host |
| --- | --- |
| `jev` ผ่าน TypeSafe | `api.typesafe.ai` |
| `jev` ผ่าน Neon AI Gateway | host ใน `NEON_AI_GATEWAY_BASE_URL` |
| `jev` ผู้ให้บริการอื่น | host ใน `base_url` |
| MCP `LaunchDarkly` | `mcp.launchdarkly.com`, `app.launchdarkly.com` |
| `meter` ส่ง trace | `otel.observability.app.launchdarkly.com` |
