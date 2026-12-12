# State Machine

**เหมาะสำหรับ:** finite state logic — เช่น สถานะคำสั่งซื้อ, auth state, connection lifecycle, form wizard, สถานะ job queue — และแพตเทิร์น [`Lifecycle phase map`](semantic-patterns.md#9-lifecycle-phase-map) เมื่อเนื้อหาหลักคือความคืบหน้า การรอ การ retry การยกเลิก และผลลัพธ์ของ subject เดียว

## ข้อแตกต่างในการเลือกใช้

- ใช้ **Sequence** สำหรับข้อความที่เรียงตามเวลาระหว่าง actor รวมถึง lifecycle ของ request/message
- ใช้ **State Machine** ทั่วไปสำหรับ transition logic ที่ซับซ้อน ซึ่งเน้น event, guard และ transition ที่ถูกต้องตามเงื่อนไข
- ใช้ semantic pattern แบบ **Lifecycle phase map** สำหรับ subject เดียวที่ดำเนินผ่าน 4–5 phase หลัก โดยมีแถบ wait/recovery และ terminal-outcome แยกต่างหาก

## แนวทางการจัดวาง layout
- State ใช้สี่เหลี่ยมมุมมน (`rx=8`) พร้อมป้ายกำกับในบทบาท `node-name`
- **Start**: จุดทึบสีหมึก (`r=6`) **End**: จุดวงแหวน (เส้นขอบนอก `r=8`, วงกลมทึบด้านใน `r=5`)
- Transition: ลูกศรโค้งพร้อมป้ายกำกับในบทบาท `arrow-label` รูปแบบ `event [guard] / action` (ละส่วนที่ไม่จำเป็นได้)
- Self-loop โค้งอยู่เหนือ state
- จัดวางตามทิศทางหลักของ flow (ซ้าย→ขวา หรือ บน→ล่าง) และจัดเรียงใหม่ก่อนให้เส้น transition ตัดกัน
- ใช้สี coral กับ state ที่ต้องการให้ผู้อ่านสังเกตเห็น — โดยทั่วไปคือ error state หรือ "happy completion"

## Anti-patterns
- จำนวน transition มากกว่าจำนวน state × 2 → น่าจะเป็น state machine สองชุดปนกัน
- ลากเส้น transition แบบ "จากทุก state" ออกจากทุก state — ให้ใช้คำอธิบายเดียว (`* → Error on timeout`) แทน
- Transition ที่ไม่มีป้ายกำกับ (หัวใจสำคัญคือ *อะไรเป็นตัวกระตุ้นให้เกิด transition นี้*)

## ตัวอย่าง
- `assets/example-state.html` — minimal โทนสว่าง
- `assets/example-state-dark.html` — minimal โทนมืด
- `assets/example-state-full.html` — full editorial
- `assets/example-state-lifecycle.html` — lifecycle phase map, minimal โทนสว่าง
- `assets/example-state-lifecycle-dark.html` — lifecycle phase map, minimal โทนมืด
- `assets/example-state-lifecycle-full.html` — lifecycle phase map, full editorial
