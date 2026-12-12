# Architecture delta

**เหมาะสำหรับ:** การอธิบายการย้ายระบบ (system migration), การแยก service, การออกแบบ infrastructure ใหม่ หรือการเปลี่ยนแปลงการเชื่อมต่อผ่าน topology snapshot สองชุดที่ซิงค์กัน แสดงให้เห็นว่า component และ relationship ใดบ้างที่ยังคงอยู่ เพิ่มเข้ามา หายไป เปลี่ยนแปลงคุณสมบัติ ย้ายตำแหน่ง หรือเชื่อมต่อใหม่

**ไม่เหมาะกับ:**

- snapshot ของระบบเดียว → **Architecture** (`type-architecture.md`)
- ความแตกต่างเฉพาะ attribute โดยไม่มีเรื่องราวของ topology → ใช้ **comparison table** การตั้งค่าสองเวอร์ชันไม่จำเป็นต้องใช้ node map สองชุด
- ลำดับ request ตามเวลา → **Sequence** (`type-sequence.md`); เฟสของการ deploy → **Timeline** (`type-timeline.md`) ตัว delta มีเพียงสองสถานะเท่านั้น และไม่ได้ระบุลำดับการย้ายระบบ downtime หรือความสัมพันธ์เชิงสาเหตุ
- การจัดวาง host/container ใน environment เดียว → **Deployment** (`type-deployment.md`)

## ข้อกำหนดด้าน Layout

- **สาม panel หนึ่งลำดับการอ่าน: Before · Changes · After** ทั้งสอง topology panel ต้องใช้ความกว้าง ความสูง และระยะ grid pitch ภายในเท่ากัน panel ตรงกลางเป็นเพียงบัญชีสรุปการเปลี่ยนแปลง (change ledger) แบบสั้น ไม่ใช่ topology ชุดที่สาม ตั้งชื่อ snapshot ทั้งสองด้วยเวอร์ชันหรือวันที่ที่มีความหมาย
- **รักษา mental map ให้คงที่** เริ่มจากการคัดลอกพิกัดของ Before ไปยัง After ย้าย component ที่ยังคงอยู่เฉพาะเมื่อการย้ายตำแหน่งเป็นส่วนหนึ่งของเรื่องราวและมีรายการ `MOVED` กำกับ ห้ามรัน layout algorithm แยกกันอย่างอิสระในแต่ละ panel
- **ตำแหน่งของ panel ไม่ใช่ตำแหน่งของ component** ใส่แต่ละ snapshot ไว้ใน SVG `<g transform="translate(x y)">` หนึ่งตัว เขียนขอบเขตของ component และ path ของ relationship ด้วยพิกัด local จุดกำเนิดของ Before และ After ใช้พิกัด y เดียวกัน โดยมี ledger วางอยู่ในช่องว่างแนวนอนตรงกลาง
- **Shared grid:** ใช้ระยะ pitch 4px เป็นค่าเริ่มต้น ค่า x, y, width และ height แบบ local ของทุก component ต้องเป็นพหุคูณของระยะ pitch นั้น ตัวอย่างที่ให้มาใช้ grid ขนาด `336 480 4` สองชุด ปรับขนาด SVG โดยรวมแบบ responsive โดยไม่เปลี่ยนรูปทรง local
- **งบประมาณ (Budget):** ไม่เกิน **8 unique components**, **10 unique relationships** และ **8 รายการใน ledger** ตลอดทั้งการเปรียบเทียบ ID ที่ยังคงอยู่ให้นับเป็นหนึ่ง ไม่ใช่นับแยกตาม snapshot component ที่ทั้งเปลี่ยนแปลงและย้ายตำแหน่งจะใช้สองรายการใน ledger หากเป็นการย้ายระบบขนาดใหญ่ ให้แบ่งเป็น subsystem หรือเฟสที่มีชื่อกำกับ ห้ามตัด edge ทิ้งเพื่อให้พอดีกับพื้นที่
- **Connectors:** ใช้กฎการเดินเส้นตั้งฉากมุมมน (rounded orthogonal routing) และกฎ port ของ Architecture ในแผนภาพประเภทนี้ แม้แต่เส้นตรงก็ต้องเป็น element `<path>` เพื่อให้ตัวตนของ relationship และจุดปลายใช้ไวยากรณ์เดียวกัน วาด path ก่อน component relationship ที่คงเดิมอาจเปลี่ยนเส้นทางเพื่อไปเชื่อมกับ component ที่ย้ายตำแหน่งได้โดยไม่ถือว่าเป็นการ `REWIRED`
- **Nodes:** แสดง ID ที่คงที่เดียวกันในทั้งสองสถานะควบคู่ไปกับชื่อที่คนอ่านเข้าใจได้ ให้ถือว่าชื่อ หน้าที่ เวอร์ชันของ implementation และ protocol เป็น semantic attribute ตัวตนของ object จะยังคงอยู่แม้ถูกเปลี่ยนชื่อ หาก object เบื้องหลังยังคงเดิม
- **Ledger:** หนึ่งรายการสั้นๆ ต่อหนึ่งคู่ `(object ID, change)` ขึ้นต้นด้วยคำระบุการเปลี่ยนแปลงเป็นตัวพิมพ์ใหญ่ ระบุชื่อ object และบอกความแตกต่างที่เกิดขึ้นจริง ห้ามอธิบาย object ที่ไม่เปลี่ยนแปลงใน ledger รักษาความกว้างบรรทัดให้อ่านง่าย โดยใช้ `<tspan>` ตัดบรรทัดเมื่อจำเป็น
- **การแสดงผลแบบ Responsive:** รักษาการเปรียบเทียบแบบสาม panel บนหน้าจอขนาดเล็กด้วยพื้นที่เลื่อนแนวนอนที่เข้าถึงได้ (accessible horizontal scroll region) พร้อมคำแนะนำการเลื่อนที่มองเห็นได้ ห้ามบีบอัด label จนอ่านไม่ออก หรือซ้อน snapshot เป็นภาพที่ปรับขนาดแยกกัน การพิมพ์และการ export ต้องคงการเปรียบเทียบทั้งหมดไว้

## คำศัพท์การเปลี่ยนแปลงและ Redundant Encoding

สีเป็นองค์ประกอบรอง ทุกการเปลี่ยนแปลงต้องอ่านได้จากข้อความร่วมกับรูปทรงหรือรูปแบบเส้น ส่วน object ที่ไม่เปลี่ยนแปลงให้คงเป็นบริบทที่กลมกลืน ใช้ skin token ที่มีอยู่และสงวนสี accent ไว้สำหรับจุดเน้นหลัก แทนที่จะกำหนดสีสถานะแยกกันถึงห้าสี

| สถานะ | ความหมาย | การแสดงผลที่ไม่พึ่งพาสี |
|---|---|---|
| `unchanged` | ตัวตน, semantics, ตำแหน่ง และจุดปลายเหมือนเดิม | เส้นขอบทึบธรรมดา; ไม่มีรายการใน ledger |
| `added` / **ADDED** | มีอยู่เฉพาะใน After | badge `+` หรือเครื่องหมายรูปบวก; เส้นขอบทึบ |
| `removed` / **REMOVED** | มีอยู่เฉพาะใน Before | badge `−` และเส้นขอบ/path แบบประ |
| `changed` / **CHANGED** | object ที่ยังคงอยู่แต่มี semantic signature เปลี่ยนไป | badge `Δ` หรือเส้นขอบด้านใน พร้อมคำอธิบายแบบ old → new ใน ledger อย่างชัดเจน |
| `moved` / **MOVED** | component ที่ยังคงอยู่แต่พิกัด local x หรือ y เปลี่ยนไป | เครื่องหมายบอกทิศทาง/ตำแหน่ง และรายการใน ledger ที่ระบุการย้ายตำแหน่ง |
| `rewired` / **REWIRED** | relationship ที่ยังคงอยู่แต่ลำดับ source/target ID เปลี่ยนไป | รูปแบบเส้นประที่แตกต่างหรือเครื่องหมายที่จุดปลาย พร้อมระบุจุดปลาย old → new ใน ledger |

ห้ามใช้การที่ node หายไปใน After แทนการลบโดยไม่มีรายการ `REMOVED` ห้ามใช้ edge แบบ `ADDED` แทน `REWIRED` เพียงเพื่อหลีกเลี่ยงการอธิบายตัวตนของจุดปลาย component ที่นำมาแทนที่ต้องได้รับ stable ID ใหม่ และแยกเป็นรายการลบ/เพิ่มออกจากกัน ตำแหน่งที่ตั้งเพียงอย่างเดียวไม่สามารถยืนยันความต่อเนื่องได้

## ข้อกำหนด Public HTML Metadata

ส่วนนี้คือพื้นผิวสำหรับการเขียนและตรวจสอบ (authoring and validation surface) ไม่ใช่การ serialize ที่อนุมานจาก label ที่มองเห็น attribute ทั้งหมดด้านล่างนี้เป็นค่าบังคับตามบริบทที่เกี่ยวข้อง การประกาศค่าว่าง ค่า boolean ค่าซ้ำ หรือรูปแบบที่ผิดพลาดจะถือเป็นข้อผิดพลาด (findings) ID เป็นแบบ case-sensitive และต้องตรงกับรูปแบบ `[A-Za-z][A-Za-z0-9_.:-]*` โดยห้ามมีช่องว่าง

### Diagram และ Snapshots

ไฟล์ต้องมี `<svg data-diagram="architecture-delta">` เพียงหนึ่งตัว รักษาข้อกำหนด title/description ของ SVG เพื่อการเข้าถึง (accessibility) ตามมาตรฐาน มี direct child `<g>` สองตัวที่ประกาศ `data-snapshot="before"` และ `data-snapshot="after"` โดยแต่ละตัวต้องมี:

- `data-grid="<width> <height> <pitch>"`: ตัวเลขบวกที่มีค่าจำกัด (positive finite numbers) สามค่าที่เหมือนกันในทั้งสอง panel โดย width และ height ต้องเป็นพหุคูณของ pitch
- `transform="translate(<x> <y>)"`: การเลื่อนพิกัดแบบตัวเลขจำกัดสองค่าเพียงหนึ่งชุด เพื่อระบุจุดกำเนิดของ panel เท่านั้น รองรับการคั่นด้วยเครื่องหมายจุลภาคเช่นกัน

การเป็นสมาชิกของ snapshot จะสืบทอดมาจาก group ที่ครอบอยู่ object ไม่สามารถอยู่นอก snapshot ทั้งสอง อยู่ใน snapshot ที่ซ้อนกัน หรือซ้อนอยู่ภายใน object อื่นได้ การแปลงรูปทรง (geometry transforms) แบบอื่น, nested SVG viewports, SVG animation, `<use>` และ foreign objects อยู่นอกเหนือไวยากรณ์แบบ static นี้ ห้ามนำ object หรือรายการใน ledger ไปไว้ใน `<defs>`, `<symbol>`, template หรือ container อื่นที่ไม่แสดงผล

### Components

แต่ละ component คือ `<g>` ที่ประกาศ:

| Attribute | ข้อกำหนด |
|---|---|
| `data-kind="component"` | ระบุกลุ่มของ component |
| `data-object-id` | ตัวตนของ object ที่คงที่ และไม่ซ้ำกันภายในแต่ละ snapshot |
| `data-status` | สถานะตัวพิมพ์เล็กหนึ่งค่า หรือค่าผสมที่คั่นด้วยช่องว่าง `changed moved` |
| `data-signature` | semantic signature ที่ไม่เป็นค่าว่าง; ดูรายละเอียดในกฎ signature ด้านล่าง |

กลุ่มนี้ต้องมี **direct** `<rect data-role="bounds">` เพียงหนึ่งตัวที่มีค่าตัวเลขจำกัดของ `x`, `y`, `width` และ `height` ระบุไว้อย่างชัดเจน ตำแหน่งต้องไม่ติดลบ ขนาดต้องเป็นบวก และสี่เหลี่ยมต้องอยู่ภายใน local grid ของตัวเอง ค่าทั้งสี่ต้องลงตัวกับระยะ grid pitch ทั้งหมดนี้คือขอบเขตของ node ที่วาดขึ้นจริง ไม่ใช่สี่เหลี่ยมตัวแทนที่ซ่อนไว้

### Relationships

แต่ละ relationship คือ `<path>` ที่มี `data-kind="relationship"`, `data-object-id`, `data-status`, `data-signature` และ `data-from` / `data-to` โดย stable ID ของมันแยกต่างหากจาก ID ของ component จุดปลายทั้งสองต้องอ้างอิงไปยัง component ID ใน **snapshot เดียวกัน** ลำดับของจุดปลายมีทิศทาง: การสลับ source และ target ถือเป็นการ rewire

ทุก path ที่อยู่ภายใน snapshot และอยู่นอก component ถือเป็น relationship และต้องมี metadata ครบถ้วน path สำหรับตกแต่งต้องอยู่ภายใน component ของตัวเอง หรืออยู่นอก snapshot สำหรับเส้นแบ่ง panel และเส้นคั่น ledger การลบ metadata ทั้งหมดออกจาก connector ต้องไม่ทำให้มันหลุดจากการตรวจสอบ

สถานะของ relationship ได้แก่ `unchanged`, `added`, `removed`, `changed`, `rewired` หรือค่าผสม `changed rewired` โดย `moved` ใช้กับ component เท่านั้น และ `rewired` ใช้กับ relationship เท่านั้น ส่วน `unchanged`, `added` และ `removed` ไม่สามารถใช้ร่วมกับ token อื่นได้

attribute `d` ต้องเป็นคำสั่ง `M` แบบ absolute หนึ่งตัว ตามด้วย segment แบบ absolute อย่าง `L`, `H`, `V`, `Q` หรือ `C` รองรับกลุ่มพิกัดที่ซ้ำกันโดยนัย (implicit repeated coordinate groups) คำสั่งแบบ relative, subpath เพิ่มเติม, path แบบปิด, ส่วนโค้ง (arcs), พิกัดที่ขาดหาย และพิกัดที่ไม่เป็นค่าจำกัดจะถูกปฏิเสธทันที (fail closed) ใช้เส้นตั้งฉากและมุมโค้งแบบ quadratic สำหรับ layout มาตรฐาน; ส่วน cubic segment มีไว้สำหรับสะพานข้ามเส้นขนาดเล็ก (crossing bridge) จุดปลายและจุดควบคุมต้องอยู่ภายใน local grid จุดเริ่มต้นของ path ต้องบรรจบกับเส้นรอบรูปของสี่เหลี่ยมต้นทาง และจุดสิ้นสุดต้องบรรจบกับเส้นรอบรูปของสี่เหลี่ยมปลายทาง ภายในระยะคลาดเคลื่อนไม่เกิน 2px สำหรับการปัดเศษของ stroke/arrow-cap

### กฎของ status และ signature

- ID ที่ปรากฏเฉพาะใน Before ต้องเป็น `removed` เท่านั้น; ID ที่ปรากฏเฉพาะใน After ต้องเป็น `added` เท่านั้น
- ID ที่ยังคงอยู่ต้องรักษา kind และชุด status เดิมไว้ในทั้งสอง snapshot ห้ามนำ component ID ไปใช้ซ้ำเป็น relationship หรือในทางกลับกัน
- signature จะต่างกัน **ก็ต่อเมื่อ** object ที่ยังคงอยู่มีสถานะเป็น `changed` ให้สร้าง signature แบบ deterministic จาก semantic attribute ที่ต้องการเปรียบเทียบ เช่น `orders-api:v2;mode=enqueue` หรือ `protocol=https;operation=create-order` ให้รวม display name ที่เปลี่ยนไปด้วยหากการเปลี่ยนชื่อเป็นส่วนหนึ่งของการเปลี่ยนแปลง และรักษาลำดับและการสะกดของ attribute ไว้เมื่อค่าไม่เปลี่ยนแปลง
- signature ไม่รวม object ID, snapshot, status, พิกัด, visual style และ endpoint ของ relationship สิ่งเหล่านี้มีตัวตรวจสอบแยกต่างหาก การย้ายตำแหน่งหรือการ rewire เพียงอย่างเดียวต้องไม่ทำให้ signature เปลี่ยน
- ค่า local `(x,y)` ของ component ที่ยังคงอยู่จะต่างกัน **ก็ต่อเมื่อ** มีสถานะเป็น `moved` การเปลี่ยน width/height ต้องมีสถานะ `changed` และ signature ที่เปลี่ยนไปร่วมด้วย แต่การเปลี่ยน signature เพียงอย่างเดียวไม่จำเป็นต้องเปลี่ยน bounds
- คู่ลำดับ `(data-from,data-to)` ของ relationship ที่ยังคงอยู่จะต่างกัน **ก็ต่อเมื่อ** มีสถานะเป็น `rewired` ทั้งนี้ path อาจเปลี่ยนเส้นทางใหม่ได้ในขณะที่คู่ดังกล่าวยังคงเดิม เช่น เมื่อ component ที่เป็น endpoint ย้ายตำแหน่ง
- การประกาศค่าตัวเลขต้องเป็นค่าจำกัด (finite) และมีค่าสัมบูรณ์ไม่เกิน 10,000,000; หน่วยต่อท้าย (unit suffix), เปอร์เซ็นต์ และการคำนวณใน CSS ไม่ถือเป็นการประกาศพิกัด

### Ledger

แต่ละรายการคือ SVG `<text>` ที่มองเห็นได้และอยู่นอกทั้งสอง snapshot โดยมี `data-change="ADDED|REMOVED|CHANGED|MOVED|REWIRED"` และ `data-target="<one object ID>"` ข้อความที่แสดงผลต้องขึ้นต้นด้วยคำตัวพิมพ์ใหญ่คำเดียวกันและตามด้วยคำอธิบาย ข้อความใน `<tspan>` ที่อยู่ภายในจะถูกรวมในการตรวจสอบถ้อยคำด้วย ให้ใส่ metadata ไว้ที่ `<text>` ชั้นนอกเท่านั้น

ledger คือชุดของคู่ `(target, change)` ที่ตรงตาม status ของ object ทั้งหมดอย่างครบถ้วน ต้องไม่มีรายการที่ขาดหาย คู่ที่ซ้ำกัน target ที่ไม่รู้จัก หรือรายการของ object ที่ไม่เปลี่ยนแปลง target เดียวกันจะมีสองรายการได้เฉพาะเมื่อมีการประกาศการเปลี่ยนแปลงสองอย่าง ทุกแผนภาพต้องมีรายการ ledger อย่างน้อยหนึ่งรายการ มี component อย่างน้อยหนึ่งตัวในแต่ละ snapshot และมี relationship อย่างน้อยหนึ่งเส้นโดยรวม

### ตัวอย่างแพตเทิร์น metadata

ตัวอย่างนี้แสดง component ที่ถูกเปลี่ยนหนึ่งตัว; แผนภาพที่สมบูรณ์ต้องมี component อื่นๆ, relationship และ SVG title/description เพื่อการเข้าถึง (accessibility) ด้วย

```svg
<svg data-diagram="architecture-delta" viewBox="0 0 1000 400">
  <g data-snapshot="before" data-grid="320 320 4" transform="translate(24 64)">
    <g data-kind="component" data-object-id="orders" data-status="changed"
       data-signature="orders-api:v1;mode=dispatch">
      <rect data-role="bounds" x="80" y="96" width="144" height="64"/>
      <text x="96" y="120">orders · direct dispatch</text>
    </g>
  </g>
  <g data-snapshot="after" data-grid="320 320 4" transform="translate(656 64)">
    <g data-kind="component" data-object-id="orders" data-status="changed"
       data-signature="orders-api:v2;mode=enqueue">
      <rect data-role="bounds" x="80" y="96" width="144" height="64"/>
      <text x="96" y="120">orders · enqueue</text>
    </g>
  </g>
  <text data-change="CHANGED" data-target="orders" x="376" y="176">
    <tspan>CHANGED orders</tspan>
    <tspan x="376" dy="20">Direct dispatch → enqueue</tspan>
  </text>
</svg>
```

## การตรวจสอบและขอบเขต

รัน `python3 scripts/verify-architecture-delta.py --all` (หรือส่ง path ของ HTML ที่ต้องการ) และ `python3 scripts/test-verify-architecture-delta.py` หากไม่ระบุอาร์กิวเมนต์จะตรวจสอบตัวอย่างที่ให้มาด้วย HTML parser จาก stdlib จะอ่าน attribute จริง รวมถึงค่าที่ไม่มีเครื่องหมายคำพูดและ entity ต่างๆ โดยละเว้น comment และปฏิเสธการซ้อน SVG ที่ไม่ถูกต้อง ส่วน synthetic fixture จะทดสอบทั้งกรณีที่ถูกต้องและการเปลี่ยนแปลงเชิง adversarial แยกจากพิกัดของตัวอย่างที่ให้มา โดยตรวจสอบทั้งเวอร์ชัน light, dark และ full ด้วย

ตัวตรวจสอบจะบังคับใช้โครงสร้างที่ประกาศไว้, differential semantics, เรขาคณิตของ grid/bounds, endpoint ของ relationship ที่วาดไว้, budget และความครอบคลุมของ ledger อย่างแม่นยำ โดยจะปฏิเสธ CSS transform/position override, การกำหนดขนาดด้วย CSS ที่อาจเปลี่ยน bounds, การประกาศ CSS แบบ escaped, object/ledger ที่ถูกซ่อนอย่างชัดเจน และกฎ CSS ที่ใช้ซ่อนองค์ประกอบทั่วไป ส่วนการปรับขนาดแบบ responsive ปกติของ SVG ชั้นนอกยังสามารถใช้ได้

ตัวตรวจสอบนี้ **ไม่ใช่** ตัวเรนเดอร์ของเบราว์เซอร์หรือเครื่องพิสูจน์ระบบต้นทาง ผู้เขียนยังคงต้องรับผิดชอบต่อความถูกต้องของ signature, label ที่ตรงกับ signature เหล่านั้น, รูปทรงและเส้นประที่อ่านง่าย รวมถึงเนื้อหาการ migrate ที่แม่นยำ ผลกระทบจาก CSS cascade/variable ที่ซับซ้อน, clipping และการบดบัง, จุดตัดของเส้นเชื่อม, ระยะห่างของช่วงเส้นตรงกลาง, ตำแหน่งของ ledger และคุณภาพของ screen reader ยังคงต้องผ่านเกณฑ์ด้าน skin, accessibility, geometry และ rendered-layout ตามปกติ รวมถึงการตรวจสอบด้วยสายตาทั้งบนเดสก์ท็อปและมือถือ ให้เก็บ semantic geometry ไว้ใน SVG attribute แทนที่จะทำให้ CSS เป็นส่วนหนึ่งของ data model

## Anti-patterns

- การจัดเรียงสอง snapshot แยกกันอย่างอิสระจนดูเหมือนมีการเคลื่อนย้ายตำแหน่งเกิดขึ้น
- ledger ตรงกลางที่เขียนเพียงแค่ “updated” โดยไม่ระบุชื่อ object และความแตกต่าง
- การใช้สีเพียงอย่างเดียวเพื่อบอก status หรือใช้สีสดแยกกันสำหรับทุกประเภทของการเปลี่ยนแปลง
- ตำแหน่งของ node ที่ไม่เปลี่ยนแปลงขยับเลื่อนไปเพื่อเปิดพื้นที่โดยไม่มีรายการ `MOVED`
- การแก้ไขเชิง semantic ที่ซ่อนอยู่หลัง signature เดิม หรือการสร้าง signature ใหม่ทั้งหมดเพียงเพราะ snapshot เปลี่ยนไป
- การวาด edge ใหม่ไปยัง component อื่นโดยยังคง endpoint metadata เดิมไว้
- การนับ object ที่ยังคงอยู่ซ้ำสองครั้งเพื่ออ้างเหตุผลในการตัด object อื่นออกจากการเปรียบเทียบ
- การปฏิบัติต่อการเปรียบเทียบนี้เสมือนเป็นแผนการ migrate ที่นำไปรันได้ทันที ทั้งเรื่องลำดับขั้นตอน, rollback, availability และ data consistency ต่างต้องมีคำอธิบายแยกต่างหาก

## ตัวอย่าง

- `assets/example-architecture-delta.html` — ตัวอย่างการ migrate ระบบ order-fulfilment แบบ light ขนาดเล็ก; ครบทั้งห้าประเภทการเปลี่ยนแปลง
- `assets/example-architecture-delta-dark.html` — แบบ dark ขนาดเล็ก โดยใช้ ID, signature, topology และพิกัดเดียวกันทั้งหมด
- `assets/example-architecture-delta-full.html` — รูปแบบ editorial ฉบับเต็มของการ migrate เดียวกัน

ตัวอย่างนี้ยังคง storefront และ order store ไว้, เปลี่ยน order API ให้ทำงานแบบ enqueue, ลบ legacy dispatcher ออก, เพิ่ม durable order queue, ย้ายตำแหน่ง fulfilment worker และ rewire การส่งคำสั่งซื้อ ส่วน relationship ที่คงเดิมจะขยับตามตำแหน่งใหม่ของ worker โดยยังคง ID และความหมายของ endpoint ไว้เช่นเดิม
