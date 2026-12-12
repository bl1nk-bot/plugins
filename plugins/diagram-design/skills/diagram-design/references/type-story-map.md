# User Story Map

**เหมาะสำหรับ:** แผนภาพ user story map แบบ Jeff Patton — ใช้ตอบคำถามว่า "เรื่องราวทั้งหมดคืออะไร และเราจะตัด release แรกตรงไหน?" ลำดับเรื่องราวไล่จากซ้ายไปขวา ส่วนลำดับความสำคัญไล่จากบนลงล่าง เส้น **release cut** คือหัวใจสำคัญของแผนภาพ: แผนภาพที่ไม่มีเส้นนี้ก็เป็นแค่ backlog ในตาราง

แผนภาพนี้ไม่ใช่ทั้ง **Kanban** และ **User journey** ซึ่งความแตกต่างนี้สำคัญมาก:

- **Kanban** แสดง *สถานะ (state)* — คอลัมน์คือ Todo/Doing/Done ไม่มีลำดับเรื่องราวและไม่มีการแบ่ง slice
- **User journey** แสดง *ความรู้สึกของ persona หนึ่งคน* ในแต่ละช่วงผ่านกราฟความรู้สึก (sentiment curve)
- **Story map** ไม่มีทั้งสถานะและความรู้สึก คอลัมน์คือ **ลำดับเรื่องราว (narrative order)** และแถวคือ **release slices** หากไม่ได้ต้องการแบ่ง slice เพื่อปล่อย release ให้เลือกใช้สองแบบข้างต้นแทน

## แนวทางการจัด Layout

เรียงซ้อนแนวตั้งจากบนลงล่าง:

1. **Backbone** — activities สูงสุด 5 รายการ เรียงตามลำดับเรื่องราวจากซ้ายไปขวา เป็น header cards แบบกว้าง (200px, `rx=6`, fill `ink @ 0.05`, stroke `muted`) แต่ละ card ประกอบด้วย: ชื่อ activity ในบทบาท `node-name` ขนาด 12px weight 600 อยู่เหนือข้อความ `eyebrow` ขนาด 8px ตัวพิมพ์ใหญ่แบบมีช่องไฟ (`ACTIVITY 1` … `ACTIVITY 5`) เว้นระยะห่างระหว่าง card 24px
2. **Walking skeleton row** — อยู่ใต้แต่ละ activity โดยตรง แสดง *ขั้นตอน (steps)* ของผู้ใช้เป็น card ขนาดเล็ก (`rx=4`, สูง 32px, fill ขาว, stroke `ink`), family `node-name` ขนาด 12px มีหนึ่งหรือสองใบต่อ activity ให้เผื่อพื้นที่ไว้สำหรับสองใบเสมอ เพื่อให้ขอบล่างของแถวตรงกันทุก activity แม้จะมีเพียงขั้นตอนเดียวก็ตาม
3. **Release slices** — แถบแนวนอนใต้แถว skeleton โดยแต่ละแถบเป็นเลนกว้างเต็มพื้นที่ มีป้ายกำกับบทบาท `eyebrow` ขนาด 8px ตัวพิมพ์ใหญ่แบบมีช่องไฟ (`MVP`, `RELEASE 2`, `LATER`) อยู่ในระยะขอบซ้าย 96px พื้นหลังแถบสลับระหว่าง `ink @ 0.02` กับไม่มีสี ภายในแต่ละแถบจะมี story cards (`rx=4`, สูง 48px) วางอยู่ในคอลัมน์ของ activity นั้นๆ: ชื่อ story ในบทบาท `node-name` ขนาด 12px weight 600 พร้อมป้ายกำกับย่อยบทบาท `sublabel` ขนาด 9px แสดง estimate/ticket (เช่น `RPT-114 · 3pt`) เมื่อใดก็ตามที่ slice มีช่องว่าง (activity ที่ไม่มี card ในแถวนั้น) ให้เพิ่มเส้นแบ่งคอลัมน์แบบ hairline บทบาท `rule` (0.8px, เส้นประ `4,4`, opacity 0.10) ลากจากใต้ backbone ลงมาถึงด้านล่างสุดของ slice สุดท้าย โดยวาดก่อนตัว card — หากไม่มีเส้นนี้ ตารางที่มีช่องว่างจะดูสะเปะสะปะแทนที่จะดูเชื่อมโยงกับ activity ของมัน
4. **The release cut line** — เส้น `accent` แนวนอนเต็มความกว้าง (1.5px) อยู่ใต้แถบ MVP ทันที พร้อมป้ายกำกับบทบาท `arrow-label` แบบมีพื้นหลังบังเส้น ขนาด 8px เขียนว่า `RELEASE CUT` ที่ปลายด้านขวา นี่คือ accent element ชิ้นที่หนึ่ง
5. **Legend** — แถบแนวนอนด้านล่างตามกฎรวม (มีเส้น hairline คั่นด้านบน): หนึ่งตัวอย่างสีสำหรับ story card ปกติ หนึ่งตัวอย่างสำหรับจุดที่มีความเสี่ยงสูงสุด และหนึ่งตัวอย่างสำหรับเส้น release-cut

## กฎการเน้นจุดสำคัญ (Focal rule)

มี accent elements ได้พอดี 2 ชิ้น: เส้น release cut พร้อมป้ายกำกับ `RELEASE CUT` (นับเป็นหนึ่ง) และ story card ที่เสี่ยงที่สุดเพียงใบเดียว — วาดด้วย fill `accent @ 0.05`, stroke เส้นประ `accent` ขนาด `4,4` และป้ายสี่เหลี่ยมขนาดเล็ก `RISK` (`rx=2`, ตรงกับ primitive ของ type-tag) — นับเป็นอีกหนึ่ง ห้ามมีส่วนอื่นบนแผนภาพที่ใช้สี `accent` อีก

## ขอบเขตความซับซ้อน (Complexity budget)

- สูงสุด 5 activities, สูงสุด 3 release slices, story cards รวมทั้งหมดไม่เกิน 12 ใบ, ไม่เกิน 4 ใบต่อ slice
- สูงสุด 2 accent elements (release cut นับเป็นหนึ่ง; card ที่เสี่ยงที่สุดนับเป็นอีกหนึ่ง)
- หากเกินงบประมาณใน activity หรือ slice เดียว → ให้แยกเป็นหนึ่งแผนภาพต่อหนึ่ง activity หรือยุบ slice เป็น count card ใบเดียวแทนการแจกแจงทุกรายการ

## Anti-patterns

- **ไม่มี release cut** แผนภาพที่ไม่มีเส้นตัดคือ backlog ในตาราง ไม่ใช่ story map — เส้นตัดคือหัวใจทั้งหมดของแผนภาพนี้
- **เรียงคอลัมน์ตามความสำคัญแทนลำดับเรื่องราว** Backbone คือเรื่องราวจากซ้ายไปขวาตามลำดับที่ผู้ใช้สัมผัสประสบการณ์จริง — ไม่ใช่รายการที่จัดอันดับไว้
- **Story cards ที่เป็นฟีเจอร์ทางเทคนิค ไม่ใช่ผลลัพธ์ที่ผู้ใช้มองเห็น** "Add a chart" เป็น story; "Refactor the charting service" ไม่ใช่ — อันนั้นควรอยู่ใน backlog ticket ไม่ใช่ใน map
- **ตั้งชื่อ slice ตามวันที่แทนที่จะเป็นผลลัพธ์** `MVP` / `RELEASE 2` / `LATER` อธิบายขอบเขตงาน; `Q3` / `Q4` อธิบายปฏิทินซึ่งจะคลาดเคลื่อนทันทีที่กำหนดการเลื่อน
- **มีมากกว่า 3 slices** นอกจาก MVP, ถัดไป และภายหลัง ก็ไม่มีใครเชื่อถือลำดับที่ไกลกว่านั้นแล้ว — ให้ยุบส่วนท้ายทั้งหมดเป็น "Later"
- **ผสมสอง personas ในแผนภาพเดียว** หนึ่งแผนภาพต่อหนึ่ง persona เช่นเดียวกับ user journey
- **เพิ่มคอลัมน์สถานะ (state)** นั่นจะเปลี่ยนแผนภาพเป็น kanban board — แผนภาพประเภทนี้ไม่มี state
- **เพิ่มกราฟความรู้สึก (sentiment curve)** นั่นจะเปลี่ยนแผนภาพเป็น user journey — แผนภาพประเภทนี้ไม่มีแกนความรู้สึก

## ตัวอย่าง

- `assets/example-story-map.html` — minimal light *Reporting, first release*: สี่ activities (`Find the data`, `Build the report`, `Share it`, `Trust it`), slices แบบ MVP/Release 2/Later, เส้น release cut ใต้ MVP, `Row-level permissions` ถูกทำเครื่องหมายเป็น story ที่เสี่ยงที่สุด
- `assets/example-story-map-dark.html` — minimal dark, ข้อมูลเดียวกัน
- `assets/example-story-map-full.html` — full editorial: กรอบ container + summary cards 3 ใบความกว้างหลากหลาย + footer
