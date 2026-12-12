# Layout grid, budget รายประเภท, page layout และ summary cards

เชื่อมโยงมาจาก SKILL.md §7 และ §8 โดย SKILL.md จะสรุปกฎ grid ไว้ในบรรทัดเดียว รวมถึงขีดจำกัดความซับซ้อนสากลและกฎการแยก diagram ไฟล์นี้เก็บตาราง grid ฉบับเต็ม, budget รายประเภทครบทุกแถว, page layout และรูปแบบ summary card

## Layout และ Spacing

### 4px grid

**รูปทรงเชิงโครงสร้างที่หารด้วย 4 ลงตัว:** ตำแหน่งเริ่มต้นของ node, ความกว้าง, ความสูง, ระยะห่าง (gap), padding ส่วนที่ออกแบบให้อยู่นอก grid: ขนาดตัวอักษร (role ramp ใน `references/output-spec.md`), รัศมีมุม (radii), ตำแหน่งที่คำนวณจากข้อมูล, text baseline, หัวลูกศร (arrow markers), ระยะเยื้อง `.5` เพื่อคงความคมชัดของเส้น 1px, ความหนาเส้น (stroke width), opacity และ dot-pattern ขนาด 22×22

| หมวดหมู่ | ค่าที่อนุญาต |
|---|---|
| ความกว้าง / ความสูงของ node | 80, 96, 112, 120, 128, 140, 144, 160, 180, 200, 240, 320 |
| ระยะห่างระหว่าง node | 20, 24, 32, 40, 48 |
| Padding ภายในกล่อง | 8, 12, 16 |
| Border radius | 4, 6, 8 |

### Complexity budget (ต่อ diagram)

นี่คือขีดจำกัดรายประเภท แถวมาตรฐานสากลใน SKILL.md §7 (9 nodes, 12 ลูกศรหรือ transition, 2 coral elements, 2 annotation callouts และขีดจำกัดด้าน motion) ยังคงมีผลบังคับใช้กับทุกประเภทเพิ่มเติมจากค่าเหล่านี้ และ budget ของ semantic pattern เองใน [semantic-patterns.md](semantic-patterns.md) จะทำได้เพียงบีบให้เข้มงวดขึ้นเท่านั้น มีข้อยกเว้นอยู่ 2 ประเภท คือ SBGN ที่ใช้เพดานของตัวเองด้านล่างแทนแถว 9 nodes และ 12 ลูกศร เนื่องจาก process square เป็นตัวทำเครื่องหมายปฏิกิริยามากกว่า node และทุกปฏิกิริยาจำเป็นต้องมี consumption และ production arcs ส่วน Procedure chart จะใช้เพดานของ step, activity และ handoff ด้านล่างแทน เนื่องจากแต่ละ activity เป็นสัญลักษณ์บน step grid แบบตายตัวมากกว่า node อิสระ แถวสากลอื่นๆ ของทั้งสองประเภทยังคงมีผลบังคับใช้ และห้ามประเภทอื่นใดเกิน 9 nodes หรือ 12 ลูกศรโดยเทียบเคียง

| ขีดจำกัด | กฎ |
|---|---|
| จำนวน unique components / relationships / ledger entries สูงสุด (architecture delta) | 8 / 10 / 8 |
| จำนวน admin bands / traffic scopes / nodes สูงสุด (architecture containment) | 2 / 4 / 8 |
| จำนวน lifelines สูงสุด (sequence) | 5 |
| จำนวน combined fragments สูงสุด (sequence) | 1 (ค่าเริ่มต้น); 2 เฉพาะกรณีที่แต่ละอันเป็น `opt`/`loop` แบบ region เดียว |
| จำนวน `alt` regions สูงสุด (sequence) | 2 |
| ระดับการซ้อน fragment สูงสุด (sequence) | 1 |
| จำนวน lanes สูงสุด (swimlane) | 5 |
| จำนวน lanes / commits / coral สูงสุด (git graph) | 5 / 16 / 2 |
| จำนวน items สูงสุด (quadrant) | 12 |
| จำนวน entities สูงสุด (ER) | 8 |
| ระดับการซ้อนสูงสุด (nested) | 6 |
| ความลึกของ tree สูงสุด | 4 |
| ความลึกของ org chart สูงสุด | 4 |
| จำนวน nodes ของ org chart สูงสุด | 12 |
| จำนวน layers สูงสุด (layer stack) | 6 |
| จำนวน parts / levels / focal parts สูงสุด (exploded axonometric) | 5 / 5 / 1, ระดับรายละเอียด 3 ระดับ |
| จำนวนห้องหรืออาคารที่มีป้ายกำกับ / กล่อง / focal สูงสุด (axonometric plan) | 8 / 40 / 1 |
| จำนวนวงกลมสูงสุด (venn) | 3 |
| จำนวน layers สูงสุด (pyramid) | 6 |
| จำนวนแกน radar สูงสุด | 5 |
| จำนวนชุดข้อมูล radar สูงสุด | 5 |
| จำนวนชุดข้อมูล focal radar สูงสุด | 1 |
| จำนวนหมวดหมู่ polar สูงสุด | 8 |
| จำนวนชุดข้อมูล polar สูงสุด | 1 |
| จำนวนหมวดหมู่ focal polar สูงสุด | 1 |
| จำนวนแท่งสูงสุด (bar chart) | 8 |
| จำนวนแท่งสูงสุด (waterfall) | 8 รวม totals, 1 subtotal |
| จำนวน cells สูงสุด (treemap) | 8 |
| จำนวนชุดข้อมูลสูงสุด (line chart) | 5 |
| จำนวน tasks สูงสุด (Gantt) | 12 |
| จำนวน stages สูงสุด (steps) | 7, มี focal stage ได้ 1 จุดพอดี |
| จำนวนจุดสูงสุด (scatter plot) | 30 |
| จำนวนชุดข้อมูล / outliers สูงสุด (box plot) | 8 / 8, 1 focal series |
| จำนวน stages / nodes / flows สูงสุด (sankey) | 3 / 8 / 12 |
| จำนวนหมวดหมู่สูงสุด (fishbone) | 6 ก้างหลัก, ก้างละ 3 สาเหตุย่อย |
| จำนวน components / links สูงสุด (wardley) | 9 / 12, ลูกศรแสดงการเคลื่อนที่ 2 เส้น |
| จำนวนคอลัมน์ / การ์ดสูงสุด (kanban) | 5 / 12 ทั้งหมด, คอลัมน์ละ 4 |
| จำนวน stages / แถวสูงสุด (user journey) | 6 / 3, 2 pain markers |
| จำนวน stages / layers สูงสุด (service blueprint) | 6 stages; บังคับ customer / frontstage / backstage; ทางเลือก evidence / support; 1 focal cell |
| Unit Grid | 100 ช่องเท่ากัน; 10 × 10; gutter 4px; 1 count; focal completed cell ไม่เกิน 1 ช่อง |
| จำนวน tasks / precedence links / ranks สูงสุด (schedule network) | 8 / 12 / 5; critical paths และ total float ทั้งหมด |
| จำนวน steps / element columns / artifacts / activities / handoffs สูงสุด (procedure chart) | 12 / 4 บวก 1 คอลัมน์บุคลากร / 3 / 24 / 6, 2 accent elements |
| จำนวน zones / nodes / paths สูงสุด (deployment) | 3 / 6 / 8, 9 artifacts |
| จำนวน nodes / edges สูงสุด (dependency) | 9 / 14, 4 ranks, 1 cycle |
| จำนวน nodes / arcs สูงสุด (arc diagram) | 9 / 14, 1 focal arc |
| จำนวน requirement rows / primary design links / primary verification links สูงสุด (requirement traceability) | 6 / 1 ต่อแถว / 1 ต่อแถว, 1 focal row |
| จำนวน stages / commands / events / read models สูงสุด (event modeling) | 6 / 1 ต่อ stage / 1 ต่อ stage / 1 ต่อ stage, ใช้ accent ได้ 2 จุด |
| จำนวนแถว / field cells สูงสุด (packet structure) | 6 / 9; bit scale เดียว; ห้ามตัด field ข้ามแถว |
| จำนวน classes / relationships สูงสุด (UML class) | 7 / 8, 5 members ต่อ compartment |
| จำนวน activities / slices / cards สูงสุด (story map) | 5 / 3 / 12 |
| จำนวน tables / columns / FKs สูงสุด (db schema) | 5 / 8 ที่แสดง / 6 |
| จำนวน macromolecules / processes / compartments / source-sink / arcs สูงสุด (SBGN) | 7 / 6 / 1 / 2 / 16; ใช้แทนแถว 9 nodes และ 12 ลูกศร |

หากเกินขีดจำกัด ให้แยกออกเป็น 2 diagrams (ภาพรวม + รายละเอียด)

### Page layout

1. **Header** — บทบาท `eyebrow`, บทบาท `title`, subtitle ทางเลือก (ชุด `node-name`, `muted`)
2. **Diagram container** — ค่าเริ่มต้น: **สะอาดตา ไร้ขอบ** ไม่มีพื้นหลัง — SVG วางอยู่บนพื้นกระดาษของหน้าโดยตรง รูปแบบ *framed* ทางเลือก (สำหรับ layout ที่มี card จำนวนมาก หรือตำแหน่ง hero): พื้นหลัง `paper-2` + ขอบ `rule` 1px + มุมโค้ง 8px + padding `1.5rem` + `overflow-x: auto`
3. **Summary cards** — grid 2–3 คอลัมน์ที่มีความกว้าง*แตกต่างกัน* (เช่น `1.1fr 1fr 0.9fr`)
4. **Footer** — ข้อมูลท้ายหน้าในบทบาท `sublabel`, `muted`, เส้นขอบบนแบบบางเฉียบ (hairline)

## รูปแบบ Summary Card

อย่าใช้การ์ดทั่วไปที่หน้าตาเหมือนกันทั้ง 3 ใบ ให้ปรับรูปแบบให้ต่างกัน:

```html
<div class="card">
  <p class="eyebrow">SECTION LABEL</p>
  <div class="card-header">
    <span class="card-dot coral"></span>
    <h3>Card Title</h3>
  </div>
  <ul><li>Item</li></ul>
</div>
```

กฎ:

- `background: #ffffff` (ไม่ใช่สีกระดาษ — ยกให้เด่นขึ้นเล็กน้อยโดยไม่ต้องใช้เงา)
- `border: 1px solid` สี `rule`
- `border-radius: 6px`, `padding: 1.25rem`
- **ไม่มี `box-shadow`**
- จุดบนการ์ด: 7px, `border-radius: 50%` — รูปแบบ ink / muted / coral / link / soft
