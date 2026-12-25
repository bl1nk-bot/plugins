# skill-meter: ติดตั้งและตั้งค่า

## ติดตั้ง

```bash
claude plugin marketplace add bl1nk-bot/plugins
claude plugin install skill-meter@bl1nk-plugins
```

ลองจาก branch ที่ยังไม่ merge ใช้ `claude plugin marketplace add 'https://github.com/bl1nk-bot/plugins.git#<branch>'`

ต้องมี `node` 22.24 ขึ้นไป

## ตั้งค่า

ตั้งได้ 3 ที่: `/plugin configure skill-meter@bl1nk-plugins` (หรือ `--config ชื่อ=ค่า`), ตัวแปรของเครื่องหรือ environment, และ `env` ใน `.mcp.json` ค่าจากหน้าตั้งค่าปลั๊กอินมาก่อน

ตัวแปร: `JEV_PROVIDER`, `JEV_API_KEY`, `JEV_BASE_URL`, `JEV_MODEL`, `LD_PROJECT`

tool บอกว่าไม่มี key: บอกผู้ใช้ว่าขาดตัวไหน ถามว่าจะใส่ที่ไหน แล้วตั้งให้ถ้าเป็นค่าที่ไม่ลับ ห้ามขอ key หรือ token ในแชต

- `jev`: มี `NEON_AI_GATEWAY_BASE_URL` และ `NEON_AI_GATEWAY_TOKEN` ใน environment แล้วใช้ได้เลย ไม่งั้นตั้ง `provider`, `api_key`, `base_url`
- LaunchDarkly: login MCP `LaunchDarkly` (ไม่ใช้ key หรือ ID) แล้วตั้ง `ld_project` (ไม่ตั้ง = ไม่ส่งอะไรออก), `ld_environment` (ค่าเริ่ม test), `ld_dataset_id`

ตรวจหลังตั้ง: เรียก `jev_doctor`
