# สเปกเอาต์พุตการนำเข้า Draw.io — format × size × detail × audience

ตัวเลือก 4 อย่างเป็นตัวกำหนดว่าไดอะแกรมที่นำเข้าจะออกมาเป็นแบบไหน ให้ตั้งค่า**ก่อน**เริ่มวาดใหม่ — เพราะส่งผลต่อไฟล์ผลลัพธ์, layout, type ramp, จำนวน node และถ้อยคำ การมาแก้ย้อนหลังจึงหมายถึงต้องวาดใหม่ทั้งหมด

| ตัวเลือก | คำถามที่ตอบ | ค่าเริ่มต้น |
|---|---|---|
| **Format** | ไฟล์นี้จะนำไปวางที่ไหน? | `html` |
| **Size** | canvas ใหญ่แค่ไหน และผู้อ่านอยู่ห่างเพียงใด? | `doc-inline` |
| **Detail level** | จำลองทุก element หรือบีบอัดให้กระชับ? | `balanced` |
| **Audience** | ถ้อยคำควรมีความเป็นเทคนิคมากแค่ไหน? | `mixed` |

อนุมานตัวเลือกที่ชัดเจนจากคำขอ (เช่น "for my deck" สื่อถึง preset สำหรับสไลด์) ถามคำถามสั้นๆ หนึ่งข้อสำหรับส่วนสำคัญที่ยังคลุมเครือ หากผู้ใช้ไม่ได้เจาะจง ให้ใช้ค่าเริ่มต้นด้านบนและแจ้งให้ทราบว่าใช้ค่าใดบ้าง

---

## 1. Format

| Format | ไฟล์ผลลัพธ์ | สิ่งที่คงไว้ | สิ่งที่ตัดออก |
|---|---|---|---|
| `html` | `.html` แบบ self-contained (ค่าเริ่มต้น) | header, ไดอะแกรม, การ์ดสรุป, footer, live font | ไม่มี |
| `svg` | `.svg` ข้างไฟล์ต้นฉบับ | `<svg>` node, ข้อความแบบ vector | editorial wrapper; font จะถูกแทนที่ในเครื่องมือออฟไลน์ |
| `png` | `.png` ที่ `device_scale_factor` | pixel ตามที่เบราว์เซอร์เรนเดอร์ทุกประการ | ความสามารถในการแก้ไขแบบ vector |
| `pdf` | เอกสาร vector `.pdf` (`export_pdf.py`) | path แบบ vector คมชัด, ข้อความเลือกคัดลอกได้, พื้นหลัง dark/light | ตัวควบคุมแอนิเมชันแบบ live |
| `html+png` | ทั้งสองอย่าง | — | — |

ให้สร้าง HTML ก่อนเสมอ — `svg` และ `png` จะถูกสร้าง*จาก* HTML ผ่าน [`export.md`](export.md) อย่าเขียนไฟล์ SVG ด้วยตัวเองโดยตรงเด็ดขาด HTML คือ source of truth และเป็น artifact เดียวที่เกณฑ์ taste gate (SKILL.md §9) ใช้อ้างอิง

เลือกตามปลายทาง:

| ปลายทาง | Format | Size preset |
|---|---|---|
| บล็อก, README, เว็บเอกสาร | `html` (embed) หรือ `png` | `doc-inline` |
| Keynote / PowerPoint / Google Slides | `png` @2 | `slide-16x9` |
| Figma / Illustrator / แก้ไขต่อ | `svg` | `fit` |
| X / LinkedIn / การ์ดลิงก์ OG | `png` @2 | `social-og` |
| เอกสารแจกแบบพิมพ์, สไลด์ PDF | `png` @3 | `print-a4-landscape` |
| Confluence / Notion / wiki ภายใน | `png` @2 | `doc-wide` |

---

## 2. Size

preset จะเป็นตัวกำหนด `viewBox` ของ SVG ทุกค่าด้านล่างหารด้วย 4 ลงตัว กฎ grid ใน SKILL.md §7 จึงยังคงใช้ได้

| Preset | viewBox | อัตราส่วน | PNG @2 | Type ramp | การใช้งาน |
|---|---|---|---|---|---|
| `doc-inline` (ค่าเริ่มต้น) | `0 0 960 600` | 8:5 | 1920×1200 | standard | ไดอะแกรมกว้างเท่าเนื้อหาในบทความหรือ README |
| `doc-wide` | `0 0 1280 720` | 16:9 | 2560×1440 | standard | เอกสารเต็มความกว้าง, หน้า wiki |
| `slide-16x9` | `0 0 1280 720` | 16:9 | 2560×1440 | presentation | สไลด์นำเสนอ, ฉายโปรเจกเตอร์ |
| `slide-4x3` | `0 0 1024 768` | 4:3 | 2048×1536 | presentation | เทมเพลตสไลด์รุ่นเก่า |
| `social-og` | `0 0 1200 632` | ~1.9:1 | 2400×1264 | presentation | การ์ดพรีวิวลิงก์ |
| `social-square` | `0 0 1080 1080` | 1:1 | 2160×2160 | presentation | โพสต์ฟีด, carousel |
| `print-a4-landscape` | `0 0 1120 792` | ~1.41:1 | @3 → 3360×2376 | print | A4 แนวนอน, ขอบ ~10mm ที่ 96dpi |
| `print-a3-landscape` | `0 0 1584 1120` | ~1.41:1 | @3 → 4752×3360 | print | A3 แนวนอน, ขอบ ~10mm ที่ 96dpi |
| `print-letter-landscape` | `0 0 1056 816` | ~1.29:1 | @3 → 3168×2448 | print | US Letter แนวนอน |
| `fit` | คำนวณจากเนื้อหา | ใดๆ | @2 | standard | ส่งต่องาน vector; ไม่มีกรอบตายตัว |

### การรักษาขนาด canvas บนหน้าจอแคบ

SVG จะคงความกว้างที่อ่านได้บนมือถือแทนที่จะย่อตามหน้าจอ ดังนั้น `min-width` จึงต้องเป็น**ความกว้างของ viewBox ของ preset ที่ใช้อยู่** — ไม่ใช่ตัวเลขตายตัว หากปักหมุดต่ำกว่านั้น ภาพวาดทั้งหมดจะถูกย่อขนาดลงพร้อมกับ type ramp ด้วย: ชื่อ node ขนาด 12px บน viewBox 1280 ของ `doc-wide` ที่ถูกปักหมุดไว้ที่ 900 จะวาดออกมาที่ขนาด 8.4px ซึ่งต่ำกว่าทุกเกณฑ์ขั้นต่ำที่สเปกนี้กำหนดไว้ และไม่มีอะไรบนหน้าจอแจ้งเตือนให้รู้

canvas ที่กว้างขนาดนั้นต้องมีจุดให้เลื่อนดูได้ ให้วางไว้ใน wrapper ที่เลื่อนได้ในตัวเอง ไม่เช่นนั้นเอกสารทั้งหน้าจะเลื่อนไปด้านข้าง และ node ฝั่งขวาจะหายไปเว้นแต่ผู้อ่านจะนึกขึ้นได้ว่าต้องเลื่อนหา:

```html
<div class="diagram-container">
  <svg viewBox="0 0 960 600" …> … </svg>
</div>
```

```css
.diagram-container { width: 100%; overflow-x: auto; }
svg { width: 100%; min-width: 960px; display: block; }
```

มีสองรูปแบบที่ต้องระวังเป็นพิเศษ grid item หรือ flex item ที่จัดกึ่งกลางจะปรับขนาดตัวเองตามความกว้าง max-content ของ SVG ทำให้ `width: 100%` ของ wrapper อ้างอิงกับ item ที่กว้างนั้นและไม่เกิดการเลื่อน — ให้กำหนด `max-width: 100%; min-width: 0` ให้ item นั้น และเมื่อ ancestor มี `overflow: hidden` (กรอบหน้าต่าง, การ์ดที่ถูกตัดขอบ) ตัว SVG จะถูกตัดทิ้งแทนที่จะเลื่อนได้: ไม่มี scrollbar, ไม่มี page overflow และการตรวจสอบ page-overflow จะรายงานว่าไฟล์ผ่านปกติเพราะเนื้อหาถูกตัดทิ้งไปแล้วแทนที่จะล้นออกมา wrapper จึงต้องอยู่**ข้างใน** ancestor นั้น

กระดาษไม่มี scrollbar ดังนั้นบนหน้ากระดาษ wrapper เดียวกันจะตัดขอบแทนการเลื่อน ให้ปลดล็อกทั้งคู่ในโหมดพิมพ์และปล่อยให้ภาพวาดย่อขนาดให้พอดี — เล็กกว่าแต่ครบถ้วนย่อมดีกว่าคมชัดแต่โดนตัดขาด กฎนี้ต้องอยู่**หลัง**กฎของ `svg` เพราะ media query ไม่ได้เพิ่ม specificity และกฎธรรมดาที่อยู่ทีหลังจะชนะ:

```css
@media print {
  .diagram-container { overflow-x: visible; }
  svg { min-width: 0; }
}
```

`scripts/lint-render.py --all` จะเรนเดอร์ทุกเทมเพลตที่ความกว้าง 390px และแจ้งล้มเหลวเมื่อพบ page overflow, SVG ที่ถูกตัดขอบจนเข้าถึงไม่ได้, ไม่มีตัวเลื่อนเฉพาะจุด หรือ `min-width` ที่ไม่ตรงกับ viewBox — รวมถึงกรณีที่ไม่ได้ระบุไว้ ซึ่งปล่อยให้ SVG ย่อขนาดลงบนมือถือและดึง type ramp ลงตามไปด้วย

### การคำนวณ `fit`

ปัดค่า bounding box ของเนื้อหา**ขึ้น**เป็นพหุคูณของ 4 ถัดไป จากนั้นบวก chrome คงที่: ขอบด้านนอก 40px ทุกด้าน บวก 60px ที่ด้านล่างสำหรับแถบ legend อย่าปล่อยให้เนื้อหาชิดขอบ viewBox เด็ดขาด

### Type ramp ตามคลาสขนาด

ชื่อ node จะดูเล็กลงเมื่อเทียบกับ canvas ที่ใหญ่ขึ้น — อย่าปล่อยให้เป็นแบบนั้น ให้ปรับขนาด ramp ตาม preset เพื่อให้สไลด์ที่ฉายขึ้นจอยังคงอ่านได้จากแถวหลังสุด

| บทบาท | standard | presentation | print |
|---|---|---|---|
| Title (Instrument Serif) | 28 | 40 | 32 |
| Node name (Geist 600) | 12 | 16 | 12 |
| Sublabel (Geist Mono) | 9 | 12 | 9 |
| Arrow label (Geist Mono) | 8 | 12 | 8 |
| Eyebrow / tag (Geist Mono) | 8 | 8 | 8 |
| Node box min height | 48 | 64 | 48 |
| Min gap between nodes | 24 | 40 | 24 |

ตระกูล font ที่ระบุในตารางเหล่านี้เป็นของ skin เริ่มต้น และเป็นค่าที่ `scripts/verify-docs-sync.py` ผูกขนาดแต่ละตัวเข้าด้วยกัน ภายใต้ skin แบบกำหนดเอง ให้อ่านค่าเหล่านี้เป็นบทบาท `title`, `node-name`, `sublabel`, `arrow-label` และ `eyebrow` จาก [`style-guide.md`](style-guide.md); การอ้างอิงประเภทจะเขียนบทบาทเหล่านั้นในรูปแบบ `{node-name}` เป็นต้น

ทุก `font-size` ต้องเป็นหนึ่งในค่าของบทบาทด้านบนสำหรับ preset ที่ใช้อยู่ หรือเป็นหนึ่งในข้อยกเว้นที่ระบุชื่อไว้เหล่านี้:

| ข้อยกเว้น | Font | ขนาด |
|---|---|---|
| คำอธิบายแบบหนาแน่น: legend keys, axis ticks, chart data labels, source lines, in-box tags | Geist Mono หรือ Geist regular | 7 ถึง 11, ใช้ทศนิยมครึ่งหนึ่งได้ |
| ชื่อชุดข้อมูลหรือแถวของชาร์ต: bar category, line หรือ bump series, gantt row, matrix header | Geist 600 | 10 ถึง 11 |
| หัวข้อกลุ่มหรือเอนทิตี | Geist 600 | 14 |
| ตัวเลขลายน้ำตกแต่งที่ค่า opacity 0.08 หรือต่ำกว่า | ใดๆ | ใดๆ |

ข้อยกเว้นจะผูกติดกับ font ที่ระบุคู่กัน รวมถึงน้ำหนักด้วย: Geist ที่น้ำหนัก 600 ขึ้นไปคือเสียงของ node-name ส่วน Geist ที่เบากว่าคือคำอธิบายประกอบ ดังนั้นชื่อ node ที่ใช้ Geist 600 ไม่สามารถยืมช่วงคำอธิบายแบบหนาแน่นลงไปถึง 7 ได้ และ tick ที่ใช้ Geist Mono ก็ไม่สามารถยืมขนาด 14 ที่สงวนไว้สำหรับหัวข้อได้ แถวของชาร์ตถือชื่อด้วยเสียง Geist 600 เดียวกันในระดับที่ ramp ไม่มีแถวรองรับ ซึ่งเป็นเหตุผลว่าทำไมจึงมีข้อยกเว้นของตัวเองแทนที่จะเป็นใบอนุญาตให้ย่อขนาด: `type-bar.md`, `type-gantt.md` และ `type-line.md` ล้วนกำหนดชื่อนั้นไว้ที่ 10 หรือ 11

สิ่งอื่นใดนอกเหนือจากนี้ถือเป็นบั๊กในไดอะแกรม ไม่ใช่ขนาดใหม่ ข้อยกเว้นเดียวที่เปิดไว้คือรายการแบบปิดด้านล่างนี้

### ขนาด legacy ที่ลงทะเบียนไว้

มี 33 ขนาดที่ประกาศไว้ใน 16 ไฟล์ซึ่งมีอยู่ก่อนสัญญา (contract) นี้ โดยถูกบันทึกไว้ที่นี่เพื่อให้กฎข้างต้นมีความชัดเจนแน่นอนไม่ใช่แค่แนวทาง และถูกตรึงไว้ไม่ให้รายการเพิ่มขึ้นโดยพลการ `scripts/verify-docs-sync.py` จะอ่านแถวเหล่านี้เทียบกับไฟล์จริง และจะ fail หากพบว่ามีไฟล์ใดเพิ่มขนาดนอกเกณฑ์ (off-ramp size), ขนาดหายไป, หรือไฟล์ถูกลบออกจากดิสก์

แต่ละขนาดถูกลงทะเบียนผูกกับ font ที่ใช้งาน เพราะเป็นสิ่งที่ตัวตรวจสอบ (sweep) ใช้เช็ก ระบบจะจัดประเภททุก element ก่อน โดย resolve `class` attribute ผ่าน stylesheet, แปลง `var(--font-mono)` กลับไปยัง font family ที่ระบุ, และแปลง token `{node-name}` ไปยังแถวของ ramp ที่เป็นเจ้าของ จากนั้นจึงใช้เฉพาะข้อยกเว้นที่เปิดให้สำหรับ font นั้น ขนาดตาม role มาตรฐานยังคงรวมเป็นชุดเดียวกัน (one union) ดังนั้นขนาดใดๆ ที่อยู่บน ramp ของ role ใดก็ตามจะถือว่าตรงตามสัญญาไม่ว่าจะปรากฏที่ใดก็ตาม element ที่ไม่สามารถอ่าน font ได้จะไม่ได้รับข้อยกเว้นเลย ระบบจะอ่าน `<svg>` และกฎ CSS ใดๆ ที่ใช้กับ element ภายในนั้น ดังนั้นข้อความรอบๆ diagram จึงไม่นับเป็นประเภทข้อความของ diagram

| ไฟล์ | ขนาด | รายละเอียด |
|---|---|---|
| `assets/example-data-flow.html` | Geist Mono 5, Geist Mono 6 | ข้อความ chip และ label ของ role ทั้งคู่ตั้งค่าใน CSS |
| `assets/example-data-flow-dark.html` | Geist Mono 5, Geist Mono 6 | ข้อความ chip และ label ของ role ทั้งคู่ตั้งค่าใน CSS |
| `assets/example-data-flow-full.html` | Geist Mono 5, Geist Mono 6 | ข้อความ chip และ label ของ role ทั้งคู่ตั้งค่าใน CSS |
| `assets/example-nested.html` | Instrument Serif 14, Instrument Serif 14 | ข้อความแทรก (aside) แบบ italic serif สองจุด |
| `assets/example-nested-dark.html` | Instrument Serif 14, Instrument Serif 14 | ข้อความแทรก (aside) แบบ italic serif สองจุด |
| `assets/example-nested-full.html` | Instrument Serif 14, Instrument Serif 14 | ข้อความแทรก (aside) แบบ italic serif สองจุด |
| `assets/example-paved-road-animated.html` | Geist 600 13 | ชื่อ boundary node |
| `assets/example-process.html` | Geist Mono 6 | role chip |
| `assets/example-process-dark.html` | Geist Mono 6 | role chip |
| `assets/example-process-full.html` | Geist Mono 6 | role chip |
| `assets/example-quadrant-consultant.html` | Geist 600 13 | dot glyph แบบ inline ใน `tspan` |
| `assets/example-queue-animated.html` | Geist 600 13, Geist 600 22, Geist 600 24 | คำอธิบายสถานะและตัวนับ fill สองตัว |
| `assets/example-treemap.html` | Geist 600 7, Geist 600 7, Geist 600 13, Geist 600 13 | cell index glyph สองตัวและชื่อ cell สองชื่อ |
| `assets/example-treemap-dark.html` | Geist 600 7, Geist 600 7, Geist 600 13, Geist 600 13 | cell index glyph สองตัวและชื่อ cell สองชื่อ |
| `assets/example-treemap-full.html` | Geist 600 7, Geist 600 7, Geist 600 13, Geist 600 13 | cell index glyph สองตัวและชื่อ cell สองชื่อ |
| `references/type-treemap.md` | Geist 600 13 | บรรทัดชื่อ cell ของ pattern ที่ระบุไว้ในเอกสาร |

diagram ใหม่จะไม่มีแถวเพิ่มที่นี่ การนำรายการเหล่านี้กลับเข้าสู่ ramp ถือเป็นการเปลี่ยนแปลงด้านภาพของตัวอย่างที่ส่งมอบไปแล้ว และควรแยกทำใน PR ของตัวเอง

ramp สำหรับงานนำเสนอหมายถึงจำนวน node ที่น้อยลง — ชื่อขนาด 16px ในกล่อง 64px จะกินพื้นที่ canvas หาก layout แบบ `slide-16x9` ใส่ไม่พอ นั่นคือตัวปรับขนาดกำลังบอกว่าตัวปรับความละเอียด (detail dial) ถูกตั้งไว้สูงเกินไป ให้ลดระดับความละเอียดลงแทนการย่อขนาดตัวอักษร

### พื้นที่ปลอดภัย (Safe areas)

- **ทุก preset:** ขอบนอก 40px; แถบ legend อยู่ที่ 60px ด้านล่างและห้ามวางอย่างอื่นในบริเวณนั้น
- **`social-og`:** เว้นขอบนอก 64px ให้โล่งทุกด้าน — การ crop ของ link-card ในแต่ละแพลตฟอร์มคาดเดาไม่ได้
- **`slide-*`:** เว้นพื้นที่ 80px ด้านล่างให้โล่งหาก template ของสไลด์มีแถบ footer; ให้ถามหากไม่แน่ใจ

---

## 3. ระดับความละเอียด (Detail level)

ปริมาณข้อมูลจากต้นฉบับที่ยังคงเหลืออยู่ นี่คือตัวปรับ *จำนวน* — ใช้ควบคุมว่าจะมีกี่ element ที่ผ่านเข้ามา ไม่ใช่การใช้ถ้อยคำ (ซึ่งอยู่ใน §4)

| ระดับ | Nodes | Edges | Sublabels | สิ่งที่คงเหลือ |
|---|---|---|---|---|
| `faithful` (詳細) | ≤24, แบ่ง zone | ≤32 | ทุก port, protocol, version | ทุก component ที่แตกต่างกันในต้นฉบับ จะรวมเฉพาะส่วนที่ซ้ำกันทุกประการเท่านั้น |
| `balanced` (default) | ≤12 | ≤16 | sublabel เชิงเทคนิคไม่เกิน 4 nodes | component ที่ขับเคลื่อนเนื้อหาหลัก; leaf cluster จะถูกยุบรวมเหลือกลุ่มละ 1 node |
| `simplified` (簡略) | ≤7 | ≤9 | ไม่มี | ความสามารถ (capabilities) และลำดับการทำงาน ส่วนโครงสร้างพื้นฐาน (infrastructure) จะถูกตัดออก |

`balanced` และ `simplified` อยู่ในงบประมาณความซับซ้อนมาตรฐาน (SKILL.md §7) **`faithful` จงใจเกินงบประมาณนั้น** — นั่นคือสิ่งที่ต้องแลก และมาพร้อมเงื่อนไขดังนี้:

1. **การแบ่ง zone เป็นข้อบังคับ** หากมีมากกว่า 9 nodes ทุก node ต้องอยู่ใน zone ที่มี label กำกับ (2–4 zones, เส้นขอบบางแบบ hairline, สีพื้น `paper-2`, zone label แบบ mono ตัวพิมพ์ใหญ่ที่มุมซ้ายบน) diagram ที่มี 20 nodes โดยไม่แบ่ง zone คือแผนผังการเดินสาย (wiring diagram) ไม่ใช่ schematic
2. **กฎของตัวเชื่อมต่อ (connector) ไม่ได้ผ่อนปรนลง** กฎข้อ 1–5 ใน SKILL.md §6 ยังคงบังคับใช้ที่ 24 nodes หากไม่สามารถเดินเส้นโดยไม่ให้ซ้อนทับกันได้ แสดงว่าคุณเกินขีดจำกัดจริงแล้ว — ให้แยก diagram
3. **หากเกิน 24 nodes ให้แยก** สร้าง diagram ภาพรวม (ใช้ zone เป็น node, ใช้ไวยากรณ์แบบ `balanced`) ร่วมกับ diagram รายละเอียดแยกตามแต่ละ zone ตั้งชื่อเป็น `<base>-overview.html`, `<base>-<zone>.html` ห้ามส่งมอบ canvas เดี่ยวที่มี 40 nodes เด็ดขาด
4. **Accent ยังคงจำกัดที่ 2** จำนวน node ที่มากขึ้นไม่ได้แปลว่าจะมีจุดเน้น (focal element) เพิ่มขึ้น

### ลำดับขั้นการลดทอน (Degrade ladder)

เมื่อต้นฉบับมีจำนวนเกินกว่าที่ระดับกำหนดไว้ ให้ตัดออกตามลำดับนี้และหยุดทันทีที่อยู่ภายในงบประมาณ ห้ามตัดออกตามอำเภอใจเด็ดขาด

1. **cell ตกแต่ง** — sticky notes, ข้อความลอยอิสระ, กล่องชื่อเรื่อง, ลายน้ำ, และ legend ของต้นฉบับเอง (note ที่ควรเก็บไว้ให้เปลี่ยนเป็น annotation callout — สูงสุด 2 จุด ดู [primitive-annotation.md](primitive-annotation.md))
2. **สิ่งที่ซ้ำกันทุกประการ** — worker/replica/shard ที่เหมือนกัน N ตัว ให้รวมเป็น node เดียวและติด label ว่า `Worker ×N`
3. **Leaf clusters** — container ที่ child ทั้งหมดเป็น leaf ให้ยุบรวมเป็นตัว container เอง เช่น `Core Services` แทนที่กล่องย่อยทั้งสาม ตัวแยกข้อมูล (extractor) จะระบุรายการเหล่านี้ไว้ใต้หัวข้อ *collapsible groups*
4. **Degree-1 sinks ที่ไม่เปลี่ยนเนื้อเรื่อง** — monitoring hook, log bucket, archive tier
5. **โครงสร้างพื้นฐานแบบ cross-cutting** — logging, metrics, secrets, CI ที่ระดับ `simplified` ให้ตัดออกทันทีโดยไม่ต้องถาม ส่วนที่ระดับ `balanced` เก็บไว้ได้มากสุด 1 อย่าง และเฉพาะเมื่อ diagram นั้นเกี่ยวข้องกับสิ่งนั้นโดยตรง
6. **ยังเกินอยู่อีกหรือไม่?** ให้แยกเป็นภาพรวม (overview) + รายละเอียด (detail) การแยกดีกว่าการย่อขนาด

สิ่งใดก็ตามที่ถูกตัดในขั้นตอนที่ 2–6 ให้บันทึกไว้ใน fidelity ledger (§5) ส่วนขั้นตอนที่ 1 ไม่จำเป็นต้องรายงาน

---

## 4. ระดับผู้รับสาร (Audience level)

เป็นอิสระจากตัวปรับความละเอียด: node ทั้ง 12 ตัวเดียวกันจะถูกตั้งชื่อต่างกันสำหรับทีม platform เทียบกับคณะกรรมการบริหาร (steering committee) ระดับความละเอียดกำหนด *จำนวน* ส่วนระดับผู้รับสารกำหนด *ชื่อเรียก*

| ผู้รับสาร | ชื่อ Node | Sublabels | Edge labels | ห้ามใช้ |
|---|---|---|---|---|
| `engineer` | ชื่อ service / component ที่ตรงตามจริง | protocol, port, version, image tag | `POST /v2/orders`, `SQL`, `gRPC` | กริยาคลุมเครืออย่าง "connects to" |
| `mixed` (default) | ชื่อ component, ขยายตัวย่อให้เต็ม | เทคโนโลยีเฉพาะส่วนที่ส่งผลต่อการตัดสินใจ | กริยาเรียบง่าย — `verifies`, `writes`, `notifies` | Port, version, ชื่อรหัสภายใน (codename) |
| `executive` | ความสามารถ (capabilities) และผลลัพธ์ (outcomes) | ไม่มี | กริยาเชิงธุรกิจ — `approves`, `pays out` | ชื่อ vendor, โครงสร้างพื้นฐาน (infrastructure), protocol |

ตัวอย่างการใช้งาน — node เดียวกันในทั้งสามระดับ:

| ผู้รับสาร | ชื่อ Node | Sublabel |
|---|---|---|
| `engineer` | `Auth Service` | `JWT · RS256 · :8443` |
| `mixed` | `Auth Service` | `token check` |
| `executive` | `Sign-in` | — |

กฎสองข้อที่บังคับใช้ในทุกระดับผู้รับสาร:

- **ห้ามแต่งเติมรายละเอียดเพื่อเติมช่องให้เต็ม** หากข้อมูลนำเข้าตั้งชื่อว่า `svc-04` แต่ไม่ได้ให้คำอธิบาย ให้คงรหัสนั้นไว้แล้วถาม แทนที่จะเดาชื่อเชิงธุรกิจขึ้นมาเอง
- **รักษาคำศัพท์ของต้นฉบับสำหรับชื่อเฉพาะ** การเปลี่ยนชื่อ `Kafka` เป็น `Message Bus` ทำได้ในระดับ `executive` แต่การเปลี่ยนเป็น `Event Grid` (ซึ่งเป็นคนละผลิตภัณฑ์) ถือเป็นข้อผิดพลาดเชิงข้อเท็จจริง

### label ที่ไม่ใช่อักษรละติน

Geist ไม่รองรับอักขระ CJK เมื่อ label มีข้อความภาษาญี่ปุ่น จีน หรือเกาหลี ให้ขยาย font-family บน `<text>` element เหล่านั้น — อย่าเปลี่ยนทั้ง skin:

```svg
<text font-family="'Geist', 'Hiragino Sans', 'Noto Sans JP', 'Yu Gothic', sans-serif">認証サービス</text>
<text font-family="'Geist', 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif">인증 서비스</text>
<text font-family="'Geist', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif">认证服务</text>
<text font-family="'Geist', 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif">認證服務</text>
```

stack เหล่านี้ขึ้นต้นด้วย sans ของ skin เริ่มต้น หากใช้ custom skin ให้นำหน้าด้วย `node-name` family แทน แล้วตามด้วย CJK fallback stack ของ Hiragino/Yu Gothic ไม่มี glyph ของ Hangul ดังนั้น label ภาษาเกาหลีต้องใช้ stack ของภาษาเกาหลี — อย่าใช้ซ้ำกับภาษาญี่ปุ่น Noto Sans KR มีมาให้ใน font link ของ skin อยู่แล้ว จึงขึ้นต้น stack นั้นและตามด้วย local family; กฎเรื่อง register, floor และ title สำหรับภาษาเกาหลีนอกเหนือจาก font ดูได้ใน [`style-guide.md`](style-guide.md#korean-labels) font ภาษาญี่ปุ่นครอบคลุมชุดอักขระภาษาจีนเพียงบางส่วน และแสดงผลอักษรจีนตัวย่อด้วย glyph แบบญี่ปุ่น ดังนั้น label ภาษาจีนต้องใช้ stack ภาษาจีน; อักษรตัวย่อและตัวเต็มแยก stack กันด้วยเหตุผลเดียวกัน Noto Sans TC ก็มีมาให้ใน link เช่นกัน จึงขึ้นต้น stack ของอักษรตัวเต็มและตามด้วย local family; กฎเรื่อง register, floor และ title สำหรับภาษาจีนตัวเต็มนอกเหนือจาก font ดูได้ใน [`style-guide.md`](style-guide.md#traditional-chinese-labels) สำหรับ mono sublabel ให้ใช้ `'Geist Mono', 'Noto Sans Mono CJK JP', monospace` (ญี่ปุ่น), `'Geist Mono', 'Noto Sans Mono CJK KR', monospace` (เกาหลี) หรือ `'Geist Mono', 'Noto Sans Mono CJK SC', monospace` / `'Geist Mono', 'Noto Sans Mono CJK TC', monospace` (จีน) เผื่อความกว้าง **1em ต่อ 1 full-width CJK glyph** ไม่ใช่แค่บวกเพิ่มเล็กน้อยจากค่าเฉลี่ยของอักขระละติน; `verify-treemap.py` ใช้เกณฑ์แบบเผื่อเหลือเผื่อขาดนี้กับอักขระ Unicode แบบ wide/full-width และนับ combining mark ว่าไม่กินความกว้าง (non-advancing) สำหรับ CJK ควรใช้ชื่อขนาด 12px มากกว่า sublabel ขนาด 8px; อักษร Hangul และ Han จะอ่านยากเมื่อเล็กกว่า 12px จึงให้ถือ 12px เป็นขนาดขั้นต่ำแทน 10px ความกว้างจริงยังคงต่างกันไปตาม fallback font ดังนั้นให้รันตัวตรวจสอบ geometry ที่เกี่ยวข้องหลังแปล label เสร็จ

---

## 5. Fidelity ledger

ทุกครั้งที่ output เล็กกว่า input — ในทุกรอบของ `balanced` และ `simplified` รวมถึงส่วนใหญ่ของ `faithful` — ให้รายงานสิ่งที่ตัดออกในแชทต่อจาก file path แบบสั้นและเจาะจง:

```
Detail: balanced · 18 source nodes → 9 drawn
Merged:  worker-01..06 → "Ingest Worker ×6"
Collapsed: "Observability" group (Grafana, Loki, Tempo) → one node
Dropped: 2 sticky notes, CI pipeline (cross-cutting)
Kept in full: the request path (Client → Gateway → Orders → Postgres)
```

คนอ่านไดอะแกรมมองไม่เห็นสิ่งที่หายไป แต่คนสั่งให้ทำจำเป็นต้องรู้

---

## 6. Checklist

รันควบคู่กับ taste gate ใน SKILL.md §9

- [ ] ตั้งค่า dial ทั้ง 4 ตัวครบแล้ว — ตามที่ระบุมา, อนุมานจากปลายทาง, หรือใช้ค่าเริ่มต้นพร้อมระบุไว้ชัดเจน?
- [ ] `viewBox` ตรงกับ size preset เป๊ะๆ และค่าหารด้วย 4 ลงตัว?
- [ ] `min-width` เท่ากับความกว้าง viewBox ของ preset และ SVG อยู่ใน wrapper ที่ตั้ง `overflow-x: auto` (ภายใน ancestor ที่เป็น `overflow: hidden`)?
- [ ] `@media print` ปลด `min-width` และ `overflow-x` โดยวางไว้หลัง rule ของ `svg`?
- [ ] Type ramp ตรงกับ size class — ไม่ใช่เอา standard ramp ไปใช้บน slide?
- [ ] เว้นขอบนอก 40px ถูกต้อง (64px สำหรับ `social-og`)?
- [ ] จำนวน node ไม่เกินเพดานของระดับ detail นั้น?
- [ ] `faithful` ที่เกิน 9 node → แบ่ง zone และถ้าเกิน 24 → แยกไดอะแกรม?
- [ ] ชื่อ node, sublabel และ edge label อยู่ในระดับผู้อ่านเดียวกันทั้งหมด?
- [ ] ใส่ font fallback ให้ label ที่เป็น CJK แล้ว?
- [ ] รายงาน Fidelity ledger สำหรับสิ่งที่ตัดออกครบแล้ว?
- [ ] `<svg>` ของไดอะแกรมมี `role="img"`, `aria-labelledby` ที่อ้างอิงได้จริง, `<title>` ที่ไม่ว่างเป็น child ตัวแรก, `<desc>` ที่ไม่ว่าง และ ID ที่มี prefix แยกตามไดอะแกรม/variant?
- [ ] format ที่ไม่ใช่ HTML ที่ถูกร้องขอ ถูกสร้างผ่าน [`export.md`](export.md) ไม่ได้เขียนขึ้นเอง?
