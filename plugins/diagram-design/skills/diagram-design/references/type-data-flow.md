# Data Flow

**เหมาะสำหรับ:** การแสดงภาพการเคลื่อนที่ของข้อมูลผ่าน pipeline *ข้ามบทบาทในองค์กร* — ใครเป็นคนเริ่ม ใครประมวลผล ใครเผยแพร่ และใครเป็นผู้ใช้ข้อมูล ตัวอย่างการใช้งานหลักคือ data platform แบบหลายบทบาท (Admin → Engineers → Scientists → Consumers) ที่มีขั้นตอนการทำงาน 4–6 ขั้นตอน ใช้เมื่อผู้อ่านต้องการเข้าใจว่า **ใครทำอะไรในแต่ละขั้น** ไม่ใช่แค่ส่วนประกอบทางเทคนิค

ควรเลือกใช้ **Swimlane** มาตรฐานสำหรับกระบวนการทางธุรกิจข้ามฝ่าย (เช่น การอนุมัติของ HR, support tickets) ใช้ **Data flow** เมื่อหัวข้อเป็น data pipeline ที่มี payload แบบระบุประเภท (raw files, tables, reports) และมีขอบเขตการเข้าถึงตามบทบาท

ไดอะแกรมประเภทนี้เป็นแบบ **parametric** — schema ของ inputs ใน §1 จะกำหนดพิกัดทั้งหมดผ่านสูตรใน §2 การสร้างซ้ำสองครั้งจาก inputs เดียวกันต้องได้ผลลัพธ์ SVG ที่เหมือนกันทุกประการ

---

## 1. Inputs — ข้อกำหนดของพารามิเตอร์

```yaml
lanes:                              # 1..4 horizontal swimlanes (top to bottom)
  - { name: ["DATA", "ADMINS"],     key: "ADM" }
  - { name: ["DATA", "ENGINEERS"],  key: "ENG" }
  - { name: ["DATA", "SCIENTISTS"], key: "SCI" }
  - { name: ["DATA", "CONSUMERS"],  key: "CON" }

steps:                              # 1..6 columns (left to right)
  - { number: "01", label: "COLLECT" }
  - { number: "02", label: "STORE" }
  - { number: "03", label: "TRANSFORM" }
  - { number: "04", label: "ANALYZE",  focal: true }   # focal step header chip — accent fill
  - { number: "05", label: "PUBLISH" }

nodes:                              # explicit per-cell entries; empty cells render nothing
  - { lane: "ADM", step: 0, title: "Project Setup",   sub: "create · assign roles",     tool: "Platform console" }
  - { lane: "ADM", step: 1, title: "Access Control",  sub: "bucket policies · LDAP",    tool: "MinIO · LDAP console",
      color: "#b85450" }            # tinted rust-red to flag governance/identity concern
  - { lane: "ENG", step: 0, title: "Source Ingest",   sub: "ext. sources → raw",        tool: "NiFi · API · SFTP",
      chips: {in: "WB", out: "DB"} }                    # web payload in, dataset out
  - { lane: "ENG", step: 1, title: "Raw Store",       sub: "raw landing zones",         tool: "MinIO raw",
      chips: {in: "DB", out: "DB"} }                    # raw stays raw inside the landing zone
  - { lane: "ENG", step: 2, title: "Clean & Stage",   sub: "raw → staging → anon",      tool: "NiFi · Trino",
      chips: {in: "DB", out: "TB"} }                    # raw dataset → analysis-ready table
  - { lane: "SCI", step: 3, title: "Explore & Model", sub: "anon data → insights",      tool: "JupyterHub · Trino",
      chips: {in: "TB", out: "FL"}, focal: true }       # focal — table in, file/report out
  - { lane: "SCI", step: 4, title: "Publish Findings", sub: "models → dashboards",      tool: "Superset · Reports",
      chips: {in: "FL", out: "FL"} }                    # report in, report out (pass-through to publish)
  - { lane: "CON", step: 4, title: "Query Insights",   sub: "aggregated views",         tool: "Trino (read-only)",
      chips: {in: "TB", out: "TB"} }                    # consumers read tables, hand off tables

arrows:                             # explicit edges; styles bind to topology (see §3)
  - { from: {lane: "ADM", step: 0}, to: {lane: "ADM", step: 1}, style: "muted" }
  - { from: {lane: "ADM", step: 0}, to: {lane: "ENG", step: 0}, style: "trigger" }   # dashed governance
  - { from: {lane: "ADM", step: 1}, to: {lane: "ENG", step: 1}, style: "trigger" }
  - { from: {lane: "ENG", step: 0}, to: {lane: "ENG", step: 1}, style: "muted" }
  - { from: {lane: "ENG", step: 1}, to: {lane: "ENG", step: 2}, style: "muted" }
  - { from: {lane: "ENG", step: 2}, to: {lane: "SCI", step: 3}, style: "accent",     # focal cross-role
      label: "anon data" }
  - { from: {lane: "SCI", step: 3}, to: {lane: "SCI", step: 4}, style: "muted" }
  - { from: {lane: "SCI", step: 4}, to: {lane: "CON", step: 4}, style: "link" }     # teal: published

dark: false
```

**ความหมายของฟิลด์สงวน:**
- `lanes[k].key` — ข้อความ role chip ความยาว 3 ตัวอักษร (เช่น `ADM`, `ENG`, `SCI`, `CON`) ใช้แสดงภายในทุก node ใน lane นั้น
- `lanes[k].name` — ป้ายชื่อ lane แบบสองบรรทัด โดยทั้งสองบรรทัดใช้ role แบบ `eyebrow` ตัวพิมพ์ใหญ่ทั้งหมด
- `steps[j].focal: true` — ระบุได้เพียง **หนึ่ง** step เท่านั้น Header chip จะแสดงผลด้วยสี accent
- `nodes[i].focal: true` — ระบุได้เพียง **หนึ่ง** node เท่านั้น จะแสดงผลด้วยขอบสี accent (§5)
- `nodes[i].chips` — data-type chips สำหรับ node รองรับทั้งสองรูปแบบ:
  - **รูปแบบ Object (แนะนำ):** `{in: "<CODE>", out: "<CODE>"}` — ระบุ semantic ของ input/output อย่างชัดเจน จะละฝั่งใดฝั่งหนึ่งก็ได้
  - **รูปแบบ Array:** `["<INPUT_CODE>", "<OUTPUT_CODE>"]` — ตัวแรกคือ input ตัวที่สองคือ output
  - รหัสอ้างอิงจาก §8 (`WB`, `DB`, `TB`, `FL`, `LS`) ตำแหน่งถูก**กำหนดตายตัว**: input chip อยู่ที่มุมล่าง**ซ้าย**ของ node และ output chip อยู่ที่มุมล่าง**ขวา**
- `nodes[i].color` — **กำหนดสีเฉพาะราย node** (ไม่บังคับ) รองรับสตริง `"#hex"` ที่ถูกต้องทุกรูปแบบ แนะนำให้ใช้ชุดสีใน §4 เพื่อความสอดคล้องกันระหว่างไดอะแกรม แต่ไม่บังคับ ทุก node สามารถกำหนดสีของตัวเองแยกอิสระจาก node อื่นได้

---

## 2. สูตรคำนวณ Layout — เรขาคณิตแบบกำหนดตายตัว

```
label_col_w      = 140
step_slot_w      = 112
right_pad        = 28
n_steps          = len(steps)
n_lanes          = len(lanes)

# Canvas
viewBox_w        = label_col_w + n_steps * step_slot_w + right_pad   # 5 steps → 728
header_h         = 36
lane_h           = 80
has_color_row    = any(node.color or step.color or lane.color in inputs)
legend_h         = 100 if has_color_row else 80                      # 4 rows when colors are present
viewBox_h        = header_h + n_lanes * lane_h + legend_h            # 4 lanes, no colors → 436; with colors → 456

# Header strip (top)
header_y         = 0                                                  # ends at header_h = 36
step_chip_y      = 6                                                  # 16-px chip at y=6..22
step_label_y     = 29                                                 # text line below chip

# Lane positions
lane_y_top(k)    = header_h + k * lane_h                              # 36, 116, 196, 276
lane_y_mid(k)    = lane_y_top(k) + lane_h/2                           # 76, 156, 236, 316
lane_label_x     = label_col_w / 2                                    # 70

# Step / node center x
step_cx(j)       = label_col_w + j * step_slot_w + step_slot_w/2      # 196, 308, 420, 532, 644

# Nodes
node_w           = 100
node_h           = 64
node_x(j)        = step_cx(j) - node_w/2                              # 146, 258, 370, 482, 594
node_y(k)        = lane_y_top(k) + 8                                  # 44, 124, 204, 284

# Legend strip (bottom)
legend_y_top     = header_h + n_lanes * lane_h                        # 356
legend_row_y     = [legend_y_top + 16, legend_y_top + 37, legend_y_top + 59]
                                                                      # 372, 393, 415
```

### 2.1 โครงสร้างพื้นหลัง

- เติมสีพื้นหลัง (paper fill) เต็มพื้นที่ viewBox
- ลายจุด (dot pattern): กริดขนาด 22×22, `circle r=0.8`, `fill ink @ 0.10`
- สีพื้น lane สลับกัน: lane ที่ index 0, 2, … (แถวคี่) จะเติมสี `ink @ 0.018`
- เส้นแบ่ง lane: เส้นบางแนวนอนที่ทุกตำแหน่ง `lane_y_top(k)` และที่ `legend_y_top` ใช้ stroke `ink @ 0.12` ความหนา 0.8
- ขอบขวาของคอลัมน์ป้ายชื่อ: เส้นบางแนวตั้งที่ `x = label_col_w` ตั้งแต่ `y = header_h` ถึง `y = legend_y_top`

### 2.2 Step header chip

สำหรับแต่ละ step `j`:

```
chip_x(j)        = step_cx(j) - 16        # 16×16 chip
chip_y           = 6
chip_w           = 32
chip_h           = 16
chip_rx          = 8                       # pill-shaped
number_anchor    = (step_cx(j), 14)
label_anchor     = (step_cx(j), 29)
```

สีเติมเริ่มต้น (default fill): `ink @ 0.12`, ข้อความตัวเลขสี ink, ข้อความ label สี muted
สีเติมเมื่อเป็น focal: `accent @ 0.20`, ข้อความตัวเลขและ label สี accent
การกำหนด `color` เฉพาะ step (§4): แทนที่สีเติมด้วย `rgba(C, 0.20)` และสีข้อความด้วย `C`

### 2.3 ป้ายชื่อ Lane (Lane labels)

ป้ายชื่อ role แบบ `eyebrow` สองบรรทัด ตัวพิมพ์ใหญ่ทั้งสองบรรทัด สีเติม muted:
- บรรทัดที่ 1 ที่ `(lane_label_x, lane_y_mid(k) - 4)`
- บรรทัดที่ 2 ที่ `(lane_label_x, lane_y_mid(k) + 8)`

การกำหนด `color` เฉพาะ lane (§4): แทนที่สีป้ายชื่อด้วย `C` และสีพื้น lane ด้วย `rgba(C, 0.04)` (แทนค่าเริ่มต้น `ink @ 0.018`)

### 2.4 Layout เนื้อหาภายใน Node (ภายในกรอบ 100×64)

```
role_chip          rect 18×10 at (node_x+4, node_y+4),  rx=3
role_chip_text     centered at (node_x+13, node_y+9), eyebrow role, font-size=6, weight=600
title              centered at (step_cx(j), node_y+23), node-name role, font-size=9
sub                centered at (step_cx(j), node_y+35), sublabel role, font-size=6.5, muted
tool               centered at (step_cx(j), node_y+47), sublabel role, font-size=6.5, soft
data chip IN       rect 16×8 at (node_x+4,   node_y+54), rx=3      # payload type entering the node
data chip OUT      rect 16×8 at (node_x+80,  node_y+54), rx=3      # payload type leaving the node
```

ช่องว่าง (ไม่มีข้อมูล node) จะ**ไม่แสดงผลอะไรเลย** ไม่มีกรอบ placeholder ไม่มี role chip ไม่มีป้ายชื่อ — ช่องนั้นจะโปร่งใสทั้งหมด

---

## 3. กฎของลูกศร (บังคับ)

มี 4 สไตล์ ผูกตาม topology โดยเส้นเชื่อมจะถูกวาด **ก่อน** node rect ทั้งหมด (กฎ z-order)

| `style` | Stroke | Width | Dash | Marker | เมื่อใดที่ต้องใช้ |
|---|---|---|---|---|---|
| `muted` | `muted` | 1.0 | — | `arr-muted` | การส่งต่อข้อมูลมาตรฐานระหว่าง step หรือภายใน lane เดียวกัน |
| `trigger` | `muted` | 1.0 | `4,3` | `arr-muted` | Governance trigger — การกระทำของ admin ที่เปิดทางให้งาน downstream ทำงานต่อ (ไม่มี label) |
| `accent` | `accent` | 1.2 | — | `arr-accent` | Focal cross-role handoff **ต้องมี 1 เส้นต่อ diagram เท่านั้น** และต้องมี label |
| `link` | `link` | 1.0 | — | `arr-link` | output ที่เผยแพร่แล้ว หรือถูกใช้งานจากภายนอก |

**บล็อก Defs** (บังคับ, 3 markers):

```svg
<defs>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="11" cy="11" r="0.8" fill="{ink @ 0.10}"/>
  </pattern>
  <marker id="arr-muted"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="{muted}"/></marker>
  <marker id="arr-accent" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="{accent}"/></marker>
  <marker id="arr-link"   markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="{link}"/></marker>
</defs>
```

### 3.1 กฎการเดินเส้น (ห้ามฝ่าฝืน)

- **การเดินเส้นหักมุมเดียว (Single-bend routing):** วิ่งแนวนอนก่อน แล้วค่อยแนวตั้ง ออกจาก node ทาง **ขอบขวา** และเข้าทาง **ซ้าย** (แนวนอนใน lane เดียวกัน) หรือ **บน/ล่าง** (แนวตั้งข้าม lane)
- **ห้ามมีเส้นทแยงมุม** จุดหักมุมใช้โค้ง Q-bezier รัศมี 8-px
- **ข้าม lane ใน step เดียวกัน (แนวตั้ง)**: ลากเส้นตรงระหว่าง `(step_cx(j), lane_y_top(k_to)−12)` กับ `(step_cx(j), lane_y_top(k_to))` ใช้สำหรับ trigger จาก admin → engineers ภายใต้ step เดียวกัน
- **ข้าม lane และข้าม step (focal)**: ออกจากด้านขวา วิ่งแนวนอนเลยขอบขวาของ node ต้นทางไปยังแนว corridor x ที่อยู่ก่อน step เป้าหมายเล็กน้อย แล้วหักลงในแนวตั้ง
- **Labels:** มีเพียงลูกศร `accent` เท่านั้นที่มี label ใช้ rect mask สีเดียวกับ paper (ทึบแสง) ขนาดใหญ่กว่าข้อความ 6 px วางไว้ด้านหลัง ลูกศรอื่นไม่มี label
- **Z-order:** วาดลูกศรทั้งหมดก่อน node rect ใดๆ (สีพื้นของ rect จะช่วยบังปลายเส้นที่อยู่ด้านใน node)

---

## 4. การกำหนดสีทับเฉพาะ component (Component color override)

node, lane หรือ step ใดๆ สามารถระบุ `color: "#hex"` เพิ่มเติมได้ โดยอ้างอิงกฎเดียวกับ high-level §3.4 และ dp-integration §4 เพื่อให้ใช้งานเหมือนกันทุกประเภท

### 4.1 `color` ราย node

นำไปใช้กับ:

| องค์ประกอบ | Light | Dark |
|---|---|---|
| Container fill (`rect`) | `rgba(C, 0.06)` | `rgba(C_light, 0.10)` |
| Container stroke | `rgba(C, 0.35)` (stroke-width 1) | `rgba(C_light, 0.45)` |
| Role chip fill | `rgba(C, 0.18)` | `rgba(C_light, 0.22)` |
| Role chip text | `C` | `C_light` |
| Title text | `C` | `C_light` |
| Sub-label | **ไม่เปลี่ยน** (muted) | **ไม่เปลี่ยน** (muted) |
| Tool label | **ไม่เปลี่ยน** (soft) | **ไม่เปลี่ยน** (soft) |
| Data-type chips | **ไม่เปลี่ยน** | **ไม่เปลี่ยน** |
| ลูกศรที่เชื่อมกับ node นี้ | **ไม่เปลี่ยน** — กำหนดตาม topology | **ไม่เปลี่ยน** |

`C_light` = ค่า hex เดียวกันที่ปรับให้สว่างขึ้น ~15% เพื่อ contrast ใน dark mode (เช่น `#b85450` → `#d97a78`)

### 4.2 `color` ราย step

แทนที่สี fill ของ header chip ประจำ step ด้วย `rgba(C, 0.20)` และสีตัวเลข + label text ใน chip ด้วย `C` โดยรายการ step ที่ตรงกันใน legend ก็ใช้สีเดียวกัน

### 4.3 `color` ราย lane

แทนที่สีพื้นแถบ lane ด้วย `rgba(C, 0.04)` (เฉพาะ lane ลำดับคี่ที่ได้รับสีพื้นตามค่าเริ่มต้น — หรือขยายไปใช้กับทุก lane หากระบุเจาะจง) และสี label text ของ lane ด้วย `C` ควรใช้อย่างประหยัด เพราะการลงสีพื้น lane มักเผลอใช้มากเกินไปได้ง่าย

### 4.4 กฎการใช้งาน

- **ห้ามใช้กับ focal node / focal step** เนื่องจากสี accent ทำหน้าที่สื่อความหมายนั้นอยู่แล้ว หากกำหนด `color` บน focal element ระบบจะเพิกเฉย
- **ห้ามใช้กับลูกศร** ลูกศรถูกกำหนดสีตาม topology หากต้องการเส้นที่มีสีให้เลือก `style` อื่นจาก §3 แทนการ override สี
- **จำกัดไม่เกิน 3 custom-colored elements** ต่อ 1 diagram (นับรวม node + lane + step) นอกเหนือจากคู่ focal (focal node + focal step header) หากเกิน 3 สี สัญญาณภาพจะเริ่มกระจัดกระจาย — ถ้าต้องการมากกว่านี้ให้แบ่ง diagram หรือทบทวนว่าแต่ละสีสื่อความหมายที่แตกต่างกันจริงหรือไม่
- **Subtitle และ tool label ให้คงสี muted ไว้เสมอ** เฉพาะส่วนแสดงตัวตนหลัก (border + role chip + title + icon) เท่านั้นที่รับสีที่กำหนด

### 4.5 ชุดสีเชิงความหมาย (แนะนำ)

ใช้ชุดสีเดียวกับ high-level / dp-integration เพื่อให้ผู้อ่านที่ดูหลาย diagram เห็นสีเดียวกันสื่อความหมายเดียวกัน:

- `#b85450` rust-red — Security / Identity / Governance (admin nodes, LDAP, access control)
- `#5a7d9a` slate-blue — Observability / Quality (monitoring, data-quality gates, lineage)
- `#7a8c47` olive-green — Governance / Lineage (catalog, metadata)
- `#8c6d3f` warm-brown — Backup / DR / Archive

---

## 5. กฎของ Focal

data-flow diagram ถูกสร้างขึ้นรอบ **cross-role handoff หลัก 1 จุด** ที่เป็นใจความสำคัญของภาพ โดยมีตำแหน่ง focal 3 ส่วน ซึ่งแต่ละส่วนต้องมีเพียง 1 รายการเท่านั้น:

- **Focal step 1 จุด** (`steps[j].focal: true`) — โดยทั่วไปคือจุดเปลี่ยนเชิงวิเคราะห์ (Analyze, Model, …) ทั้ง header chip และ legend chip จะแสดงด้วยสี accent
- **Focal node 1 จุด** (`nodes[i].focal: true`) — node ที่ *รับ* focal handoff มีขอบสี accent + role chip สี accent + title สี ink
- **Focal arrow 1 เส้น** (`arrows[i].style: "accent"`) — cross-role handoff ที่พุ่งเข้าสู่ focal node เป็นเส้นทึบสี accent + มี label อธิบาย payload สั้นๆ (เช่น `anon data`)

หากมีการประกาศ focal slot ใดเป็น 0 หรือ >1 รายการ ให้หยุดทำงานและถามผู้ใช้ทันที

---

## 6. Dark mode

| Token | Light | Dark |
|---|---|---|
| Paper | `paper` | `ink` |
| Ink | `ink` | `paper` |
| Muted | `muted` | `soft` |
| Soft | `soft` | `rule-solid` |
| Accent | `accent` | `accent` |
| Link | `link` | `link` |
| Dot pattern | `ink @ 0.10` | `paper @ 0.10` |
| Lane tint | `ink @ 0.018` | `paper @ 0.025` |
| Dividers | `ink @ 0.12` | `paper @ 0.12` |
| Default chip fill | `ink @ 0.12` | `paper @ 0.12` |
| Focal chip fill | `accent @ 0.20` | `accent @ 0.22` |
| Default node fill | `paper` | `paper @ 0.04` |
| Default node stroke | `ink @ 0.25` | `paper @ 0.20` |
| Focal node fill | `accent @ 0.07` | `accent @ 0.12` |
| Focal node stroke | `accent` | `accent` |
| Custom component colors | `C` | `C_light` (lighten ~15%) |

---

## 7. Checklist สำหรับความถูกต้องซ้ำได้ (taste gate)

ก่อนส่งออก SVG ให้ตรวจสอบ **ทุก** ข้อ:

1. `viewBox = "0 0 {viewBox_w} {viewBox_h}"` คำนวณจาก `n_steps` และ `n_lanes` ตาม §2
2. แถบ Header อยู่ที่ `y=0..36`; แถบ legend อยู่ที่ `y=legend_y_top..viewBox_h` (`legend_y_top = 36 + n_lanes * 80`)
3. ทุก node อยู่ที่ `(step_cx(j) - 50, lane_y_top(k) + 8)` ขนาด `100×64`
4. ช่องว่าง (empty cells) ไม่ต้องวาดอะไรเลย — ห้ามมี placeholder rect หรือ text
5. มี focal step **เพียง 1 จุด** (`steps[j].focal: true`)
6. มี focal node **เพียง 1 จุด** (`nodes[i].focal: true`)
7. มี focal arrow **เพียง 1 เส้น** (`style: accent`) ต้องมี label พร้อม rect สีเดียวกับ paper บังด้านหลัง label
8. ลูกศรอื่นทั้งหมดต้องไม่มี label
9. วาดลูกศรทั้งหมดก่อน node rect ใดๆ (กฎ z-order)
10. เดินเส้นแบบหักมุมเดียวเท่านั้น — ห้ามมีเส้นทแยงมุม ใช้ Q-bezier `r=8` ที่จุดหักมุมทุกจุด
11. Custom component colors ≤ 3 (ไม่นับรวมคู่ focal) ห้ามเปลี่ยนสีลูกศรด้วย `color` ของ component
12. Subtitle และ tool label ต้องคงสี muted เสมอ ไม่ว่า component จะกำหนด `color` ใดก็ตาม

---

## 8. อ้างอิง Data-type chips (input + output)

ป้ายขนาดเล็ก `16×8 rx=3` ที่ด้านล่างของแต่ละ node โดยมี 1 ชิ้นสำหรับ input และ 1 ชิ้นสำหรับ output ตำแหน่งเป็น **ข้อบังคับห้ามเปลี่ยน**:

- **Input chip** อยู่ที่ `(node_x+4, node_y+54)` — มุม**ล่างซ้าย**ของ node แสดงรูปแบบ payload ที่ *เข้าสู่* node จาก upstream
- **Output chip** อยู่ที่ `(node_x+80, node_y+54)` — มุม**ล่างขวา**ของ node แสดงรูปแบบ payload ที่ *ออกจาก* node ไปยัง downstream

สามารถละ chip ฝั่งใดฝั่งหนึ่งได้ (เช่น sink node จะมีเฉพาะ input chip; source-only node จะมีเฉพาะ output chip) การอ่าน diagram จะกลายเป็นเส้นทางติดตามการแปลง payload: ไล่สายตาตามแถว อ่าน input → output ของแต่ละ node แล้วจะเห็นทันทีว่าข้อมูลเปลี่ยนรูปร่างอย่างไรในแต่ละจุดส่งต่อ

### รหัส Chip

| Code | สี | ความหมาย |
|------|-------|---------|
| `WB` | `#6e6479` (mauve) | Web / Public data |
| `DB` | `#5e7a9b` (steel-blue) | Dataset / Raw file |
| `TB` | `#b8915a` (amber) | Table / Analysis-ready |
| `FL` | `#9c6b50` (sienna) | File / Report / Export |
| `LS` | `#4a7c59` (forest) | Live stream / Event |

ข้อความใน chip: สีขาว, role `eyebrow` ขนาด 5px, weight 700

สีของ Data-type chip เป็น **แกนความหมายที่แยกจากกัน** กับ per-node color override (§4) สีของ chip อธิบาย *รูปแบบ payload* ส่วนการ override สีของ node อธิบาย *ประเภทบริบท* (governance, observability, …) ห้ามนำมาปะปนกัน — node หนึ่งสามารถมีทั้ง `out: TB` chip สี amber และขอบสี rust-red พร้อมกันได้

---

## 9. Legend (แถบ 3 หรือ 4 แถว)

แต่ละแถวเริ่มต้นด้วย category label ที่ `x=144` โดยค่าเริ่มต้น legend จะมี **3 แถว** (`STEPS` / `DATA TYPE` / `FLOW`) เมื่อมี node อย่างน้อยหนึ่งตัวที่ใช้ `color` override (§4) ให้เพิ่มแถวที่ 4 เป็น `CONCERN` และขยาย `legend_h` เป็น 100 (ดังนั้น `viewBox_h = header_h + n_lanes·80 + 100`)

- **Row 1 — `STEPS`** ที่ `y = legend_y_top + 16`: แสดง header chips ซ้ำพร้อม label โดย focal step ยังคงใช้ accent fill
- **Row 2 — `DATA TYPE`** ที่ `y = legend_y_top + 37`: หนึ่ง swatch ต่อหนึ่ง chip type ที่ใช้งานจริงในแผนภาพ **ต่อท้ายด้วย sub-hint ขนาดเล็ก** ในบทบาท `sublabel` สีจางหลัง chips: `left chip = input · right chip = output` เพื่อให้ผู้อ่านครั้งแรกเข้าใจข้อตกลงเรื่องตำแหน่ง input/output อย่างชัดเจน
- **Row 3 — `CONCERN`** (เฉพาะเมื่อมีการใช้ color override) ที่ `y = legend_y_top + 58`: หนึ่ง mini-rect ต่อหนึ่ง custom color ที่ใช้ พร้อม semantic label (เช่น `Identity · Governance`, `Data Quality · Observability`) โดยแสดง focal accent swatch ไว้ที่นี่ด้วยเพื่อให้ผู้อ่านเห็นแกนสีทั้งสามเคียงคู่กัน
- **Row 4 — `FLOW`** (แถวสุดท้าย ตำแหน่งขึ้นอยู่กับว่ามีแถว `CONCERN` หรือไม่): เส้นสั้นๆ พร้อม marker + text label หนึ่งชุดต่อหนึ่งรูปแบบลูกศรที่ใช้งานจริง

รายการทั้งหมดใน legend จัดเรียงในแนวนอนแถวเดียวต่อหนึ่งแถว ห้ามวางซ้อนกันในแนวตั้งภายในกล่อง

---

## 10. ขีดจำกัดความซับซ้อน (Complexity budget)

| มิติ | สูงสุด |
|---|---|
| Lanes (roles) | 4 |
| Steps | 6 |
| Nodes ต่อ lane | Nodes = เฉพาะ active steps เท่านั้น — ช่องว่างจะมองไม่เห็น (ไม่มีกล่อง placeholder) |
| ลูกศรที่มี label | 1 (เฉพาะ focal accent เท่านั้น) |
| Data-type chips ต่อ node | 2 |
| Elements ที่กำหนดสีเอง (§4) | 3 (ไม่นับรวม focal node + focal step) |

หากเกิน 4 lanes หรือ 6 steps: ให้แบ่งออกเป็นสองแผนภาพ (เช่น ingestion pipeline / analytics pipeline)

---

## 11. Anti-patterns

- **ช่องว่างแบบ Placeholder** — หาก role ไม่ได้มีส่วนร่วมใน step ใด ให้ปล่อยช่องนั้นว่างไว้ (ไม่มีกล่อง ไม่มีข้อความ)
- **มีลูกศรที่มี label มากกว่าหนึ่งเส้น** — เฉพาะการส่งต่อข้าม role ที่เป็น focal เท่านั้นที่ควรมี label
- **ลูกศรแนวทแยง** — ให้ลากแนวนอนก่อนแล้วค่อยแนวตั้งเสมอ โดยหักมุมฉากเพียงครั้งเดียว
- **ใช้บทบาท `title` สำหรับชื่อ node** — ชื่อ node ใช้บทบาท `node-name` (บริบททางเทคนิค) มีเพียง `<h1>` ของหน้าเท่านั้นที่ใช้ `title`
- **ใช้ Accent กับมากกว่าหนึ่ง node, หนึ่ง step, หนึ่งลูกศร** — focal = สูงสุดหนึ่ง node + หนึ่ง step + หนึ่งลูกศร
- **ใช้บทบาท `node-name` สำหรับ role labels** — lane labels ใช้บทบาท `eyebrow` ตัวพิมพ์ใหญ่เสมอ (เป็น identifier ไม่ใช่ข้อความบรรยาย)
- **`color` override บน focal element** — จะถูกเพิกเฉย Accent ชนะเสมอ
- **ลูกศรที่กำหนดสีเอง** — ลูกศรถูกกำหนดด้วย topology สีบน node จะไม่ลามไปยัง edge ของมัน
- **ใส่สีพื้น lane มากเกินไป** — การใส่ tint ทุก lane จะดูเหมือนการตกแต่งมากกว่าการสื่อความหมาย ให้ใช้กับ ≤1 lane

---

## 12. ตัวอย่าง

- `assets/example-data-flow.html` — minimal light (แพลตฟอร์ม, 4-role × 5-step: Admin, Engineers, Scientists, Consumers) ค่าเริ่มต้นของแกลเลอรี
- `assets/example-data-flow-dark.html` — แบบเดียวกัน ในธีม dark skin
- `assets/example-data-flow-full.html` — แบบเดียวกัน ในกรอบแบบ editorial-card
