# Schedule network

**เหมาะสำหรับ:** การดูว่าสายงานตามลำดับใด (precedence chain) เป็นตัวกำหนดเวลาเสร็จสิ้น และมีเวลาเผื่อ (slack) อยู่ที่ใดบ้าง
ใช้กล่องแบบ activity-on-node เมื่อมีข้อมูลระยะเวลาของงานและความสัมพันธ์แบบ finish-to-start ใช้ [Gantt](type-gantt.md) สำหรับวันที่และการทับซ้อนตามปฏิทิน หรือใช้ [Dependency graph](type-dependency.md) สำหรับ dependency ของ package/service ที่ไม่ระบุวันที่และมี cycle โดยตารางในกล่องของ schedule network จะเก็บค่าเวลาที่คำนวณแล้ว ไม่ใช่ค่า fan-in

## ข้อมูลนำเข้าและการคำนวณ

ข้อกำหนดเบื้องต้นคือ connected DAG ที่มี 2–8 งาน (tasks), directed link ไม่เกิน 12 เส้น และ precedence rank ไม่เกิน 5 ระดับ ระยะเวลาต้องเป็นทศนิยมบวก มีหลักจำนวนเต็มไม่เกิน 9 หลัก และทศนิยมไม่เกิน 6 หลัก พร้อมระบุหน่วยเป็นตัวพิมพ์เล็กความยาว 1–8 ตัวอักษรอย่างชัดเจน ไม่มีปฏิทิน ข้อจำกัดด้านทรัพยากร เส้นตาย (deadlines) ค่า lag/lead การประมาณการแบบ PERT เชิงความน่าจะเป็น หรือ milestone ที่ระยะเวลาเป็นศูนย์ ให้ปฏิเสธข้อมูลเหล่านี้แทนการคาดเดา ชื่องานมีความยาวไม่เกิน 18 ตัวอักษร ASCII (ตัวอักษร/ตัวเลข/เว้นวรรค/ยัติภังค์) หากมุมมองหนาแน่นเกินไปให้แยกภาพแทนการย่อข้อมูลโดยไม่แจ้ง

เวลาเริ่มต้นที่ศูนย์ สำหรับทุกงาน:

- `ES = max(predecessors' EF)` หรือ 0 ที่จุดเริ่มต้น; `EF = ES + duration`
- เวลาเสร็จสิ้นโปรเจกต์ (Project finish) คือค่า EF สูงสุดของงานสุดท้าย
- `LF = min(successors' LS)` หรือเวลาเสร็จสิ้นโปรเจกต์ที่จุดสิ้นสุด; `LS = LF − duration`
- Total float `TF = LS − ES` งานที่มีค่า float เป็นศูนย์ทั้งหมดและเฉพาะงานเหล่านี้เท่านั้นที่เป็นงานวิกฤต (critical)
- edge จะเป็น critical ก็ต่อเมื่อปลายทั้งสองฝั่งเป็น critical และ
  `EF(source) = ES(target)` เส้นทางลัดระหว่างงานวิกฤตไม่จำเป็นต้องเป็น
  critical edge เสมอไป ให้คงแขนงวิกฤตที่เสมอกันทุกเส้นทางไว้ ไม่ใช่แค่เส้นทางเดียว

`scripts/verify-schedule-network.py` จะคำนวณค่าเหล่านี้ซ้ำด้วยเลขคณิตทศนิยมแบบแม่นยำ (exact decimal arithmetic) เพื่อตรวจสอบความสอดคล้องของกราฟที่ให้มา ไม่ใช่การตรวจสอบว่า duration น่าเชื่อถือ dependency ครบถ้วน หรือโปรเจกต์ทำได้จริงหรือไม่

## ไวยากรณ์การจัดวาง (Layout grammar)

ใช้ SVG ที่รองรับ accessibility ด้วย `viewBox="0 0 1200 H"` โดย H อยู่ระหว่าง 368 ถึง 1248 และใช้ static page shell ร่วมกันตามที่แสดงในตัวอย่าง งานที่อยู่ใน precedence rank เดียวกันจะใช้ตำแหน่ง x ร่วมกัน โดย rank คือสายงานก่อนหน้าที่ยาวที่สุด เรียงเพิ่มขึ้นจากซ้ายไปขวา ระยะห่างระหว่าง rank อย่างน้อยเท่ากับความกว้างกล่องบวก 40px สามารถมีจุดเริ่มต้น/สิ้นสุดหลายจุดได้

group ของ task และ precedence ต้องเป็น child โดยตรงของ root SVG ทุก task มีสี่เหลี่ยมพื้นหลัง (paper rectangle) 1 ชิ้นเป็น element แรกใน group: กว้าง 192–240px (เท่ากันทั้งมุมมอง), สูง 176px, `rx="4"` ข้อความใช้สี house ink ที่ระบุชัดเจนและใช้ฟอนต์ `Geist Mono, monospace` ตาราง schedule ที่มีป้ายกำกับซ้ำกันมีโครงสร้างดังนี้:

| Field | Text | ตำแหน่งเทียบกับจุดเริ่มต้นของ task | ขนาด |
|---|---|---|---|
| name | `A: Scope` | 16,24 | 12 |
| duration | `DUR 2 days` | 16,48 | 12 |
| es / ef | `ES 0` / `EF 2` | 16,76 / width÷2+8,76 | 12 |
| ls / lf | `LS 0` / `LF 2` | 16,104 / width÷2+8,104 | 12 |
| tf | `TF 0` | 16,132 | 12 |
| status | `CRITICAL` หรือ `FLOAT` | 16,156 | 12 |

ห้ามเพิ่ม sub-element เข้าไปใน text node ที่ผูกข้อมูล (bound text node) ค่าต่างๆ ต้องพอดีกับช่องที่กำหนด ห้ามย่อขนาดหรือปัดเศษเพื่อให้ข้อความพอดี กล่อง critical ใช้เส้นขอบสี ink หนา 2px ส่วนกล่องอื่นใช้สี ink หนา 1px ลูกศร critical ใช้สี ink หนา 2px ส่วนเส้นอื่นใช้สี muted หนา 1px วิธีนี้ช่วยระบุกลุ่มงานวิกฤตทั้งหมดได้โดยไม่ต้องใช้สี accent กับทุกงาน ให้สงวนโควตา accent ปกติไว้สำหรับลำดับชั้นของหน้า และอย่าใช้สีเป็นตัวสื่อความหมายเพียงอย่างเดียว

เส้นเชื่อมจะต่อจากขอบขวาของ source ไปยังขอบซ้ายของ target โดยห่างจากมุมอย่างน้อย 16px กระจาย port ให้ห่างกันอย่างน้อย 12px ใช้ path แบบ absolute M/H/V/L ที่ระบุชัดเจน ร่วมกับ Q สำหรับมุมโค้งตั้งฉากขนาด 8px และหลีกเลี่ยงการลากผ่านภายในกล่อง task ก้านลูกศรจะสิ้นสุดก่อนถึง target 12px หัวลูกศรแบบเปิดมีจุดพิกัด `(tipX−8,tipY−6)`, `(tipX,tipY)`, `(tipX−8,tipY+6)` โดยปลายแหลมจะชนขอบของ target ตัวตรวจสอบ Schedule network จะตรวจเรขาคณิตส่วนนี้ในระดับ local รวมถึงการออก/เข้าแบบตั้งฉาก ระยะห่างระหว่าง port และการไม่วิ่งทับขอบ ไม่ตัดกัน หรือไม่ซ้อนทับก้านลูกศร ทั้งนี้ common geometry gate ยังคงจำเป็นสำหรับการตรวจ layout อื่นๆ โดยตัวสแกนลูกศรแบบ marker ของ gate ดังกล่าวจะไม่ครอบคลุม group หัวลูกศรแบบเปิดเหล่านี้

## การผูกข้อมูลสำหรับเครื่องอ่านและข้อความที่แสดงผล

```svg
<svg viewBox="0 0 1200 720" role="img" aria-labelledby="schedule-title schedule-desc"
     data-diagram-type="schedule-network" data-time-unit="days"
     data-project-duration="9" data-schedule-origin="0">
  <!-- Resolving title/desc and full-paper backdrop precede the marks. -->
  <g data-task-id="A" data-task-name="Scope" data-duration="2"
     data-critical="true" data-rank="0" data-diagram-role="task">
    <!-- One paper rectangle, then eight individually bound text nodes. -->
    <text data-schedule-field="es" x="64" y="316" fill="#2d3142"
          font-size="12" font-family="Geist Mono, monospace">ES 0</text>
  </g>
</svg>
```

ตัวอย่างข้างต้นแสดงเพียงการผูกข้อมูล (bindings) ไม่ใช่หน้าเว็บที่สมบูรณ์ ต้องมีครบทั้ง 8 field ข้างต้น field ละ 1 ครั้งต่อ task โดยค่า `data-schedule-field` ต้องตรงกับชื่อ field ส่วน ID ต้องเป็นตัวพิมพ์ใหญ่ที่ไม่ซ้ำกัน ความยาว 1–6 ตัวอักษร (ตัวอักษร/ตัวเลข/ยัติภังค์) และขึ้นต้นด้วยตัวอักษร แต่ละเส้นเชื่อมคือ element `g` ที่มี `data-schedule-link="finish-to-start"`, `data-from`, `data-to`, ค่าที่คำนวณใหม่ `data-critical="true|false"` และ `data-diagram-role="precedence"` โดยภายในต้องมีเฉพาะก้านลูกศรและหัวลูกศรแบบเปิดเท่านั้น

ต้องมี text binding ระดับ root ที่มองเห็นได้ 3 รายการ:

- `data-schedule-summary="finish"`: `PROJECT FINISH 9 days`.
- `data-schedule-summary="assumptions"`:
  `ILLUSTRATIVE SCHEDULE · days · ORIGIN 0 · FINISH-TO-START · ZERO LAG`.
- `data-schedule-summary="scale"`:
  `Task widths and spacing are not proportional to time.`

ข้อความสรุป finish อยู่ที่พิกัด 48,48 ขนาด 16px mono; assumptions อยู่ที่ 48,660 และ scale อยู่ที่ 48,688 ขนาด 12px mono ให้จัดชิดซ้าย (start-anchored) ทั้งสามรายการ ใช้สี house ink ที่ระบุชัดเจน ไม่ซ้อนทับกล่อง task ใดๆ และอยู่ภายใน viewport ข้อความ SVG อื่นๆ ที่ไม่ได้ผูกข้อมูลจะถูกปฏิเสธ ค่า Project finish รองรับเลขจำนวนเต็มได้ถึง 10 หลักเพื่อรองรับผลรวมระยะเวลาของแต่ละงาน

แทนที่หน่วยที่ให้มาและค่า finish ที่คำนวณใหม่ ความกว้างของ task และระยะห่างไม่เคยใช้สื่อถึงเวลาที่ผ่านไป และไม่มีแกนเวลา ค่า TF ของ task คือ total float ไม่ใช่ free float ระยะเวลาในตัวอย่างเป็นเพียงข้อมูลสมมติ ไม่ใช่แผนโปรเจกต์ที่วัดผลจริง

## ขอบเขตการตรวจสอบ

รัน `python3 scripts/verify-schedule-network.py --all` และ
`python3 scripts/test-verify-schedule-network.py` โดย common skin, accessibility,
render และ geometry gates ยังคงมีผลบังคับใช้ ตัวตรวจสอบใหม่นี้ครอบคลุมเฉพาะไฟล์ Schedule
network เท่านั้น ประเภทแผนภาพอื่นยังคงใช้ตัวตรวจสอบของตนเอง

เส้นขอบ (border strokes) ของ task ต้องยังคงมองเห็นได้ชัดเจน รวมถึงค่า effective stroke
opacity ด้วย ใน subset ของ Schedule network จะไม่มีการใช้ `<line>` เดี่ยวๆ ให้ใช้เฉพาะ arrow path สองเส้นที่ระบุประเภทชัดเจนต่อหนึ่ง precedence link เท่านั้น ห้ามใช้เส้นเพิ่มเติมเพื่อวาดทับข้อความสรุปหรือ task

static subset ที่จำกัดขอบเขตนี้จะปฏิเสธ attribute ที่ซ้ำกัน, การ override ด้วย SVG CSS/class/inline-style,
transform, เนื้อหาที่ซ่อนหรือจาง, clip, mask, animation, nested SVG,
tag ที่มี namespace prefix และ scheduling metadata ที่ไม่รองรับ ให้ใช้ example page shell ที่มีอยู่เดิม
ระบบนี้จงใจไม่เป็นตัวประมวลผล CSS ของเบราว์เซอร์ทั่วไป ก้านลูกศรแบบมุมโค้งจะถูกตรวจสอบแยกต่างหาก จากนั้น orthogonal control hull ของมันจะถูกส่งให้ตัวตรวจ visibility ที่ใช้ร่วมกัน (ซึ่งไม่มีการแก้ไข) ใช้งานต่อ ข้อความที่แสดงผล ค่า project finish สถานะ critical และปลายลูกศรที่ระบุชื่อต้องตรงกับค่าที่คำนวณใหม่ ส่วนข้อความ HTML ทั่วไปนอกเหนือจาก bound SVG field เหล่านี้และความถูกต้องแท้จริงของค่าประมาณการนำเข้าจะไม่ถูกรับรอง

## สิ่งที่ไม่ควรทำ (Anti-patterns)

- การเรียก dependency graph ทั่วไปว่า critical path โดยไม่มีช่องแสดง duration/float
- ค่าที่ซ่อนไว้ถูกต้อง แต่ป้ายข้อความที่แสดงผลไม่ถูกต้อง
- การเหมารวมว่าทุก edge ระหว่างงานวิกฤตเป็น critical หรือการซ่อนเส้นทางที่เสมอกัน
- การแปลงระยะเวลาที่ผ่านไปเป็นวันที่ในปฏิทินโดยไม่มีกฎปฏิทินจริงรองรับ
- การสร้างแกนเวลาจำลอง ความกว้างกล่อง task ที่แปรผันตามเวลา หรือใส่ข้อมูลเกินโควตาที่กำหนด
- การสับสนระหว่าง total float กับ free float หรือระหว่างงานที่มีระยะเวลาเป็นบวกกับ milestone

## ตัวอย่าง

- `assets/example-schedule-network.html` — โทนสว่างแบบมินิมอล; finish 9 days, C float 1
- `assets/example-schedule-network-dark.html` — กราฟงานเดียวกันบนพื้นหลังโทนมืด
- `assets/example-schedule-network-full.html` — กราฟเดียวกันพร้อมบันทึกคำอธิบายเพิ่มเติม
