# skill-meter: การใช้งาน

- หลังเทิร์นที่มี tool ข้อความถัดไปจะสะกิดให้รัน `skill-meter:skill-evaluator` เบื้องหลัง ซึ่งตั้งคำถามแล้วเรียก `jev_choice`, `jev_noul`, `jev_score` และให้เหตุผลของคำตอบ เพราะ `jev` ไม่ให้เหตุผล
- ความคุ้มค่าผู้ใช้ตัดสินเองด้วยปุ่ม ✓ ✗ หรือ `/skill-mark` ห้ามตัดสินแทน
- `list_misses` ดูข้อที่เคยพลาดก่อนทำงานคล้ายกัน, `show_board` แสดงเป็นตาราง

## LaunchDarkly

- กด ✗ แล้วปลั๊กอินเรียก `send_turn` จากนั้น `create-trace-annotation` และ `create-trace-promotion`
- trace ใช้เวลาหลายนาทีกว่าจะค้นเจอ ปลั๊กอินลองซ้ำทุกนาที สูงสุด 8 ครั้ง
- MCP `LaunchDarkly` ขึ้น Needs authentication: ใช้ connector บน claude.ai ที่ URL เดียวกันแทนได้
