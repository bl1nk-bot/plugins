# รายงานข้อที่พลาด

เริ่มเมื่อผู้ใช้กด ✗ หรือสั่ง `/skill-mark <สกิล> <โน้ต>` เท่านั้น ห้ามตัดสินแทน

1. ปลั๊กอินเขียนบรรทัดลง `.claude/skill-marks/<session>.jsonl`
2. ถ้าตั้ง `ld_project`: `get-environment` แล้ว `send_turn` จากนั้น `create-trace-annotation` และ `create-trace-promotion`
3. trace ใช้เวลาหลายนาทีกว่าจะค้นเจอ ปลั๊กอินลองซ้ำทุกนาที สูงสุด 8 ครั้ง
