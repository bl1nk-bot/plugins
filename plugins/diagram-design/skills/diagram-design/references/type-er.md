# ER / Data Model

**เหมาะสำหรับ:** conceptual และ logical data model, ความสัมพันธ์ของ API resource, domain model — ทุกอย่างที่เน้น *entity และ cardinality*

**ไม่เหมาะกับ physical schema** ER อยู่ในระดับ entity: เส้นความสัมพันธ์จะเชื่อมระหว่าง *กล่อง* และมี cardinality กำกับที่ปลายทั้งสองข้าง หากต้องการแสดงตารางจริงที่มี SQL type, constraint chip, index และ foreign key ที่โยง **คอลัมน์ต่อคอลัมน์** ให้ใช้ [`type-db-schema.md`](type-db-schema.md) แทน

## แนวทางการจัด Layout
- แต่ละ entity เป็นกล่องที่แบ่งเป็น 2 ส่วน:
  - **Header**: type tag (`ENTITY`) + ชื่อ entity ใน role `node-name`
  - **Body**: รายการ field ใน role `sublabel` บรรทัดละ 1 รายการ โดย PK นำหน้าด้วย `#` และ FK นำหน้าด้วย `→`
- ความสัมพันธ์: เส้นเชื่อมระหว่าง entity พร้อม cardinality ที่ปลายทั้งสองข้าง:
  - `1`, `N`, `0..1`, `1..*` ใน role `arrow-label` ขนาด 8px วางห่างจากขอบ entity 10–12px
  - label ของความสัมพันธ์ (ถ้ามี เช่น "has", "belongs to") วางกึ่งกลางเส้น
- จัดกลุ่ม entity ที่เกี่ยวข้องกันให้อยู่ใกล้กัน และจัดวางให้เส้นความสัมพันธ์ส่วนใหญ่เป็นเส้นตรง ไม่พันกันยุ่งเหยิง
- ใช้สี Coral กับ aggregate root หรือ entity หลักตรงกลางของ model

## Anti-patterns
- การวาดลูกศรสำหรับทุก FK ใน model ที่มี entity จำนวนมาก — ให้จัดวางเป็น cluster แทน
- การใช้สัญลักษณ์ cardinality ที่ไม่สอดคล้องกันระหว่างปลายทั้งสองข้างของความสัมพันธ์เดียวกัน
- การเพิ่ม padding เพื่อให้กล่องมีความสูงเท่ากัน — ใช้ความสูงตามเนื้อหาจริงได้ตามปกติ

## ตัวอย่าง
- `assets/example-er.html` — minimal light
- `assets/example-er-dark.html` — minimal dark
- `assets/example-er-full.html` — full editorial
