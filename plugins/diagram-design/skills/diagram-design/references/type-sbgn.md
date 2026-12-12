# SBGN

**เหมาะสำหรับ:** กระบวนการทางชีววิทยาในรูปแบบกราฟ species/process แบบ bipartite — เช่น การแตกตัวของแคโรทีนอยด์ (carotenoid cleavage), signalling cascade, แผนผังเมแทบอลิซึม — โดยแต่ละปฏิกิริยาคือ process node, แต่ละโมเลกุลคือ species node และทุก arc มีบทบาทกำกับ (consumption, production, reversible, modulation) ใช้เมื่อผู้อ่านต้องเห็นว่า *อะไรถูกใช้ไป อะไรถูกสร้างขึ้น และเกิดขึ้นภายใน compartment ใด*

**ไม่เหมาะกับประเภทนี้:**

- กล่องและลูกศรของระบบ runtime → **Architecture** (`type-architecture.md`) เนื่องจาก Architecture ไม่มีการแบ่งคู่ species/process และไม่มี arc ที่ระบุบทบาท
- ลอจิกการตัดสินใจที่มีการแยกสาขา → **Flowchart** (`type-flowchart.md`)
- การครอบคลุมขอบเขตที่ไม่มีปฏิกิริยา → **Nested** (`type-nested.md`) โดย Nested ใช้แสดง scope ไม่ได้รองรับ process node หรือ consumption/production
- ปริมาณที่แบ่งแยกข้ามขั้นตอน → **Sankey** (`type-sankey.md`) โดย Sankey รักษาสัดส่วนความกว้าง ไม่ใช่ stoichiometry

สำหรับการเขียนขึ้นใหม่เท่านั้น (Authoring-only): โมเดลจะมาในรูปข้อความใน prompt โดยประเภทนี้ไม่รองรับการนำเข้า SBML หรือ SBGN-ML

## ข้อกำหนดด้าน Layout

- **Bipartite.** ทุกปฏิกิริยาคือ **process** glyph (สี่เหลี่ยมจัตุรัส 32×32) ทุกโมเลกุลคือ **macromolecule** (สี่เหลี่ยมมุมมน) ห้ามเชื่อม species สองตัวเข้าด้วยกันโดยตรง และห้ามเชื่อม process สองตัวเข้าด้วยกันโดยตรง
- **Compartment มาก่อน.** วาด compartment ที่ครอบคลุมอยู่ (cytosol, chloroplast, nucleus) เป็น zone rect ก่อนลูกศรและ node ใช้หนึ่ง compartment ตาม budget มาตรฐาน และติดป้ายชื่อบน paper mask ที่ขอบด้านบน
- **ทิศทางการไหลหลัก ซ้าย → ขวา:** substrates ตามด้วย processes แล้วจึงเป็น products การรวมสาย (fan-in) ไปยัง product ที่ใช้ร่วมกันให้ใช้เส้นแกนแนวตั้งแยกเฉพาะ ห้ามวางเส้น production สองเส้นซ้อนทับกันที่ค่า y เดียวกัน
- **เส้นเชื่อมแบบตั้งฉาก (Orthogonal connectors)** ที่มีมุมโค้ง `r=8` (SKILL.md §6) โดย consumption และ production ใช้หัวลูกศรแบบทึบ, คู่ reversible ใช้หัวลูกศรสองทาง และ modulation ใช้หัววงกลมโปร่ง
- **จุดเน้นสี coral 1 จุด:** species หรือ process ที่เป็นจุดประสงค์หลักของภาพ โดยมี accent element รวมได้ไม่เกินสองชิ้น ในตัวอย่างที่ทำไว้คือ beta-carotene และกระบวนการแตกตัว v1 ส่วน arc ทุกเส้นให้ใช้สีหมึก (ink) ปกติ
- **House style, รูปทรงแบบ SBGN.** ใช้โทนสีเดียว (ink/muted) พร้อมสี accent หนึ่งสี รักษาความหมายของรูปทรงตามมาตรฐาน SBGN (process สี่เหลี่ยมจัตุรัส, macromolecule มุมมน, source/sink รูปเซตว่าง, modulation หัววงกลม) แทนการใช้สีแยกตามบทบาท

### Glyphs (PD subset)

| ชนิด | รูปทรง | `data-kind` |
|---|---|---|
| Macromolecule | สี่เหลี่ยมมุมมน, `rx=16`, 144×64 (หรือ 160×64) | `macromolecule` |
| Process | สี่เหลี่ยมจัตุรัส 32×32, `rx=2` | `process` |
| Compartment | Zone rect, `rx=8`, ป้ายชื่อแบบ paper-mask | `compartment` |
| Source / sink | เซตว่าง: วงกลม r=12 พร้อมเส้นทแยงมุม | `source-sink` |
| Consumption | ลูกศรทึบ, species → process | `consumption` |
| Production | ลูกศรทึบ, process → species | `production` |
| Reversible | ลูกศรสองหัว, species ↔ process | `reversible` |
| Modulation | หัววงกลมโปร่ง, species → process | `modulation` |

```svg
<!-- Macromolecule -->
<g data-kind="macromolecule" data-entity-id="bcar" data-compartment="cyt">
  <rect data-role="bounds" x="80" y="80" width="144" height="64" rx="16" fill="#f5f5f5"/>
  <rect x="80" y="80" width="144" height="64" rx="16"
        fill="rgba(191,69,32,0.08)" stroke="#bf4520" stroke-width="1"/>
  <text x="152" y="108" …>B-carotene</text>
</g>

<!-- Process -->
<g data-kind="process" data-process-id="v1" data-compartment="cyt">
  <rect data-role="bounds" x="280" y="96" width="32" height="32" rx="2"
        fill="#f5f5f5" stroke="#2d3142" stroke-width="1"/>
</g>

<!-- Consumption / production -->
<path data-kind="consumption" data-from="bcar" data-to="v1"
      d="M 224,112 H 280" fill="none" stroke="#4f5d75" stroke-width="1.2"
      marker-end="url(#arrow)"/>
<path data-kind="production" data-from="v1" data-to="b10"
      d="M 312,112 H 480" fill="none" stroke="#4f5d75" stroke-width="1.2"
      marker-end="url(#arrow)"/>
```

ไฟล์ต้องมี `<svg data-diagram="sbgn">` เพียงตัวเดียวเท่านั้น สี่เหลี่ยม process มีขนาด 32×32 เพื่อให้อยู่ต่ำกว่าเกณฑ์ขั้นต่ำของ node ที่ 60×40 ใน geometry-checker ส่วน macromolecule คือ node ที่กฎของเส้นเชื่อม (connector rules) ยึดเกาะด้วย และวงกลม source/sink มีขนาดระดับตกแต่งซึ่งอยู่ต่ำกว่าเกณฑ์ขั้นต่ำดังกล่าวเช่นกัน

**ข้อกำหนดแบบ Machine-readable (Machine-readable contract).** Species, processes และ compartment ต้องมี ID ที่คงที่ ทุก arc ต้องระบุ `data-kind`, `data-from` และ `data-to` สคริปต์ `scripts/verify-sbgn.py` จะรายงาน error หากพบกรณีต่อไปนี้: ID ซ้ำกัน, ปลายทาง (endpoint) ที่หาไม่พบ, arc ที่ path ที่วาดไม่ได้เริ่มต้นที่ขอบของ glyph `data-from` และสิ้นสุดที่ขอบของ glyph `data-to`, arc ที่มี `M` subpath มากกว่าหนึ่งตัว, arc ที่สัมผัสกับ glyph อื่นหรือสัมผัสกับ glyph ของตัวเองในจุดอื่นที่ไม่ใช่ปลายทั้งสองข้าง, arc ที่ถูกซ่อนด้วย `display`, `visibility`, `opacity`, `stroke-opacity`, `stroke` หรือ `stroke-width`, ส่วนประกอบของ glyph ที่วาดออกนอกกรอบ bounds rect, arc ที่ไม่มี `data-kind` หรือใช้ค่าที่ไม่รู้จัก, arc ที่ละเมิดกฎ bipartite, macromolecule ที่วาดอยู่นอก compartment ของตน, glyph หรือ arc ที่ถูกย้ายตำแหน่งด้วย `transform` หรือ positional CSS และภาพที่มีจำนวนองค์ประกอบเกินเพดานของ Bruno ให้จัดวาง glyph ด้วย `x`, `y`, `width` และ `height` เท่านั้น และวาด arc ในพิกัดของแผนผังด้วย path data เท่านั้น `<path>`, `<line>`, `<polyline>`, `<polygon>` หรือ `<use>` อื่นๆ ทั้งหมดในแผนผังต้องเป็น arc ที่ประกาศไว้ ตัวอย่างคำอธิบายสัญลักษณ์ (legend) ให้ใส่ไว้ใน `<g data-role="legend">` โดยใช้เฉพาะ `<line>`, `<rect>`, `<circle>` และ `<text>` และต้องวางให้พ้นจาก glyph ทุกตัว ห้าม arc ตัดกัน สัมผัสกัน ซ้อนทับกัน หรือไปสิ้นสุดบนอีกเส้นหนึ่ง โดยวัดจากเส้น stroke ที่วาดรวมถึงส่วนโค้งและมุม เส้น arc สองเส้นสามารถใช้ร่วมกันได้เฉพาะ port บนขอบของ glyph เท่านั้น ให้หาทางอ้อมก่อนเสมอ และหาก layout บังคับให้ต้องมีการตัดกันหนึ่งจุด ให้ทำสะพานข้าม (hop) ตามแนวทางใน [type-architecture.md](type-architecture.md#crossing-arrows--bridge--hop) แผนผังที่ให้มาจะมีอยู่หนึ่งจุดตรงที่เส้น product ของ v3 ข้ามเส้นของ v4

## Budget

macromolecules ≤7, processes ≤6, compartment ≤1, source/sink glyphs ≤2, arcs ≤16, accent elements 2 เพดานนี้ใช้แทนแถว 9 nodes และ 12 arrows ใน SKILL.md §7 สำหรับ SBGN เท่านั้น (ดู [layout-budget.md](layout-budget.md#complexity-budget-per-diagram)) ส่วนแถวทั่วไปอื่นๆ ยังคงมีผลตามเดิม เพดานดังกล่าวนำมาจากตัวอย่าง Bruno_JExpBot2016: carotenoid species เจ็ดตัว, ปฏิกิริยา cleavage หกปฏิกิริยา และ cytosol หนึ่งแห่ง หากมี species มากกว่านี้ → ให้แยกแผนผัง (ภาพรวมของ pools ก่อน แล้วค่อยแยกหนึ่ง cleavage family)

## Anti-patterns

- ลูกศรเชื่อมระหว่าง species–species โดยไม่มี process node — แบบนั้นคือ flowchart และเป็นการซ่อนปฏิกิริยาไว้
- การนำกล่อง database หรือ architecture มาใช้แทน macromolecule
- การใช้สีเป็นตัวแยกแยะเพียงอย่างเดียวระหว่าง consumption และ modulation — หัวลูกศร (markers) ต้องต่างกัน เพราะเมื่อแสดงผลแบบ greyscale ต้องยังแยกแยะออกจากกันได้
- การนำเข้า SBML หรือ SBGN-ML ใน skill นี้ — ให้เขียนขึ้นจาก prompt เท่านั้น ตัว extractor เป็นส่วนงานแยกต่างหากในภายหลัง
- การยุบ compartment ให้เหลือแค่คำบรรยาย (`all of this is cytosol`) — compartment ต้องเป็น glyph

## ตัวอย่าง

- `assets/example-sbgn.html` — การแตกตัวของแคโรทีนอยด์ Bruno, ธีมสว่างแบบมินิมอล
- `assets/example-sbgn-dark.html` — ID, topology และพิกัดเดียวกันทั้งหมด, ธีมมืด
- `assets/example-sbgn-full.html` — การจัดหน้าเต็มรูปแบบของแผนผังเดียวกัน
