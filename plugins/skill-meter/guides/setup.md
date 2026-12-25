# skill-meter: ติดตั้งและตั้งค่า

## ติดตั้ง

```bash
claude plugin marketplace add bl1nk-bot/plugins
claude plugin install skill-meter@bl1nk-plugins
```

ลองจาก branch ที่ยังไม่ merge ใช้ `claude plugin marketplace add 'https://github.com/bl1nk-bot/plugins.git#<branch>'`

ต้องมี `node` 22.24 ขึ้นไป

## ตั้งค่า

`/plugin configure skill-meter@bl1nk-plugins` หรือ `--config ชื่อ=ค่า` ตอนติดตั้ง ห้ามขอ key หรือ token ในแชต

- `jev`: มี `NEON_AI_GATEWAY_BASE_URL` และ `NEON_AI_GATEWAY_TOKEN` ใน environment แล้วใช้ได้เลย ไม่งั้นตั้ง `provider`, `api_key`, `base_url`
- LaunchDarkly: ตั้ง `ld_client_id` (ไม่ตั้ง = ไม่ส่งอะไรออก), `ld_project` (ค่าเริ่ม default), `ld_environment` (ค่าเริ่ม test), `ld_dataset_id`

ตรวจหลังตั้ง: เรียก `jev_doctor`
