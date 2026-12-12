# Sequence

**เหมาะสำหรับ:** flow แบบ request/response, การแลกเปลี่ยน protocol, การโต้ตอบระหว่างหลาย actor ตามลำดับเวลา, API call traces, การจำลองเหตุการณ์ incident, เส้นทาง auth/token refresh ที่มี branching

## แนวทางการจัดวาง Layout
- วาง Actor เป็นกล่องเรียงในแนวนอนด้านบนสุด
- **Lifelines**: เส้นประแนวตั้งลากจากแต่ละ actor ลงมาด้านล่างสุด
- Messages: ลูกศรแนวนอนระหว่าง lifeline โดยเวลาไหลจากบน→ล่าง
- **Activation bar**: สี่เหลี่ยมผืนผ้าแคบ (`w=8`, พื้นสี muted, เส้นขอบ 0.8 hairline) บน lifeline ครอบคลุมช่วงเวลาที่ actor ถือ control อยู่ ให้วางซ้อน (stack) สำหรับ nested calls
- Self-messages: ลูปรูปตัว U สั้นๆ วนกลับมายัง lifeline เดิม วาง label ไว้ทางขวาของลูป
- Return messages: เส้น**ประ (dashed)** + หัวลูกศร**ทึบ (filled)** (ห้ามใช้หัวเปิด) แนะนำให้ใช้สี muted หรือเลือกใช้สีเดียวกับ call ต้นทางเมื่อจับคู่ multi-hop stacks ได้ กรณี headline success อาจใช้สี coral แบบทึบได้ (ดูหัวข้อ ประเภทของ Message)
- ใช้สี coral กับ primary success response หรือ headline message แค่ 1 หรือ 2 จุดเท่านั้น เส้นขอบเน้นของ actor ไม่นับรวมในโควตาข้อความสี coral
- เมื่อ flow มี**การแยกสาขา (branch)** (เช่น token ถูกต้อง vs ไม่ถูกต้อง, retry, ขั้นตอนเสริม) ให้วาดกรอบ **combined fragment** — ห้ามสร้างกลุ่มลูกศร if/else ลอยๆ ขึ้นมาเอง

## ประเภทของ Message

| ประเภท | เส้น (Stroke) | หัวลูกศร (Marker) | เมื่อไหร่ |
|---|---|---|---|
| Call (sync) | ทึบ สี muted หรือ link-blue | ทึบ (filled) | Request ที่รอคำตอบกลับ |
| Return | **ประ** สี muted (หรือสีเดียวกับ call) | ทึบ (filled) | คำตอบกลับของ sync call — ห้ามใช้เส้นทึบ |
| Async / fire-and-forget | ประ สี muted | หัวลูกศร**เปิด (open)** | Beacons, events, การแจ้งเตือนทางเดียว |
| Headline success | ทึบ สี accent (≤1–2 messages) | ทึบ สี accent | Primary happy-path response เท่านั้น |

### หัวลูกศรเปิด (async)

กำหนดค่าครั้งเดียวใน `<defs>` และใช้สำหรับ fire-and-forget เท่านั้น:

```svg
<marker id="arrow-open" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polyline points="0 0, 8 3, 0 6" fill="none" stroke="{muted}" stroke-width="1.2"/>
</marker>
```

Dark mode: `muted` จะกลับสีตาม skin โดยอัตโนมัติ จึงไม่ต้องแก้สีเส้น ห้ามเติมสีใน open marker — หัวลูกศรที่กลวงคือสัญญาณบอกว่าเป็น async ส่วน return messages ให้คงหัวลูกศร**ทึบ (filled)** ไว้แม้จะเป็นเส้นประ

## Combined fragments (`alt` / `opt` / `loop`)

ใช้**กรอบสี่เหลี่ยม (frame)** ที่ครอบคลุมเฉพาะ lifeline ที่มีส่วนร่วมใน branch นั้นๆ เท่านั้น ป้ายกำกับ operator ใช้ role `eyebrow` ตัวพิมพ์ใหญ่ ในแท็บเล็กๆ มุมซ้ายบนของกรอบ เวลายังคงไหลจากบน→ล่างภายในกรอบ

### Frame primitive (ใช้ร่วมกัน)

```svg
<!-- Frame: light ink wash + hairline. Label tab top-left. -->
<rect x="X" y="Y" width="W" height="H" rx="4"
      fill="{ink @ 0.02}" stroke="{ink @ 0.22}" stroke-width="1"/>
<!-- Operator tab -->
<rect x="X" y="Y" width="40" height="16" rx="2"
      fill="{paper}" stroke="{ink @ 0.22}" stroke-width="1"/>
<text x="X+20" y="Y+12" fill="{muted}" font-size="8"
      font-family="{eyebrow}" text-anchor="middle"
      letter-spacing="0.12em">ALT</text>
```

Dark mode: roles จะกลับสีตาม skin ดังนั้นเปลี่ยนเฉพาะสีพื้นของกรอบจาก `ink @ 0.02` เป็น `ink @ 0.04` เท่านั้น เส้นขอบคงเป็น `ink @ 0.22`, พื้นแท็บคงเป็น `paper`, และข้อความในแท็บคงเป็น `muted`

### Operators

| Operator | จำนวน Region | เส้นแบ่ง (Divider) | Guard label |
|---|---|---|---|
| `opt` | 1 | ไม่มี | `[if condition]` ใต้แท็บ (role `arrow-label`, 8px) |
| `alt` | **สูงสุด 2** | เส้นประแนวนอน (hairline) พาดขวางกรอบ | `[guard]` ที่ region 1; `[else]` (หรือ guard ที่สอง) ที่ region 2 |
| `loop` | 1 | ไม่มี | `[for each item]` หรือ `[retry ≤ 3]` ใต้แท็บ |

### Guard + divider primitives

```svg
<!-- Guard: left-aligned inside the frame, mono -->
<text x="X+12" y="GUARD_Y" fill="{muted}" font-size="8"
      font-family="{arrow-label}" letter-spacing="0.04em">[token valid]</text>

<!-- alt region divider -->
<line x1="X+8" y1="DIV_Y" x2="X+W-8" y2="DIV_Y"
      stroke="{ink @ 0.20}" stroke-width="1" stroke-dasharray="4,3"/>
```

### กฎการจัดวาง Fragment
- ระยะห่างขอบซ้าย/ขวาของกรอบ ≥12px จากจุดศูนย์กลางของ lifeline นอกสุดที่ร่วมอยู่ในกรอบ (เพื่อให้ activation bars อยู่ภายในกรอบ)
- ระยะห่างแนวตั้ง (y-level) ระหว่าง message ที่อยู่ติดกันภายใน region ≥24px (ยึดกริด 4px)
- Guard วางอยู่ในช่วง ~20px แรกใต้แท็บ; message แรกใน region นั้นอยู่ต่ำกว่า baseline ของ guard ≥24px
- ค่า y ของเส้นแบ่ง (divider) ต้องลงตัวบนกริด 4px และเว้นระยะห่างจาก message ด้านบนและด้านล่าง ≥16px
- Nested fragments: **ซ้อนกันได้สูงสุด 1 ระดับ** แนะนำให้แยกเป็น 2 ไดอะแกรมแทนการซ้อนลึกๆ
- ค่าเริ่มต้น: **1** fragment ต่อไดอะแกรม มีอันที่สองได้ก็ต่อเมื่อทั้งคู่อยู่ในงบความซับซ้อน (complexity budget)
- ใช้สี coral กับ headline success message แค่**อันเดียว**ทั้งไดอะแกรม (มักจะเป็น happy-path return ใน region แรกของ `alt` หรือผลสำเร็จสุดท้ายนอก loop) ห้ามใช้สี coral กับทั้งสอง branch ของ `alt`

### นอกขอบเขต (ห้ามสร้างขึ้นเอง)
- `par`, `critical`, `break`, `ref` และ UML operators อื่นๆ — ค่อยเพิ่มใน PR ถัดไปหากจำเป็น
- การสร้าง/ทำลาย participant, found/lost messages, แถบจับเวลา (duration timing bars)

## งบความซับซ้อน (เฉพาะ sequence)
- จำนวน lifelines สูงสุด: 5 (เหมือนตารางงบ §7 ใน [layout-budget.md](layout-budget.md#complexity-budget-per-diagram))
- จำนวน messages (ลูกศร) สูงสุด: 12
- จำนวน combined fragments สูงสุด: 1 (ค่าเริ่มต้นหลัก); มีได้ 2 เฉพาะกรณีที่แต่ละอันเป็น `opt`/`loop` แบบ region เดียว
- จำนวน `alt` regions สูงสุด: 2
- ความลึกของการซ้อน fragment สูงสุด: 1
- จำนวนองค์ประกอบสี coral สูงสุด: 2 (แนะนำ 1 สำหรับไดอะแกรมที่มี fragment)

หากเกินกว่านี้ให้แยกเป็น: ภาพรวม (happy path) + รายละเอียด (failure / refresh path)

## Lifeline primitive
```svg
<line x1="CX" y1="TOP" x2="CX" y2="BOTTOM"
      stroke="{ink @ 0.20}" stroke-width="1" stroke-dasharray="3,3"/>
```

## Activation bar primitive
```svg
<rect x="CX-4" y="TOP" width="8" height="H"
      fill="{ink @ 0.06}" stroke="{muted}" stroke-width="0.8"/>
```

## สิ่งที่ควรเลี่ยง (Anti-patterns)
- ลูกศร message ชี้*ขึ้น* (ย้อนเวลา — ห้ามทำเด็ดขาด)
- Activation bars ที่ไม่ปิด
- Labels ที่วางทับ lifeline อื่น — ให้ย่อให้สั้นลงหรือขยับแกน y ไปยังช่องว่าง
- ใช้ช่องแบบ swimlane แทน lifelines (คนละไวยากรณ์กัน)
- วาด `if/else` เป็นกลุ่มลูกศรลอยๆ สองกลุ่มโดย**ไม่มี**กรอบ fragment
- ซ้อน `alt` ไว้ใน `alt` (ให้แยกเป็น 2 ไดอะแกรม)
- ใช้ฟอนต์ตระกูล sans ของ `node-name` กับป้ายกำกับ fragment operator — ต้องใช้ฟอนต์ mono (`eyebrow`): `ALT` / `OPT` / `LOOP`
- ใช้สี coral กับทั้งสอง branch ของ `alt`
- กรอบที่คลุม actors ที่ไม่มี message อยู่ใน fragment นั้น
- ใช้หัวลูกศรทึบกับ async fire-and-forget (ต้องใช้ open marker)
- ใช้หัวลูกศรเปิดกับ return messages (return ต้องเป็นหัวทึบ + เส้นประเสมอ)

## ตัวอย่าง
- `assets/example-sequence.html` — minimal light (cold-cache happy path)
- `assets/example-sequence-dark.html` — minimal dark
- `assets/example-sequence-full.html` — full editorial
- `assets/example-sequence-oauth.html` — พิเศษ: bearer call + `alt` refresh (light)
- `assets/example-sequence-oauth-dark.html` — พิเศษแบบเดียวกัน, dark
- `assets/example-sequence-oauth-full.html` — พิเศษแบบเดียวกัน, full editorial
