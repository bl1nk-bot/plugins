# agent-compatibility

ตรวจความพร้อมของ repository สำหรับ AI agent ด้วยสกิล check-agent-compatibility

## ติดตั้ง

เพิ่ม marketplace (ครั้งเดียว)

```bash
claude plugin marketplace add bl1nk-bot/plugins
```

ติดตั้งปลั๊กอิน

```bash
claude plugin install agent-compatibility@bl1nk-plugins
```

## มีอะไรในนี้

| ชนิด | ชื่อ |
| --- | --- |
| สกิล | `check-agent-compatibility` |
| subagent | `compatibility-scan-review` |
| subagent | `docs-reliability-review` |
| subagent | `startup-review` |
| subagent | `validation-review` |

## ใช้เมื่อไร

สั่งให้เอเจนต์ตรวจว่า repo พร้อมให้ AI agent ทำงานแค่ไหน ได้คะแนนจาก scanner การเริ่มระบบ การตรวจงาน และความน่าเชื่อถือของเอกสาร
