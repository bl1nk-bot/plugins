# รูปแบบข้อมูล

## `.claude/skill-marks/<session>.jsonl` บรรทัดละหนึ่งข้อ

```json
{"at":"2026-12-25T08:29:14.441Z","skill":"egm-review-loop","by":"user","note":""}
```

`by`: `user` คนมาร์ก, `jev` มาจากคำตอบ jev (note ขึ้นต้นด้วยคำตอบแล้วตามด้วยเหตุผล)

## trace ใน LaunchDarkly

service `skill-meter`, span `claude-code.turn`: `gen_ai.input.messages`, `gen_ai.output.messages`, `skill_meter.tools`, `skill_meter.skill`, `skill_meter.jev`

## dataset `skill-meter misses`

แถว: `input` คือคำสั่งของผู้ใช้
