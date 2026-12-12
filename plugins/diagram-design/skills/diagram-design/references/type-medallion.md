# Medallion

**เหมาะสำหรับ:** การจัดทำเอกสารโครงสร้างการจัดเก็บข้อมูลแบบ multi-tier โดยแต่ละ tier จะเป็น *ระดับคุณภาพ / ระดับการเข้าถึง* ที่แตกต่างกันของชุดข้อมูลเดียวกัน — โดยทั่วไปได้แก่ raw landing zone, anonymised, staging/cleaned, aggregated business indicators และ cold archive ใช้เมื่อผู้อ่านต้องการเห็นภาพรวมอย่างรวดเร็วว่า *แต่ละ bucket เก็บอะไร*, *ใครเป็นผู้เขียนข้อมูล*, *ใช้ tool และ format ใด* และ *ข้อมูลถูก promote ระหว่าง tier อย่างไร*

ควรใช้ **Process** หากเนื้อหาเป็น workflow ที่มี role lanes และควรใช้ **High-Level** หากเนื้อหาเป็นสถาปัตยกรรมระดับ cluster มากกว่าการจัดระเบียบ storage tier

รูปแบบนี้เป็นแบบ **parametric** — inputs schema ใน §1 จะกำหนดพิกัดทั้งหมดผ่านสูตรคำนวณใน §2 การสร้าง SVG สองครั้งจาก inputs เดียวกันต้องได้ผลลัพธ์ที่เหมือนกันทุกประการ รูปแบบของกฎจะล้อตาม `type-process.md` และ `type-data-flow.md` เพื่อให้ color override, focal rule และ reproducibility checklist อ่านและเข้าใจได้ตรงกันในทุกประเภท

---

## 1. Inputs — parameter contract

```yaml
title:    "Five-Tier Medallion Architecture"
subtitle: "Quarterly survey through Raw → Anonymized → Staging → Aggregated → Archive"

tiers:                                # 3..6 tier columns, ordered left → right
  - { name: "Raw",        bucket: "raw-bucket",        style: "outer",
      fields: { tool: "NiFi · raw write",          format: "CSV · Parquet · JSON", writer: "Data Engineer",
                example: ["Q1 dump · w/ PII", "verbatim CAPI export"] } }
  - { name: "Anonymized", bucket: "anon-bucket",       style: "default",
      fields: { tool: "Trino INSERT",              format: "Iceberg · partitioned", writer: "Data Engineer",
                example: ["no name · address", "stable household ID"] } }
  - { name: "Staging",    bucket: "staging-bucket",    style: "default",  color: "#c9a23a",   # warm yellow — analytical working zone
      fields: { tool: "Trino · JupyterHub",        format: "Iceberg · cleaned",     writer: "Data Scientist",
                example: ["weighted records", "harmonised codings"] } }
  - { name: "Aggregated", bucket: "aggregated-bucket", style: "focal",  focal: true,
      fields: { tool: "Trino INSERT · SAS JDBC",   format: "Iceberg · indicators",  writer: "Data Scientist",
                example: ["unemployment rate", "labour participation"] } }
  - { name: "Archive",    bucket: "archive-bucket",    style: "cold",
      fields: { tool: "MinIO lifecycle",           format: "cold tier · immutable", writer: "Data Administrator",
                example: ["historical Q1–Q4 sets", "5+ years retained"] } }

example_label: "Quarterly survey example" # bottom field label (varies per domain)

promotions:                           # adjacent-tier arrows; len = n_tiers - 1
  - { from: 0, to: 1, label: "PII REMOVE",    style: "normal"    }
  - { from: 1, to: 2, label: "CLEAN+WEIGHT",  style: "normal"    }
  - { from: 2, to: 3, label: "AGGREGATE",     style: "focal"     }    # auto-accent because target is focal
  - { from: 3, to: 4, label: "LIFECYCLE",     style: "lifecycle" }    # dashed

paths:                                # 0..2 write-method cards at the bottom (optional)
  - { tag: "SQL PATH",      title: "Trino INSERT INTO … SELECT",
      sub: "filter · reshape · join · aggregate — set-based transforms" }
  - { tag: "NOTEBOOK PATH", title: "DuckDB + Python/R in JupyterHub",
      sub: "stats · ML · interactive analysis — row-iterative work" }

dark: false
```

**ความหมายของ reserved fields:**
- `tiers[i].style` — ค่าใดค่าหนึ่งจาก `outer`, `default`, `focal`, `cold` ใช้กำหนดชุดสี fill/stroke ของการ์ด (§2.4)
- `tiers[i].focal: true` — ระบุได้เพียง **หนึ่ง** tier เท่านั้น โดยจะ override `style` ให้เป็น `focal` และเปลี่ยนลูกศร promotion ที่ *ชี้เข้าสู่* tier นี้ให้เป็น `focal` โดยอัตโนมัติ
- `tiers[i].fields` — `{tool, format, writer, example}` โดย `example` เป็น list ที่มี 1 หรือ 2 รายการ และหัวข้อส่วนนี้จะใช้ค่าจาก `example_label`
- `tiers[i].color` — ค่า `"#hex"` (optional) สำหรับ override สีเฉพาะ tier ดูเพิ่มเติมที่ §4
- `promotions[].style` — `normal` | `focal` | `lifecycle` โดยกฎของ connector (§3) จะผูกแต่ละ style เข้ากับค่า stroke / dash / marker ที่กำหนดไว้ตายตัว
- `paths` — 0–2 รายการ หากมี 0 รายการ แถวด้านล่างจะถูกตัดออกและ `viewBox_h` จะหดลงตามสัดส่วน

---

## 2. สูตรคำนวณ layout — deterministic geometry

```
# Tier dimensions
tier_w           = 172
tier_h           = 380
tier_gap         = 16
left_pad         = 16
right_pad        = 100
n_tiers          = len(tiers)

# Canvas
viewBox_w        = left_pad + n_tiers * tier_w + (n_tiers - 1) * tier_gap + right_pad
                                                    # 5 tiers → 16 + 860 + 64 + 100 = 1040
arc_band_h       = 80                               # space above tiers reserved for promotion arcs
path_h           = 56
path_gap         = 16                               # gap between tier row and path row
bottom_pad       = 16
viewBox_h        = arc_band_h + tier_h + (path_gap + path_h if paths else 0) + bottom_pad
                                                    # with paths → 80+380+72+16 = 548
                                                    # without paths → 80+380+16 = 476

# Tier positions
tier_x(i)        = left_pad + i * (tier_w + tier_gap)    # 16, 204, 392, 580, 768
tier_y           = arc_band_h                            # 80 — tier tops sit just below the arc band
tier_cx(i)       = tier_x(i) + tier_w/2                  # 102, 290, 478, 666, 854

# Promotion arcs (between adjacent tiers — over the top, anchored at tier top-centers)
arc_src_x(i)     = tier_cx(i)                            # top-center of tier i      (102, 290, 478, 666)
arc_dst_x(i)     = tier_cx(i+1)                          # top-center of tier i+1    (290, 478, 666, 854)
arc_peak_x(i)    = (arc_src_x(i) + arc_dst_x(i)) / 2     # midpoint                  (196, 384, 572, 760)
arc_label_y      = 50                                    # label sits inside the arc, 30px below tier top

# Path row (bottom)
path_y           = tier_y + tier_h + path_gap            # 476
path_w           = (viewBox_w - 2*left_pad - path_gap) / 2 if len(paths) == 2 else (viewBox_w - 2*left_pad)
                                                          # Canonical 5-tier shape uses path_w=460 explicitly (see §2.5)
```

### 2.1 Background

ใช้สีพื้นแบบ solid paper fill เต็มพื้นที่ viewBox โดยไม่มี dot pattern

### 2.2 Tier card (172 × 380)

แต่ละ tier จะ render เป็นการ์ดสี่เหลี่ยมมุมมน (rounded-rect) ที่มีแถบ header tinted, ชื่อ bucket จัดกึ่งกลาง, แถว field พร้อม label สี่แถว และส่วน `example_label` ที่แยกออกมาบริเวณด้านล่าง

```
tier_x(i),  tier_y       =  card top-left  (tier_y = 80, just below the arc band)
header_band_h            = 40            # band from y=tier_y to y=tier_y+40 (i.e., 80..120)
header_band_extra        = 10            # 10-px extension below band, same tint

# Inside the card (absolute y; tier_y = 80):
title_text            at (tier_cx(i), 106)                # node-name role, 13px, weight 700, ink
bucket_text           at (tier_cx(i), 144)                # sublabel role, muted (accent on focal tier)

field_x               = tier_x(i) + 16                    # 16-px left inset for field text
field_w               = 140                               # 172-px tier_w minus two 16-px insets
field rows (absolute y):
  tool_label  at 180,    tool_value  at 186 (foreignObject, height 24)
  format_label at 220,   format_value at 226 (foreignObject, height 24)
  writer_label at 260,   writer_value at 266 (foreignObject, height 24)
  # gap (open whitespace below writer row, above the example section)
  example_label_text at 360,  example_line_0 at 374,  example_line_1 at 388
```

**กฎการตัดบรรทัดของ field value:** ค่าใน field (tool / format / writer) จะ render ภายใน SVG `<foreignObject>` ที่มี HTML `<div>` เพื่อให้ตัดบรรทัดอัตโนมัติเมื่อข้อความกว้างเกิน 140 px โดยแต่ละ `foreignObject` มีขนาดกว้าง 140 × สูง 24 (รองรับได้ 2 บรรทัดใน `sublabel` role ที่ line-height 1.25) และช่องว่าง 26 px ก่อนถึง label ของ field ถัดไปจะรองรับบรรทัดที่สองได้อย่างพอดี

```svg
<foreignObject x="{field_x}" y="{value_top}" width="140" height="24">
  <div xmlns="http://www.w3.org/1999/xhtml"
       style="font-family: {sublabel}; color: {muted}; line-height: 1.25;">
    {field_value}
  </div>
</foreignObject>
```

จำเป็นต้องประกาศ HTML namespace บน `<div>` เพื่อให้ SVG สามารถ render เนื้อหา inline ได้ เบราว์เซอร์และ Playwright/Chromium สามารถ render ส่วนนี้ได้อย่างถูกต้อง แต่หากเป้าหมายการ export ไม่รองรับ `<foreignObject>` (เช่น Inkscape รุ่นเก่าบางเวอร์ชัน) ให้แยกค่าที่ยาวออกเป็นสองบรรทัดด้วย `<tspan>` แทน

Field labels ใช้ `node-name` role ขนาด 11px สี ink ส่วน field values ใช้ `sublabel` role สี muted ทั้งนี้ชื่อ bucket และ field values สามารถเปลี่ยนโทนสีได้ด้วย `color` override (§4)

### 2.3 สไตล์ของ Tier

สไตล์มาตรฐาน 4 แบบ เลือกใช้ต่อ tier ผ่าน `tiers[i].style` ค่าเริ่มต้นหากไม่ระบุ `style`: tier 0 → `outer`, tier สุดท้าย → `cold`, focal tier (ถ้ามี) → `focal`, อื่นๆ → `default`

| `style` | พื้นหลัง Card (fill) | เส้นขอบ Card (stroke) | พื้นหลัง Header band | ข้อความ Bucket | ข้อความ Example value |
|---|---|---|---|---|---|
| `outer` | `#FFFFFF` | `muted` 1.0 solid | `muted @ 0.10` | `muted` | `muted` |
| `default` | `#FFFFFF` | `ink` 1.0 solid | `ink @ 0.06` | `muted` | `muted` |
| `focal` | `accent @ 0.07` | `accent` 1.6 solid | `accent @ 0.14` | `accent` | `accent` |
| `cold` | `paper-2` | `muted` 1.0 dashed `5,3` | `muted @ 0.18` | `muted` | `muted` |

`rx = 6` บน card rect ทั้งหมด

**หมายเหตุการตกแต่ง Focal:** การใช้สี accent ของ focal tier จะส่งผลต่อเนื่อง — ข้อความ bucket และบรรทัด example-value จะ render เป็นสี accent ส่วนค่า field อื่นๆ (tool/format/writer) จะยังคงเป็นสี muted มีเพียงชื่อ bucket และ example payload เท่านั้นที่แสดงสัญญาณ focal เพื่อไม่ให้ tier card จมอยู่กับสี coral ทั้งใบ

### 2.4 Promotion arcs (เส้นโค้งด้านบนของ Tier)

การ promotion แต่ละครั้งเป็น **cubic Bézier arc** ที่ยึดจุดเริ่มต้นและปลายทางไว้ที่ **กึ่งกลางด้านบน (top-center)** ของแต่ละ tier ที่อยู่ติดกัน — จาก `(tier_cx(i), tier_y)` ไปยัง `(tier_cx(i+1), tier_y)` เส้นโค้งจะยกตัวขึ้นไปในพื้นที่ `arc_band` สูง 80 px เหนือ card โดยจุดสูงสุดอยู่ที่ y ≈ 20 ทำให้ทั้ง connector และ label มองเห็นได้ชัดเจนทั้งหมด — ไม่ต้องใช้ paper mask และไม่ทับซ้อนกับเนื้อหาใน card

```svg
<path d="M {tier_cx(i)},{tier_y} C {tier_cx(i)},0 {tier_cx(i+1)},0 {tier_cx(i+1)},{tier_y}"
      fill="none" stroke="…" stroke-width="…" marker-end="…"/>
```

ตัวอย่างค่าจริงสำหรับโครงสร้างมาตรฐานแบบ 5-tier (`tier_y = 80`, จุดกึ่งกลาง tier ที่ x = 102, 290, 478, 666, 854):
- 0→1: `M 102,80 C 102,0 290,0 290,80`
- 1→2: `M 290,80 C 290,0 478,0 478,80`
- 2→3: `M 478,80 C 478,0 666,0 666,80`  (focal — accent)
- 3→4: `M 666,80 C 666,0 854,0 854,80`  (lifecycle — dashed)

เรขาคณิตแบบ cubic: จุด anchor y = 80 (ขอบบนของ tier), จุด control y = 0 (ขอบบนของ viewBox) จุดสูงสุดของเส้นโค้งที่ t=0.5 จะอยู่ที่ y ≈ 20 (คำนวณจาก `0.125·80 + 0.375·0 + 0.375·0 + 0.125·80 = 20`) แต่ละเส้นโค้งพาดผ่านระยะ 1 tier-stride เต็ม (188 px บน layout มาตรฐาน) ทำให้ connector มีส่วนโค้งในแนวตั้งที่มองเห็นได้ชัดเจน

**ทิศทางของ Marker:** `marker-end` ร่วมกับ `orient="auto"` จะหมุนหัวลูกศรให้ตรงกับแนวเส้นสัมผัส (tangent) ที่จุดปลายทาง เนื่องจากจุด control อยู่เหนือจุด anchor โดยตรง แนวเส้นสัมผัสตอนลงจอดจึงพุ่ง **ลงตรงๆ** — หัวลูกศรจะชี้เข้าสู่จุดกึ่งกลางด้านบนของ tier *i+1* อย่างสะอาดตา ตรงเข้าไปยัง header band

**จุดยึดแบบต่อเนื่อง (Chained anchors):** เส้นโค้งที่ต่อกันจะใช้จุดบรรจบร่วมกัน (arc 0→1 สิ้นสุดที่ `(tier_cx(1), 80)` ซึ่งเป็นจุดเดียวกับที่ arc 1→2 เริ่มต้น) ในเชิงภาพ จุดกึ่งกลางด้านบนของแต่ละ tier จะทำหน้าที่เป็น "ข้อต่อ" — ข้อมูลเข้ามาทางด้านบนของ card ถูกแปลงภายใน แล้วออกจากด้านบนไปยัง tier ถัดไป การที่หัวลูกศรพุ่งลงบวกกับการพุ่งขึ้นตรงๆ ของเส้นโค้งถัดไปทำให้ดูเป็นการส่งต่อ payload ที่ต่อเนื่องเป็นจังหวะเดียว

| `style` | เส้นขอบ (Stroke) | ความกว้าง (Width) | เส้นประ (Dash) | Marker |
|---|---|---|---|---|
| `normal` | `muted` | 1.4 | — | `arrow` |
| `focal` | `accent` | 1.6 | — | `arrow-accent` |
| `lifecycle` | `muted` | 1.4 | `4,3` | `arrow` |

**กฎ Auto-style:**
- หาก `promotions[k].to` อ้างอิงถึง **focal tier** สไตล์จะถูกปรับเป็น `focal` โดยอัตโนมัติ (สี accent, ความกว้าง 1.6, marker `arrow-accent`)
- หาก `promotions[k].to` อ้างอิงถึง tier ที่มีการกำหนด **`color` override** (§4) ลูกศรจะสืบทอดค่า hex นั้นมาใช้ — stroke = `C`, label fill = `C`, และ marker-end ใช้ marker ที่สีตรงกัน (เช่น `arrow-yellow` สำหรับ `#c9a23a`) ความกว้างยังคงเป็น 1.4 — การกำหนดสีเพิ่มเติมเป็นสัญญาณบอก "concern" ไม่ใช่ focal promotion ลูกศรแบบ lifecycle/dashed จะยังคงรูปแบบเส้นประไว้แต่เปลี่ยนไปใช้สีนั้นแทน
- หากเข้าเงื่อนไขทั้งคู่ ให้ยึด Focal เป็นหลัก (tier ที่กำหนดสีไว้แต่ถูกทำเครื่องหมายเป็น focal จะยังคงใช้สี accent)

**Label ภายในเส้นโค้ง:**
- ยึดตำแหน่งที่ `(arc_peak_x(k), arc_label_y)` = `((arc_src_x + arc_dst_x) / 2, 50)`
- ใช้ role `arrow-label` ขนาด 10px พร้อม `letter-spacing=0.08em`, ตัวพิมพ์ใหญ่ทั้งหมด (uppercase) สีตรงกับ stroke ของลูกศร
- **ไม่จำเป็นต้องใช้ mask rect** — เส้นโค้ง cubic มีจุดสูงสุดที่ y ≈ 20 และ label อยู่ที่ y=50 ซึ่งอยู่ต่ำกว่าเส้นโค้งมาก label จะลอยอยู่ในพื้นที่ว่าง *ภายใน* เส้นโค้ง ให้ความหมายว่า "X แปลงเป็น Y" โดยมีตัวเส้นโค้งเองเป็นกรอบสายตา

สำหรับระยะห่างระหว่าง tier ที่แคบลง (หาก `tier_gap` ถูกกำหนดให้น้อยกว่าค่าเริ่มต้น 16 px) จุดยึดของเส้นโค้ง `arc_inset` อาจต้องลดขนาดตามไปด้วยเพื่อให้ยังมองเห็นเส้นโค้งได้ชัดเจน

### 2.5 แถว Path (ด้านล่าง, optional)

card แสดงวิธีการเขียนข้อมูลได้สูงสุด **2** ใบ โครงสร้างมาตรฐานแบบ 5-tier (โดยมี `arc_band_h = 80`):

```
path_y      = 476       # tier_y + tier_h + path_gap = 80 + 380 + 16
path_h      = 56
path_x[0]   = 16
path_w[0]   = 460
path_x[1]   = 16 + 460 + 16 = 492
path_w[1]   = 460
```

(ทั้งสอง path มีความกว้าง 460 แม้ viewBox จะกว้าง 1040 — ระยะขอบขวาจะอ้างอิงจากแถว tier card ไม่ใช่แถว path ให้คงค่า `path_w=460` สำหรับโครงสร้างมาตรฐาน 5-tier สำหรับจำนวน tier อื่น ให้คำนวณจาก `path_w = (viewBox_w - 2*left_pad - path_gap) / 2`)

เนื้อหาภายในแต่ละ card:
- Container rect: พื้นหลังสีขาว, stroke `ink @ 0.20` ความกว้าง 1, `rx=6`
- Tag chip: rect ที่ `(path_x + 8, path_y + 6)`, `h=12 rx=2`, fill โปร่งใส, stroke `ink @ 0.30` ความกว้าง 0.8 ข้อความ tag จัดกึ่งกลางภายในด้วย role `eyebrow` พร้อม letter-spacing 0.08em สี ink
- Title ที่ `(path_x + 80, path_y + 30)`: role `node-name` ขนาด 11px สี ink
- Sub ที่ `(path_x + 80, path_y + 46)`: role `sublabel` สี muted

---

## 3. กฎของ Connector (บังคับ)

มี 3 สไตล์ ผูกกับโครงสร้าง topology โดยอ้างอิงตาม §3 ของ `type-process.md` เพื่อให้กฎสอดคล้องกันทั้งหมด

```svg
<defs>
  <marker id="arrow"        markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{muted}"/></marker>
  <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{accent}"/></marker>
  <!-- Per-color markers: declare one per custom tier color in use. -->
  <marker id="arrow-yellow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#c9a23a"/></marker>
</defs>
```

เพิ่ม `<marker>` ใหม่สำหรับแต่ละ `color` override ที่ใช้ในไดอะแกรม รูปแบบการตั้งชื่อ: `arrow-{semantic}` (เช่น `arrow-yellow`, `arrow-slate`, `arrow-red`) — ให้ตรงกับชุดสีที่แนะนำเพื่อให้ marker id อ่านเข้าใจง่ายในซอร์สโค้ด

**Z-order:** ให้วาด promotion arcs **ก่อน** tier card rect ทั้งหมด เพื่อให้ card ซ้อนอยู่ด้านบนและส่วนเกินของเส้นโค้งถูกบังไว้ด้านหลัง card

**กฎรูปทรงเส้นโค้ง (Arc shape rule):** เส้น promotion แบบ medallion จะต้องเป็น **cubic arcs โค้งข้ามด้านบน** ของแถว tier เสมอ โดยยึดจุดที่ **กึ่งกลางด้านบน** ของ tier ต้นทางและปลายทาง และวางจุด control ไว้เหนือจุด anchor โดยตรงที่ y=0 ห้ามใช้เส้นแนวนอนที่ลาก "ผ่านช่องว่าง" — การโค้งข้ามด้านบนคือสิ่งที่ทำให้ทั้ง connector และ label มองเห็นได้ชัดเจน

---

## 4. การกำหนดสี Component เพิ่มเติม (Component color override)

รายการ tier หรือ path ใดๆ สามารถระบุ `color: "#hex"` เพิ่มเติมได้ โดยอ้างอิงตาม `type-process.md` §4 / `type-data-flow.md` §4

### 4.1 `color` ระดับ Tier

นำไปใช้กับ:

| องค์ประกอบ (Element) | Light | Dark |
|---|---|---|
| พื้นหลัง Card (Card fill) | `rgba(C, 0.07)` | `rgba(C_light, 0.10)` |
| เส้นขอบ Card (Card stroke) | `C` (ความกว้าง 1.4) | `C_light` (ความกว้าง 1.4) |
| พื้นหลัง Header band | `rgba(C, 0.14)` | `rgba(C_light, 0.18)` |
| ข้อความ Title | ink (ไม่เปลี่ยนแปลง — เพื่อให้ title ยังอ่านง่าย) | ink (ไม่เปลี่ยนแปลง) |
| ข้อความ Bucket | `C` | `C_light` |
| Example values | `C` | `C_light` |
| Field labels / field values | **ไม่เปลี่ยนแปลง** (ink / muted) | **ไม่เปลี่ยนแปลง** |
| Connector ที่เชื่อมกับ tier นี้ | **ไม่เปลี่ยนแปลง** — กำหนดตาม topology | **ไม่เปลี่ยนแปลง** |

`C_light` = ค่า hex เดียวกันที่ปรับให้สว่างขึ้น ~15% เพื่อความคมชัดใน dark-mode

### 4.2 `color` ระดับ Path

เปลี่ยนเส้นขอบของ path card เป็น `rgba(C, 0.45)` และเส้นขอบของ tag chip เป็น `rgba(C, 0.55)` ข้อความ tag และข้อความ title ใช้สี `C` ส่วน sub ยังคงเป็นสี muted

### 4.3 กฎการใช้งาน

- **ห้ามใช้กับ focal tier** เนื่องจากสี accent ทำหน้าที่สื่อสารส่วนนั้นอยู่แล้ว — หากระบุ `color` บน focal tier จะถูกข้ามไป
- **ห้ามใช้ร่วมกับรูปแบบเส้นประของ `cold` tier** ให้เลือกอย่างใดอย่างหนึ่งระหว่าง dashed-cold หรือสีที่กำหนดเอง ห้ามใช้ทั้งคู่พร้อมกัน
- **จำกัดไม่เกิน 2 element ที่กำหนดสีเอง** ต่อไดอะแกรม (นับรวมทั้ง tier และ path) ไม่รวม focal tier
- **ลูกศร promotion จะสืบทอดสีของ tier ปลายทาง** (ตามกฎ auto-style ใน §3) การระบุ `color: "#c9a23a"` บน Staging tier หมายความว่าเส้นโค้ง CLEAN+WEIGHT ที่วิ่งเข้าสู่ Staging จะถูก render เป็นสีเหลืองด้วย — ทั้งตัว connector, label และหัวลูกศรจะใช้สีเดียวกัน สิ่งนี้ช่วยรักษาความสอดคล้องทางภาพ: tier ที่ลงสีไว้กับเส้นทางที่ไหลเข้าจะดูเป็นกลุ่ม "concern" เดียวกัน ลูกศรจะ **ไม่** สืบทอดสีจาก tier ต้นทาง — ยึดตามปลายทางเท่านั้น — ดังนั้นเส้นโค้งที่ *ออกจาก* tier ที่ลงสีไว้จะกลับไปเป็นสี muted (หรือเปลี่ยนเป็นสี/สไตล์ของปลายทางถัดไป)

### 4.4 Semantic palette (แนะนำ)

ใช้ palette เดียวกับไดอะแกรมแบบ parametric อื่นๆ เพื่อให้ผู้อ่านที่ดูหลายไดอะแกรมเห็นสีเดียวกันในความหมายเดียวกัน:

- `#b85450` rust-red — Security / Identity / Governance (tier ที่มี PII, audit tier)
- `#5a7d9a` slate-blue — Observability / Quality (tier ที่ผ่านการ validate แล้ว, โซนที่ถูก monitor)
- `#7a8c47` olive-green — Data Products / Publication (aggregate สำหรับผู้ใช้งาน, tier ที่เผยแพร่สาธารณะ)
- `#c9a23a` warm yellow / gold — Analytical / Working zones (staging tier, sandbox สำหรับนักวิทยาศาสตร์ข้อมูล, พื้นที่คำนวณขั้นกลาง)
- `#8c6d3f` warm-brown — Backup / DR / Archive (สไตล์ทางเลือกสำหรับ cold-tier)

---

## 5. กฎ Focal

ต้องมี focal tier เพียง **หนึ่งเดียว** ต่อไดอะแกรม ค่าเริ่มต้นคือ tier ที่ระบุ `focal: true` ใน input หากไม่ได้ระบุไว้ ให้ใช้ analytical pivot tier เป็นค่าเริ่มต้น (โดยทั่วไปคือ `Aggregated` หรือ tier ที่ downstream consumer ใช้ query)

focal tier จะมีคุณสมบัติดังนี้:
- ใช้ `style: focal` (fill สี accent + stroke 1.6 + แถบ header สี accent)
- แสดงข้อความ bucket และบรรทัดค่าตัวอย่างเป็นสี accent
- ลูกศร promotion **ขาเข้า** จะถูกปรับเป็น `style: focal` (สี accent) โดยอัตโนมัติ
- ลูกศร promotion **ขาออก** (ถ้ามี) — ซึ่งมักจะชี้ไปยัง cold archive — จะคงสไตล์ตามที่ผู้ใช้ระบุไว้ (ปกติคือเส้นประ `lifecycle`)

หากมี tier ที่ระบุ `focal: true` เป็น 0 หรือ >1 ให้หยุดและถามผู้ใช้

---

## 6. Dark mode

| Token | Light | Dark |
|---|---|---|
| Paper | `paper` | `ink` |
| Ink | `ink` | `paper` |
| Muted | `muted` | `soft` |
| Accent | `accent` | `accent` |
| Fog (สี fill ของ cold tier) | `paper-2` | `paper @ 0.06` |
| White (สี fill เริ่มต้นของ card) | `#FFFFFF` | `paper @ 0.04` |
| Card stroke ink (สไตล์เริ่มต้น) | `ink` | `paper @ 0.30` |
| Header band ink-tint | `ink @ 0.06` | `paper @ 0.08` |
| Header band muted-tint | `muted @ 0.10` | `soft @ 0.16` |
| Header band cold-tint | `muted @ 0.18` | `soft @ 0.24` |
| Header band accent-tint | `accent @ 0.14` | `accent @ 0.20` |
| สี custom component | `C` | `C_light` (ปรับให้สว่างขึ้น ~15%) |

---

## 7. Reproducibility checklist (taste gate)

ก่อนสร้าง SVG ให้ตรวจสอบ **ทุกข้อ** ต่อไปนี้:

1. `viewBox = "0 0 {viewBox_w} {viewBox_h}"` คำนวณตาม §2 (5 tiers + 2 paths → 1040 × 548)
2. tier card แต่ละใบอยู่ที่ `(tier_x(i), 80)` ขนาด `172 × 380`, `rx=6`
3. แถบ header ของ tier ระบายสีที่ `(tier_x(i), 80, 172, 40)` บวกส่วนขยายใต้แถบอีก 10-px
4. มี focal tier เพียง **หนึ่งเดียว**; arc ขาเข้าของ tier นั้นถูกปรับสไตล์เป็น `focal` อัตโนมัติ
5. promotion arc แสดงเป็นเส้น cubic Bézier เหนือด้านบนของ tier ที่อยู่ติดกัน; จุด anchor อยู่ที่ `(tier_cx(i), 80)` → `(tier_cx(i+1), 80)`, จุด control อยู่ที่ y=0 ส่วน label อยู่ด้านใน arc ที่ `(arc_peak_x, 50)` โดยไม่มี mask
6. แถว path ด้านล่างจะแสดงเมื่อ `len(paths) > 0` เท่านั้น card อยู่ที่ `y=476` สูง 56
7. สี custom component ≤ 2 สี นอกเหนือจาก focal tier และห้ามใช้กับลูกศรเด็ดขาด
8. ลูกศร promotion + label mask ทั้งหมดต้องถูกสร้าง **ก่อน** tier rect ใดๆ (กฎ z-order — ตัว card จะบังปลายเส้นที่อยู่ด้านใน card)
9. ข้อความ bucket และค่าตัวอย่างของ focal tier แสดงเป็นสี accent ส่วนที่เหลือใช้สี muted
10. ใช้ `rx=6` กับทุก tier และ path card; ใช้ `rx=2` กับ tag chip

---

## 8. Anti-patterns

- **มี focal tier มากกว่าหนึ่ง** — focal มีไว้เพื่อเน้นพื้นที่วิเคราะห์หลัก การมี >1 จะทำให้จุดโฟกัสหายไป
- **ใช้สไตล์ cold กับ tier ที่ไม่ใช่ archive** — รูปแบบเส้นประสี fog สงวนไว้สำหรับ retention/archive tier เท่านั้น
- **ลูกศร promotion แบบสองทิศทาง** — promotion จะไหลจากซ้าย → ขวาเสมอ การไหลย้อนกลับ (เช่น aggregate เขียนกลับไปยัง raw) ไม่ถูกต้องสำหรับไดอะแกรมประเภทนี้ ให้ใช้ไดอะแกรมแบบอื่นแทน
- **ลูกศรที่ใช้สี custom** — เส้นเชื่อมถูกกำหนดตาม topology; สีของ tier จะไม่ลามไปยัง edge
- **path card ที่อธิบายความหมายของ tier** — path ใช้อธิบาย *วิธีการเขียนข้อมูล* (ข้อมูลเคลื่อนย้ายระหว่าง tier อย่างไร) ไม่ใช่สิ่งที่แต่ละ tier เก็บ หากพบว่ากำลังเขียน "Raw เก็บ …" ใน path card เนื้อหานั้นควรอยู่ใน field ของ Raw tier
- **ขาดเนื้อหา `example_label`** — ทุก tier ควรแสดงตัวอย่าง payload ที่เป็นรูปธรรม (แถวข้อมูลสำรวจรายไตรมาส, ข้อมูลลูกค้า, รายการเคลม, …) หากไม่มี ไดอะแกรมจะดูเป็นนามธรรมเกินไปและไม่คุ้มค่าพื้นที่
- **label ของลูกศร promotion ยาวเกิน label mask ระหว่างช่องว่าง tier** — ควรจำกัดความยาว label ไว้ที่ ≤ 14 ตัวอักษรในรูปแบบตัวพิมพ์ใหญ่ `arrow-label` คำกริยาที่ยาวเกินไป ("CALCULATE & SUMMARIZE") จะทำให้จังหวะภาพเสีย ควรย่อเป็น "AGGREGATE" หรือแบ่งเป็นสองไดอะแกรม

---

## 9. ตัวอย่าง

- `assets/example-medallion.html` — ธีมสว่างแบบมินิมอล (แบบสำรวจรายไตรมาส NatStat: 5 tiers, 2 path cards, Aggregated เป็น focal) ค่าเริ่มต้นของแกลเลอรี
- `assets/example-medallion-dark.html` — แบบเดียวกันในธีมมืด
- `assets/example-medallion-full.html` — แบบเดียวกันในกรอบ editorial-card พร้อมคำบรรยายย่อย + การ์ดสรุป

---

## 10. ตัวอย่าง YAML ที่ใช้งานจริง

YAML ใน §1 คือนิยาม input ที่ **สมบูรณ์** สำหรับ `example-medallion.html` ที่จัดเตรียมไว้ พิกัดทุกจุดใน SVG ของไฟล์นั้นสามารถคำนวณได้จาก §2 โดยใช้ input เหล่านั้น YAML เดียวกันนี้ถูกฝังไว้เป็น HTML comment ที่ด้านบนสุดของไฟล์ `example-medallion.html` เพื่อให้เมื่อดู source view จะเห็น parametric input อยู่เหนือ SVG ทันที
