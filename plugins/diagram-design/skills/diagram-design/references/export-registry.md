# การส่งออกรีจิสทรีบล็อก (`--registry`)

ส่งออกไฟล์ sidecar แบบ `.registry.json` ที่อ่านได้ด้วยเครื่อง ซึ่งเก็บ metadata `data-block-*` ของแผนภาพ Traceable block decomposition **ใช้เฉพาะเมื่อสั่งเองเท่านั้น ห้ามรันโดยไม่ได้รับคำสั่ง และรันเฉพาะเมื่อมี `--registry`**

## ทริกเกอร์

โหลดไฟล์นี้เมื่อ:

- ผู้ใช้เรียก `/diagram-design:export-diagram <html-file> --registry` (ใช้เดี่ยว ๆ หรือรวมกับ `--svg-only`/`--png-only`/`--scale`/`--output`)
- ผู้ใช้ขอด้วยภาษาธรรมชาติให้แสดง metadata ของบล็อก รายการ ID รีจิสทรี หรือข้อมูล traceability ที่อยู่เบื้องหลังแผนภาพ Traceable block decomposition (ดู [`semantic-patterns.md` § 8](semantic-patterns.md)) ในรูปแบบข้อมูลเชิงโครงสร้าง แทนที่จะเป็นภาพ

reference นี้ครอบคลุมเฉพาะ `--registry` การแปลงเป็น SVG/PNG เป็นขั้นตอนแยกต่างหาก ดูที่ [`export.md`](export.md) สองขั้นตอนนี้อาจรันในคำสั่งเดียวกันได้ แต่ไม่ใช้ตรรกะร่วมกัน ให้ถือว่าเป็นอิสระต่อกัน ไม่ใช่ส่วนขยายของอีกขั้นตอนหนึ่ง

## ขอบเขต

รีจิสทรีเก็บเฉพาะสิ่งที่เขียนไว้แล้วในแอตทริบิวต์ `data-block-*` ของ HTML ต้นทาง (กำหนดไว้ใน [`semantic-patterns.md` § 8](semantic-patterns.md)) ไม่เพิ่มอะไรเกินกว่านั้น รีจิสทรีเป็น **การฉายภาพ ไม่ใช่แหล่งข้อมูลจริงแหล่งที่สอง** ทุกค่าใน JSON ต้องย้อนกลับไปหาค่าแอตทริบิวต์ที่มีอยู่จริงในไฟล์ ขั้นตอนนี้ไม่อนุมาน ไม่สรุป และไม่เติมข้อมูลของบล็อกจากข้อความในแผนภาพ ตำแหน่งของโหนด หรือการตัดสินใจของตัวเอง

ใช้กับ Traceable block decomposition และ Procedure chart แผนผัง Tree ทั่วไปที่ไม่มี `data-block-id` ไม่มีบล็อกให้ดึงข้อมูล ดูที่หัวข้อ *Edge cases* สำหรับ Procedure chart ให้คงคีย์ของบล็อกปกติไว้และเพิ่มส่วนขยายแบบมีชนิดด้านล่าง

### ส่วนขยายของ Procedure chart

สำหรับ `<svg data-diagram="procedure-chart">` ให้ใส่แอตทริบิวต์ `data-proc-*` ที่เขียนไว้ของแต่ละบล็อกลงในออบเจ็กต์ `procedure` ที่ซ้อนอยู่ โดยตัดคำนำหน้าออก และเพิ่มอาร์เรย์ `connectors` ระดับบนสุดแยกต่างหาก เรียงตามลำดับในเอกสาร โดย `id` มาจาก `data-proc-connector-id`, `kind` มาจาก `data-proc-connector`, `from` และ `to` มาจาก ID ของกิจกรรม และ `artifact` มาจาก `data-proc-artifact` เมื่อมีการระบุ ซึ่งรวมถึง flow, การส่งมอบการครอบครอง (custody handoff) และการนำข้อมูลออก (information take-off) เหตุการณ์ติดตามเชิงภาพประกอบไม่ใช่บล็อกหรือ connector อย่าเพิ่มคีย์เหล่านี้ใน Tree export ทั่วไป

ในโปรเจกต์ที่ checkout มาแล้ว สามารถส่งออกส่วนขยายนี้ที่ผ่านการตรวจสอบและกำหนดผลลัพธ์แน่นอนได้โดยไม่ต้องใช้เบราว์เซอร์:

```sh
python3 scripts/verify-procedure-chart.py --registry path/to/chart.html > path/to/chart.registry.json
```

CLI นี้จะปฏิเสธแผนภาพที่ไม่ถูกต้องแทนการฉายภาพออกมา และจะคืนค่า `source`, `blocks` และ `connectors` ใช้พาธผลลัพธ์ใหม่ (หรือจัดเตรียมผลลัพธ์ก่อนแทนที่ sidecar ที่ใช้งานได้ดีอยู่)

## JSON schema

```json
{
  "source": "example-tree-block-decomposition.html",
  "blocks": [
    {
      "id": "PAY-001",
      "name": "Payment Gateway",
      "output": "Settled transaction record",
      "constraint": "Every transaction reaches exactly one terminal state",
      "impl": "src/payments/gateway/"
    },
    {
      "id": "PAY-001-01",
      "parent": "PAY-001",
      "name": "Card Authorization",
      "input": "Raw card details from checkout",
      "output": "Authorization token or decline",
      "constraint": "Never persists a raw card number",
      "assumption": "Runs behind the PCI-scoped boundary",
      "impl": "src/payments/authorization/"
    }
  ]
}
```

- `source` — ชื่อไฟล์ (basename) ของ HTML ที่ใช้สร้างรีจิสทรี
- `blocks` — หนึ่งรายการต่อโหนดที่มี `data-block-id` เรียงตามลำดับในเอกสาร คือลำดับที่โหนดที่ตรงเงื่อนไขปรากฏในไฟล์ต้นทาง ไม่เรียงใหม่ตาม parent ต้นไม้ที่เขียนทีละแถว (ทุกโหนดระดับ 1 ตามด้วยทุกโหนดระดับ 2) จะส่งออกตามลำดับแถวนั้น มีเพียงต้นไม้ที่เขียนแบบ depth-first เท่านั้นที่ส่งออกแบบ depth-first
- `id`, `name` — มีเสมอ ทุกบล็อกในรูปแบบต้องมีทั้งสองแอตทริบิวต์
- `parent` — มีเฉพาะบล็อกที่ไม่ใช่ราก สอดคล้องกับหลักการของ `data-block-parent` ที่ไม่มีแอตทริบิวต์หมายถึงราก ไม่ใส่สำหรับบล็อกราก และไม่เขียนเป็น `null`
- `input`, `output`, `constraint`, `assumption`, `impl` — มีเฉพาะเมื่อแอตทริบิวต์ `data-block-*` ที่สอดคล้องกันมีอยู่บนโหนดนั้น ให้ตัดคีย์ทิ้งทั้งหมด แทนที่จะเขียนสตริงว่าง

สำหรับ Tree diagram ทั่วไปไม่มีคีย์อื่นนอกเหนือจากนี้ และไม่มี timestamp ของการสร้าง รีจิสทรีตั้งใจให้สร้างใหม่ตามต้องการและ diff ใน version control ได้ หากมีฟิลด์นาฬิกาอยู่ การรันสองครั้งบนต้นทางเดียวกันจะให้ผลต่างกัน ข้อมูลการกำเนิดและวันที่มาจากประวัติ git ไม่ใช่จากเนื้อหาของไฟล์เอง

## Procedure

1. อ่านไฟล์ HTML ต้นทาง
2. ค้นหาทุกองค์ประกอบที่มีแอตทริบิวต์ `data-block-id` โหนดที่ไม่มีแอตทริบิวต์นี้ไม่ใช่ส่วนหนึ่งของรูปแบบ ให้ข้ามโดยไม่แจ้ง แม้ในแผนภาพที่ผสมโหนดตามรูปแบบและไม่ตามรูปแบบเข้าด้วยกัน
3. สำหรับแต่ละโหนดที่ตรงเงื่อนไข ให้อ่าน `data-block-id`, `data-block-parent`, `data-block-name`, `data-block-input`, `data-block-output`, `data-block-constraint`, `data-block-assumption`, `data-block-impl` เฉพาะตัวที่มีอยู่ จับคู่ `data-block-name` กับคีย์ JSON `name` และคีย์ที่เหลือให้ตัดคำนำหน้า `data-block-` ออก
4. คงค่าแอตทริบิวต์ไว้ตามตัวอักษร ตัดได้เฉพาะช่องว่างรอบนอก ห้ามเปลี่ยนตัวพิมพ์ ห้ามจัดรูปแบบพาธ `impl` ใหม่
5. ประกอบอาร์เรย์ `blocks` ตามลำดับในเอกสาร ตามที่กำหนดใน *JSON schema* ด้านบน
6. เขียนผลลัพธ์เป็น `<basename>.registry.json` ไว้ข้างไฟล์ต้นทาง (เช่น `example-tree-block-decomposition.html` → `example-tree-block-decomposition.registry.json`) หากผู้ใช้ระบุพาธ `--output` ไว้ในคำสั่ง export ให้ใช้พาธนั้น

## Edge cases

- **ไม่มีแอตทริบิวต์ `data-block-id` เลยในต้นทาง**: ปฏิเสธและแจ้งผู้ใช้ ห้ามเขียนไฟล์ว่าง `{"blocks": []}` ซึ่งน่าจะหมายความว่าขอ `--registry` กับแผนภาพที่ไม่ได้ใช้รูปแบบนี้เลย ให้บอกผู้ใช้ตรง ๆ
- **ค่า `data-block-id` ซ้ำกัน**: ส่งออกทุกรายการที่ตรงกันตามลำดับในเอกสาร ห้ามลบรายการซ้ำหรือเลือกรายการเดียว ID ซ้ำเป็นปัญหาด้านความถูกต้องที่ `scripts/verify-block-registry.py` ควรตรวจจับ ไม่ใช่สิ่งที่ export ควรแก้เงียบ ๆ
- **`data-block-parent` ชี้ไปยัง ID ที่ไม่มีในไฟล์ หรือเกิดวงจร parent**: ส่งออกข้อมูลตามที่เขียนไว้ รวมถึงการอ้างอิงที่เสียหายหรือเป็นวงจร เหตุผลเดียวกับกรณี ID ซ้ำ export สะท้อนต้นทาง ส่วน `scripts/verify-block-registry.py` เป็นการตรวจโครงสร้าง และการรันมันเป็นขั้นตอนแยกที่ต้องสั่งอย่างชัดเจน ไม่ได้เกิดขึ้นเองจาก `--registry`
- **ต้นทางคือ `assets/index.html`** (แกลเลอรี): ปฏิเสธ เช่นเดียวกับเส้นทาง SVG/PNG และขอให้ผู้ใช้ระบุไฟล์แผนภาพเฉพาะ
- **`--registry` ร่วมกับ `--svg-only` หรือ `--png-only`**: เป็นผลลัพธ์อิสระต่อกัน ให้สร้าง JSON รีจิสทรีเพิ่มเติมจากรูปแบบ raster/vector ที่ขอ `--registry` ไม่เกี่ยวข้องกับ `--scale` และไม่สร้างภาพใด ๆ

## สิ่งที่ขั้นตอนนี้ไม่ทำ

- ไม่ตรวจความไม่ซ้ำของ ID การ resolve ของ parent หรือวงจร สิ่งเหล่านี้เป็นหน้าที่ของ `scripts/verify-block-registry.py` ซึ่งต้องรันเป็นขั้นตอนของตัวเอง ไม่ได้รวมอยู่ในการ export โดยปริยาย
- ไม่เทียบ metadata ของบล็อกกับตำแหน่งที่วาดหรือรูปทรงของ connector เรื่องนี้อยู่นอกขอบเขตของรีจิสทรีทั้งหมด ไม่ใช่แค่เลื่อนไปทำทีหลัง เพราะ JSON เป็นการฉาย metadata ไม่ใช่การตรวจสอบเรขาคณิต
- ไม่เขียน timestamp การสร้าง เวอร์ชันเครื่องมือ หรือ metadata ที่อนุมานขึ้นเอง ส่วนขยายของ Procedure chart ใช้เฉพาะแอตทริบิวต์ที่เขียนไว้ข้างต้น
- ไม่แก้ไข HTML ต้นทาง
- ไม่สร้าง `.registry.json` อัตโนมัติหากไม่ได้ส่ง `--registry` อย่างชัดเจน ต้องสั่งแบบแมนนวลทุกครั้ง เช่นเดียวกับการส่งออก SVG/PNG