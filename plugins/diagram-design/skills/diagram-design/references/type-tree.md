# Tree / Hierarchy

**เหมาะสำหรับ:** แผนผังองค์กร (org charts), dependency trees, การจัดหมวดหมู่ (taxonomy), โครงสร้างไฟล์ (file trees), การแยกย่อยการตัดสินใจ (decision breakdowns), skill trees สำหรับการแยกย่อย block แบบลำดับชั้นที่อ้างอิงด้วย ID ได้ พร้อม I/O, ข้อจำกัด (constraints) และการตรวจสอบย้อนกลับถึงการ implement ราย block ให้โหลด [`semantic-patterns.md`](semantic-patterns.md) § Traceable block decomposition ก่อน — โดยจะเจาะจง layout นี้เพิ่มเติมโดยไม่เปลี่ยนโครงสร้างหลัก

## แนวทาง Layout
- Root อยู่ด้านบน แล้วแตกแขนง children ลงด้านล่าง (หรือ root อยู่ด้านซ้าย แล้วแตกแขนง children ไปทางขวา)
- Node เป็นสี่เหลี่ยมผืนผ้าขนาดเล็กมีป้ายชื่อ (`rx=6`), ใช้ role `node-name` 12px 600 สำหรับชื่อ + เพิ่ม role `sublabel` 9px ได้ตามต้องการ กว้าง 120–180px, สูง 40–52px
- **เส้นเชื่อม (connector) ต้องเป็นมุมฉาก (orthogonal / elbow-style) ห้ามลากเส้นทแยงมุม** Parent จะลากเส้นตั้งสั้นๆ ลงมา แล้วมีเส้นแนวนอน (horizontal bus) เชื่อมระหว่าง sibling จากนั้น child แต่ละตัวจะมีเส้นตั้งสั้นๆ ลากลงไปชนขอบบนของตัวเอง ใช้เส้น stroke สีอ่อนขนาด 1px
- ตัวบ่งชี้ leaf: ใช้ stroke ที่บางลง (0.8) หรือสี fill ที่ต่างออกไป — หรือปล่อยให้ตำแหน่งปลายทางสื่อความหมายเอง
- ความลึกสูงสุด (max depth): 4 (root + 3 ชั้น) ความกว้างสูงสุดต่อระดับ: 5
- ใช้สี coral กับ **หนึ่ง** node เท่านั้น: root หรือ critical leaf อย่างใดอย่างหนึ่ง ห้ามใช้ทั้งคู่
- วาดเส้นเชื่อม (connectors) ก่อนวาด nodes

## Anti-patterns
- Tree ที่ลึก 5 ระดับขึ้นไปในหน้าเดียว (อ่านยาก — ให้แยกหน้า)
- Node มีความกว้างต่างกันมากเกินไป — เลือกใช้ความกว้างไม่เกิน 2 ขนาด
- เส้นเชื่อมแบบทแยงมุม
- ข้ามระดับชั้น (parent เชื่อมตรงไปยัง grandchild โดยไม่มีชั้นกลาง)
- ใช้สี coral ทั้งที่ root และ leaf พร้อมกัน

## ตัวอย่าง
- `assets/example-tree.html` — ธีมสว่างแบบมินิมอล
- `assets/example-tree-dark.html` — ธีมมืดแบบมินิมอล
- `assets/example-tree-full.html` — รูปแบบ editorial เต็มรูปแบบ
