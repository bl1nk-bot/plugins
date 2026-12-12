# Gantt Chart

**เหมาะสำหรับ:** แผนงานโปรเจกต์และ roadmap — งานที่มีวันเริ่มต้นและวันสิ้นสุดชัดเจน จัดกลุ่มตาม phase ใช้เมื่อผู้อ่านต้องการเห็นช่วงเวลาที่ซ้อนทับกัน, track ที่ทำขนานกัน และลำดับของ milestone ในภาพรวม

สำหรับระยะเวลาของงาน, critical path และ total float ให้ใช้ [Schedule network](type-schedule-network.md) ซึ่งมี grid แบบ ES/EF/LS/LF ที่ตายตัวและ contract แบบ acyclic finish-to-start แยกจากมุมมองนี้

## ข้อกำหนด Layout

- **คอลัมน์ label ด้านซ้าย:** x=20–200 (180px) ชื่อ task ใช้ role `node-name` ขนาด 11px 600 และ label ของ phase ใช้ `eyebrow` ขนาด 7px เหนือแต่ละกลุ่ม
- **พื้นที่ Timeline:** x=200–960 (760px) แกนเวลาไล่จากซ้าย→ขวา
- **ความสูงของแถว:** 40px ต่อ task แต่ละแถบสูง h=24px จัดกึ่งกลางในแถว (padding ด้านบน 8px)
- **แกนเวลา:** label สัปดาห์/เดือนใช้ role `arrow-label` ขนาด 8px ที่ตำแหน่ง x=200+i×pitch, y=56 (เหนือแถว task แรกเล็กน้อย) มีเส้นคั่นบางๆ (hairline) ที่ y=64
- **การจัดกลุ่ม Phase:** ใช้สี่เหลี่ยม zone แบบจางๆ (รูปแบบเดียวกับ architecture zone) วางหลังแถวของแต่ละ phase พร้อม eyebrow label ที่ขอบซ้ายบน ใช้ fill `ink @ 0.02` และ stroke `ink @ 0.10`
- **แถบ Focal task:** 1 แถบที่ใช้ fill/stroke สี accent (สำหรับ deliverable หลักหรืองานบน critical path) ส่วนแถบอื่นทั้งหมดใช้ muted fill @ 0.15 และ muted stroke
- **ตัวระบุ Today / milestone:** เส้นประแนวตั้งสี `muted` (ไม่บังคับ) ที่ตำแหน่งแกน x ของสัปดาห์ปัจจุบัน

### รูปแบบ Task bar

```svg
<!-- Non-focal task -->
<rect x="X_start" y="ROW_Y+8" width="DURATION_PX" height="24" rx="4"
      fill="{muted @ 0.15}" stroke="{muted}" stroke-width="1"/>
<text x="X_start+8" y="ROW_Y+25" fill="{ink}" font-size="10" font-weight="600"
      font-family="{node-name}">Task name</text>

<!-- Focal task -->
<rect x="X_start" y="ROW_Y+8" width="DURATION_PX" height="24" rx="4"
      fill="{accent @ 0.12}" stroke="{accent}" stroke-width="1"/>
<text x="X_start+8" y="ROW_Y+25" fill="{accent}" font-size="10" font-weight="600"
      font-family="{node-name}">Key task</text>
```

ความยาวเป็น pixel: `(end_week - start_week) × pitch` โดย Pitch = timeline_width / total_weeks

## Anti-patterns

- มี task มากกว่า 12 รายการ (ควรแตกเป็นแผนย่อย หรือยุบรวมเป็นมุมมองระดับ phase)
- มี track ขนานกันมากกว่า 5 track ต่อ phase (ซ้อนทับกันจนอ่านไม่ออก)
- ลูกศรแสดง dependency ระหว่าง task ใน v1 (ใส่เฉพาะเมื่อจำเป็นจริงๆ โดยใช้ annotation primitive สำหรับ label)
- ใส่วันเริ่มต้น/สิ้นสุดไว้ใน label ของแถบ (ให้ไปใส่ที่แกน x หรือ tooltip comment แทน)
- ทุกแถบมีน้ำหนักทางสายตาเท่ากันหมด (focal task ต้องโดดเด่นออกมา)

## ตัวอย่าง

- `assets/example-gantt.html` — โทนสว่างแบบ minimal
- `assets/example-gantt-dark.html` — โทนมืดแบบ minimal
- `assets/example-gantt-full.html` — ฉบับเต็มแบบ editorial
