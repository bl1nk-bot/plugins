# skill-meter

Last updated 2026-12-25

skill-meter แสดงแถบเหนือช่องพิมพ์ของ Claude Code ว่าเทิร์นล่าสุดใช้สกิลอะไร กี่ครั้ง โทเคนประมาณเท่าไร ให้คุณกด ✓ หรือ ✗ ว่าคุ้มไหม และให้ jev ประเมินว่าสกิลและ tool ที่เรียกเหมาะกับคำสั่งไหม ความคุ้มค่าคุณเป็นคนตัดสินเสมอ

## ติดตั้ง

```bash
claude plugin marketplace add bl1nk-bot/plugins
```

```bash
claude plugin install skill-meter@bl1nk-plugins
```

จาก branch ที่ยังไม่ merge ใช้ `claude plugin marketplace add 'https://github.com/bl1nk-bot/plugins.git#<branch>'`

ต้องมี `node` 22.24 ขึ้นไป

## ต่อ jev

- เครื่องที่มี `NEON_AI_GATEWAY_BASE_URL` และ `NEON_AI_GATEWAY_TOKEN` อยู่แล้ว ใช้ได้เลย
- ไม่มี: ใส่ `api_key` (และ `provider`, `base_url` ถ้าใช้ผู้ให้บริการอื่น) ด้วย `/plugin configure skill-meter@bl1nk-plugins`

ใส่เป็นตัวแปร `JEV_API_KEY`, `JEV_PROVIDER`, `JEV_BASE_URL`, `JEV_MODEL` หรือใน `env` ของ `.mcp.json` ก็ได้ ค่าจากหน้าตั้งค่าปลั๊กอินมาก่อน ถ้าขาด tool จะตอบ error ให้เอเจนต์ถามคุณ อย่าพิมพ์ key ในแชต

ตรวจว่าใช้ได้: ให้เอเจนต์เรียก `jev_doctor`

## ต่อ LaunchDarkly (ไม่บังคับ)

1. พิมพ์ `/mcp` เลือก `LaunchDarkly` แล้ว login ไม่ต้องใช้ key หรือ ID
2. ตั้ง `ld_project` ด้วย `/plugin configure` (หรือตัวแปร `LD_PROJECT`)
3. `ld_environment` ค่าเริ่มคือ `test` ส่วน `ld_dataset_id` เว้นว่างได้

เมื่อตั้ง `ld_project` แล้ว ปลั๊กอิน**สร้างของในบัญชีของคุณเอง**ถ้ายังไม่มี คือ config `skill-meter-main`, `skill-meter-evaluator`, graph `skill-meter` (ตอนเปิดเซสชัน) dataset `skill-meter misses` (ตอนกด ✗ ครั้งแรก เมื่อไม่ได้กำหนด `ld_dataset_id`) และ `skill-meter jev judgements` (ตอน jev ตัดสินครั้งแรก)

## ใช้งาน

| คุณทำ | เกิดอะไร |
| --- | --- |
| กด ✓ หรือ ✗ บนแถบ | บันทึกคำตัดสินของคุณ |
| `/skill-mark <สกิล> <โน้ต>` | มาร์กข้อที่พลาด ไม่ใส่อะไรเพื่อดูรายการ |
| `/skill-board` | สร้างหน้า HTML แสดงสกิลทั้งหมดของเซสชัน |

หลังเทิร์นที่มีการใช้ tool เมื่อมีข้อความถัดไป ปลั๊กอินถาม jev ว่า tool เหมาะไหม และสะกิดให้เอเจนต์รัน `skill-meter:skill-evaluator` เบื้องหลัง evaluator ตั้งคำถามเฉพาะเรื่องแล้วให้เหตุผล เพราะ jev ไม่ให้เหตุผลเอง

## ข้อมูลออกไปไหน

| ปลายทาง | ส่งอะไร | เมื่อไร |
| --- | --- | --- |
| ผู้ให้บริการ jev | คำสั่งของคุณ, tool ที่ใช้, คำตอบ | หลังเทิร์นที่มีการใช้ tool |
| `.claude/skill-marks/<session>.jsonl` ใน repo ที่ทำงาน | เวลา, สกิล, ใครมาร์ก, โน้ต | เมื่อมาร์ก |
| LaunchDarkly (trace, ป้าย `incorrect`, dataset) | คำสั่งที่คุณพิมพ์, คำตอบ, tool, ผล jev | ตั้ง `ld_project` แล้ว jev ตัดสิน หรือคุณกด ✗ (ป้าย `incorrect` เฉพาะตอนกด ✗) |

## MCP tools

เอเจนต์เลือกใช้เอง คุณไม่ต้องเรียก

| Server | Tool | ทำอะไร |
| --- | --- | --- |
| `jev` | `jev_choice` | เลือกหนึ่งจากตัวเลือก |
| `jev` | `jev_noul` | ใช่หรือไม่ เป็นความน่าจะเป็น |
| `jev` | `jev_score` | ให้คะแนนตามระดับ |
| `jev` | `jev_ask` | หลายคำถามในครั้งเดียว |
| `jev` | `jev_doctor` | ตรวจว่าผู้ให้บริการตอบ |
| `meter` | `send_turn` | ส่งเทิร์นเป็น trace (ปลั๊กอินเรียกเอง) |
| `meter` | `list_misses` | ข้อที่พลาด 10 ข้อล่าสุดของ repo นี้ |
| `meter` | `show_board` | แสดงข้อที่พลาดเป็นบอร์ด ในแอปที่รองรับ MCP Apps |
| `LaunchDarkly` | ของ LaunchDarkly เอง | ป้าย, dataset, config และ graph |

สกิลที่เอเจนต์ใช้: `skill-meter:review-misses` ดูข้อที่เคยพลาดก่อนเลือกสกิลหรือ tool และ `skill-meter:graph` ตรวจหรือแก้ graph ตามที่คุณสั่ง

## ขีดจำกัด

| เรื่อง | ค่า |
| --- | --- |
| `state` ที่ส่งให้ jev | 60,000 ตัวอักษร |
| คำถามต่อครั้ง | 32 |
| รอ jev | 30 วินาที ลองครั้งเดียว |
| ความมั่นใจที่ถือว่า `auto` | choice และ noul 0.75, score 0.65 ต่ำกว่านั้นคือ `escalate` |

## Host ที่ต้องเปิด

ถ้าเครื่องหรือ environment จำกัดเครือข่าย ต้องเปิดเอง `network.hosts` ใน `plugin.json` เป็นการประกาศ ยังไม่เคยเห็นว่าเปิดให้

| ใช้อะไร | host |
| --- | --- |
| jev ผ่าน TypeSafe | `api.typesafe.ai` |
| jev ผ่าน Neon AI Gateway | host ใน `NEON_AI_GATEWAY_BASE_URL` |
| jev ผู้ให้บริการอื่น | host ใน `base_url` |
| LaunchDarkly | `mcp.launchdarkly.com`, `app.launchdarkly.com` |
| ส่ง trace | `otel.observability.app.launchdarkly.com` |

## แก้ปัญหา

| อาการ | วิธีแก้ |
| --- | --- |
| `jev has no API key` | ตั้ง `api_key` หรือ `JEV_API_KEY` |
| `cannot reach <host>`, 403 หรือ `ERR_PROXY_TUNNEL` | เปิด host นั้น บนคลาวด์ตั้งใน Allowed domains ของ environment |
| `LaunchDarkly` ขึ้น Needs authentication | `/mcp` แล้ว login |
| กด ✗ แล้วยังไม่เห็นป้ายใน LaunchDarkly | trace ใช้เวลาหลายนาที ปลั๊กอินลองซ้ำทุกนาที สูงสุด 8 ครั้ง |
| `list_misses` ว่าง | อ่านเฉพาะ repo ที่เปิดอยู่ และบน container คลาวด์ไฟล์หายไปถ้าไม่ได้ commit |

หน้านี้อ่านได้จาก MCP resource `skill-meter-docs`
