# DP integration

**เหมาะสำหรับ:** โครงสร้างการเชื่อมต่อ (integration topology) ของ data platform — แสดงว่ามี source system ใดเชื่อมต่อเข้ามา, consumer surface ใดเชื่อมต่อออกไป และแต่ละส่วนสื่อสารกันด้วย protocol ใด ใช้ layout แบบ hub-and-spoke ที่ห่อหุ้มด้วยชั้น **Data platform** อย่างชัดเจน ไม่มีแกนเวลาหรือ phase

ใช้เมื่อคำถามคือ *"แพลตฟอร์มนี้เปิดให้เชื่อมต่อผ่านช่องทางใด และส่งข้อมูลผ่านโปรโตคอลไหน"* มากกว่า *"ข้อมูลเคลื่อนที่ผ่านแต่ละ phase อย่างไร"*

ไดอะแกรมประเภทนี้เป็นแบบ **parametric** — เช่นเดียวกับ `type-high-level.md` ทุกพิกัด (coord) จะถูกคำนวณจาก inputs schema ขนาดเล็ก การสร้างภาพสองครั้งจาก inputs เดียวกันจะต้องได้ SVG ที่เหมือนกันทุกประการ

---

## 1. Inputs — สัญญาพารามิเตอร์ (parameter contract)

```yaml
sources:                            # left column, 0..6 nodes
  - { name: "Databases",  type: "db",        subtitle: "SQL · MariaDB",
      connects_to: [{to: "NiFi", label: "JDBC"},
                    {to: "Trino", label: "FEDERATE", style: "federated"}] }
  - { name: "SFTP drops", type: "sftp",      subtitle: "scheduled pulls",
      connects_to: [{to: "NiFi", label: "SFTP"}] }
  - { name: "Email",      type: "mail",      subtitle: "IMAP attachments",
      connects_to: [{to: "NiFi", label: "IMAP"}] }
  - { name: "IBM legacy", type: "mainframe", subtitle: "file export",
      connects_to: [{to: "NiFi", label: "FILE"}] }

platform:
  name: "DATA PLATFORM"             # zone label (paper-masked top border)
  rows:                             # ordered top→bottom; each is bar or row
    - { kind: bar, name: "Trino",   icon: trino,   subtitle: "federated query · push-down",
        role: "SQL", focal: true }
    - { kind: row, nodes: [
        { name: "Apache NiFi",  icon: nifi,    role: "INGEST",   subtitle: "flow-based ETL" },
        { name: "MinIO",        icon: minio,   role: "STORE",    subtitle: "S3 object store · medallion", focal: true },
        { name: "JupyterLab",   icon: jupyter, role: "NOTEBOOK", subtitle: "Python · R · pandas" }
      ]}
    - { kind: bar, name: "Apache Airflow", icon: airflow,
        subtitle: "scheduler · DAG triggers · backfill", role: "DAG" }

consumers:                          # right column, 0..6 nodes
  - { name: "Desktop apps",   type: "monitor", subtitle: "SPSS · SAS · Stata",
      connects_from: [{from: "Trino", label: "ODBC"}] }
  - { name: "BI & reports",   type: "chart",   subtitle: "Tableau · Power BI",
      connects_from: [{from: "Trino", label: "JDBC"}] }
  - { name: "Public website", type: "globe",   subtitle: "NatStat portal",
      connects_from: [{from: "Trino", label: "HTTPS"}] }
  - { name: "API gateway",    type: "api",     subtitle: "3rd-party / OAuth2",
      connects_from: [{from: "Trino", label: "REST"}] }

footer:                             # 0..N cross-cutting bars stacked below zone (full-canvas width)
  - { name: "Active Directory", icon: key,        subtitle: "LDAP · SSO · group RBAC",
      color: "#b85450" }            # tinted red to flag the security concern
  # additional footer nodes (Observability, Backup, …) stack below this one

internal_connections:               # explicit platform-component edges
  - { from: "NiFi",        to: "MinIO",      style: "primary",   label: "WRITE" }
  - { from: "MinIO",       to: "JupyterLab", style: "secondary", label: "READ"  }
  - { from: "MinIO",       to: "Trino",      style: "secondary" }
  - { from: "JupyterLab",  to: "Trino",      style: "secondary", dashed: true }
  - { from: "Airflow",     to: ["Apache NiFi", "MinIO", "JupyterLab"], style: "trigger" }

focal_accent: accent                # one color for all focal components; the `accent` role by default,
                                    # or an explicit "#hex" to override it
dark: false
```

**ค่า `kind` ที่สงวนไว้สำหรับ `platform.rows`:**
- `bar` — แถบยาวเต็มความกว้างของ zone ความสูงเริ่มต้น 44 px (bar ที่เป็น focal จะสูง 56 px) field ที่บังคับ: `name`, `icon` และ field เสริม: `subtitle`, `role`, `color`, `focal`
- `row` — node จำนวน N ตัวที่เว้นระยะห่างเท่าๆ กันตามความกว้างของ zone สิ่งที่บังคับ: list ของ `nodes` โดยแต่ละ node มี `name`, `icon` และส่วนเสริม `role`, `subtitle`, `color`, `focal`

**ค่า `type` ของ source/consumer** → การจับคู่ icon (ขยายจาก `references/primitive-icons.md`):
- `db` → cylinder, `sftp` → folder-with-arrow, `mail` → envelope, `mainframe` → server-with-vents
- `monitor` → desktop screen, `chart` → bar-chart, `globe` → globe, `api` → curly braces
- `key` → key + ring (identity / IDP)
- รองรับชื่อ icon ใดๆ ที่ระบุไว้ใน `primitive-icons.md` ด้วยเช่นกัน

**`color: "#hex"` ประจำแต่ละ component** เป็นค่าเสริมที่กำหนดได้ในทุก node, bar หรือ footer entry ดูเพิ่มเติมใน §4

---

## 2. สูตรคำนวณ Layout — เรขาคณิตแบบกำหนดตายตัว (deterministic geometry)

```
# Canvas
viewBox_w        = 1200
n_sources        = len(sources)
n_consumers      = len(consumers)
n_footer         = len(footer)

# Side columns (sources left, consumers right)
col_top          = 92
col_node_h       = 64
col_gap          = 24                    # stride = col_node_h + col_gap = 88
col_h_min        = 336                   # default fits 4 sources (4 * 88 - 24)
col_h            = max(col_h_min, max(n_sources, n_consumers) * 88 - 24)
left_x           = 40
left_w           = 160
right_x          = 1000
right_w          = 160
col_node_y(k)    = col_top + k * 88
col_node_cy(k)   = col_node_y(k) + col_node_h/2     # 124, 212, 300, 388 by default

# Platform zone
zone_x           = 260
zone_w           = 696
zone_y           = 72
zone_h           = col_h                            # zone always matches column height
zone_cx          = zone_x + zone_w/2                # 608
zone_pad_x       = 16                               # inside left/right padding for bars
zone_label_y     = zone_y + 3                       # paper-masked label across top border

# Footer bars (below zone — each cross-cutting concern is a full-width bar)
footer_top       = zone_y + zone_h + 52             # 52-px gap below zone
footer_bar_h     = 56
footer_bar_x     = 40                               # aligned with source column left edge
footer_bar_w     = viewBox_w - 80                   # = 1120 — spans from source col left to consumer col right
footer_gap       = 8
footer_y(k)      = footer_top + k * (footer_bar_h + footer_gap)
footer_bottom    = footer_top + n_footer * (footer_bar_h + footer_gap) - footer_gap

viewBox_h        = max(600, footer_bottom + 84)     # 84 reserved for legend

# Platform.rows allocation inside zone
bar_h_focal      = 56
bar_h_default    = 44
row_h            = 72
row_gap          = 16
```

### 2.1 การจัดวาง Row (cursor algorithm)

จัดสรรแต่ละรายการใน `platform.rows` จากบนลงล่าง โดย `row` เดี่ยว (หรือ row แรกเมื่อ N>1) จะยึดตำแหน่งไว้กับแถวที่ 2 ของคอลัมน์ด้านข้าง เพื่อให้เส้น connector อยู่ในแนวนอน:

```
primary_row_idx  = index of first kind=row in platform.rows
primary_row_top  = col_node_y(1) - (row_h - col_node_h)/2     # 176 by default
                                                              # 4-px nudge so cy aligns with side row 2

# Place rows above primary
y = primary_row_top
for entry in platform.rows[:primary_row_idx] reversed:
    y -= row_gap
    entry.h     = bar_h_focal if (entry.kind == bar and entry.focal) else bar_h_default
    y          -= entry.h
    entry.y_top = y                                            # Trino bar lands at y=104

# Place primary row
platform.rows[primary_row_idx].y_top = primary_row_top         # NiFi/MinIO/Jupyter at y=176
platform.rows[primary_row_idx].h     = row_h

# Place rows below primary
y = primary_row_top + row_h
for entry in platform.rows[primary_row_idx+1:]:
    y          += row_gap
    entry.y_top = y
    entry.h     = bar_h_focal if (entry.kind == bar and entry.focal) else bar_h_default
    y          += entry.h

# Constraint: y <= zone_y + zone_h
```

วิธีนี้จะให้ layout มาตรฐานสำหรับโครงสร้างปกติ (bar บน / row 3-node / bar ล่าง): Trino อยู่ที่ `y=104 h=56`, primary row อยู่ที่ `y=176 h=72`, Airflow อยู่ที่ `y=324 h=44` ขอบล่างของ Airflow อยู่ที่ y=368 (ห่างจากขอบล่างของ zone ที่ y=408 อยู่ 40 px) **หมายเหตุ**: ใน layout มาตรฐานนี้จะมีช่องว่าง 76 px ระหว่างขอบล่างของ primary row (y=248) กับขอบบนของ Airflow (y=324) ช่องว่างนี้เป็นความตั้งใจ — เพื่อให้ Airflow วางตัวอยู่ในระดับแกน y เดียวกันกับ source/consumer แถวที่ 4 (cy=388) จึงดูเป็นระดับเดียวกับแถวล่างสุดของคอลัมน์ด้านข้าง

### 2.2 การจัดวาง Node ภายใน `row` entry

```
N            = len(row.nodes)
node_w       = (zone_w - 2*zone_pad_x - (N-1) * 16) / N
node_x(j)    = zone_x + zone_pad_x + j * (node_w + 16)
node_cx(j)   = node_x(j) + node_w/2
```

สำหรับ row แบบ 3-node มาตรฐาน: `node_w = (696 - 32 - 32) / 3 = 210.67` ตัวอย่างที่ให้มาใช้ค่าคงที่ `node_w=160` พร้อมตำแหน่ง x ที่กำหนดเอง (`288, 480, 672`) เพื่อจัดให้ค่า `cx` ของแต่ละ node ตรงกับคอลัมน์เพื่อความสะดวกในการลากเส้น connector คือ 368, 560, 752 **ทั้งสอง layout ถือว่าใช้งานได้ถูกต้อง** โดยสูตรด้านบนเป็นค่าเริ่มต้นสำหรับไดอะแกรมใหม่ หากมีการปรับเปลี่ยนจากสูตรนี้ ให้ระบุคำอธิบายเป็น comment ไว้ใน SVG ที่เรนเดอร์ด้วย

### 2.3 การวาง Bar (เต็มความกว้างของ zone)

```
bar_x      = zone_x + zone_pad_x         # 276
bar_w      = zone_w - 2*zone_pad_x       # 664
bar_cx     = zone_cx                     # 608
```

Bar จะกว้างเต็มความกว้างของ zone ลบด้วย padding ด้านละ 16-px สำหรับ Bar ที่ระบุ `focal: true` จะใช้ `bar_h_focal=56` และสไตล์แบบ accent (fill `rgba(focal_accent, 0.08)`, stroke `focal_accent`) ส่วน Bar ที่ไม่ใช่ focal จะใช้ `bar_h_default=44` พร้อมสไตล์แบบ muted (fill `ink @ 0.05`, stroke `ink @ 0.32`)

### 2.4 การวาง Source / consumer (คอลัมน์ด้านข้าง)

```
source_y(k)       = col_top + k * 88            # 92, 180, 268, 356, …
source_cy(k)      = source_y(k) + col_node_h/2  # 124, 212, 300, 388, …
consumer_y(k)     = source_y(k)                 # mirrored
consumer_cy(k)    = source_cy(k)
```

node ในคอลัมน์ด้านข้างทั้งหมดใช้ขนาดคงที่ `w=160 h=64` โดยใช้รูปแบบ fill / stroke เดียวกัน: fill `muted @ 0.06`, stroke `soft`, stroke-width 1

---

## 3. กฎของ Connector (บังคับ)

มี 5 สไตล์ ผูกตาม topology ห้ามให้ผู้ใช้ override สไตล์บน edge ที่สัมผัส focal, ออกจาก bar, หรือ Trino → consumer — เส้นเหล่านี้ถูกกำหนดตายตัวตามกฎ

| `style` | Stroke | Width | Dash | Marker | เงื่อนไขที่ต้องใช้ |
|---|---|---|---|---|---|
| `primary` | `focal_accent` (ค่าเริ่มต้น `accent`) | 1.4 | — | `arrow-focal` | ทุก edge ที่มีปลายทางเป็น component แบบ `focal: true` รวมถึงทุก edge จาก Trino → consumer (กฎ serve-flow) |
| `secondary` | `muted` | 1.2 | — | `arrow` | ค่าเริ่มต้นสำหรับ edge ภายใน platform-component และ edge จาก source → platform ที่ไม่สัมผัส focal |
| `federated` | `link` | 1.0 | `4,3` | `arrow-link` | Federation queries (เช่น source DB → Trino) |
| `trigger` | `muted` | 1.0 | `4,3` | `arrow` | ทุก edge ที่ออกจาก component แบบ `kind: bar` (เส้นดิ่งจาก Airflow) ไม่มี label |
| `auth` | `accent` | 1.2 | `5,4` | `arrow-accent` | ทุก edge จาก footer node ขึ้นไปยังขอบล่างของ zone **ห้ามชี้ไปยัง component เฉพาะเจาะจง** |

**Defs block** (บังคับ ต้องมี 6 markers ตามนี้เป๊ะๆ):

```svg
<defs>
  <marker id="arrow"        markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{muted}"/></marker>
  <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{accent}"/></marker>
  <marker id="arrow-focal"  markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{focal_accent}"/></marker>
  <marker id="arrow-link"   markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{link}"/></marker>
  <marker id="arrow-sm"     markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto"><polygon points="0 0, 6 2.5, 0 5" fill="{muted}"/></marker>
  <marker id="arrow-dim"    markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{ink @ 0.45}"/></marker>
</defs>
```

### 3.1 ด้านที่ออก / เข้า (ห้ามเปลี่ยนแปลง)

| ประเภท Edge | ด้านออกของ source | ด้านเข้าของ target |
|---|---|---|
| Source → platform component | **ขวา** ของ source | **ซ้าย** ของ target |
| Platform → platform (แถวเดียวกัน) | **ขวา** | **ซ้าย** |
| Bar → row node (เส้นดิ่งลง) | **ล่าง** ของ bar ที่ `node_cx(target)` | **บน** ของ target |
| Platform → consumer | **ขวา** ของ platform component ต้นทาง | **ซ้าย** ของ consumer |
| Footer → zone | **บน** ของ footer (ที่ `footer_auth_x(k)`) | ขอบล่างของ zone `y = zone_y + zone_h` |
| Footer → component (ตัวใดตัวหนึ่งโดยเฉพาะ) | **ห้ามใช้** |

### 3.2 การเดินเส้น (Routing)

- เส้นหักฉาก (Orthogonal elbows) ที่มีจุดหักมุมไม่เกิน 2 จุด; ใช้ Q-bezier `r=8` ที่ทุกมุม
- **การเยื้องเส้นแบบ Fan-out:** เมื่อ node หนึ่งแตกเส้นไปยัง N targets บนด้านเดียวกัน ให้เยื้องค่า y ตอนออกทีละ ±4 px ต่อ index เพื่อไม่ให้ลูกศรทับกัน (เช่น Trino → 4 consumers ออกจาก y=124, 132, 140, 148) ส่วนเส้นแนวตั้งให้วิ่งในช่องว่างระหว่างขอบ zone กับคอลัมน์ consumer โดยเยื้องค่า y เช่นเดียวกัน
- **Z-order:** วาด connector ทั้งหมด **ก่อน** วาด rect ใดๆ (เพื่อให้ fill ของ node บังปลายเส้น)
- **Markers:** ใช้ `marker-end` ได้เพียงอันเดียวต่อหนึ่ง `<line>` / `<path>` ห้ามใช้ `marker-start`
- **Labels:** ทุก edge แบบ `primary`, `secondary`, `federated`, `auth` ต้องมี protocol label (role `arrow-label` ที่ 8 px, พื้นหลัง rect สี paper ที่เว้นระยะห่าง 6–10 px เหนือเส้น stroke) ส่วน edge แบบ `trigger` จะไม่มี label

### 3.3 เส้นหลัก Footer → zone

เมื่อ N=1 footer: เส้นแนวตั้งเส้นเดียวที่ `x = zone_cx` จาก `footer_y(0)` ไปยัง `zone_y + zone_h`

เมื่อ N≥2 footers: เยื้องเส้น AUTH เพื่อไม่ให้ทับซ้อนกับ footer ที่วางซ้อนกัน สำหรับ footer ลำดับที่ `k`:

```
footer_auth_x(k) = zone_cx + (k - (N-1)/2) * 32     # 32-px stride per footer
```

ตัวอย่าง:
- N=1 → 560
- N=2 → 544, 576
- N=3 → 528, 560, 592

เส้น AUTH แต่ละเส้นลากจาก `(footer_auth_x(k), footer_y(k))` ขึ้นไปยัง `(footer_auth_x(k), zone_y + zone_h)` โดย label ของ AUTH จะวางอยู่เหนือหัวลูกศรเล็กน้อยตรงขอบล่างของ zone

### 3.4 จุดตัดของเส้น (Crossings)

หลีกเลี่ยงให้มากที่สุด ให้เดินเส้นอ้อมผ่านตำแหน่ง x ในช่องว่างก่อนที่จะยอมให้เส้นตัดกัน หากหลีกเลี่ยงไม่ได้ เส้นที่วาดทีหลังต้องทำโค้งกระโดดข้าม (arc hop) ขนาด 6-px ข้ามเส้นแรก

---

## 4. การ override สีของ Component (อ้างอิงตาม `type-high-level.md` §3.4)

source, consumer, platform component (node หรือ bar) หรือ footer node ใดๆ สามารถใส่ `color: "#hex"` เพิ่มเติมได้ โดยทำงานเหมือนกับแบบ high-level เพื่อให้กฎสอดคล้องกันทุกประเภท

**ตำแหน่งที่นำสีไปใช้** (`C = color`):

| Element | Light | Dark |
|---|---|---|
| Container fill (ตัว `rect`) | `rgba(C, 0.06)` | `rgba(C_light, 0.10)` |
| Container stroke | `rgba(C, 0.35)` (`stroke-width=1` สำหรับ nodes, `0.8` สำหรับ bars) | `rgba(C_light, 0.45)` |
| Role badge stroke | `rgba(C, 0.40)` | `rgba(C_light, 0.55)` |
| Role badge text | `rgba(C, 0.85)` | `rgba(C_light, 1.0)` |
| Icon stroke / fill | `C` | `C_light` |
| Name text | `C` | `C_light` |
| Subtitle text | **ไม่เปลี่ยน** (muted) | **ไม่เปลี่ยน** (muted) |
| Connector ที่สัมผัสกับ component นี้ | **ไม่เปลี่ยน** — อิงตาม topology | **ไม่เปลี่ยน** |

`C_light` = ค่า hex เดิมที่ปรับให้สว่างขึ้น ~15% เพื่อให้ตัดกับ dark-mode (เช่น `#b85450` → `#d97a78`)

**กฎ:**

- **ห้ามใช้กับ focal components** `focal_accent` จะชนะเสมอ — หากใส่ `color` บน focal component จะถูกเมินเฉย
- **ห้ามใช้กับ connectors** หากต้องการ edge ที่มีสี ให้เลือก `style` อื่นจาก §3 แทนการ override สี
- **จำกัดไม่เกิน 2 custom-colored components** ต่อไดอะแกรม (ไม่นับรวมคู่ focal)

**Semantic palette** (ใช้สีเหล่านี้เว้นแต่แบรนด์จะกำหนดเป็นอย่างอื่น):
- `#b85450` rust-red — Security / Identity (AD, Keycloak, Vault)
- `#5a7d9a` slate-blue — Observability (Prometheus, Datadog, OpenTelemetry)
- `#7a8c47` olive-green — Governance / Lineage (OpenMetadata, DataHub)
- `#8c6d3f` warm-brown — Backup / DR (Velero, Restic)

---

## 5. กฎของ Focal

**ต้องมี focal components สองตัวเป๊ะๆ** ค่าเริ่มต้นคือ storage hub (MinIO / S3 / อื่นๆ ที่คล้ายกัน) และ federation engine (Trino / Dremio / อื่นๆ ที่คล้ายกัน) สองส่วนนี้คือสิ่งที่แยก "platform" ออกจากกองเครื่องมือทั่วไป ส่วนอื่นๆ ทั้งหมด (NiFi, Jupyter, Airflow, AD, sources ทั้งหมด, consumers ทั้งหมด) จะคงสีแบบ ink / muted ไว้

- ระบุด้วย `focal: true` ใน entry ของ component
- `kind: bar` ที่เป็น focal จะใช้ `bar_h_focal=56` (สูงขึ้น) และสไตล์แบบ accent
- `kind: row` node ที่เป็น focal จะยังคงใช้ `row_h=72` แต่ใช้สไตล์แบบ accent
- edge จาก **Trino → consumers ทั้งหมด** จะเป็น `primary` (accent) เสมอ ไม่ว่าแต่ละ consumer จะตั้งค่า focal ไว้หรือไม่ — นี่คือกฎ serve-flow
- หากมีการระบุ `focal: true` น้อยกว่า 2 หรือมากกว่า 2 components ให้หยุดทำงานและถามผู้ใช้

---

## 6. Dark mode

`paper`, `ink`, `muted`, `soft`, `accent`, และ `link` จะกลับสีตาม skin โดยดึงค่ามาจากคอลัมน์ dark ใน [`style-guide.md`](style-guide.md) ส่วน **role ที่ระบุ opacity** ไม่ต้องจัดการเรื่อง dark-mode เพิ่มเติม เนื่องจาก `ink @ 0.32` จะอิงตามสี ink ที่ใช้งานอยู่ ณ ขณะนั้น

มีเพียงส่วนเหล่านี้เท่านั้นที่ต่างกันระหว่างโหมด:

| Element | Light | Dark | เหตุผลที่ต่างกัน |
|---|---|---|---|
| Side-column fill | `muted @ 0.06` | `ink @ 0.06` | สีโทน slate จะดูหม่นบนพื้นหลัง dark paper; การใช้ ink ธรรมดาจะยังคงความเป็นกลาง |
| Side-column stroke | `soft` | `ink @ 0.30` | เช่นเดียวกัน |
| Zone fill | `ink @ 0.025` | `ink @ 0.04` | สีพื้นบางๆ ต้องเพิ่มความเข้มขึ้นเล็กน้อยบน dark paper |
| Non-focal bar fill | `ink @ 0.05` | `ink @ 0.06` | เช่นเดียวกัน |
| Focal fill | `accent @ 0.08` | `accent @ 0.12` | เช่นเดียวกัน |

ส่วนที่ไม่เปลี่ยนข้ามโหมด: zone stroke `ink @ 0.32`, focal stroke `accent`, และ custom component colors (`C` light → `C_light`, สว่างขึ้น ~15%)

---

## 7. Checklist การทำซ้ำ (taste gate)

ก่อนสร้าง SVG ให้ตรวจสอบ **ทุก** ข้อ:

1. `viewBox = "0 0 1200 {viewBox_h}"` โดยที่ `viewBox_h = max(600, footer_bottom + 84)`
2. Platform zone อยู่ที่ `x=260 y=72 w=696 h=col_h` label ของ zone ทำ paper-mask พาดขอบบนที่ `y=zone_y+3`
3. คอลัมน์ซ้ายอยู่ที่ `x=40..200` คอลัมน์ขวาอยู่ที่ `x=1000..1160` — กว้าง 160 ทั้งคู่
4. แถว source / consumer เริ่มบนสุดที่ `y=92` ระยะห่าง (stride) 88 px
5. รายการใน `platform.rows` เรียงซ้อนภายใน zone ด้วยอัลกอริทึม cursor ตาม §2.1; ช่วงความสูงรวม y-span ≤ `zone_h`
6. ภายในแต่ละ `kind: row` จุดกึ่งกลางแกน x ของ node เว้นระยะเท่ากันตลอดความกว้าง zone (§2.2)
7. มี focal component **2 ตัวเท่านั้น** (`focal: true`)
8. ทุก edge ที่ออกจาก component แบบ `kind: bar` ใช้ `style: trigger` (เส้นประ, ไม่มี label)
9. ทุก edge จาก Trino → consumer ใช้ `style: primary` (กฎ serve-flow)
10. Footer node เชื่อมต่อกับขอบล่างของ zone เท่านั้นผ่านสไตล์ `auth` **ห้าม** มี edge จาก footer ไปยัง component ใด component หนึ่งโดยตรง
11. สี component แบบกำหนดเอง ≤ 2 สี (นอกเหนือจากคู่ focal) ตัวเชื่อม (connector) จะไม่เปลี่ยนสีตาม `color` ของ component
12. สร้าง connector ทั้งหมดก่อน node rect ใดๆ (กฎ z-order)

---

## 8. Sources และ consumers — icon library

กำหนดแต่ละไอคอนเป็น `<g id="ico-…">` ใน `<defs>` วาดที่ translate(cx, cy) โดยใช้ `stroke="currentColor"` เพื่อให้สืบทอดสีตัวอักษรโดยรอบ ไอคอนที่ใช้บ่อย:

- `ico-db` (ทรงกระบอก) — relational sources
- `ico-sftp` (โฟลเดอร์พร้อมลูกศรลง) — file drops
- `ico-mail` (ซองจดหมาย) — การดึงข้อมูลอีเมล
- `ico-mainframe` (เซิร์ฟเวอร์มีช่องระบายอากาศ) — ระบบ legacy
- `ico-monitor` — เครื่องมือ analytics บนเดสก์ท็อป
- `ico-chart` (กราฟแท่ง) — เครื่องมือ BI / รายงาน
- `ico-globe` — เว็บไซต์สาธารณะ
- `ico-api` (วงเล็บ `{}`) — gateway และ client ภายนอก
- `ico-key` — identity / IDP
- `ico-monitoring` (กราฟเส้น) — observability stack

หากต้องการไอคอนเพิ่ม ให้ดูที่ `assets/icons.html` แล้วกำหนดบล็อก `<symbol>` ให้ตรงกัน

---

## 9. Identity และบริการส่วนกลาง → เชื่อมต่อกับ layer ไม่ใช่เชื่อมต่อกับ component

**Active Directory** (หรือ Keycloak, IAM, OPA รวมถึงระบบ identity / policy / secrets store ส่วนกลางใดๆ) ทำหน้าที่ยืนยันตัวตนให้ *ทุก* component ในแพลตฟอร์ม การลากเส้นไปหาเครื่องมือเดียวจะทำให้ขอบเขตความน่าเชื่อถือ (trust scope) ดูแคบเกินจริง ให้เชื่อมต่อด้วยลูกศรเดียวไปยังขอบล่างของ platform zone แทน พร้อมใส่ label `AUTH` (§3.3)

กฎเดียวกันนี้ใช้กับบริการระดับ layer อื่นๆ ด้วย เช่น centralized logging, secrets vault, observability stack, audit sink, mTLS root แต่ละตัวจะอยู่ในลิสต์ `footer` มีแถวของตัวเอง และมีเส้น AUTH ของตัวเองลากขึ้นไปที่ขอบล่างของ zone (เยื้องตาม index ตาม §3.3) ภาพที่สื่อออกมาคือ "platform layer มอบหมายงานให้บริการเหล่านี้ทั้งหมด" ซึ่งตรงกับสถาปัตยกรรมจริง

---

## 10. Budget — ไดอะแกรมประเภทนี้เกินค่าเริ่มต้น

นี่เป็นประเภทเดียวที่ตั้งใจให้เกิน budget เริ่มต้น (9 node / 12 ลูกศร) การเชื่อมโยงแพลตฟอร์มตามจริงมักแสดง:

- 4–6 source nodes
- 5 platform components
- 4–6 consumer nodes
- 1–3 footer nodes (identity, observability, backup, …)

รวมเป็น **14–20 nodes** ความซับซ้อนนี้คือประเด็นสำคัญ — ไดอะแกรมกำลังสื่อถึง *จำนวนจุดเชื่อมต่อที่แตกต่างกัน* การยุบรวมจะทำลายใจความนี้

เมื่อเริ่มจัดการยาก:
- รวมแถว source ที่เหมือนกันชัดเจน (เช่น ฐานข้อมูล MariaDB สี่ตัว → เป็น node `Databases` เดียวที่มี sublabel `4 × MariaDB`)
- แยกเป็นสองไดอะแกรม (แยกตาม integration plane: data กับ identity หรือ observability)

---

## 11. Anti-patterns

- **ยุบ sources หรือ consumers เป็น node เดียว** เมื่อมีรายการที่ต่างกัน ≥3 รายการ — ทำลายจุดประสงค์หลักของไดอะแกรมประเภทนี้ หากต้องการยุบรวม ให้ใช้แบบ Architecture หรือ High-level
- **ใช้ลูกศรหลักเส้นเดียวจาก "sources" ไป "the platform"** — ทุกเส้นต้องมี label ระบุโปรโตคอล นี่คือวิธีที่ทีม integration ใช้อ่านไดอะแกรม
- **ลงสีแยกตามเครื่องมือ** (NiFi สีเขียวอมฟ้า, MinIO สีม่วงแดง, Jupyter สีเหลือง) ภายใน zone — ทำให้ลำดับความสำคัญหายไป มีเพียง focal accent สองตัวเท่านั้นที่ได้สี coral และเพิ่มสี custom ได้ไม่เกิน 2 สีสำหรับ component ที่ทำงานข้ามส่วน (จำกัดตาม §4)
- **มี focal component เกิน 2 ตัว** — focal มีไว้เพื่อแยก "แพลตฟอร์ม" ออกจาก "กองเครื่องมือ"; ถ้า >2 ตัวจะทำให้จุดเด่นหายไป (กฎเดียวกับ SKILL.md §1)
- **`color` override บน focal component** — จะถูกข้ามไป Focal_accent มีผลเหนือกว่าเสมอ
- **ลากเส้น footer ไปยังเครื่องมือเดียว** (เช่น AD → Airflow เท่านั้น) — ผิด เว้นแต่บริการนั้นจะป้องกันเครื่องมือเดียวจริงๆ ค่าเริ่มต้นคือการเชื่อมต่อระดับ layer
- **วาง footer หรือ identity ไว้ใน zone** — identity ทำหน้าที่คัดกรอง layer จากภายนอก การวาดไว้ข้างในทำให้โมเดลความน่าเชื่อถือ (trust model) คลาดเคลื่อน
- **Phase chevrons พาดด้านบน** — สิ่งนั้นใช้สำหรับ `high-level`
- **กำหนดสี connector เอง** — connector กำหนดตาม topology โดยสไตล์เป็นตัวเลือกสี ค่า `color` บน component จะไม่ลามไปยัง edge

---

## 12. ตัวอย่าง

- `assets/example-dp-integration.html` — โหมดสว่างแบบมินิมอล (1 footer = AD) ค่าเริ่มต้นของแกลเลอรี
- `assets/example-dp-integration-dark.html` — แบบเดียวกัน ในธีมมืด
- `assets/example-dp-integration-full.html` — แบบเดียวกัน ในกรอบ editorial-card
