# DP security matrix

**เหมาะสำหรับ:** การจัดทำเอกสารสิทธิ์การเข้าถึงต่อ role / ต่อ component ของ data platform — เป็นตารางกริดที่แต่ละแถวคือ platform component (Keycloak, MinIO bucket, Trino catalog, JupyterHub, NiFi, …) และแต่ละคอลัมน์คือ role / AD group (Data Administrators, Data Engineers, Data Scientists, Data Consumers, …) แต่ละช่องจุดตัดจะเก็บค่าสิทธิ์ (Admin / Full / R/W / Read / SELECT / Login / No access) พร้อม visual category ที่ตรงกับระดับสิทธิ์ สามารถทำเครื่องหมาย focal ที่หนึ่งช่องเพื่อเน้นกฎการเข้าถึงที่สำคัญ (เช่น "Data Consumers สามารถ `SELECT` จาก aggregated catalog ได้เท่านั้น — sole consumer access")

ใช้เมื่อ stakeholder ต้องการตรวจสอบว่า *ใครทำอะไรได้บ้าง* ทั่วทั้งแพลตฟอร์ม เลือกใช้ **DP integration** เมื่อคำถามคือ *ใครคุยกับอะไรได้บ้าง* (topology/protocol) แทนที่จะเป็น *ใครเขียน/อ่านอะไรได้บ้าง* (permissions)

รูปแบบนี้เป็นแบบ **parametric** — inputs schema ใน §1 จะกำหนดทุกพิกัดผ่านสูตรใน §2 โครงสร้างกฎจะเหมือนกับ `type-medallion.md` / `type-process.md` / `type-data-flow.md` เพื่อให้กฎ focal, color override, dark mode และ reproducibility checklist อ่านเข้าใจได้เหมือนกันทุกประเภท

---

## 1. Inputs — parameter contract

```yaml
title:    "Platform Access Matrix"
subtitle: "Four canonical groups × platform components"

roles:                                  # 2..6 columns, ordered left → right
  - { name: "Data Administrators", code: "DL-DataAdmins"      }
  - { name: "Data Engineers",      code: "DL-DataEngineers"   }
  - { name: "Data Scientists",     code: "DL-DataScientists"  }
  - { name: "Data Consumers",      code: "DL-DataConsumers"   }

components:                             # 2..14 rows, ordered top → bottom
  - { name: "Keycloak",                          hint: "SSO" }   # `hint` = right-aligned aside in label cell
  - { name: "MinIO · raw bucket" }
  - { name: "MinIO · anon · staging · agg" }
  - { name: "Trino · raw catalog" }
  - { name: "Trino · anon-staging" }
  - { name: "Trino · aggregated" }
  - { name: "JupyterHub" }
  - { name: "NiFi" }

cells:                                  # explicit (row, col) entries; omitted → defaults to "none"
  # value = displayed text (free-form)
  # level = visual category: full | rw | read | none  (closed vocabulary, drives styling)
  # focal: true (max 1)            — overrides level to focal styling
  # sub: "second-line text"        — used inside focal cell
  # color: "#hex"                  — optional per-cell color override (§4)
  - { row: 0, col: 0, value: "Admin", level: "full" }
  - { row: 0, col: 1, value: "Login", level: "read" }
  - { row: 0, col: 2, value: "Login", level: "read" }
  - { row: 0, col: 3, value: "Login", level: "read" }

  - { row: 1, col: 0, value: "Full",       level: "full" }
  - { row: 1, col: 1, value: "R/W",        level: "rw"   }
  - { row: 1, col: 2, value: "No access",  level: "none" }
  - { row: 1, col: 3, value: "No access",  level: "none" }

  # ... rows 2..4 follow the same pattern ...

  - { row: 5, col: 0, value: "Full",       level: "full" }
  - { row: 5, col: 1, value: "R/W",        level: "rw"   }
  - { row: 5, col: 2, value: "SELECT",     level: "read" }
  - { row: 5, col: 3, value: "SELECT only", sub: "sole consumer access", focal: true }

  # ... rows 6..7 ...

none_label: "No access"                 # default text rendered when a cell is omitted
dark: false
```

**ความหมายของฟิลด์ที่สงวนไว้:**
- `roles[j].name` — ป้ายชื่อ role หลัก (`node-name` role ขนาด 11px, ข้อความสีขาวบนแบนเนอร์ ink)
- `roles[j].code` — ตัวระบุ AD-group รอง (`sublabel` role, ข้อความสีขาวที่ opacity 0.85)
- `components[i].hint` — ข้อความ `sublabel` ชิดขวาแบบ optional ในช่อง label (เช่น `"SSO"`, `"S3 API"`)
- `cells[k].level` — ชุดคำศัพท์แบบปิด `full | rw | read | none` ใช้กำหนด fill/stroke/text-color ตาม §2.4
- `cells[k].value` — ข้อความแสดงผลแบบอิสระ ป้ายชื่อเฉพาะโดเมน (`"R/W"`, `"SELECT"`, `"Login"`) ใช้งานได้โดยไม่ต้องสร้าง level ใหม่
- `cells[k].focal: true` — ประกาศได้เพียง **หนึ่ง** ช่องเท่านั้น จะ override ค่า `level` เป็นสไตล์ focal
- `cells[k].sub` — ข้อความบรรทัดที่ 2 แบบ optional (ใช้คู่กับ focal) แสดงผลด้วย `sublabel` role ขนาด 8px ใต้ค่าหลัก
- `cells[k].color: "#hex"` — การ override สีรายช่องแบบ optional (§4)

---

## 2. สูตร Layout — เรขาคณิตแบบกำหนดตายตัว

```
# Constants
left_pad         = 12
right_pad        = 48
comp_col_w       = 208
comp_role_gap    = 12
role_col_w       = 148
role_col_gap     = 16
header_h         = 52
row_h            = 36
row_stride       = 40

# Counts
n_roles          = len(roles)        # 2..6
n_components     = len(components)   # 2..14

# Canvas
viewBox_w        = left_pad + comp_col_w + comp_role_gap
                   + n_roles * role_col_w + (n_roles - 1) * role_col_gap
                   + right_pad
                   # 4 roles → 12 + 208 + 12 + 592 + 48 + 48 = 920

header_y         = 72
row_y(k)         = 140 + k * row_stride                  # 140, 180, 220, ...
rows_bottom      = row_y(n_components - 1) + row_h       # 8 rows → 456
legend_y_top     = rows_bottom + 20                      # 476 for 8-row canonical
viewBox_h        = legend_y_top + 44                     # 520 for 8-row canonical

# Column positions
comp_col_x       = left_pad                                                       # 12
role_col_x(j)    = left_pad + comp_col_w + comp_role_gap
                   + j * (role_col_w + role_col_gap)
                                                                                  # 232, 396, 560, 724
role_col_cx(j)   = role_col_x(j) + role_col_w / 2                                 # 306, 470, 634, 798
```

### 2.1 Background

เติมสี paper ทึบเต็มพื้นที่ viewBox ไม่มี dot pattern

### 2.2 แถว Header (`y = 72, h = 52`)

**ช่อง header คอลัมน์ Component:**
- Rect: `(comp_col_x, header_y, comp_col_w, header_h)`, fill สีขาว, stroke `ink @ 0.12` 0.8, `rx=6`
- ข้อความสองบรรทัดจัดกึ่งกลางที่ `(comp_col_x + comp_col_w/2, header_y+24)` และ `(…, header_y+40)`:
  - บรรทัดที่ 1: `"Component"` — `node-name` role ขนาด 11px, ink
  - บรรทัดที่ 2: `"vs. AD group"` — `sublabel` role, muted

**แบนเนอร์ Role (หนึ่งอันต่อ role):**
- Rect: `(role_col_x(j), header_y, role_col_w, header_h)`, fill `ink`, `rx=6`
- ข้อความสองบรรทัดจัดกึ่งกลาง:
  - บรรทัดที่ 1 ที่ `y=92`: `roles[j].name` — `node-name` role ขนาด 11px, สีขาว
  - บรรทัดที่ 2 ที่ `y=108`: `roles[j].code` — `sublabel` role, สีขาวที่ opacity 0.85

### 2.3 แถวข้อมูล (`y = row_y(k), h = 36`)

**ช่อง label ของ Component:**
- Rect: `(comp_col_x, row_y(k), comp_col_w, row_h)`, fill สีขาว, stroke `ink @ 0.12` 0.8, `rx=4`
- ชื่อที่ `(comp_col_x + 12, row_y(k) + 22)`: `node-name` role ขนาด 11px, ink, ชิดซ้าย
- Hint (ถ้ามี) ที่ `(comp_col_x + comp_col_w − 12, row_y(k) + 22)`: `sublabel` role, muted, ชิดขวา

**ช่องแสดงค่า (หนึ่งช่องต่อ role × component):**
- Rect: `(role_col_x(j), row_y(k), role_col_w, row_h)`, `rx=4`, stroke `ink @ 0.12` 0.6
- Fill และสีข้อความขึ้นอยู่กับ `level` (หรือ flag focal) — ดู §2.4
- ข้อความค่าจัดกึ่งกลางที่ `(role_col_cx(j), row_y(k) + 22)`: `node-name` role ขนาด 10px
- ช่อง focal จะยกข้อความหลักขึ้นเล็กน้อยที่ `y=18` และมีบรรทัดรองที่ `y=30` (`sublabel` role ขนาด 8px)

### 2.4 ตารางสไตล์ของช่อง (Cell style table)

| `level` | Fill | Stroke | Text color | Text weight |
|---|---|---|---|---|
| `full` | `ink @ 0.08` | `ink @ 0.12` | `ink` | 600 |
| `rw` | `#FFFFFF` | `ink @ 0.12` | `ink` | 400 |
| `read` | `muted @ 0.08` | `ink @ 0.12` | `muted` | 400 |
| `none` | `paper` | `ink @ 0.12` | `soft` | 400 |
| **focal** | `accent @ 0.07` | `accent` (1.4) | `accent` | 600 |

ช่อง focal สามารถมีบรรทัดที่ 2 (`sub:`) แสดงผลด้วยสี `accent` ใน `sublabel` role ขนาด 8px และ opacity 0.85

### 2.5 Legend (`y_top = legend_y_top, h ≈ 30`)

เส้นคั่นบาง (hairline separator) ที่ `legend_y_top` ใต้เส้นคั่นเป็นแถวของ swatch สไตล์พร้อมป้ายกำกับ — เฉพาะสไตล์ที่ถูกใช้งานจริงในไดอะแกรมเท่านั้นที่จะปรากฏใน legend

- eyebrow "LEGEND" ที่ `(left_pad, legend_y_top + 20)`: `eyebrow` role, muted, letter-spacing 0.14em
- แต่ละสไตล์: สี่เหลี่ยม swatch (14×12 `rx=2`) ตามด้วยป้ายกำกับ `sublabel` role
- ตำแหน่ง x ของแต่ละรายการเรียงจากซ้ายไปขวาด้วยระยะห่าง ~120 px; legend จะตัดขึ้นแถวที่สองเฉพาะเมื่อ `n_roles ≥ 6` (นอกนั้นจะพอดีในบรรทัดเดียว)

---

## 3. ช่องตาราง ไม่ใช่เส้นเชื่อม (Cells, not connectors)

ไดอะแกรมแบบเมทริกซ์ **ไม่มีเส้นเชื่อม (connectors)** — ไม่มีลูกศรระหว่างช่อง ไม่มีเส้น flow ข้อมูลทั้งหมดของไดอะแกรมอยู่ในเนื้อหาและสไตล์ของช่องเท่านั้น องค์ประกอบเดียวที่คล้ายตัวเชื่อมคือเส้นขอบ accent ของช่อง focal ซึ่งใช้ "เน้น" จุดตัดเฉพาะให้โดดเด่นขึ้น

ช่องตาราง **ไม่สร้าง edge** อย่าเพิ่มลูกศรชี้เข้าหาช่องหรือระหว่างช่อง — สิ่งเหล่านั้นอยู่ในไดอะแกรมประเภทอื่น

---

## 4. การ override สี (Color overrides)

แกนการ override อิสระสามแกน — รายช่อง (per-cell), ราย component (แถว), ราย role (คอลัมน์) ทั้งหมดเป็น optional ใช้ฟิลด์ `color: "#hex"` เดียวกัน และดึงสีจากชุดสีแนะนำชุดเดียวกัน สอดคล้องกับ §3.4 ของ `type-high-level.md`, §4 ของ `type-process.md`, และ §4 ของ `type-medallion.md`

### 4.1 `color` ราย cell

แต่งสี cell จุดตัดที่ระบุ ใช้กับ:

| Element | Light | Dark |
|---|---|---|
| Cell fill | `rgba(C, 0.08)` | `rgba(C_light, 0.12)` |
| Cell stroke | `rgba(C, 0.45)` width 1.0 | `rgba(C_light, 0.55)` width 1.0 |
| Value text | `C` | `C_light` |
| Sub text (ถ้ามี) | `rgba(C, 0.85)` | `rgba(C_light, 0.95)` |

`C_light` = hex เดิมที่ปรับให้สว่างขึ้น ~15% เพื่อ contrast ใน dark mode

### 4.2 `color` ราย component (`components[i].color`)

แต่งสี**เฉพาะ label cell** ของแถว (คอลัมน์ซ้าย) ส่วน data cell ในแถวนั้นยังคง styling ตาม `level` ของแต่ละ cell — สีของแถวระบุว่า component นี้คือ*อะไร* ไม่ใช่*สิทธิ์อะไรที่อยู่ในนั้น*

| Element | Light | Dark |
|---|---|---|
| Label cell fill | `rgba(C, 0.06)` | `rgba(C_light, 0.10)` |
| Label cell stroke | `rgba(C, 0.45)` width 0.8 | `rgba(C_light, 0.55)` width 0.8 |
| Component name | `C` | `C_light` |
| Hint text | คงเดิม (muted) | คงเดิม (muted) |

### 4.3 `color` ราย role (`roles[j].color`)

แต่งสี**เฉพาะ column banner** (แถวบนสุด) ส่วน cell ด้านล่างยังคง styling ตาม `level` แทนที่พื้นหลัง navy banner เริ่มต้นด้วย hex ที่เลือก

| Element | Light & Dark (banner เหมือนกันทั้งสองโหมด) |
|---|---|
| Banner fill | `C` |
| Role name + code text | `#FFFFFF` ถ้า `C` เข้ม (luminance ≤ 0.5), มิฉะนั้น `ink` |

หากเลือก hex ที่มี luminance ระดับกลาง (เช่น สีเหลือง `#c9a23a`) ข้อความจะสลับเป็น ink อัตโนมัติเพื่อ contrast ใช้คู่กับ `roles[j].text_color: "#hex"` เพื่อ override การเลือกอัตโนมัตินี้

### 4.4 กฎ

- **Focal cell ชนะเสมอ** focal cell จะไม่สนใจการ override `color` — ใช้ accent เสมอ
- **`color` ราย cell จะ override `level` styling** เฉพาะ cell นั้น
- **การ override ราย component / ราย role มีขอบเขตจำกัด:** component → เฉพาะ row label; role → เฉพาะ banner จะ**ไม่**กระจายเข้าสู่เนื้อหา matrix หากต้องการเน้นจุดตัดเฉพาะจุด ให้ใช้ราย cell
- **จำกัดจำนวน:** รวม entity ที่กำหนดสีเองทั้งหมด ≤ 5 รายการต่อ diagram (รวม cell + component + role) หากเกิน 5 รายการ matrix จะดูลายตาเหมือน noise — ให้แยกเป็นหลาย diagram หรือทบทวนใหม่ว่าสีใดสื่อถึงเรื่องใด

### 4.5 ชุดสีที่แนะนำ (เหมือนกับ parametric type อื่นๆ)

- `#b85450` rust-red — Security elevation / break-glass / SoX-flagged
- `#5a7d9a` slate-blue — Quality / monitoring / observability gate
- `#7a8c47` olive-green — Approved / governance-cleared / publication-ready
- `#c9a23a` warm yellow — Working / sandbox / data-scientist zone
- `#8c6d3f` warm-brown — Archive / cold / DR

---

## 5. กฎของ Focal

มี focal cell ได้**หนึ่ง** cell พอดีต่อ diagram (หรือไม่มีเลย) โดย focal cell จะ:
- ใช้ focal styling (accent fill + accent stroke 1.4 + accent text bold)
- สามารถมีเนื้อหา 2 บรรทัด: `value` หลักที่ `y = row_y(k) + 18`, `sub` ที่ `y = row_y(k) + 30`
- ชี้จุดสำคัญด้าน security ของ diagram — กฎการเข้าถึง*หนึ่งเดียว*ที่ทำให้ posture ของ platform นี้ต่างจากตารางสิทธิ์ทั่วไป

หากไม่มีการประกาศ `focal: true` หรือมี >1 จุด ให้หยุดและถามผู้ใช้

---

## 6. Dark mode

| Token | Light | Dark |
|---|---|---|
| Paper | `paper` | `ink` |
| Ink | `ink` | `paper` |
| Muted | `muted` | `soft` |
| Soft (ข้อความ no-access) | `soft` | `muted` |
| Accent | `accent` | `accent` |
| Role-banner fill | `ink` | `ink` |
| Header / row stroke | `ink @ 0.12` | `paper @ 0.18` |
| Full / Admin fill | `ink @ 0.08` | `paper @ 0.10` |
| R/W fill | `#FFFFFF` | `paper @ 0.06` |
| Read fill | `muted @ 0.08` | `soft @ 0.12` |
| No-access fill | `paper` | `paper @ 0.02` |
| Focal fill | `accent @ 0.07` | `accent @ 0.12` |
| Focal stroke | `accent` | `accent` |
| Custom component colors | `C` | `C_light` (สว่างขึ้น ~15%) |

---

## 7. Reproducibility checklist (taste gate)

ก่อน emit SVG ให้ตรวจสอบ**ทุก**ข้อ:

1. `viewBox = "0 0 {viewBox_w} {viewBox_h}"` คำนวณตาม §2 (4 roles × 8 components → 920 × 520)
2. Header row ที่ `y=72 h=52` component header cell พื้นหลังสีขาวพร้อม label สองบรรทัด `Component / vs. AD group` ส่วน role banner พื้นหลัง `ink` พร้อมชื่อ + AD-group code สีขาว
3. Data rows เริ่มที่ `y=140`, stride 40, height 36; `rows_bottom = 140 + (n_components−1)·40 + 36`
4. Component label cell `rx=4`, ชื่อชิดซ้ายที่ `x=24`, `hint` (ถ้ามี) ชิดขวาที่ `x = comp_col_x + comp_col_w − 12`
5. ทุก value cell `rx=4`, stroke `ink @ 0.12` 0.6, fill + text ตรงตาม §2.4 สำหรับ `level` ของค่านั้น
6. มี focal cell **หนึ่ง** cell พอดี (หรือไม่มีเลย) focal cell stroke `accent` width 1.4, value หลักที่ `y = row_y(k) + 18`; `sub` (ถ้ามี) ที่ `y = row_y(k) + 30`
7. Cell ที่ละเว้นจาก `cells:` ให้ render เป็น `level: "none"` พร้อมข้อความ `none_label` (ค่าเริ่มต้น `"No access"`)
8. Cell ที่กำหนดสีเอง ≤ 2 (เพิ่มเติมจาก focal cell)
9. ไม่มี connector element ใดๆ ใน SVG
10. แถบ legend ที่ `legend_y_top` มีหนึ่ง swatch ต่อ `level` ที่ใช้งานจริง พร้อมเส้นคั่นบางด้านบน
11. `viewBox_h` ขยายตาม `n_components`; `viewBox_w` ขยายตาม `n_roles`

---

## 8. Anti-patterns

- **มี focal cell มากกว่าหนึ่งจุด** — focal มีไว้เพื่อเน้นกฎการเข้าถึง*ที่สำคัญที่สุด*; >1 จุดจะทำให้สัญญาณหลักจางลง
- **ใช้ connector ไม่ว่าที่ใด** — matrix ขับเคลื่อนด้วยค่าข้อมูล; ลูกศรควรอยู่ใน DP integration / process diagram
- **ค่า `level` แบบอิสระ** — vocabulary แบบปิดคือ `full | rw | read | none` ให้ใช้ `value` สำหรับข้อความที่แสดงผลแบบอิสระ + `color` override สำหรับการแต่งสีตามต้องการ
- **การแต่งสีทั้งแถวหรือทั้งคอลัมน์** — ใช้ `color` เฉพาะราย cell เท่านั้น การเน้นทั้งแถวหรือทั้งคอลัมน์มักเป็นการเน้นมากเกินไปและทำให้ matrix ดูเหมือน list ธรรมดา
- **ใช้ `none_label` แทนคำว่า "TBD"** — `none` หมายถึง*ไม่มีสิทธิ์เข้าถึง* หากยังไม่ทราบสิทธิ์ ให้เว้น cell ว่างไว้ใน input แต่บันทึกไว้ที่อื่น อย่า render สถานะที่คลุมเครือ
- **มี role มากกว่า 6 รายการ** — แยกเป็นสอง matrix (เช่น human roles กับ service accounts) ก่อนที่จะเกิน 6 คอลัมน์
- **มี component มากกว่า 14 รายการ** — แยกตาม domain (storage / compute / observability / governance) ก่อนที่จะเกิน 14 แถว
- **ใช้ matrix เพื่ออธิบาย*วิธีการ*ให้สิทธิ์** — เรื่องนั้นควรอยู่ใน process หรือ sequence diagram ตัว matrix แสดง*สิ่งที่*แต่ละ role ทำได้ ไม่ใช่ขั้นตอนการให้สิทธิ์

---

## 9. ตัวอย่าง

- `assets/example-dp-security-matrix.html` — minimal light (NatStat canonical: 4 roles × 8 components, focal ที่ Data Consumers × Trino aggregated) ค่าเริ่มต้นของ gallery
- `assets/example-dp-security-matrix-dark.html` — แบบเดียวกันในโหมด dark skin
- `assets/example-dp-security-matrix-full.html` — แบบเดียวกันในกรอบ editorial-card พร้อมคำบรรยายย่อย + summary cards

---

## 10. ตัวอย่าง YAML ที่ใช้งานจริง — input ทั้งหมดสำหรับ `example-dp-security-matrix.html`

input ทั้งหมดที่ map ไปยังตัวอย่างมาตรฐานที่ให้มา ทุกพิกัดใน SVG นั้นสามารถคำนวณได้จากการนำ §2 มาใช้กับ input เหล่านี้

```yaml
title:    "Platform Access Matrix"
subtitle: "Four canonical groups × platform components"

roles:
  - { name: "Data Administrators", code: "DL-DataAdmins"      }
  - { name: "Data Engineers",      code: "DL-DataEngineers"   }
  - { name: "Data Scientists",     code: "DL-DataScientists"  }
  - { name: "Data Consumers",      code: "DL-DataConsumers"   }

components:
  - { name: "Keycloak",                          hint: "SSO" }
  - { name: "MinIO · raw bucket" }
  - { name: "MinIO · anon · staging · agg" }
  - { name: "Trino · raw catalog" }
  - { name: "Trino · anon-staging" }
  - { name: "Trino · aggregated" }
  - { name: "JupyterHub" }
  - { name: "NiFi" }

cells:
  # Row 0 — Keycloak
  - { row: 0, col: 0, value: "Admin", level: "full" }
  - { row: 0, col: 1, value: "Login", level: "read" }
  - { row: 0, col: 2, value: "Login", level: "read" }
  - { row: 0, col: 3, value: "Login", level: "read" }
  # Row 1 — MinIO raw
  - { row: 1, col: 0, value: "Full", level: "full" }
  - { row: 1, col: 1, value: "R/W",  level: "rw"   }
  - { row: 1, col: 2, value: "No access", level: "none" }
  - { row: 1, col: 3, value: "No access", level: "none" }
  # Row 2 — MinIO anon/staging/agg
  - { row: 2, col: 0, value: "Full", level: "full" }
  - { row: 2, col: 1, value: "R/W",  level: "rw"   }
  - { row: 2, col: 2, value: "Read", level: "read" }
  - { row: 2, col: 3, value: "No access", level: "none" }
  # Row 3 — Trino raw catalog
  - { row: 3, col: 0, value: "Full", level: "full" }
  - { row: 3, col: 1, value: "R/W",  level: "rw"   }
  - { row: 3, col: 2, value: "No access", level: "none" }
  - { row: 3, col: 3, value: "No access", level: "none" }
  # Row 4 — Trino anon-staging
  - { row: 4, col: 0, value: "Full",   level: "full" }
  - { row: 4, col: 1, value: "R/W",    level: "rw"   }
  - { row: 4, col: 2, value: "SELECT", level: "read" }
  - { row: 4, col: 3, value: "No access", level: "none" }
  # Row 5 — Trino aggregated (focal cell at col 3)
  - { row: 5, col: 0, value: "Full",        level: "full" }
  - { row: 5, col: 1, value: "R/W",         level: "rw"   }
  - { row: 5, col: 2, value: "SELECT",      level: "read" }
  - { row: 5, col: 3, value: "SELECT only", sub: "sole consumer access", focal: true }
  # Row 6 — JupyterHub
  - { row: 6, col: 0, value: "Admin", level: "full" }
  - { row: 6, col: 1, value: "R/W",   level: "rw"   }
  - { row: 6, col: 2, value: "R/W",   level: "rw"   }
  - { row: 6, col: 3, value: "No access", level: "none" }
  # Row 7 — NiFi
  - { row: 7, col: 0, value: "Admin", level: "full" }
  - { row: 7, col: 1, value: "R/W",   level: "rw"   }
  - { row: 7, col: 2, value: "Read",  level: "read" }
  - { row: 7, col: 3, value: "No access", level: "none" }

dark: false
```

### 10.1 สิ่งที่ YAML นี้พิสูจน์

รัน §2 ด้วย input เหล่านี้:
- `n_roles = 4`, `n_components = 8`, ไม่มีการ override สี, มี focal cell 1 ช่อง
- `viewBox_w = 12 + 208 + 12 + 4·148 + 3·16 + 48 = 920` ✓
- `row_y(k)` ได้ค่า `140, 180, 220, 260, 300, 340, 380, 420` ✓
- `rows_bottom = 420 + 36 = 456`; `legend_y_top = 476`; `viewBox_h = 520` ✓
- `role_col_x(j) = [232, 396, 560, 724]` ✓
- Focal cell ที่ `(row=5, col=3)` → rect `(724, 340, 148, 36)` พร้อม accent stroke 1.4 ✓

การ generate ใหม่จาก YAML นี้จะได้ diagram ที่หน้าตาเหมือนกันทุกประการกับ `example-dp-security-matrix.html` ที่ให้มา
