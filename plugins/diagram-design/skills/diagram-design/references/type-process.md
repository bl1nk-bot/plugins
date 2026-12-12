# Process

**เหมาะสำหรับ:** กระบวนการทางธุรกิจแบบต่อเนื่องที่มีผู้เกี่ยวข้องหรือหลายฝ่ายงาน ซึ่งผู้อ่านต้องเห็นว่า *ใคร* ทำ *อะไร*, *ข้อมูลใด* เข้าและออกจากแต่ละขั้นตอน และใช้ *เครื่องมือใด* — ไม่ใช่แค่ลำดับขั้นตอน ครอบคลุมการตรวจสอบความรับผิดชอบ (responsibility audit), การทบทวนเกณฑ์คุณภาพข้อมูล (data-quality gate review), แผนผังการส่งต่องานข้ามฝ่าย และเอกสาร workflow แบบ end-to-end

เลือกใช้ swimlane (เรียบง่ายกว่า) เมื่อชนิดข้อมูลและเครื่องมือไม่สำคัญ เลือกใช้ process เมื่อต้องเห็น payload ข้อมูลเข้า/ออกและทีมที่รับผิดชอบในแต่ละขั้นตอนได้ชัดเจนในพริบตา เลือกใช้ **Service blueprint** (`type-service-blueprint.md`) เมื่อต้องการเน้นการแบ่งส่วน onstage กับ offstage ในแต่ละระยะ — เป็นเส้นแบ่งการมองเห็น ไม่ใช่การส่งต่องานตามลำดับ

ประเภทนี้เป็นแบบ **parametric** — schema ของ inputs ใน §1 จะกำหนดพิกัดทั้งหมดผ่านสูตรใน §2 การสร้างภาพสองครั้งจาก inputs เดียวกันจะต้องได้ SVG ที่เหมือนกันทุกประการ รูปแบบกฎจะสอดคล้องกับ `type-data-flow.md` เพื่อให้การ override สี, semantic ของ chip IN/OUT และรายการตรวจสอบการทำซ้ำ (reproducibility checklist) อ่านเข้าใจตรงกันทุกประเภท

---

## 1. Inputs — ข้อกำหนดพารามิเตอร์

```yaml
lanes:                              # 1..6 horizontal swimlanes (top to bottom)
  - { name: ["RD&E"],                 key: "RDE" }
  - { name: ["IT"],                   key: "IT"  }
  - { name: ["FIELD", "SERVICES"],    key: "FLD" }
  - { name: ["SURVEY", "SERVICES"],   key: "SVY" }
  - { name: ["HOUSEHOLD", "UNIT"],    key: "HHU" }
  - { name: ["COMMS &", "MARKETING"], key: "CMM" }

steps:                              # 1..12 vertical step columns (left to right)
  - { number: "1",  label: "Design"   }
  - { number: "2",  label: "Build"    }
  - { number: "3",  label: "Test", focal: true }       # focal step header chip — accent fill
  - { number: "4",  label: "Train"    }
  # ... up to 12

nodes:                              # explicit per-cell entries; empty cells render nothing
  - { lane: "RDE", step: 0,  title: "Survey design",      sub: "questionnaire · sampling", tool: "Excel · CSPro",
      chips: {in: null,  out: "FL"} }              # first step has no input chip
  - { lane: "IT",  step: 1,  title: "Build app",          sub: "form + validation",        tool: "CSPro · scripts",
      chips: {in: "FL", out: "TB"}, color: "#5a7d9a" }    # slate-blue — data quality concern
  - { lane: "RDE", step: 2,  title: "Pilot test",         sub: "field debug",              tool: "tablet · script",
      chips: {in: "TB", out: "TB"}, focal: true }   # focal node — accent border
  - { lane: "FLD", step: 3,  title: "Train enumerators",  sub: "protocols · safety",       tool: "manual",
      chips: {in: "TB", out: "LS"}, color: "#b85450" }    # rust-red — governance / training
  # ... etc

arrows:                             # explicit edges; styles bind to topology (see §3)
  - { from: {lane: "RDE", step: 0}, to: {lane: "IT",  step: 1}, style: "normal" }
  - { from: {lane: "IT",  step: 1}, to: {lane: "RDE", step: 2}, style: "focal-in" }     # accent — into focal
  - { from: {lane: "RDE", step: 2}, to: {lane: "FLD", step: 3}, style: "focal-out" }    # accent — out of focal
  - { from: {lane: "RDE", step: 2}, to: {lane: "IT",  step: 1}, style: "trigger" }      # dashed trigger
  # ... etc

dark: false
```

**ความหมายของ field ที่สงวนไว้:**
- `lanes[k].key` — ข้อความ role badge 3 ตัวอักษรที่แสดงภายในทุก node ของ lane นั้น
- `lanes[k].name` — label ของ lane แบบ 1 หรือ 2 บรรทัด; ตัวพิมพ์ใหญ่แบบ mono
- `steps[j].focal: true` — ระบุได้ **หนึ่ง** step เท่านั้น chip ส่วนหัวจะแสดงผลด้วยสี accent
- `nodes[i].focal: true` — ระบุได้ **หนึ่ง** node เท่านั้น จะแสดงผลพร้อมขอบสี accent (§5)
- `nodes[i].chips` — object รูปแบบ `{in: "<CODE>", out: "<CODE>"}` (ใส่ `null` ฝั่งใดฝั่งหนึ่งเพื่อละเว้น) ใช้รหัสจาก §8 **ข้าม** input chip ใน node ของ step แรก และ **ข้าม** output chip ใน node ของ step สุดท้าย (ไม่มี upstream / downstream)
- `nodes[i].color` — **color override เฉพาะ node** (optional) ใช้ค่า `"#hex"` ที่ถูกต้องใดก็ได้ แนะนำให้ใช้ชุดสีใน §4 เพื่อความสอดคล้องกันระหว่างแผนภาพ

---

## 2. สูตร Layout — เรขาคณิตแบบ deterministic

```
label_col_w      = 140
step_slot_w      = 112                                # 100-px node + 12-px corridor
right_pad        = 28
n_steps          = len(steps)
n_lanes          = len(lanes)

# Canvas
viewBox_w        = label_col_w + n_steps * step_slot_w + right_pad   # 11 steps → 1400
header_h         = 36
lane_h           = 80
has_color_row    = any(node.color or step.color or lane.color in inputs)
legend_h         = 100 if has_color_row else 80       # 4 rows when colors are present
viewBox_h        = header_h + n_lanes * lane_h + legend_h            # 6 lanes, no colors → 596; with → 616

# Header strip (top)
chip_y           = 8
chip_w           = 16                                  # 20 if step.number has 2 digits
chip_h           = 16
chip_rx          = 8                                   # pill

# Lane positions
lane_y_top(k)    = header_h + k * lane_h               # 36, 116, 196, 276, 356, 436
lane_y_mid(k)    = lane_y_top(k) + lane_h/2            # 76, 156, 236, 316, 396, 476
lane_label_x     = label_col_w / 2                     # 70

# Step / node centers
step_cx(j)       = label_col_w + 8 + j * step_slot_w + node_w/2      # 198, 310, 422, ...
                                                                      # (8-px gutter inside content area)

# Nodes
node_w           = 100
node_h           = 64
node_x(j)        = step_cx(j) - node_w/2
node_y(k)        = lane_y_top(k) + (lane_h - node_h)/2     # 8-px top/bottom margin inside lane

# Legend strip (bottom)
legend_y_top     = header_h + n_lanes * lane_h
legend_row_y     = [legend_y_top + 16, legend_y_top + 37,
                    legend_y_top + 58, legend_y_top + 79]
```

### 2.1 โครงสร้างพื้นหลัง

- ลงสีพื้น Paper เต็ม viewBox
- Dot pattern: ตาราง 22×22, `circle r=0.8`, `fill ink @ 0.10`, opacity 0.55
- สลับสีพื้น lane: lane ลำดับคี่ (index 0, 2, …) ลงสีพื้น `ink @ 0.018` ตั้งแต่ `x=140` ถึง `viewBox_w`
- เส้นแบ่ง lane: เส้นบางแนวนอนที่ทุก `lane_y_top(k)` และที่ `legend_y_top`; stroke `ink @ 0.12` ความหนา 0.8
- ขอบขวาของคอลัมน์ label: เส้นบางแนวตั้งที่ `x = label_col_w`, stroke `ink @ 0.20` ความหนา 1, จาก `y = header_h` ถึง `y = legend_y_top`

### 2.2 Step header chip และ label

สำหรับแต่ละ step `j`:

```
chip_w(j)        = 20 if len(step.number) >= 2 else 16
chip_x(j)        = step_cx(j) - chip_w(j)/2
number_anchor    = (step_cx(j), chip_y + 11)
label_anchor     = (step_cx(j), 32)              # 8-px gap below chip
```

**Chip** (pill ตัวเลขด้านบนของแต่ละคอลัมน์):
- สีพื้นเริ่มต้น: `ink @ 0.12`, ตัวเลขสี ink
- สีพื้น Focal: `accent @ 0.20`, ตัวเลขสี accent (§5)
- การ override `color` ราย step (§4): แทนที่สีพื้นด้วย `rgba(C, 0.20)` และสีตัวเลขด้วย `C`

**Label** (ข้อความ mono ตัวพิมพ์ใหญ่ใต้ chip):
- แสดง `steps[j].label` (แปลงเป็นตัวพิมพ์ใหญ่) โดยยึดตำแหน่งที่ `label_anchor`
- Font: ตระกูล mono ของ role `eyebrow` ขนาด 6 px, weight 500, `letter-spacing="0.12em"`, `text-anchor="middle"`
- สีเริ่มต้น: `muted`
- สี Focal: `accent`
- การ override `color` ราย step: fill = `C` (ตรงกับสีตัวเลขใน chip)
- ตั้งชื่อ label ให้สั้น (≤ 9 ตัวอักษร) label ที่ยาวเกินจะถูกตัดทอน หากต้องการข้อความยาวกว่านี้ให้ใช้ตัวย่อ

### 2.3 Lane labels

label แบบ mono 1 หรือ 2 บรรทัด ตัวพิมพ์ใหญ่ทั้งหมด, letter-spacing 0.08em, font-size 8, fill muted จัดกึ่งกลางที่ `(lane_label_x, lane_y_mid(k))`:
- บรรทัดเดียว: ยึดตำแหน่งที่ `(lane_label_x, lane_y_mid(k) + 4)`
- สองบรรทัด: บรรทัดอยู่ที่ `(lane_label_x, lane_y_mid(k) - 4)` และ `(lane_label_x, lane_y_mid(k) + 4)`

การ override `color` ราย lane (§4): แทนที่สีของ label ด้วย `C` และสีพื้นแถบ lane ด้วย `rgba(C, 0.04)`

### 2.4 Layout เนื้อหาของ Node (ภายใน rect ขนาด 100×64)

```
role_chip          rect 14×10 at (node_x+4, node_y+4),  rx=2
role_chip_text     centered at (node_x+11, node_y+12), font-size=6, weight=600
                                                                # text = lanes[k].key (3-letter lane code)
title              centered at (step_cx(j), node_y+26),  font-size=9 sans semibold
in→out             centered at (step_cx(j), node_y+40),  font-size=6.5 mono muted
tool               centered at (step_cx(j), node_y+52),  font-size=6.5 mono soft
data chip IN       rect 16×8 at (node_x+4,   node_y+54), rx=2      # payload entering
data chip OUT      rect 16×8 at (node_x+80,  node_y+54), rx=2      # payload leaving
```

**กฎข้อความของ Role chip:** badge ภายในแต่ละ node จะแสดงค่า `lanes[k].key` โดย `k` คือ lane index ของ node นั้น — **ไม่ใช่**หมายเลข step (หมายเลข step อยู่ที่ chip ของส่วนหัวคอลัมน์ด้านบนแล้ว, §2.2) การแสดง lane key เป็น badge ของ node ช่วยให้แต่ละ node มีตัวระบุ "ผู้รับผิดชอบ" ที่สมบูรณ์ในตัวเอง แม้จะตัด node เดียวออกมาใช้นอกบริบทก็ตาม ใช้กฎเดียวกับ `type-data-flow.md` §2.4

Cell ที่ว่าง (ไม่มี node) จะ**ไม่ render อะไรเลย** ไม่มี placeholder rect ไม่มี role chip และไม่มี label

**กฎการชนกันระหว่าง Chip กับข้อความ Tool:** chip อยู่ที่ตำแหน่ง `node_y + 54..62` ส่วน baseline ของข้อความ tool อยู่ที่ `node_y + 52` หาก node มี title สองบรรทัด (พบได้น้อย) ให้เพิ่ม node_h เป็น 72 หรือตัด chip ของ node นั้นออก พฤติกรรมเริ่มต้น: ตัด chip ออกเมื่อเกิดการชนกัน

---

## 3. กฎของ Connector (บังคับ)

มี 3 style ผูกตาม topology โดยวาด connector **ก่อน** node rect ทั้งหมด (กฎ z-order)

| `style` | Stroke | Width | Dash | Marker | เมื่อใดที่ต้องใช้ |
|---|---|---|---|---|---|
| `normal` | `muted` | 1.0 | — | `arrow` | การส่งต่อข้อมูลมาตรฐานระหว่าง step หรือ actor ไม่ต้องใส่ label |
| `focal-in` / `focal-out` | `accent` | 1.2 | — | `arrow-accent` | ทุก edge ที่มีจุดปลายเป็น focal node (`focal-in`) หรือจุดเริ่มต้นเป็น focal node (`focal-out`) |
| `trigger` | `muted` | 1.0 | `4,3` | `arrow-sm` | Orchestration trigger (scheduler → tool, manual override → upstream step) ไม่ต้องใส่ label |

**Defs block** (บังคับ, มี 3 marker):

```svg
<defs>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="11" cy="11" r="0.8" fill="{ink @ 0.10}"/>
  </pattern>
  <marker id="arrow"        markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{muted}"/></marker>
  <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{accent}"/></marker>
  <marker id="arrow-sm"     markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto"><polygon points="0 0, 6 2.5, 0 5" fill="{muted}"/></marker>
</defs>
```

Resolve ค่า `{ink @ 0.10}`, `{muted}` และ `{accent}` ตาม skin ที่ใช้งานอยู่ใน [`style-guide.md`](style-guide.md) ก่อนสร้าง SVG

### 3.1 กฎการเดินเส้น Routing (ห้ามละเมิด)

**หักมุมฉากครั้งเดียว (Single-bend right-angle):** ออกจากด้านขวา → ผ่าน corridor → เข้าด้านบน (↓ ปลายทางอยู่ด้านล่าง) หรือด้านล่าง (↑ ปลายทางอยู่ด้านบน)

- ฝั่งต้นทาง: ออกที่ `(node_x + 100, lane_y_mid(src_lane))` — ขอบขวาของ node กึ่งกลางแนวตั้ง
- ฝั่งปลายทาง: เข้าที่ `(step_cx(dst_step), node_y(dst_lane))` สำหรับทิศลง หรือ `(step_cx(dst_step), node_y(dst_lane) + 64)` สำหรับทิศขึ้น
- รัศมีมุมโค้ง: Q-bezier ขนาด 8-px ที่จุดหักมุม
- Edge ใน lane เดียวกัน (พบได้น้อย — lane เดียวกัน, step ติดกัน): ใช้ `<line>` แนวนอนจากขอบขวาของต้นทางไปขอบซ้ายของปลายทาง
- **ห้ามลากเส้นทแยง** **ห้ามเข้าทางด้านซ้าย** **ห้ามออกจากด้านบน/ด้านล่างของ node**

```svg
<!-- Downward (destination lane > source lane) -->
<path d="M {rx},{src_cy} H {dst_cx - 8} Q {dst_cx},{src_cy} {dst_cx},{src_cy + 8} V {dst_top}"
      fill="none" stroke="…" stroke-width="…" marker-end="…"/>

<!-- Upward (destination lane < source lane) -->
<path d="M {rx},{src_cy} H {dst_cx - 8} Q {dst_cx},{src_cy} {dst_cx},{src_cy - 8} V {dst_bottom}"
      fill="none" stroke="…" stroke-width="…" marker-end="…"/>

<!-- Same lane (adjacent step) -->
<line x1="{src_right}" y1="{lane_cy}" x2="{dst_left}" y2="{lane_cy}"
      stroke="…" stroke-width="…" marker-end="…"/>
```

- **Z-order:** สร้าง connector `<path>` และ `<line>` ทั้งหมด**ก่อน** node `<rect>` ใดๆ
- **Markers:** ใช้ `marker-end` เพียง 1 อันต่อ path ห้ามใช้ `marker-start`
- **Labels:** ลูกศรของ process ทั้งหมดไม่มี label โดยค่าเริ่มต้น หมายเลข step + actor lane สื่อความหมาย (semantic) อยู่แล้ว การใส่ label บนทุกลูกศรเป็น noise ให้ใส่ label เฉพาะกรณีที่ลูกศรแทนแนวคิดที่อยู่นอกเหนือ step (เช่น re-test loop, escalation) — โดยใช้ rect สีพื้นหลัง (paper-masked) รองใต้ข้อความ mono ขนาด 6.5-px

### 3.2 จุดตัดกันของเส้น (Crossings)

ควรหลีกเลี่ยง ตำแหน่ง x ของ corridor (8 px ก่อนถึง node ปลายทาง) เป็นคอลัมน์เดินเส้นเพียงจุดเดียว — หากมีลูกศรสองเส้นตัดกันตรงนั้น ให้**สลับตำแหน่ง step** หรือ**แยกเป็นสอง diagram** แทนการหักหลบ เส้นที่ตัดกันจะบดบัง control flow ที่แท้จริง

---

## 4. การกำหนดสีเฉพาะส่วน (Component color override)

ทุก node, lane หรือ step สามารถรับค่า `color: "#hex"` เพิ่มเติมได้ ใช้หลักการเดียวกับ `type-data-flow.md` §4 และ `type-high-level.md` §3.4 เพื่อให้กฎตรงกันทุกประเภท

### 4.1 `color` ระดับ node

ใช้กับ:

| Element | Light | Dark |
|---|---|---|
| Container fill (`rect`) | `rgba(C, 0.06)` | `rgba(C_light, 0.10)` |
| Container stroke | `rgba(C, 0.35)` (stroke-width 1) | `rgba(C_light, 0.45)` |
| Role chip fill | `rgba(C, 0.18)` | `rgba(C_light, 0.22)` |
| Role chip text | `C` | `C_light` |
| Title text | `C` | `C_light` |
| Sub-label (in → out) | **ไม่เปลี่ยน** (muted) | **ไม่เปลี่ยน** (muted) |
| Tool label | **ไม่เปลี่ยน** (soft) | **ไม่เปลี่ยน** (soft) |
| Data-type chips | **ไม่เปลี่ยน** | **ไม่เปลี่ยน** |
| ลูกศรที่เชื่อมต่อกับ node นี้ | **ไม่เปลี่ยน** — กำหนดตาม topology | **ไม่เปลี่ยน** — กำหนดตาม topology |

`C_light` = ค่า hex เดียวกันที่ปรับให้สว่างขึ้น ~15% เพื่อ contrast ใน dark mode (เช่น `#b85450` → `#d97a78`)

### 4.2 `color` ระดับ step

แทนที่สีพื้น (fill) ของ step header chip ด้วย `rgba(C, 0.20)` และสีตัวเลขใน chip ด้วย `C` รายการ step ที่ตรงกันใน legend จะใช้สีเดียวกัน

### 4.3 `color` ระดับ lane

แทนที่สีพื้นของแถบ lane ด้วย `rgba(C, 0.04)` และสีข้อความ label ของ lane ด้วย `C` ควรใช้เท่าที่จำเป็น — การลงสีพื้น lane มักใช้มากเกินไปได้ง่าย

### 4.4 กฎการใช้งาน

- **ห้ามใช้กับ focal node / focal step** สี accent สื่อความหมายนั้นอยู่แล้ว หากกำหนด `color` บน focal element ระบบจะละเว้นค่านั้น
- **ห้ามใช้กับลูกศร** ลูกศรกำหนดตาม topology หากต้องการเส้นที่มีสี ให้เลือก `style` อื่นจาก §3 แทนการ override สี
- **จำกัดไม่เกิน 3 element ที่กำหนดสีเอง** ต่อหนึ่ง diagram (นับรวม nodes + lanes + steps) นอกเหนือจากคู่ focal (focal node + focal step header) หากเกิน 3 การสื่อความหมายด้วยภาพจะเริ่มกระจัดกระจาย
- **Subtitle และ tool label ยังคงเป็นสี muted** ไม่ว่า component จะใช้ `color` ใดก็ตาม

### 4.5 ชุดสี Semantic (แนะนำ)

ใช้ชุดสีเดียวกับ `type-high-level.md`, `type-dp-integration.md`, `type-data-flow.md`:

- `#b85450` rust-red — Security / Identity / Governance (การควบคุมสิทธิ์, การอบรม, การอนุมัติ)
- `#5a7d9a` slate-blue — Observability / Quality (data quality gates, การตรวจสอบความถูกต้อง, การเฝ้าระวัง)
- `#7a8c47` olive-green — Data Products / Publication (ผลลัพธ์ที่พร้อมใช้งาน, การเผยแพร่)
- `#8c6d3f` warm-brown — Backup / DR / Archive

---

## 5. กฎของ Focal

Process diagram มีตำแหน่ง focal อยู่ 3 จุด ซึ่งต้องมีจุดละ 1 รายการพอดี:

- **Focal step 1 จุด** (`steps[j].focal: true`) — โดยทั่วไปคือจุดวิเคราะห์หรือจุดตัดสินใจหลัก (Test, Approve, Validate) โดย header chip และ legend chip จะแสดงด้วยสี accent
- **Focal node 1 จุด** (`nodes[i].focal: true`) — node ที่*รับ*การส่งต่อข้อมูลสำคัญ เส้นขอบสี accent + role chip สี accent + title สี ink (ข้อความ title คงเป็นสี ink เพื่อให้อ่านง่าย มีเพียงเส้นขอบ + role chip ที่ใช้สี accent)
- **ชุดลูกศร focal 1 ชุด** (`style: focal-in` และ `focal-out`) — edge ที่เข้าและออกจาก focal node ใช้เส้นทึบสี accent

หากมีการประกาศ focal slot ใดเป็น 0 หรือ >1 รายการ ให้หยุดทำงานและถามผู้ใช้

---

## 6. Dark mode

`paper`, `ink`, `muted`, `soft`, และ `accent` จะสลับค่าตามธีม: ให้ใช้ค่าจากคอลัมน์ dark ใน [`style-guide.md`](style-guide.md) ค่าที่คำนวณต่อในเอกสารอ้างอิงนี้ทั้งหมดเป็น **role ที่ระบุ opacity** ดังนั้นส่วนใหญ่จึงไม่ต้องจัดการ dark mode เพิ่มเติม: `ink @ 0.12` จะแปลงเป็นหมึกสีเข้มบนกระดาษสีอ่อน และหมึกสีอ่อนบนกระดาษสีเข้ม

มีเพียงส่วนต่อไปนี้ที่ต่างกันระหว่างโหมด และต่างกันเฉพาะค่า opacity:

| Element | Light | Dark | เหตุผลที่ต่างกัน |
|---|---|---|---|
| Lane tint | `ink @ 0.018` | `ink @ 0.025` | สีพื้นบางๆ ต้องการความชัดเจนขึ้นเล็กน้อยบนพื้นหลังสีเข้ม |
| Label col divider | `ink @ 0.20` | `ink @ 0.22` | เช่นเดียวกัน |
| Focal chip fill | `accent @ 0.20` | `accent @ 0.22` | เช่นเดียวกัน |
| Focal node fill | `accent @ 0.08` | `accent @ 0.12` | เช่นเดียวกัน |
| Default node fill | `#ffffff` (white) | `ink @ 0.04` | สีขาวเป็นสีทึบ ส่วนบนพื้นหลังสีเข้ม node จะยกตัวลอยขึ้นจากพื้นหลังแทน |
| Default node stroke | `ink @ 0.25` | `ink @ 0.20` | หมึกสีอ่อนบนพื้นหลังสีเข้มจะดูเข้มชัดกว่าที่ค่า opacity เท่ากัน |

ค่าที่ไม่เปลี่ยนตามโหมด: dot pattern `ink @ 0.10`, เส้นแบ่ง `ink @ 0.12`, default chip fill `ink @ 0.12`, focal node stroke `accent`, และสี custom component (`C` light → `C_light`, ปรับให้สว่างขึ้น ~15%)

---

## 7. Reproducibility checklist (taste gate)

ก่อนสร้าง SVG ให้ตรวจสอบ **ทุก** ข้อ:

1. `viewBox = "0 0 {viewBox_w} {viewBox_h}"` ที่คำนวณจาก §2
2. แถบ header อยู่ที่ `y=0..36`; แถบ legend อยู่ที่ `y=legend_y_top..viewBox_h` (`legend_y_top = 36 + n_lanes * 80`)
3. ทุก node อยู่ที่ `(step_cx(j) - 50, lane_y_top(k) + 8)` ขนาด `100×64`
4. ช่องว่าง (empty cells) ไม่ต้อง render อะไรเลย — ไม่มี rect ตัวแทน ไม่มีข้อความ
5. มี focal step เพียง **หนึ่ง** จุดเท่านั้น (`steps[j].focal: true`)
6. มี focal node เพียง **หนึ่ง** ตัวเท่านั้น (`nodes[i].focal: true`)
7. ลูกศรที่เชื่อมต่อกับ focal ใช้ `style: focal-in` / `focal-out` (accent)
8. ลูกศรอื่นทั้งหมดใช้ `style: normal` (เส้นทึบสี muted) หรือ `style: trigger` (เส้นประสี muted) ไม่ใส่ label โดย default
9. สร้างลูกศรทั้งหมดก่อน node rect ใดๆ (กฎ z-order)
10. ใช้การเดินเส้นแบบหักมุมฉากโค้งเดียวเท่านั้น — ออกทางขวา เข้าทางด้านบน/ล่าง ห้ามลากเส้นทแยงมุม ใช้ Q-bezier `r=8` ที่แต่ละมุมหัก
11. สี custom component ≤ 3 สี (นอกเหนือจากคู่สี focal) ห้ามเปลี่ยนสีลูกศรตาม `color` ของ component
12. Subtitle และ tool labels ยังคงใช้สี muted ไม่ว่า `color` ของ component จะเป็นสีใด ข้าม input chip ใน node ของ step แรก และข้าม output chip ใน node ของ step สุดท้าย

---

## 8. อ้างอิง Data-type chips (input + output)

ใช้ชุดข้อมูลเดียวกับ `type-data-flow.md` §8

- **Input chip** ที่ `(node_x+4, node_y+54)` — มุมล่าง**ซ้าย** คือ payload ที่เข้าสู่ node
- **Output chip** ที่ `(node_x+80, node_y+54)` — มุมล่าง**ขวา** คือ payload ที่ออกจาก node
- สามารถละเว้น chip ใด chip หนึ่งได้ (step แรก/สุดท้าย, payload ที่ไม่ทราบชนิด)

### Chip codes

| Code | Color (light) | Color (dark) | ความหมาย |
|------|---------------|--------------|---------|
| `LS` | `#7c8f6f` sage | `#9caf8f` | รายการ / งานที่มอบหมาย / task |
| `DB` | `#5e7a9b` dusty-blue | `#82a0c0` | ชุดข้อมูล (Dataset) / ข้อมูลตาราง |
| `TB` | `#b8915a` mustard | `#d3ad7a` | ตาราง (พร้อมวิเคราะห์) |
| `FL` | `#9c6b50` rust-brown | `#b88670` | ไฟล์ / เอกสาร / รายงาน |
| `WB` | `#6e6479` slate | `#8d8298` | เว็บ / ข่าวประชาสัมพันธ์ / เผยแพร่สาธารณะ |
| N/A | ไม่แสดง chip | — | ไม่ทราบชนิดหรือไม่เกี่ยวข้อง |

ข้อความภายใน chip: สีขาว, font-size 5, weight 700, mono

สีของ Data-type chip เป็น**แกนความหมายที่แยกจาก**การ override สีต่อ node (§4) สีของ chip อธิบาย *รูปแบบของ payload* ส่วนสีของ node อธิบาย *ประเภทความรับผิดชอบ (concern type)* node หนึ่งตัวสามารถมีทั้ง chip `out: TB` สีมัสตาร์ด และเส้นขอบสีแดงสนิมพร้อมกันได้

---

## 9. Legend (แถบ 3 หรือ 4 แถว)

แต่ละแถวเริ่มต้นด้วย category label ที่ `x = label_col_w + 4` (= 144) โดย default ของ legend จะมี **3 แถว** (`STEPS` / `DATA TYPE` / `FLOW`) แต่เมื่อมี node อย่างน้อยหนึ่งตัวที่ใช้การ override `color` (§4) ให้เพิ่มแถว `CONCERN` เป็นแถวที่ 4 และขยาย `legend_h` เป็น 100

- **แถวที่ 1 — `STEPS`** ที่ `y = legend_y_top + 16`: แสดง header chips ซ้ำพร้อม label ของแต่ละตัว โดย focal step ยังคงใช้สีพื้น accent
- **แถวที่ 2 — `DATA TYPE`** ที่ `y = legend_y_top + 37`: แสดงตัวอย่างสี 1 ชิ้นต่อชนิดของ chip ที่ใช้งานจริงในแผนภาพ ต่อท้ายด้วยคำแนะนำย่อยขนาดเล็กในฟอนต์ mono สี muted: `left chip = input · right chip = output`
- **แถวที่ 3 — `CONCERN`** (เฉพาะเมื่อมีการ override สี) ที่ `y = legend_y_top + 58`: แสดงสี่เหลี่ยมขนาดเล็ก 1 ชิ้นต่อสี custom ที่ใช้ พร้อม label ความหมาย
- **แถวที่ 4 — `FLOW`** (ตำแหน่งขึ้นอยู่กับว่ามีแถว `CONCERN` หรือไม่): แสดงเส้นตัวอย่าง 1 เส้นต่อรูปแบบลูกศรที่ใช้งานจริง พร้อม marker และ label

---

## 10. ขอบเขตความซับซ้อน (Complexity budget)

| มิติ | สูงสุด |
|---|---|
| Lanes (actors) | 6 |
| Steps | 12 |
| Nodes ต่อ lane | Nodes = เฉพาะ step ที่ใช้งาน — ช่องว่างจะไม่แสดงผล |
| ลูกศรที่มี label | 0 โดย default (ใส่ label เฉพาะแนวคิดที่ไม่ใช่ step) |
| Data-type chips ต่อ node | 2 (input + output) |
| องค์ประกอบที่ใช้สี custom (§4) | 3 (นอกเหนือจาก focal node + focal step) |

หากมีมากกว่า 6 lanes หรือ 12 steps: ให้แยกเป็นสองแผนภาพ (overview + detail)

---

## 11. Anti-patterns

- **ช่องว่างที่มี placeholder** — หาก actor ไม่มีส่วนร่วมใน step นั้น ให้ปล่อยช่องนั้นว่างไว้ (ไม่มีกรอบ ไม่มีข้อความ)
- **ลูกศรแนวทแยง** — เส้นเชื่อมทุกเส้นต้องมีจุดหักมุมฉากเพียงจุดเดียวเท่านั้น ห้ามลากเส้นตรงเชื่อมระหว่าง node ที่อยู่คนละ lane โดยตรง
- **การเข้าพอร์ตซ้าย/ขวาบนลูกศรที่เน้นแนวตั้ง** — ให้ออกทางขวา และเข้าทางด้านบนหรือล่างเสมอ
- **มี focal step / focal node มากกว่าหนึ่งจุด** — ให้เลือก operation ที่สำคัญที่สุดเพียงจุดเดียว
- **Lane ที่ไม่มี label** — ทุก swimlane ต้องระบุ actor ของตนเอง
- **ลูกศรทั้งหมดใช้สไตล์เดียวกัน** — orchestration triggers ต้องใช้เส้นประเพื่อแยกความแตกต่างจากเส้นเชื่อม data-flow
- **การ override `color` บน focal element** — จะถูกละเว้น โดยสี accent จะชนะเสมอ
- **ลูกศรสี custom** — เส้นเชื่อมถูกกำหนดโดย topology; `color` บน node จะไม่ส่งผลต่อไปยัง edges ของมัน
- **การใช้สีพื้นหลัง lane มากเกินไป** — การใส่สีพื้นให้ทุก lane จะดูเหมือนการตกแต่งมากกว่าการสื่อสัญญาณ ให้ใช้กับ ≤1 lane เท่านั้น
- **Data-type chips ใน node ที่มีชื่อสองบรรทัด** — ให้ข้ามการใส่ chips หรือย่อชื่อให้เหลือบรรทัดเดียว
- **มีมากกว่า 12 steps โดยไม่แยกแผนภาพ** — ให้ใช้คู่แผนภาพแบบ overview + detail

---

## 12. ตัวอย่างการทำงาน — YAML ฉบับเต็มสำหรับ process แบบขยาย

input block ด้านล่างอธิบาย workflow ของ process แบบขยายที่มีการกำหนดสีและ lane เอง ทุกพิกัดใน SVG ที่ render ออกมาสามารถคำนวณได้จาก block นี้ผ่าน §2 + §3 + §4 ซึ่งแสดงให้เห็นสัญญาของ parametric layout แบบ end-to-end

```yaml
# Quarterly survey — end-to-end workflow (extended variant)
# 6 lanes × 11 steps, 1 focal step + 1 focal node + 3 custom-colored nodes

lanes:
  - { name: ["RD&E"],                 key: "RDE" }
  - { name: ["IT"],                   key: "IT"  }
  - { name: ["FIELD", "SERVICES"],    key: "FLD" }
  - { name: ["SURVEY", "SERVICES"],   key: "SVY" }
  - { name: ["HOUSEHOLD", "UNIT"],    key: "HHU" }
  - { name: ["COMMS &", "MARKETING"], key: "CMM" }

steps:
  - { number: "1",  label: "Design"   }
  - { number: "2",  label: "Assign"   }
  - { number: "3",  label: "Collect",  focal: true }    # focal step header chip
  - { number: "4",  label: "Review"   }
  - { number: "5",  label: "Validate" }
  - { number: "6",  label: "Weight"   }
  - { number: "7",  label: "Clean"    }
  - { number: "8",  label: "Tabulate" }
  - { number: "9",  label: "Approve"  }
  - { number: "10", label: "Publish"  }
  - { number: "11", label: "Upload"   }

nodes:
  - { lane: "RDE", step: 0,  title: "Sample Design",     sub: "Census data → Sample",
      tool: "SAS · Survey Solutions",      chips: {in: null, out: "LS"} }                # first step: no input chip
  - { lane: "IT",  step: 1,  title: "Field Assignment",  sub: "Sample → Field tasks",
      tool: "Survey Solutions",            chips: {in: "LS", out: "LS"} }
  - { lane: "FLD", step: 2,  title: "Data Collection",   sub: "→ 10,464 dwellings",
      tool: "Survey Solutions",            chips: {in: "LS", out: "DB"},  focal: true }   # focal node
  - { lane: "SVY", step: 3,  title: "HQ Review",         sub: "Submissions → Approved",
      tool: "Survey Sol. HQ",              chips: {in: "DB", out: "DB"},  color: "#b85450" }   # rust-red · governance
  - { lane: "IT",  step: 4,  title: "Error Checks",      sub: "Approved → Cleaned",
      tool: "SAS · Scripts",               chips: {in: "DB", out: "DB"},  color: "#5a7d9a" }   # slate-blue · data quality
  - { lane: "RDE", step: 5,  title: "Weight Calculation", sub: "Cleaned → Weighted",
      tool: "SAS",                         chips: null }                                  # 2-line title — chips skipped
  - { lane: "HHU", step: 6,  title: "2° Cleaning",       sub: "Weighted → Analysis",
      tool: "SAS · R · SPSS",              chips: {in: "DB", out: "TB"} }
  - { lane: "HHU", step: 7,  title: "Tables + Brief",    sub: "Analysis → Tables",
      tool: "Excel · SAS",                 chips: {in: "TB", out: "FL"} }
  - { lane: "CMM", step: 8,  title: "Stats Review",      sub: "Tables → Approved",
      tool: "Internal review",             chips: {in: "FL", out: "FL"} }
  - { lane: "CMM", step: 9,  title: "Public Release",    sub: "Approved → Public",
      tool: "Press conference",            chips: {in: "FL", out: "WB"}, color: "#7a8c47" }   # olive-green · data products
  - { lane: "IT",  step: 10, title: "Upload NatStat / SDMX", sub: "Results → Published",
      tool: "Web · SDMX API",              chips: null }                                  # 2-line title — chips skipped

arrows:
  - { from: {lane: "RDE", step: 0}, to: {lane: "IT",  step: 1},  style: "normal"    }
  - { from: {lane: "IT",  step: 1}, to: {lane: "FLD", step: 2},  style: "focal-in"  }     # → focal
  - { from: {lane: "FLD", step: 2}, to: {lane: "SVY", step: 3},  style: "focal-out" }     # ← focal
  - { from: {lane: "SVY", step: 3}, to: {lane: "IT",  step: 4},  style: "normal"    }     # upward
  - { from: {lane: "IT",  step: 4}, to: {lane: "RDE", step: 5},  style: "normal"    }     # upward
  - { from: {lane: "RDE", step: 5}, to: {lane: "HHU", step: 6},  style: "normal"    }     # downward, skips 2 lanes
  - { from: {lane: "HHU", step: 6}, to: {lane: "HHU", step: 7},  style: "normal"    }     # same lane
  - { from: {lane: "HHU", step: 7}, to: {lane: "CMM", step: 8},  style: "normal"    }
  - { from: {lane: "CMM", step: 8}, to: {lane: "CMM", step: 9},  style: "normal"    }     # same lane
  - { from: {lane: "CMM", step: 9}, to: {lane: "IT",  step: 10}, style: "normal"    }     # upward, skips 4 lanes

dark: false
```

### 12.1 สิ่งที่ YAML นี้พิสูจน์

รัน §2 ของเอกสารอ้างอิงนี้ด้วย input เหล่านี้:

- `n_lanes = 6`, `n_steps = 11`, `has_color_row = true` (มี 3 node ที่ระบุ `color`)
- `viewBox_w = 140 + 11 * 112 + 28 = 1400`. ✓
- `legend_h = 100`, `viewBox_h = 36 + 6 * 80 + 100 = 616`. ✓
- Lane y_top = [36, 116, 196, 276, 356, 436]; lane mid = [76, 156, 236, 316, 396, 476]. ✓
- Step cx = [198, 310, 422, 534, 646, 758, 870, 982, 1094, 1208, 1320] (content-area gutter ขนาด 8 px จะเลื่อนทุกค่าเพิ่มอีก 8 จาก `140 + j*112 + 50`). ✓
- Node 4 (HQ Review): step=3, lane="SVY" (k=3) → x = 534-50 = 484, y = 276+8 = 284. ✓
- Node 5 (Error Checks): step=4, lane="IT" (k=1) → x = 646-50 = 596, y = 116+8 = 124. ✓
- Node 10 (Public Release): step=9, lane="CMM" (k=5) → x = 1208-50 = 1158, y = 436+8 = 444. ✓

การสร้างใหม่จาก YAML นี้จะได้พิกัดที่แน่นอน (deterministic) จากสูตรโดยตรง โดยไม่ต้องปรับแต่งด้วยตนเอง

### 12.2 การปรับใช้ YAML นี้กับ process อื่น

หากต้องการทำเอกสารสำหรับ process อื่น ให้เปลี่ยนเฉพาะค่าของ input เหล่านี้:

- **Lanes**: เปลี่ยนชื่อ `lanes[k].name` เป็นชื่อทีมของคุณ และอัปเดต `nodes[i].lane` แต่ละตัวให้ตรงกัน (สูงสุด 6 lane)
- **Steps**: เปลี่ยนชื่อ `steps[j].label` และย้าย `focal: true` ไปยัง step ที่เป็นจุดเน้นหลักของแผนภาพ (สูงสุด 12 step)
- **Nodes**: เขียนหนึ่งรายการต่อหนึ่งช่อง `(lane, step)` ที่มีงาน หากช่องใดว่างให้เว้นไว้ (ไม่ต้องใส่รายการ) เพื่อไม่ให้ render อะไรออกมา
- **Colors**: ระบุ `color: "#hex"` ได้สูงสุด 3 node (ตามเพดานใน §4) แนะนำให้ใช้ชุดสีที่กำหนดไว้ เว้นแต่ข้อกำหนดด้านแบรนด์จะระบุเป็นอย่างอื่น
- **Arrows**: ประกาศทุก edge อย่างชัดเจนด้วย `style: normal | focal-in | focal-out | trigger` โดยกฎการเดินเส้น (§3.1) จะคำนวณรูปทรงเรขาคณิตให้เอง

ส่วนอื่นทั้งหมด — การกำหนดขนาด viewBox, ตำแหน่ง chip, layout ของ legend, การสลับ token สำหรับ dark-mode — สามารถคำนวณต่อได้ทั้งหมด YAML คือ **source of truth** ส่วน SVG เป็นเพียงหนึ่งในการ render ที่เป็นไปได้ (ทั้งแบบ light/dark/full ต่างก็สร้างจาก input ชุดเดียวกันโดยเปลี่ยนเพียง style token)

---

## 13. ตัวอย่าง

- `assets/example-process.html` — ธีมสว่างแบบมินิมอล (แบบสำรวจรายไตรมาส: 11 step, 6 แผนก, พร้อม chip ประเภทข้อมูล) ใช้เป็นค่าเริ่มต้นในแกลเลอรี
- `assets/example-process-dark.html` — แบบเดียวกัน ในธีมมืด (dark skin)
- `assets/example-process-full.html` — แบบเดียวกัน ในกรอบแบบ editorial-card
