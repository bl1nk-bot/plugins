# Architecture

**เหมาะสำหรับ:** ภาพรวมระบบ, แผนภาพ data-flow, แผนผัง integration, โทโพโลยีโครงสร้างพื้นฐาน

## ข้อกำหนดด้าน Layout
- จัดกลุ่ม component ตาม tier หรือ trust boundary (frontend → backend → data; public → private)
- flow หลักวิ่งจากซ้ายไปขวาหรือบนลงล่าง เลือกหนึ่งทิศทางและใช้ให้สม่ำเสมอทั้งแผนภาพ
- วาดลูกศรก่อนกล่อง เพื่อจัด z-order ให้เส้นเชื่อมอยู่ด้านหลัง component
- focal node สี coral 1–2 จุด: จุด integration หลัก, data store หลัก, หรือ decision node สำคัญ
- สี่เหลี่ยมเส้นประใช้ระบุขอบเขต (VPC, security group, trust zone) โดยวาง label บน mask สี paper ทับเส้นขอบ

## รูปแบบเส้นเชื่อม (Connector style)

**เส้นเชื่อมมุมฉากแบบโค้งมน (orthogonal) เป็นข้อบังคับ** สำหรับการเชื่อมต่อที่ไม่ได้อยู่ในแนวแนวนอนหรือแนวตั้ง — การใช้ `<line>` แบบทแยงมุมระหว่าง node ที่ไม่อยู่ในแนวแกนเดียวกันถือว่าผิดกติกาอย่างร้ายแรง (ดู SKILL.md §6 Mandatory connector rules) ใช้ path แบบหักศอกสองโค้งด้วย `r=8`:

```svg
<!-- right+down: from (x1,y1) to (x2,y2), mid = (x1+x2)/2 -->
<path d="M x1,y1 H mid-8 Q mid,y1 mid,y1+8 V y2-8 Q mid,y2 mid+8,y2 H x2"
      fill="none" stroke="…" stroke-width="1.2" marker-end="url(#arrow)"/>
```

กลับเครื่องหมายแนวตั้งสำหรับทิศทางขวา+ขึ้น ใช้ `<line>` ธรรมดาเฉพาะเมื่อจุดปลายมีค่า x หรือ y เท่ากันเท่านั้น label ของลูกศรวางบนเส้นแนวตั้ง จัดกึ่งกลางแนวนอนที่ `mid` และกึ่งกลางแนวตั้งระหว่างมุมโค้งทั้งสอง

**การเลือก port สำหรับเส้นเชื่อมแนวตั้ง** เมื่อปลายทางอยู่สูงหรือต่ำกว่าต้นทางอย่างชัดเจน ให้เข้าสู่ปลายทางผ่านขอบบนหรือขอบล่าง ใช้ L-path แบบโค้งเดียว: ออกจากต้นทางผ่านขอบด้านข้างที่หันเข้าหาคอลัมน์ของปลายทาง วิ่งในแนวนอน เลี้ยวหนึ่งครั้ง แล้ววิ่งในแนวตั้งเข้าสู่ปลายทาง:

```svg
<!-- destination above source: leave the source's right edge at (x_right, y_port), enter the destination's bottom edge at x2 -->
<path d="M x_right,y_port H x2-8 Q x2,y_port x2,y_port-8 V y_dst"
      fill="none" stroke="…" stroke-width="1.2" marker-end="url(#arrow)"/>
```

ทุกเส้นต้องออกจากกล่องในแนวตั้งฉากกับขอบที่เริ่มต้น ห้ามเริ่มเส้นแนวนอนจากขอบบนหรือขอบล่างเด็ดขาด เพราะเส้นจะวิ่งเลียบไปตามขอบ ถูกสีพื้นของ node บัง และทำให้ลูกศรดูเหมือนงอกออกมาจากมุม เมื่อมีเส้นเชื่อมลักษณะนี้สองเส้นออกจากขอบด้านเดียวกัน ให้กระจายตำแหน่ง port (primitives-core.md กฎข้อ 4) และเว้นระยะแต่ละ port จากมุมอย่างน้อย 8px เพื่อไม่ให้ไปทับกับความโค้งของมุม

สงวน port ซ้าย/ขวาของปลายทางไว้สำหรับการเชื่อมต่อที่วิ่งในแนวนอนเป็นหลัก การเข้าสู่ node จากด้านข้างด้วยเส้นที่วิ่งในแนวตั้งเป็นหลักจะดูเหมือนลูกศรทิ่มทะลุหน้า node แทนที่จะมาถึงจากด้านบนหรือด้านล่าง

**เส้นประ (Dashed paths) — ใช้กฎการเดินเส้นเดียวกัน** flow แบบทางเลือก, การย้อนกลับ, async และ passive ใช้ `stroke-dasharray="4,3"` และเส้นที่บางลง (`stroke-width="1"`) ใช้**กฎการเดินเส้นแบบมุมฉาก การเลือก port และการทำ bridge/hop แบบเดียวกับเส้นทึบ** — รูปแบบเส้นประใช้สื่อถึงน้ำหนักเชิงความหมาย (semantic weight) เท่านั้น ไม่ใช่ไวยากรณ์การเดินเส้นแบบอื่น เมื่อเส้นประและเส้นทึบต้องตัดกัน ให้ทำ bridge ที่เส้นประ (เพราะโดยนิยามถือเป็นการเชื่อมต่อที่สำคัญน้อยกว่า)

**ระยะขอบของ label ประจำ zone** เว้นระยะ ≥16px ระหว่างด้านล่างของ eyebrow label ของ zone กับด้านบนของ node แรกที่อยู่ภายใน กำหนดความสูงของสี่เหลี่ยม zone ให้เพียงพอรองรับช่องว่างส่วนหัวนี้ (zone `y` = node_top − 32; label mask `y` = zone_y + 4)

## ลูกศรตัดกัน — bridge / hop

เมื่อลูกศรมุมฉากสองเส้นต้องตัดกัน ให้เพิ่มส่วนโค้งเล็กๆ (hop/bridge) บนลูกศรที่**สำคัญน้อยกว่า**ตรงจุดตัด ส่วนลูกศรที่สำคัญกว่าให้วาดต่อเนื่องไปเลย

```svg
<!-- Horizontal hop over a vertical crossing at x=cx, on a line at y -->
<path d="M x1,y H cx-8 a 8,8 0 0,1 16,0 H x2"
      fill="none" stroke="…" stroke-width="1.2" marker-end="url(#arrow)"/>
```

`a 8,8 0 0,1 16,0` คือ SVG arc: rx=ry=8, large-arc=0, sweep=1 (โค้งขึ้นด้านบน) เลื่อนไปทางขวา 16px — สร้างส่วนโค้งครึ่งวงกลมรัศมี 8px ข้ามจุดตัด สำหรับการทำ hop แนวตั้งข้ามเส้นแนวนอน ให้ใช้ `a 8,8 0 0,0 0,16` บน path แนวตั้ง

วิธีเลือกว่าจะทำ bridge ที่ลูกศรใด: ทำ bridge บนเส้นที่มีความสำคัญเชิง semantic น้อยกว่า (passive, secondary, write-back) หรือเส้นที่มีน้ำหนักบางกว่า (เส้นประ, สีจาง) ห้ามทำ bridge ทั้งสองเส้น

## การจัดกลุ่มด้วย Zone

จัดกลุ่ม 2 node ขึ้นไปที่อยู่ใน tier หรือ trust boundary เดียวกันด้วยสี่เหลี่ยม zone — วาด**ก่อน**ลูกศรและ node (z-order: bg → zones → arrows → nodes):

```svg
<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8"
      fill="{ink @ 0.02}" stroke="{ink @ 0.10}" stroke-width="0.8"/>
<rect x="{label_x}" y="{y+4}" width="{label_w}" height="12" rx="2" fill="{paper}"/>
<text x="{label_cx}" y="{y+13}" fill="{soft}" font-size="7"
      font-family="{eyebrow}" text-anchor="middle" letter-spacing="0.14em">LAYER</text>
```

กฎ:
- เว้นระยะ 12–16px เหนือ node แรกที่อยู่ภายใน — eyebrow label จะวางอยู่ในระยะขอบนี้
- สีพื้นของ zone: `ink @ 0.02` (2% ink wash) หากเข้มกว่านี้จะแย่งความเด่นกับสีพื้นของ node
- **label ของ zone: ใช้ `soft` ห้ามใช้ ink แบบปรับ opacity** zone eyebrow คือ boundary label และ `soft` เป็นบทบาทสำหรับ boundary-label ใน [`style-guide.md`](style-guide.md) การใช้ opacity อย่าง `ink @ 0.40` จะผสมสีต่างกันไปบน `paper` แต่ละแบบ ซึ่งบนพื้น paper โทนอุ่นสว่าง ค่าความต่างสีจะลดลงเหลือราว 2.2:1 จนอ่านไม่ออกที่ขนาด 7px บทบาทสีนี้มีข้อกำหนด contrast ในตัวเองภายใต้ทุกสกิน
- จำกัด zone แบบ **flat** สูงสุด 3 ชุดต่อแผนภาพ หากมากกว่านั้นจะดูเหมือน swimlane (ให้ใช้แผนภาพประเภทนั้นแทน) ขอบเขตระดับการจัดการและทราฟฟิกที่ซ้อนกันภายใต้ **Containment** ด้านล่างไม่นับรวมในโควตานี้ — เนื่องจากเป็นการวางซ้อนกัน โควตาจึงนับเฉพาะขอบเขตทราฟฟิกที่อยู่ในระดับเดียวกัน
- Dark mode: บทบาทสีจะสลับตามสกินโดยอัตโนมัติ จึงไม่ต้องสลับค่าเอง ให้ดึงค่า `ink`, `soft` และ `paper` จากคอลัมน์ dark ใน [`style-guide.md`](style-guide.md) โดยค่า opacity ยังคงเดิม

## Containment

ใช้ส่วนนี้เมื่อ**ลำดับชั้นของเครือข่ายสื่อความหมายด้วยตัวมันเอง** — ผู้อ่านต้องเห็นว่าอะไรอยู่ภายใน scope ใด และการยุบรวมป้ายกำกับโซน (`VNET · SNET-APP`) จะทำให้เข้าใจลำดับชั้นผิดไป เส้นเชื่อมยังคงใช้รูปแบบ Architecture ส่วนโครงสร้างเรขาคณิตของการซ้อนขอบเขตใช้รูปแบบ Nested (ระยะขอบด้านในสม่ำเสมอ, มี eyebrow กำกับแต่ละระดับ, สีพื้นค่อยๆ เข้มหรือสว่างขึ้นตามลำดับชั้นด้านใน) รูปแบบนี้เป็นเพียงรุ่นย่อยของ Architecture ไม่ใช่ประเภทใหม่และไม่ใช่ไวยากรณ์เฉพาะของคลาวด์เจ้าใดเจ้าหนึ่ง

scope มีสองประเภท ซึ่งไม่สามารถใช้แทนกันได้:

| ประเภท | ความหมาย | รูปทรง | `data-scope-kind` |
|---|---|---|---|
| **Administrative** | การเรียกเก็บเงิน สิทธิ์การใช้งาน และ lifecycle ไม่มีการส่งผ่าน traffic | **band** แนวนอน — สี่เหลี่ยมครอบคลุมเต็มความกว้างพร้อมส่วนหัวสูง 24px | `admin` |
| **Traffic** | ขอบเขตที่ packet ไม่สามารถข้ามได้หากไม่มี rule กำหนดไว้ชัดเจน | **Box** — สี่เหลี่ยมโซนแบบเดิม (`rx=8`) | `traffic` |

Metadata ที่เป็นกลางไม่ขึ้นกับผู้ให้บริการ (ไม่มี prefix เฉพาะค่าย):

- `data-grammar="architecture-containment"` บน `<svg>` ราก — ไฟล์ที่ไม่มี attribute นี้จะถือเป็น Architecture ทั่วไปและไม่อยู่ภายใต้ข้อกำหนดนี้
- `data-scope-id` + `data-scope-kind` บน rect ขอบเขตของทุก scope (`data-role="bounds"`) ขอบเขตต้องเป็น `<rect>` เสมอ ทั้งสำหรับ scope และ node
- `data-parent` บนทุก scope ที่ซ้อนอยู่ด้านในและทุก node เพื่อระบุ `data-scope-id` ของขอบเขตชั้นในสุดที่ครอบมันอยู่ เฉพาะ scope ชั้นนอกสุดที่ไม่มี scope อื่นครอบเท่านั้นที่ละเว้นได้
- Node: `data-node-id`, `data-kind` ที่เป็น `compute` (workload ภายใน traffic scope), `endpoint` (private endpoint ภายใน traffic scope), หรือ `managed` (PaaS ที่สังกัด administrative scope)
- `endpoint` ต้องมี `data-target` ระบุชื่อของ `managed` node ที่เชื่อมต่อถึง
- เส้น peering ต้องมี `data-peering`, `data-from` และ `data-to` เพื่อระบุ traffic scope ทั้งสองฝั่งที่เชื่อมถึงกัน

**การจัดวาง PaaS (ข้อบังคับ)** managed service จะไม่อยู่ภายใน traffic scope เด็ดขาด แต่จะวางอยู่ใน administrative band ที่เป็นเจ้าของ ส่วนที่อยู่ใน subnet คือ private endpoint ของมัน การวาดฐานข้อมูลไว้ใน subnet จะสื่อให้ผู้อ่านเข้าใจผิดว่ามันอยู่ภายใต้ security rule ของ subnet นั้น ทั้งที่ความจริงไม่ใช่ `scripts/verify-architecture-containment.py` จะตรวจไม่ผ่านหากพบ `managed` node ที่มีขอบเขตตกอยู่ภายใน `traffic` scope ใดๆ หรือพบ `endpoint` ที่ไม่ได้อยู่ภายใน `traffic` scope

**แกนของ sibling** traffic scope ที่เป็น sibling ในระดับเดียวกันต้องใช้แกนเดียวกัน ภายใต้ administrative band โดยตรง สัดส่วนของ parent จะเป็นตัวกำหนดแกน: กว้างกว่าสูง (หรือจัตุรัส) → จัดเป็นแถวที่ใช้ค่า `y` ร่วมกัน; สูงกว่ากว้าง → จัดเป็นคอลัมน์ที่ใช้ค่า `x` ร่วมกัน ส่วน child ที่ซ้อนอยู่ด้านในให้ใช้แกนตั้งฉากกัน: sibling ภายใน traffic scope ที่วางเรียงเป็นแถวจะจัดเป็นคอลัมน์ และ child ของมันจะกลับมาจัดเป็นแถวอีกครั้ง ห้ามใช้แกนผสมกันในระดับเดียวกัน

**งบประมาณองค์ประกอบ (Budget)** (เข้มงวดกว่าขีดจำกัด 3 โซนแบบแบนของ Architecture; ดู `layout-budget.md`): ≤2 administrative bands, ≤4 traffic scopes, ≤8 nodes, 2 accent elements ให้แยกภาพตาม subscription เมื่อจำนวนเกินกว่านี้

**วาด scope ณ ตำแหน่งจริง** การซ้อนขอบเขตจะถูกอ่านจากค่า `x`, `y`, `width` และ `height` ของ rect ขอบเขตแต่ละตัวโดยตรง ห้ามจัดตำแหน่ง scope หรือ node ด้วย attribute `transform`, inline style ที่ทำให้เลื่อนตำแหน่ง (`transform`, `translate`, `x`, `y`, `position`, `margin` และอื่นๆ ที่คล้ายกัน), `<svg>` ที่ซ้อนอยู่ด้านใน, กฎ `<style>` หรือ animation ทั้งบนตัว element เองหรือ group ที่ครอบอยู่ ตัวตรวจสอบจะแจ้งไม่ผ่านสำหรับทุกกรณีดังกล่าว และจะไม่ประมวลผล external stylesheet หรือ script ดังนั้นอย่ากำหนดโครงสร้างเรขาคณิตของการซ้อนขอบเขตไว้ในทั้งสองส่วนนี้

`scripts/verify-architecture-containment.py` จะตรวจสอบ ID ที่ไม่ซ้ำกัน, การหา parent ชั้นในสุด, การซ้อนขอบเขตเชิงเรขาคณิต, ขอบเขตที่เป็น `<rect>`, รูปทรงระหว่าง admin-band กับ traffic-box (โดยคำนวณ `stroke-dasharray` ตามที่ render จริง ดังนั้น `none` หรือเส้นประที่เป็นศูนย์ทั้งหมดจะนับเป็นเส้นทึบ), การจัดวาง PaaS, เป้าหมายของ endpoint, แกนของ sibling, peering ที่ประกาศไว้ และกฎการห้ามเลื่อนตำแหน่งข้างต้น ไฟล์ที่ไม่มี `data-grammar="architecture-containment"` จะถูกข้ามไป

## Anti-patterns
- ใส่สี coral ให้ทุกกล่อง ("อันนี้ก็สำคัญเหมือนกัน") — ลำดับชั้นจะพังทลาย
- ใช้ลูกศรสองหัวเมื่อทิศทางเดียวชัดเจนอยู่แล้วจากบริบท
- วางคำอธิบายสัญลักษณ์ (legend) ลอยอยู่ในพื้นที่ไดอะแกรม
- ยุบรวมการซ้อนขอบเขตสองระดับเข้าเป็น eyebrow โซนเดียว (`VNET · SNET-APP`) — เพราะลำดับชั้นคือประเด็นหลักที่ต้องการสื่อ
- วาดกล่อง managed PaaS ไว้ใน subnet หรือ VPC — มีเพียง private endpoint เท่านั้นที่ควรอยู่ในนั้น
- ใช้สีเป็นสิ่งเดียวที่แยกแยะระหว่าง administrative band กับ traffic box — รูปทรงต้องต่างกันด้วย เพราะในโหมดขาวดำ (greyscale) ต้องยังแยกความแตกต่างได้

## ตัวอย่าง
- `assets/example-architecture.html` — แบบมินิมอล สว่าง
- `assets/example-architecture-dark.html` — แบบมินิมอล มืด
- `assets/example-architecture-full.html` — แบบเต็มรูปแบบ (editorial)
- `assets/example-architecture-containment.html` — admin/traffic scope แบบซ้อนกัน สว่าง
- `assets/example-architecture-containment-dark.html` — admin/traffic scope แบบซ้อนกัน มืด
- `assets/example-architecture-containment-full.html` — admin/traffic scope แบบซ้อนกัน เต็มรูปแบบ (editorial)
