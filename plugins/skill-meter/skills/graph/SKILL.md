---
name: graph
description: ใช้เมื่อผู้ใช้ให้ตรวจ สร้าง หรือแก้ agent graph และ config ของ skill-meter ใน LaunchDarkly
---

# skill-meter: agent graph ใน LaunchDarkly

graph `skill-meter`: `skill-meter-main` (เอเจนต์หลัก) ส่งต่อให้ `skill-meter-evaluator`
evaluator อ่าน `instructions` จาก config นี้ แก้ใน LaunchDarkly ได้โดยไม่ต้องออกปลั๊กอินใหม่

## ตรวจก่อน

`get-agent-graphs` (graphKey `skill-meter`) และ `get-agent-configs` มีแล้วไม่ต้องสร้าง

ตั้ง `ld_project` แล้วปลั๊กอินสร้างให้เองตอนเปิดเซสชันถ้ายังไม่มี ส่วน dataset สร้างตอนกด ✗ ครั้งแรก

## สร้างเอง (การเขียนลงบัญชีผู้ใช้: ถามก่อน)

1. `create-agent-config`: resource `config`, mode `agent`, configKey `skill-meter-evaluator`, variationKey `default`, variationName `Default`, modelConfigKey `Anthropic.claude-haiku-5-5`, modelName `claude-haiku-5-5`, instructions = เนื้อความใน `agents/skill-evaluator.md` ตั้งแต่ "ข้อความที่ได้รับคือ"
2. `create-agent-config` อีกตัว: configKey `skill-meter-main`, modelConfigKey `Anthropic.claude-sonnet-4-6`
3. `create-agent-graph`: key `skill-meter`, rootConfigKey `skill-meter-main`, edges `[{"key":"main-to-evaluator","sourceConfig":"skill-meter-main","targetConfig":"skill-meter-evaluator","handoff":{"request":"...","used":"...","answer":"..."}}]`
4. `get-agent-graphs` ยืนยัน

หา modelConfigKey ด้วย `get-ai-model-configs`
