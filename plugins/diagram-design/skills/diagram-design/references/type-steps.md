# Steps

**เหมาะสำหรับ:** ลำดับขั้นตอนสั้นๆ ที่เรียงตามลำดับความสำคัญ โดยแต่ละขั้นตอนต้องมีหมายเลข สัญลักษณ์ภาพขนาดกะทัดรัด ชื่อเรื่อง และคำอธิบายสั้นๆ หนึ่งข้อ ใช้สำหรับวิธีการทำงาน playbook ขั้นตอน onboarding, launch checklist และคำอธิบาย "วิธีการทำงาน"

เลือกใช้ **Timeline** เมื่อระยะห่างสื่อถึงเวลาที่ผ่านไปจริง, **Flowchart** เมื่อเส้นทางมีการแตกแขนง, **Swimlane** เมื่อความเป็นเจ้าของและการส่งต่องานมีความสำคัญ และ **Process** เมื่อแต่ละขั้นตอนต้องแสดงผู้ดำเนินการ เครื่องมือ หรือ input/output payload ส่วน Steps จะมี rail เดียว ไม่มีทางแยก ไม่มีสเกลเวลา และไม่มี lane ของผู้ดำเนินการ

---

## 1. Inputs

```yaml
steps:                         # 3..7, left to right
  - number: "01"
    title: "Frame"
    description: ["Define the decision", "and its success signal"]
    icon: file                 # optional; from primitive-icons.md
  - number: "02"
    title: "Research"
    description: ["Gather evidence from", "customers and operators"]
    icon: users
  - number: "03"
    title: "Synthesize"
    description: ["Turn observations into", "one testable direction"]
    icon: search
    focal: true
  - number: "04"
    title: "Decide"
    description: ["Commit the scope and", "name the trade-offs"]
    icon: database
  - number: "05"
    title: "Ship"
    description: ["Release, measure, and", "feed learning forward"]
    icon: container
dark: false
```

ข้อกำหนด:

- `steps` มี 3–7 รายการ หากน้อยกว่าสามรายการให้ใช้แบบ list หากมากกว่าเจ็ดรายการต้องจัดกลุ่มหรือแยกเป็นไดอะแกรมที่สอง
- ต้องมีเพียงหนึ่งขั้นตอนเท่านั้นที่เป็น `focal: true` ซึ่งเป็นจุดตัดสินใจ การเปลี่ยนแปลง หรือความเสี่ยงที่ภาพนี้ต้องการเน้นย้ำ
- `number` ใช้เลขสองหลักสำหรับขั้นตอนที่น้อยกว่า 100 (`01`, `02`, …) เพื่อให้ rail ดูสม่ำเสมอเวลาสแกนสายตา
- `description` มีความยาวหนึ่งหรือสองบรรทัดสั้นๆ แต่ละบรรทัดไม่เกิน 26 ตัวอักษรตามขนาดตัวอักษรมาตรฐาน ให้เขียนใหม่แทนการลดขนาดตัวอักษร
- `icon` เป็นทางเลือก (optional) และต้องมาจาก [`primitive-icons.md`](primitive-icons.md) หากไม่มีชุด icon ที่เข้ากันให้ตัด icon ออกจากทุกขั้นตอน ห้ามผสม line icon, emoji และ brand mark เข้าด้วยกัน

---

## 2. Layout grammar

Canvas มาตรฐานของ `doc-wide` คือ `1280×720` พิกัดโครงสร้างทั้งหมดจะวางอยู่บน 4px grid

```text
outer_x          = 80
rail_y           = 240
rail_h           = 48
n                = len(steps)
usable_w         = 1280 - 2 * outer_x
stage_w          = min(224, 4 * floor(usable_w / (4 * n)))
content_w        = n * stage_w
start_x          = (1280 - content_w) / 2
stage_x(i)       = start_x + i * stage_w
stage_cx(i)      = stage_x(i) + stage_w / 2
medallion_cy     = rail_y + rail_h / 2
medallion_r      = 36
number_y         = 164
number_rule_y    = 184..220
title_y          = 360
description_y    = 388, 408
legend_rule_y    = 600
legend_y         = 636
```

ค่านี้จะได้ความกว้าง stage 224px สำหรับ 3–5 ขั้นตอน, 184px สำหรับ 6 ขั้นตอน และ 160px สำหรับ 7 ขั้นตอน ให้คง `stage_w` ไว้บน 4px grid จัดกึ่งกลาง rail รวม และรักษาระยะห่างระหว่างคอลัมน์คำอธิบายอย่างน้อย 24px หากข้อความไม่พอดีกับคอลัมน์ที่แคบลงในแบบ 6 หรือ 7 ขั้นตอน ให้ขยาย canvas หรือเขียนข้อความใหม่ ห้ามลดขนาดชุดตัวอักษร (type ramp)

### Rail

- วาด horizontal rail ต่อเนื่องเป็นเส้นเดียวจาก `stage_x(0)` ถึง `stage_x(n-1) + stage_w`
- แต่ละ stage จะเป็นเจ้าของ segment ขนาด `stage_w × 48` สลับสีพื้นหลังระหว่าง `ink @ 0.05` และ `ink @ 0.09` เพื่อแสดงการแบ่งส่วนให้ชัดเจนโดยไม่ต้องเพิ่มชุดสีใหม่
- focal segment ใช้ `accent-tint` พร้อมเส้นขอบบนและล่าง `accent` ขนาด 1px
- ตัว rail เองสื่อถึงลำดับอยู่แล้ว ห้ามเพิ่มลูกศรระหว่าง stage ที่อยู่ติดกันเพราะจะซ้ำซ้อนกับ layout

### Number and guide

- Number: ใช้บทบาท `{eyebrow}`, ขนาด 8px, weight 600, letter-spacing `0.14em`, จัดกึ่งกลางที่ `stage_cx(i)`
- Guide: เส้นแนวตั้งขนาด 1px จาก `y=184` ถึง `y=220`, ใช้ `rule-solid`; ส่วน focal guide ใช้ `accent`
- ค่าเริ่มต้นของหมายเลขใช้สี `muted` และใช้ `accent` สำหรับขั้นตอนที่เป็น focal

### Icon medallion

- จุดศูนย์กลางวงกลมที่ `(stage_cx(i), 264)`, รัศมี 36
- วาดวงกลม `paper` แบบทึบก่อนเพื่อไม่ให้ rail ทะลุขึ้นมา จากนั้นวาดเส้นขอบขนาด 1px
- ค่าเริ่มต้นของเส้นขอบและ icon ใช้ `ink`; ส่วนของ focal ใช้ `accent` สำหรับเส้นขอบและ icon และตัววงกลมอาจใช้ `accent-tint`
- วาง primitive ขนาด 24×24 หนึ่งตัวที่ `(stage_cx(i)-12, 252)` โดย icon มีไว้เพื่อตกแต่ง (`aria-hidden="true"`) ส่วนชื่อสำหรับ accessibility จะมาจาก title และ description ของ SVG

### Copy block

- Title: ใช้บทบาท `{node-name}`, ขนาด 12px, weight 600, จัดกึ่งกลางที่ `y=360`
- Description: ใช้บทบาท `{sublabel}`, ขนาด 9px, จัดกึ่งกลาง, ไม่เกินสองบรรทัดที่ `y=388` และ `y=408`
- Title ใช้ `ink`; description ใช้ `muted` สำหรับ focal title อาจใช้ `accent` ได้ แต่ description ยังคงใช้ `muted`

---

## 3. กฎของ Focal และสี

มีเพียงหนึ่งขั้นตอนที่เป็น focal ให้จัดการหมายเลข, guide, rail segment, เส้นขอบ/icon ของ medallion และ title เป็นหน่วยภาพเดียวกัน ขั้นตอนที่เหลือทั้งหมดให้คงความเป็นกลางไว้

ห้ามกำหนดเฉดสีที่แตกต่างกันให้แต่ละขั้นตอน การใช้รูปแบบ infographic ห้าสีที่คุ้นเคยจะเปลี่ยนการดูลำดับให้กลายเป็นการต้องมานั่งอ่าน legend และขัดแย้งกับกฎ 1–2 accent โดยรวม หากแต่ละ stage สื่อถึงหมวดหมู่จริงๆ ไม่ใช่ลำดับ ให้ใช้ chart หรือประเภทอื่นที่สีสื่อถึงข้อมูล

---

## 4. Legend

ใช้แถบด้านล่างเฉพาะเมื่อต้องอธิบายสถานะ focal เท่านั้น ตัวอย่างมาตรฐานแสดงดังนี้:

- medallion ขอบสีกลาง — `Stage`
- medallion ขอบสี accent — `Focal stage`
- หมายเหตุตัวเอียง — `Equal spacing shows order, not elapsed time.`

หาก title หรือ subtitle ระบุชื่อ focal stage ไว้แล้วและความแตกต่างชัดเจนอยู่แล้ว ให้ลบ legend ออก

---

## 5. Reproducibility checklist

1. จำนวนขั้นตอนอยู่ระหว่าง 3–7 และมีเพียงรายการเดียวที่เป็น focal
2. จุดเริ่มต้นของขั้นตอน ความกว้าง segment จุดศูนย์กลาง medallion และจุดยึดข้อความคำนวณมาจากข้อ 2
3. rail ต่อเนื่องเป็นเส้นเดียว ไม่มีช่องว่าง หัวลูกศร หรือเส้นเชื่อมแนวทแยง
4. ทุก medallion มีพื้นหลัง `paper` แบบทึบอยู่ใต้เส้นขอบ
5. ทุกขั้นตอนมี icon จาก `primitive-icons.md` อย่างละหนึ่งตัว หรือตัด icon ออกทั้งหมด
6. Title คงขนาดไว้ที่ 12px และ description ที่ 9px หากข้อความยาวให้เขียนใหม่ ห้ามลดขนาด
7. ขั้นตอน focal เป็นเพียง stage เดียวที่ใช้สี accent
8. SVG ใช้ accessible SVG contract และตัว wrapper เป็นตัวจัดการ horizontal scrolling

---

## 6. สิ่งที่ `verify-steps.py` ต้องการ

ตัวตรวจสอบจะอ่าน attribute ดังนั้นทุก mark ต้องผูกกับ stage ของตัวเองและวาดตามที่ระบุไว้อย่างถูกต้อง

- **Bindings.** แต่ละ stage มี rail `<rect data-role="rail">` หนึ่งอัน, medallion `<circle data-role="medallion">` หนึ่งอัน และ number `<text data-role="number">` หนึ่งอัน ทั้งหมดใช้ `data-step` ที่ไม่ซ้ำกันเป็นค่าเดียวกัน นอกจากนี้ rail ต้องมี `data-index` 1..n เรียงจากซ้ายไปขวา และต้องมี rail กับ medallion ของมันเพียงคู่เดียวเท่านั้นที่มี `data-focal="true"`
- **Geometry.** rail ทุกอันใช้ `y`, `width` และ `height` ร่วมกันและวางต่อกันสนิทปลายชนปลาย medallion จัดกึ่งกลางบน segment ของตัวเองด้วยรัศมีเดียวกัน ส่วน number จัดกึ่งกลางที่ตำแหน่ง `x` และแสดง index แบบเลขสองหลัก ทุก mark ต้องอยู่ภายใน viewBox
- **Allowed attributes.** rail ใช้ได้เฉพาะ `x y width height fill fill-opacity`, medallion ใช้ได้เฉพาะ `cx cy r fill stroke stroke-width`, number ใช้ได้เฉพาะ `x y fill font-size font-weight font-family text-anchor` รวมถึง `data-*` binding ของแต่ละตัว ห้ามใช้ `style`, `class`, `id`, `transform`, `dx`/`dy`, `opacity` หรือ attribute อื่นใด และ number ต้องมีเฉพาะข้อความตัวเลขของตัวเองเท่านั้น
- **Groups.** mark ต้องอยู่ภายในกลุ่ม `<g>` ธรรมดาของ root `<svg>` เพียงตัวเดียวเท่านั้น ห้ามอยู่ใน `defs`, `svg` ซ้อน หรือ element อื่นใด กลุ่มที่ครอบ mark ใช้ได้เฉพาะ `aria-hidden fill stroke stroke-width stroke-linecap stroke-linejoin font-family font-size font-weight letter-spacing text-anchor` ห้ามมี attribute ซ้ำกันบน element เดียว
- **Paint and type.** `<rect>` ตัวแรกใน SVG คือพื้นกระดาษ (`#f5f5f5` สำหรับโหมดสว่าง, `#2d3142` สำหรับโหมดมืด) rail ต้องเติมสีด้วย house ink ที่ไม่ใช่สีกระดาษและมีค่า alpha มากกว่า 0 เส้นขอบของ medallion และ number ใช้ house ink ที่มีค่า alpha 0.4 ขึ้นไป number ต้องคำนวณได้ font-size ตั้งแต่ 8 ขึ้นไป, font family ที่ขึ้นต้นด้วย Geist, Geist Mono หรือ Instrument Serif และ `text-anchor="middle"` ความกว้างของ stroke ต้องไม่เกิน 4
- **Page and CSS.** กำหนดสไตล์ของ mark ด้วย presentation attribute กฎของ stylesheet ที่เข้าถึง SVG ได้อนุญาตให้ตั้งค่าเฉพาะ `box-sizing`, `margin`, `padding` และ custom properties เท่านั้น ห้ามมีกฎใดที่ขยับหรือซ่อนแผนภาพ ดูรายการกฎของหน้าเว็บทั้งหมดได้ใน CONTRIBUTING.md

ตัวอย่างแผนภาพ 3 stage ขั้นต่ำที่ผ่านการตรวจสอบ โดยให้ stage ที่สองเป็นจุดโฟกัส:

```html
<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="steps-min-title steps-min-desc">
  <title id="steps-min-title">Plan, build, ship</title>
  <desc id="steps-min-desc">Three equal stages on one rail; build is the focal stage.</desc>
  <rect width="100%" height="100%" fill="#f5f5f5"/>
  <g aria-hidden="true">
    <rect x="304" y="240" width="224" height="48" fill="rgba(45,49,66,0.05)" data-role="rail" data-step="plan" data-index="1"/>
    <rect x="528" y="240" width="224" height="48" fill="rgba(191,69,32,0.08)" data-role="rail" data-step="build" data-index="2" data-focal="true"/>
    <rect x="752" y="240" width="224" height="48" fill="rgba(45,49,66,0.05)" data-role="rail" data-step="ship" data-index="3"/>
  </g>
  <g font-family="'Geist Mono', monospace" font-size="8" font-weight="600" letter-spacing="0.14em" text-anchor="middle">
    <text x="416" y="164" fill="#4f5d75" data-role="number" data-step="plan">01</text>
    <text x="640" y="164" fill="#bf4520" data-role="number" data-step="build">02</text>
    <text x="864" y="164" fill="#4f5d75" data-role="number" data-step="ship">03</text>
  </g>
  <g aria-hidden="true" fill="#f5f5f5" stroke-width="1">
    <circle cx="416" cy="264" r="36" stroke="#2d3142" data-role="medallion" data-step="plan"/>
    <circle cx="640" cy="264" r="36" stroke="none"/>
    <circle cx="640" cy="264" r="36" fill="rgba(191,69,32,0.08)" stroke="#bf4520" data-role="medallion" data-step="build" data-focal="true"/>
    <circle cx="864" cy="264" r="36" stroke="#2d3142" data-role="medallion" data-step="ship"/>
  </g>
</svg>
```

---

## 7. Anti-patterns

- แถบ stage สีรุ้งที่ไม่ได้สื่อความหมายเชิงหมวดหมู่
- ใช้ Steps กับเหตุการณ์ที่มีวันที่ระบุ, การตัดสินใจแบบแตกแขนง, การส่งต่องานระหว่างผู้เกี่ยวข้อง หรือ feedback loop
- เขียนเป็นย่อหน้าใต้แต่ละ stage; ขีดจำกัดสูงสุดคือสองบรรทัดสั้นๆ
- ใช้สไตล์ icon ต่างกันในแต่ละ stage, ใช้ emoji ปนกับ line icon หรือใช้ icon ที่ซ้ำกับชื่อหัวข้อโดยไม่ได้ช่วยเพิ่มการจดจำ
- ใส่หัวลูกศรคั่นระหว่างทุก segment ที่ติดกัน เพราะ rail จากซ้ายไปขวาสื่อความหมายว่า “ถัดไป” อยู่แล้ว
