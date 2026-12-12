# UML Class Diagram

**เหมาะสำหรับ:** โครงสร้างเชิงสถิต (static structure) ของ object model — class ต่างๆ, สิ่งที่ครอบครอง, สิ่งที่สืบทอด และสิ่งที่พึ่งพากัน จุดเด่นที่แยกความแตกต่างคือ **ช่อง operations** และ **ชุดคำศัพท์ความสัมพันธ์แบบระบุประเภท (typed relationship vocabulary)** (หัวลูกศรมีความหมายในตัว) ซึ่ง ER ไม่สามารถสื่อสารได้ — ใช้ประเภทนี้เฉพาะเมื่อจุดเน้นของไดอะแกรมคือ operations หรือความสัมพันธ์แบบ inheritance/composition และใช้ `type-er.md` เมื่อต้องการเล่าเรื่อง entities และ cardinality

**UML diagram ประเภทอื่น — ใช้ประเภทอื่นแทน** UML เป็นตระกูลของไดอะแกรม มีเพียง class diagram เท่านั้นที่มีไวยากรณ์ของตัวเองที่นี่:

| UML diagram | ใช้แทนด้วย |
|---|---|
| Sequence | [type-sequence.md](type-sequence.md) |
| State machine | [type-state.md](type-state.md) |
| Component | [type-architecture.md](type-architecture.md) |
| Deployment | [type-architecture.md](type-architecture.md) |
| Activity | [type-swimlane.md](type-swimlane.md) หรือ [type-flowchart.md](type-flowchart.md) |
| Conceptual / domain ER | [type-er.md](type-er.md) |

## แนวทางการจัดวาง (Layout conventions)

- แต่ละ class คือ **กล่องเดี่ยว** (`rx=6`) แบ่งด้วยเส้นบางเต็มความกว้างได้สูงสุด 3 ช่อง ความสูงของแต่ละช่องปรับตามเนื้อหา — ห้ามเพิ่มระยะขอบให้สูงเท่ากัน
  1. **Name** — ชื่อ class ใช้ role `node-name` ขนาด 12px, weight 600, **จัดกึ่งกลาง** ส่วน interface จะมีบรรทัด stereotype `«interface»` ที่ใช้ role `eyebrow` ขนาด 8px อยู่เหนือชื่อ สำหรับ abstract class ให้ตั้งชื่อเป็น *ตัวเอียง*
  2. **Attributes** — บรรทัดละ 1 รายการ ใช้ role `sublabel` ขนาด 9px, จัดชิดซ้าย: `+ name: Type` เครื่องหมายแสดงระดับการเข้าถึง: `+` public, `-` private, `#` protected
  3. **Operations** — บรรทัดละ 1 รายการ ใช้ role `sublabel` ขนาด 9px, จัดชิดซ้าย: `+ method(arg): Return`
  ตัดช่องนั้นทิ้งไปเลยหาก class ไม่มีสมาชิกในช่องนั้น (เช่น interface ที่ไม่มี attributes ให้ข้ามช่องนั้นไป)
- บรรทัด attribute/operation เป็นสตริงรวมชุดเดียว ไม่ใช่การจัดวางแบบ 2 คอลัมน์ (field/type) อย่างที่ ER ใช้ — ความต่างทางภาพนี้ช่วยให้แยกทั้งสองประเภทออกจากกันได้ชัดเจน
- สี Coral (accent) สงวนไว้สำหรับ class ที่ถูก implement หรือ extend (focal type) — ใช้พื้นหลังสี accent-tint และเส้นขอบสี accent ส่วนเส้น inheritance/realization ที่พุ่งเข้ามาหาจะนับเป็น accent element เพิ่มอีก **1** ชิ้น (นับรวมเป็นกลุ่ม) ทำให้ทั้งไดอะแกรมมี accent element รวมทั้งหมด 2 ชิ้น

## คำศัพท์ความสัมพันธ์ (Relationship vocabulary)

นิยาม marker ทุกตัวที่ใช้ใน `<defs>` และแสดงทั้ง 6 แบบใน legend แม้ว่าบางแบบจะไม่ได้ใช้ในตัวไดอะแกรม — legend ทำหน้าที่เป็นคู่มือไวยากรณ์ฉบับสมบูรณ์ของไดอะแกรมประเภทนี้

| ความสัมพันธ์ (Relationship) | เส้น (Line) | ปลายเส้น (ที่ฝั่ง target/owner) |
|---|---|---|
| Inheritance (`extends`) | เส้นทึบ | **สามเหลี่ยมโปร่ง**ขนาดใหญ่ — พื้น `paper`, ขอบ `ink` |
| Realization (`implements`) | เส้นประ `5,4` | สามเหลี่ยมโปร่งแบบเดียวกัน |
| Composition (owns, cascades) | เส้นทึบ | **ข้าวหลามตัดทึบ**ที่ฝั่ง OWNER, พื้น `ink` |
| Aggregation (has, independent) | เส้นทึบ | **ข้าวหลามตัดโปร่ง**ที่ฝั่ง OWNER |
| Association | เส้นทึบ | หัวลูกศรเปิดแบบเรียบ, มี multiplicity ที่ปลายทั้งสองฝั่ง |
| Dependency (uses) | เส้นประ `4,3` | หัวลูกศรเปิดแบบเรียบ |

ค่า multiplicity (`1`, `0..*`, `1..*`) ใช้ role `arrow-label` ขนาด 8px วางห่างจากขอบกล่อง 10–12px บนพื้นหลังทึบ (opaque mask) ที่ทับบนเส้น — ใช้หลักการเดียวกับ label แสดง cardinality ใน ER

## กฎการลากเส้นเชื่อม (Connector rules)

ใช้กฎการลากเส้นเชื่อมทั้ง 6 ข้อจาก SKILL.md §6 อย่างครบถ้วน — เส้นตั้งฉากหักมุมโค้ง (`r=8`), ห้ามเส้นทแยง, ทำสะพานข้าม (bridge/hop) เมื่อจุดตัดเลี่ยงไม่ได้, กระจายจุดเชื่อมต่อให้ห่างกัน ≥12px เมื่อมีหลายความสัมพันธ์เกาะที่ขอบเดียวกัน, ใส่ mask ให้ label พร้อมระยะห่าง 6–10px, วาดเส้นเชื่อมก่อนวาดกล่อง ควรจัดวางตำแหน่ง class ให้เส้นความสัมพันธ์เป็นเส้นตรงหรือหักมุมเพียงครั้งเดียว หาก class diagram มีเส้นข้ามแบบ bridge ทุกเส้นแสดงว่าซับซ้อนเกินงบ — ให้แยกตาม package แทน

## งบประมาณความซับซ้อน (Complexity budget)

สูงสุด 7 classes, สูงสุด 8 relationships, สูงสุด 5 members ต่อช่อง (ส่วนที่เกินให้แสดงเป็นบรรทัด `…` ใน role `sublabel`), สูงสุด 2 accent elements หากเกินงบ → แยกตาม package

ตัวเลข 7 คือเพดานสูงสุด ไม่ใช่เป้าหมาย การมี 3 ช่องต่อกล่องทำให้ class diagram ดูแน่นได้อย่างรวดเร็ว จึงควรมองว่า 4–5 classes เป็นขนาดปกติ ตัวอย่างที่ให้มาใช้ครบ 7 กล่องเพียงเพราะทำหน้าที่เป็นตัวอย่างแสดงชุดคำศัพท์ความสัมพันธ์ทั้งหมดไปในตัว

## สิ่งที่ควรเลี่ยง (Anti-patterns)

- ใส่ getters และ setters เป็น operations — สิ่งเหล่านี้เป็น noise ให้แสดงเฉพาะพฤติกรรมที่สำคัญ
- ยัด attribute และ method ทุกตัวลงไป — class diagram คือการสื่อสารแนวคิด ไม่ใช่ไฟล์ header
- ใช้ composition และ aggregation สลับกันมั่ว — ข้าวหลามตัดทึบหมายถึงส่วนย่อยจะหายไปพร้อมกับส่วนหลัก หากไม่ใช่แบบนั้นให้ใช้ข้าวหลามตัดโปร่ง
- ลูกศร association ที่ไม่มี multiplicity
- วาด class diagram ทั้งที่ไม่มีทั้ง inheritance และ operations — แบบนั้นคือ ER
- ใส่เครื่องหมายอัญประกาศมุม («...») สำหรับ stereotype กับทุกอย่าง แทนที่จะใส่เฉพาะ interface/abstract ที่จำเป็น
- เพิ่มระยะขอบกล่องให้สูงเท่ากัน

## ตัวอย่าง (Examples)

- `assets/example-uml-class.html` — แบบมินิมอลโทนสว่าง
- `assets/example-uml-class-dark.html` — แบบมินิมอลโทนมืด
- `assets/example-uml-class-full.html` — แบบเต็มรูปแบบ (full editorial)
