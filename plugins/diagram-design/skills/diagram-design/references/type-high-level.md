# High-Level

**เหมาะสำหรับ:** ภาพรวม data stack แบบ end-to-end — ingestion → storage → query → analytics → visualization — ที่ deploy บน container orchestrator (Kubernetes, ECS, Nomad) รวมแบนเนอร์ chevron แสดง phase, ขอบเขตการ deploy (deployment boundary), แถบ orchestration, identity footer และ (เลือกใส่ได้) แถบ chevron แนวตั้งด้านขวาสำหรับ cross-cutting concerns (Orchestration, Security, Observability)

ไดอะแกรมประเภทนี้เป็นแบบ **parametric** โดยถูกกำหนดทั้งหมดจากชุด input ขนาดเล็ก (chevrons, sources, components, connections) สูตรด้านล่างจะระบุตำแหน่งที่แน่นอนของทุกรูปทรงจาก input เหล่านั้น — การ generate สองครั้งจาก input ชุดเดียวกันต้องได้ SVG ที่หน้าตาเหมือนกันทุกประการ

---

## 1. Inputs — สัญญาพารามิเตอร์ (parameter contract)

ก่อนวาด ให้รวบรวมข้อมูลเหล่านี้จากผู้ใช้ (หรือรับเป็นบล็อก YAML/JSON) ทุกอย่างในเอกสารอ้างอิงนี้คำนวณมาจาก input เหล่านี้ อย่าคิด geometry ขึ้นมาเองระหว่างทาง

```yaml
chevrons:                       # ordered left → right; reserved names auto-promote to vertical
  - { name: "Data sources",         columns: 1 }
  - { name: "Ingestion",            columns: 1 }
  - { name: "Storage",              columns: 1 }
  - { name: "Transformation",       columns: 1 }
  - { name: "Visualization",        columns: 1 }
  - { name: "Orchestration",        vertical: true }                     # reserved → pairs with the bar
  - { name: "Security",             vertical: true, color: "#b85450" }   # tinted to match the Identity bar below
  - { name: "Observability",        vertical: true }                     # reserved → pairs with crosscut #2

sources:                        # external; rendered in the dashed zone on the left
  - { name: "PostgreSQL", type: "db",     connects_to: ["NiFi"] }
  - { name: "SFTP drop",  type: "ftp",    connects_to: ["NiFi"] }
  - { name: "Web forms",  type: "web",    connects_to: ["NiFi"] }
  - { name: "Legacy",     type: "legacy", connects_to: ["NiFi"] }

components:                     # inside the cluster, plus bars and cross-cutting rows
  - { name: "NiFi",       chevron: "Ingestion",      kind: node,          icon: nifi,     role: "COLL"  }
  - { name: "MinIO",      chevron: "Storage",        kind: node,          icon: minio,    role: "STORE", focal: true }
  - { name: "Trino",      chevron: "Storage",        kind: node,          icon: trino,    role: "VIRT"  }
  - { name: "Notebooks",  chevron: "Transformation", kind: node,          icon: jupyter,  role: "ANLZ"  }
  - { name: "Superset",   chevron: "Visualization",  kind: node,          icon: superset, role: "DASH" }
  - { name: "Airflow",    chevron: "Orchestration",  kind: bar,           icon: airflow,    subtitle: "Apache Airflow" }
  - { name: "Identity",   chevron: "Security",       kind: cross-cutting, icon: keycloak,   subtitle: "Keycloak · LDAP · OIDC",     color: "#b85450" }
  - { name: "Monitoring", chevron: "Observability",  kind: cross-cutting, icon: prometheus, subtitle: "Prometheus · Grafana · Loki" }

connections:                    # explicit edges; focal-touching ones become accent automatically
  - { from: "NiFi",    to: "MinIO",                style: "primary" }
  - { from: "NiFi",    to: "Trino",                style: "secondary" }
  - { from: "MinIO",   to: "Notebooks",            style: "primary" }
  - { from: "Trino",   to: "MinIO",                style: "query" }   # read-back (dashed)
  - { from: "Notebooks", to: "Superset",           style: "secondary" }
  - { from: "Airflow", to: ["NiFi", "Trino", "Notebooks"], style: "trigger" }

focal: "MinIO"                  # exactly one; defaults to first kind=node under "Storage"
dark: false
```

**ชื่อ chevron ที่สงวนไว้ (Reserved chevron names)** (เป็นแนวตั้งเสมอ แม้จะละ `vertical: true` ไว้): `Orchestration`, `Security`, `Observability`, `Governance`, `Backup`

**ค่า `kind` ที่สงวนไว้:**
- `node` — กล่องมาตรฐานภายใน cluster (ค่าเริ่มต้น)
- `bar` — แถบแนวนอนพาดความกว้างด้านบนของ cluster โดยทั่วไปมีหนึ่งอัน (Orchestration); ดู §5 สำหรับกฎการจับคู่
- `cross-cutting` — แถบแนวนอนพาดความกว้างของ body (หยุดที่ margin ของแถบด้านขวา) วางซ้อนกันใต้ cluster **มีได้ 0 อันหรือมากกว่า**; แต่ละอันวางซ้อนลงมา 44 px จากอันก่อนหน้า (§2.5) และจับคู่ 1:1 กับ chevron แนวตั้ง (§5)

**`color` (ไม่บังคับ)** (ต่อ component, hex string): ย้อมสี container และเนื้อหาของ component โดยไม่แตะต้องเส้นเชื่อมต่อ ดู §3.4 ใช้เท่าที่จำเป็น — สีที่กำหนดเองคือ semantic flag (เช่น สีแดง = ประเด็นด้าน security) ไม่ใช่แค่การตกแต่ง

**ค่า `type` ของ Source** → การจับคู่ icon (ใช้ `references/primitive-icons.md`):
- `db` → `database`
- `ftp` → `bucket` หรือลูกศรอัปโหลด
- `web` → `internet`
- `legacy` → `server`
- `api` → `api`
- ชื่อ icon ที่ระบุชัดเจนใน `primitive-icons.md` ก็ใช้ได้เช่นกัน

---

## 2. สูตร Layout — deterministic geometry

พิกัดทุกจุดด้านล่างคำนวณมาจาก input **ห้ามใช้ตัวเลข hardcode ในตัวอย่างที่ไม่มีเหตุผลรองรับจากส่วนนี้**

### 2.1 Canvas

```
has_vertical       = any(c.vertical or c.name in reserved_names for c in chevrons)
right_strip_w      = 28  if has_vertical else 0
strip_margin       = 8   if has_vertical else 0   # gap between body and right strip
effective_w        = 1000 - right_strip_w - strip_margin     # 1000 or 964

n_cross            = count of components with kind == "cross-cutting"
strip_y_bot        = max(428, 388 + n_cross * 44 - 4)        # extends to last crosscut row
viewBox_h          = max(540, strip_y_bot + 112)             # 112 reserved for legend
viewBox            = f"0 0 1000 {viewBox_h}"
```

องค์ประกอบแนวนอนทุกชิ้น (แบนเนอร์ chevron, cluster, แถบ orchestration, แถบ identity / cross-cutting) จะสิ้นสุดที่ `effective_w` แถบด้านขวาอยู่ที่ `x = 1000 - right_strip_w` (= 972) ช่องว่างขนาด 8 px ระหว่างกลางมีไว้เพื่อเว้นระยะสายตา — ห้ามวางเนื้อหาลงไปในช่องนี้

`viewBox_h` จะขยายขึ้นเมื่อมีการประกาศแถบ cross-cutting มากกว่าหนึ่งแถบ: 1 crosscut → 540, 2 → 600 (หรือ 584 หากต้องการให้กระชับ; กฎจะปัดขึ้นเป็นพหุคูณของ 20 ถัดไปเพื่อให้ grid สะอาดตา)

### 2.2 แบนเนอร์ chevron แนวนอน

```
y_banner           = 4
h_banner           = 28
horizontals        = [c for c in chevrons if not c.vertical and c.name not in reserved_names]
sum_columns        = sum(c.columns for c in horizontals)
base_unit          = floor_to_4(effective_w / sum_columns)        # multiple of 4
widths             = [max(120, base_unit * c.columns) for c in horizontals]
widths[-1]         += effective_w - sum(widths)                   # trailing absorbs remainder
x_boundaries       = cumulative_sum([0] + widths)                 # length sum_columns+1
chevron_cx(C)      = (x_boundaries[index(C)] + x_boundaries[index(C)+1]) / 2
```

**รูปทรง Polygon:**
- อันแรก (ซ้ายสุด): `(x0,4) (x1-12,4) (x1,18) (x1-12,32) (x0,32)`
- ตรงกลาง: `(x0,4) (x1-12,4) (x1,18) (x1-12,32) (x0,32) (x0+12,18)`
- อันสุดท้าย (ขวาสุด): `(x0,4) (effective_w,4) (effective_w,32) (x0,32) (x0+12,18)`

สีพื้น (Fill) สลับกันระหว่างสองระดับของ **phase-band palette** (§6.1): `band-1` / `band-2` ใน light mode, `band-2` / `band-3` ใน dark mode ข้อความกำกับ (Labels): fill สี `band-label`, role `eyebrow` (mono), `font-size=7`, `letter-spacing=0.14em`, `text-anchor=middle`, จัดกึ่งกลางที่ `chevron_cx, 21`

**การ override สี** (ต่อ chevron ทั้งแนวนอนและแนวตั้ง): chevron สามารถประกาศ `color: "#hex"` แบบไม่บังคับ เพื่อใช้แทนสีพื้นแบบสลับสำหรับ chevron นั้นๆ ให้ใช้เพื่อเน้น phase ที่จับคู่กับ component ที่กำหนดสีเอง (เช่น chevron `Security` เป็นสีแดงเมื่อแถบ Identity ใช้ `color: "#b85450"`) กฎ:

- การ override มีผลเฉพาะกับ polygon fill เท่านั้น label ยังคงใช้ `band-label` และจะไม่ใช้ค่า `paper` ของ skin ที่ใช้งานอยู่
- ลำดับการสลับสี (alternation index) จะไม่เลื่อนตาม; chevron ข้างเคียงยังคงใช้สีพื้นตามปกติ แม้จะทำให้ chevron สองอันติดกันมีสีเดียวกันก็ตาม อย่าพยายาม "แก้" เรื่องนี้ — การ override ควรใช้น้อยมาก (≤ 2 ต่อไดอะแกรม)
- ใน dark mode ให้ใช้ hex เดิม เว้นแต่ contrast เทียบกับ `band-label` จะต่ำกว่า 4.5:1; หากต่ำกว่า ให้เลือกเฉดที่เข้มขึ้นสำหรับ dark mode แล้วระบุเป็นฟิลด์ `color_dark` บน chevron นั้น
- การ override สีของ chevron เป็นอิสระจากสีของ component ที่จับคู่กัน แต่การจับคู่สีให้ตรงกัน (ใช้ hex เดียวกันทั้ง chevron + bar) เป็นวิธีมาตรฐานที่ช่วยให้มองคอลัมน์นั้นเป็นเรื่องเดียวกันได้ชัดเจน

### 2.3 โซน Source (เส้นประ, ภายนอก)

```
sources_x          = 4
sources_y          = 40
sources_w          = x_boundaries[1] - 8           # width of the first chevron, minus 4px gutter each side
sources_h          = 336
```

Stroke: `ink @ 0.20`, `stroke-width=0.8`, `stroke-dasharray=6,3`, `rx=6` พื้นหลังโซน: `ink @ 0.02`

### 2.4 ขอบเขต Cluster (เส้นทึบ)

```
cluster_x          = x_boundaries[1] + 4           # starts at end of source zone + 4px gutter
cluster_y          = 40
cluster_w          = effective_w - cluster_x       # extends to right strip / canvas edge
cluster_h          = 336
```

Stroke: `ink @ 0.18`, `stroke-width=1.2`, `rx=8` Fill: `ink @ 0.02` ไอคอน K8s + label อยู่ที่ `(cluster_x + 16, 352)` (ไอคอน) และ `(cluster_x + 40, 362)` (ข้อความ)

### 2.5 แถบ Cross-cutting (identity, observability, …)

component แบบ `kind: cross-cutting` จำนวนศูนย์ตัวหรือมากกว่าจะวางซ้อนกันด้านล่าง cluster โดยแต่ละตัวจะได้แถวสูง 40-px ของตัวเองพร้อมระยะห่าง 4-px

```
crosscuts          = [c for c in components if c.kind == "cross-cutting"]   # ordered as declared
cross_x            = 4
cross_y(k)         = 388 + k * 44                  # 388, 432, 476, …
cross_w            = effective_w - 4               # spans body width, stops at the strip margin
cross_h            = 40
```

Stroke: `ink @ 0.20`, `stroke-width=0.8`, `rx=6` Fill: `ink @ 0.05` วาง icon ที่ `(16, cross_y(k) + 10)`, ชื่อจัดกึ่งกลางที่ `(effective_w / 2, cross_y(k) + 22)` และ subtitle ที่ `(effective_w / 2, cross_y(k) + 34)`

*concerns* แบบ cross-cutting ที่สงวนไว้ (เพื่อเป็นข้อมูลเท่านั้น ผู้ใช้สามารถตั้งชื่อแถบจริงเป็นอะไรก็ได้ตามต้องการ):
- **Identity / Security** — Keycloak, LDAP/AD, Okta, Auth0, OIDC providers
- **Observability** — Prometheus + Grafana, Datadog, OpenTelemetry, Loki
- **Backup / DR** — Velero, Restic, snapshot orchestrators
- **Governance / Lineage** — OpenMetadata, DataHub, Apache Atlas
- **Secrets / config** — Vault, Sealed Secrets, External Secrets

แถบ cross-cutting แต่ละแถบจะจับคู่แบบ 1:1 กับ vertical chevron ใน strip ด้านขวา (§5)

### 2.6 Component แบบ Orchestration bar (ภายใน cluster)

```
bar_x              = cluster_x + 12
bar_y              = 52
bar_w              = cluster_w - 24
bar_h              = 44
```

Stroke: `ink @ 0.18`, `stroke-width=0.8`, `rx=4` Fill: `ink @ 0.05` วาง icon ของเครื่องมือที่ขวาสุด (`bar_x + bar_w - 50, 58`); ชื่อจัดกึ่งกลางที่ `(bar_x + bar_w/2, 71)`; subtitle ที่ `(bar_x + bar_w/2, 84)`

### 2.7 Component node (ภายใน cluster)

```
node_w             = 152
node_h             = 80                            # focal same height, accent border
node_cx(N)         = chevron_cx(N.chevron)         # ← non-negotiable
node_x(N)          = node_cx(N) - node_w/2
```

หาก chevron มี node กำหนดไว้ K ตัว ให้วางซ้อนกันในแนวตั้ง:

```
first_top_y        = 120 if any bar in this column else 64
gap                = 16
row_top(k)         = first_top_y + k * (node_h + gap)   # k = 0..K-1
```

**Focal node:** `fill="{accent @ 0.08}"`, `stroke="{accent}"`, `stroke-width=1.2` ข้อความ title ใช้สี `accent` ส่วน node อื่นทั้งหมด: พื้นสีขาว, `stroke={ink @ 0.25}`, `stroke-width=1`

Role badge อยู่มุมบนซ้ายที่ `(node_x+8, node_y+6)` ความสูง 12 Icon อยู่มุมบนขวาที่ `(node_x+node_w-32, node_y+6)` ขนาด 24×24 แบบ monochrome ผ่าน `currentColor` ชื่อจัดกึ่งกลางที่ `(node_cx, node_y+44)` ขนาด 11 sans semibold Subtitle ที่ `(node_cx, node_y+56)` ขนาด 8 mono muted

### 2.8 Source node (ภายในโซนเส้นประ)

```
src_node_w         = sources_w - 8
src_node_h         = 64                            # uniform; chosen to fit ≤ 4 sources
src_node_x         = sources_x + 4
src_first_top_y    = 60
src_gap            = 16
src_row_top(k)     = src_first_top_y + k * (src_node_h + src_gap)
```

ใช้รูปแบบ role-badge / icon / ชื่อ / subtitle เหมือนกับ cluster node (icon ที่ `src_node_x+54, row_top(k)+6`; ชื่อจัดกึ่งกลางที่ `src_node_x+src_node_w/2, row_top(k)+42`; subtitle อยู่ถัดลงมาหนึ่งบรรทัด) ข้อความ role badge: `EXT` จำกัดสูงสุด 4 source หากมีมากกว่านี้ให้แยกเป็น diagram ใหม่

### 2.9 Strip ด้านขวา — vertical chevron

```
strip_x            = 1000 - right_strip_w       # 972 when present
strip_w            = 28
verticals          = [c for c in chevrons if c.vertical or c.name in reserved_names]
strip_y_top        = 40
strip_y_bot        = max(428, 388 + n_cross * 44 - 4)   # extends to last crosscut row (see §2.1)
strip_h_total      = strip_y_bot - strip_y_top
heights            = [floor_to_4(strip_h_total / len(verticals))] * len(verticals)
heights[-1]       += strip_h_total - sum(heights)       # last absorbs remainder
```

ตัวอย่าง:
- vertical 2 ชิ้น (Orchestration + Security), crosscut 1 ชิ้น → `heights = [192, 196]`, layout `[40..232, 232..428]`
- vertical 3 ชิ้น (Orchestration + Security + Observability), crosscut 2 ชิ้น → `strip_y_bot = 472`, `strip_h_total = 432`, `heights = [144, 144, 144]`, layout `[40..184, 184..328, 328..472]`

ขอบที่ติดกันจะใช้ค่า y ร่วมกัน (ไม่มีช่องว่าง) เช่นเดียวกับ horizontal chevron ที่ใช้ค่า x ร่วมกันตรงรอยต่อ

**รูปทรง Polygon** (เรียงจากบนลงล่าง สอดคล้องกับแนวนอนใน §2.2):
- อันแรก (บนสุด): ด้านบนเรียบ ปลายแหลมด้านล่าง — `(strip_x, y0) (strip_x+strip_w, y0) (strip_x+strip_w, y1-12) (strip_x+strip_w/2, y1) (strip_x, y1-12)`
- อันกลาง: รอยเว้าด้านบน ปลายแหลมด้านล่าง — `(strip_x, y0) (strip_x+strip_w/2, y0+12) (strip_x+strip_w, y0) (strip_x+strip_w, y1-12) (strip_x+strip_w/2, y1) (strip_x, y1-12)`
- อันสุดท้าย (ล่างสุด): รอยเว้าด้านบน ด้านล่างเรียบ — `(strip_x, y0) (strip_x+strip_w/2, y0+12) (strip_x+strip_w, y0) (strip_x+strip_w, y1) (strip_x, y1)`

สีพื้นสลับ `band-1` / `band-2` (ใช้ชุดสี phase-band เดียวกับแนวนอนใน §6.1) Label: fill สี `band-label`, role `eyebrow` (mono), `font-size=7`, `letter-spacing=0.14em`, **หมุน −90°**, ยึดจุดอ้างอิงที่ `(strip_x + strip_w/2, (y0+y1)/2)`

Vertical chevron จะรองรับการ override ค่า `color` ราย chevron ตามที่ระบุใน §2.2 — นำค่า hex ไปใช้กับสี fill ของ polygon และคงสีของ label ที่หมุนไว้เป็น `band-label` ให้จับคู่ค่า hex เดียวกันนี้กับ bar/crosscut ที่คู่กันเพื่อเชื่อมโยงให้เห็นเป็น concern เดียวกัน

---

## 3. กฎของ Connector (ข้อบังคับ)

กฎเหล่านี้ไม่สามารถต่อรองได้ ให้เลือก style **โดยอัตโนมัติ** จาก topology — ไม่อนุญาตให้ผู้ใช้ override style บน edge ที่เชื่อมกับ focal หรือเริ่มต้นจาก bar

| `style` | Stroke | Width | Dash | Marker | เงื่อนไขที่ต้องใช้ |
|---|---|---|---|---|---|
| `primary` | `accent` | 1.2 | — | `arrow-accent` | ทุก edge ที่มีปลายทางหรือต้นทางเป็น `focal` node |
| `secondary` | `muted` | 1.0 | — | `arrow` | ค่าเริ่มต้นสำหรับ source→component และ component→component เมื่อไม่มีปลายทางใดเป็น focal |
| `trigger` | `muted` | 1.0 | `4,3` | `arrow-sm` | ทุก edge ที่เริ่มต้นจาก component แบบ `kind: bar` |
| `query` | `ink @ 0.30` | 1.0 | `4,3` | `arrow` | edge สำหรับการอ่านกลับ (เช่น focal ↔ Trino) |

**บล็อก Defs** (จำเป็นต้องมี ใช้ marker ทั้งสี่ตัวนี้เท่านั้น):

```svg
<defs>
  <marker id="arrow"        markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{muted}"/></marker>
  <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{accent}"/></marker>
  <marker id="arrow-sm"     markerWidth="6" markerHeight="5" refX="5" refY="2.5" orient="auto"><polygon points="0 0, 6 2.5, 0 5" fill="{muted}"/></marker>
  <marker id="arrow-dim"    markerWidth="8" markerHeight="6" refX="7" refY="3"   orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{ink @ 0.45}"/></marker>
</defs>
```

### 3.1 ด้านออก / ด้านเข้า (ไม่สามารถต่อรองได้)

| ประเภท Edge | ด้านออกของต้นทาง | ด้านเข้าของปลายทาง |
|---|---|---|
| Source → cluster node | **ด้านขวา** ของ source node | **ด้านซ้าย** ของปลายทาง |
| Component → component (ภายใน cluster) | **ด้านขวา** | **ด้านซ้าย** |
| Bar component → node | **ด้านล่าง** ของ bar | **ด้านบน** ของ node |
| Cross-cutting bar | — (ไม่มี edge ออก) | — |
| Vertical chevron | — (แสดง label เท่านั้น ไม่มี edge ออก) | — |

### 3.2 การเดินเส้น (Routing)

- เส้นตั้งฉากแบบหักศอก **หักมุมได้ไม่เกินสองจุด** ต่อหนึ่ง path
- ใช้โค้ง Q-bezier รัศมีมุม 8-px ที่ทุกจุดหักมุม
- Z-order: วาด **connector ทั้งหมดก่อนสี่เหลี่ยมของ node ใดๆ** (เพื่อให้สีพื้นของ node บังปลายเส้น)
- ใช้ `marker-end` ได้เพียงหนึ่งตัวต่อ `<path>` / `<line>` ห้ามใช้ทั้ง `marker-start` และ `marker-end` พร้อมกัน
- Label: connector แบบ `primary` และ `secondary` ทุกเส้นต้องมี label (mono ขนาดเล็ก พร้อมพื้นหลังสี่เหลี่ยมสี paper ทึบแสง) ส่วน connector แบบ `trigger` และ `query` ไม่ต้องมี label

### 3.3 การตัดกันของเส้น (Crossings)

- หลีกเลี่ยงการตัดกัน ให้เดินเส้นใหม่ผ่านเส้นหลักตรงช่องแบ่ง chevron (§4) ก่อนยอมให้เส้นตัดกัน
- หากเลี่ยงไม่ได้ เส้นที่วาดทีหลังให้ทำส่วนโค้งข้ามขนาด 6-px เหนือเส้นแรก

### 3.4 การ override สีของ component

component สามารถกำหนด `color: "#hex"` (สตริงสี CSS) แบบ optional ได้ การ override นี้จะปรับโทนสี**เฉพาะ** container และเนื้อหาของ component เท่านั้น — เส้นเชื่อม (connector) จะไม่ถูกเปลี่ยนสี และ edge ยังคงใช้สไตล์ตาม topology จาก §3

**จุดที่นำสีไปใช้** (กำหนดให้ `C = color`):

| Element | Light mode | Dark mode |
|---|---|---|
| พื้นหลัง container (`rect` body) | `rgba(C, 0.06)` | `rgba(C, 0.10)` |
| เส้นขอบ container | `rgba(C, 0.35)` (`stroke-width=1` สำหรับ node, `0.8` สำหรับ bar) | `rgba(C, 0.45)` |
| เส้นขอบ role badge (node) | `rgba(C, 0.40)` | `rgba(C, 0.55)` |
| ข้อความ role badge (node) | `rgba(C, 0.85)` | `rgba(C, 1.0)` |
| สี fill / stroke ของไอคอน | `C` | ปรับ `C` ให้สว่างขึ้น ~15% (หรือใช้ `C` หากสว่างอยู่แล้ว) |
| ข้อความชื่อ | `C` | ปรับ `C` ให้สว่างขึ้น |
| ข้อความคำบรรยายรอง (subtitle) | **ไม่เปลี่ยน** (`muted`) | **ไม่เปลี่ยน** (`muted`) |
| เส้นเชื่อมที่แตะ component นี้ | **ไม่เปลี่ยน** (ยังคงเป็นไปตาม topology) | **ไม่เปลี่ยน** |

คำบรรยายรองยังคงเป็น `muted` เพราะเป็น metadata เสริม — มีเพียงตัวตนหลัก (ชื่อ + ไอคอน + เส้นขอบ) เท่านั้นที่สื่อสารด้วยสี

**กฎ**:

- **ห้ามใช้กับ focal node** focal node ถูกกำหนดสีด้วย accent อยู่แล้ว (§2.7) หากกำหนด `color` บน focal node ค่าจะถูกข้าม — ให้ยึด accent เป็นหลัก
- **ห้ามใช้กับ source node** source อยู่นอก cluster และต้องคงโทนสีกลางไว้
- **จำกัดไม่เกิน 2 component ที่กำหนดสีเอง** ต่อไดอะแกรม (นอกเหนือจาก focal) การมีสีสันตั้งแต่ 3 จุดขึ้นไปจะทำให้จุดเน้นจางลง — ด้วยเหตุผลเดียวกับที่ §1 จำกัด accent ไว้ที่ 1–2 element
- **ห้ามกำหนดสีบนเส้นเชื่อม** หากต้องการให้ edge มีความแตกต่าง ทางที่ถูกต้องคือเลือก `style` อื่นจาก §3 ไม่ใช่การ override สี

**การใช้งานเชิง semantic** (แนะนำ):
- `#b85450` (rust-red) — Security / Identity (Keycloak, Vault)
- `#5a7d9a` (slate-blue) — Observability (Prometheus, Datadog)
- `#7a8c47` (olive-green) — Governance / Lineage (OpenMetadata)
- `#8c6d3f` (warm-brown) — Backup / DR

ให้ยึดตามชุดสีนี้ เว้นแต่แบรนด์ของผู้ใช้จะกำหนดไว้เป็นอย่างอื่น การสุ่มใช้รหัส hex ตามแต่ละ component คือข้อผิดพลาดที่ skill นี้ต้องการหลีกเลี่ยง

---

## 4. กฎการแตกกิ่งของบล็อก (fan-out)

นี่คือจุดที่ทำให้ผลลัพธ์คลาดเคลื่อนได้ง่ายที่สุด หากยึดกฎเหล่านี้ ไดอะแกรมจะคาดเดาได้อย่างแม่นยำ

### 4.1 Source fan-out (หนึ่ง source → N component)

```
exit_x   = source.right
trunk_x  = cluster_x - 8                     # 4-px gutter before cluster border
```

Path สำหรับแต่ละ target: `M exit_x,source_cy → H trunk_x → V target_cy → H target.left` โดยใช้มุมโค้งแบบ Q-bezier

### 4.2 Component fan-out (หนึ่ง component → N component)

```
exit_x   = node.right
trunk_x  = x_boundaries[index(source.chevron) + 1] + 4   # 4 px past the chevron divider
```

Path สำหรับแต่ละ target: `M exit_x,source_cy → H trunk_x → V target_cy → H target.left`

### 4.3 ขีดจำกัดของ fan-out

**จำกัด edge ขาออกไม่เกิน 3 เส้นต่อ node** หากเกิน 3 ให้สร้าง hub ขึ้นมาแทน (โดยปกติคือ `focal` node) แถบ chevron ทำหน้าที่เป็นคำอธิบาย (legend); หาก node หนึ่งแตกกิ่งไปยัง target ปลายทางถึง 4 ตัว นั่นหมายความว่ามันทำหน้าที่เป็น hub โดยพฤตินัย — ให้แสดงออกมาให้ชัดเจน

### 4.4 เส้นลากลงจาก Bar (Airflow → N node)

```
drop_x(target) = target.cx
drop_y_start   = bar.bottom
drop_y_end     = target.top
```

ลากเป็นเส้นตรงแนวตั้งด้วย `style: trigger` หนึ่งเส้นต่อหนึ่ง target ห้ามหักมุม — เส้นลากลงจาก bar ต้องไม่มีข้อศอก (elbow)

### 4.5 การไล่ระดับแนวตั้งของ source

เมื่อมีหลาย source เชื่อมต่อเข้าหา target เดียวกัน (เช่น source 4 ตัว → NiFi) ให้ไล่ระดับจุดเข้าแกน y บน target:

```
entry_y(k) = target.top + 8 + k * (target_h - 16) / (N - 1)   # k = 0..N-1, evenly spaced
```

วิธีนี้ช่วยป้องกันไม่ให้หัวลูกศรซ้อนทับกันที่ขอบซ้ายของ target

---

## 5. Vertical chevron — ความหมายและการใช้งาน

ชื่อสงวนอย่าง `Orchestration`, `Security`, `Observability`, `Governance`, `Backup` จะถูก render ในแถบด้านขวาเสมอ (§2.9) และ chevron ใดๆ ที่มี `vertical: true` จะถูกจัดเป็นแนวตั้งแบบชื่อสงวนโดยไม่สนใจชื่อ กฎมีดังนี้:

- **กฎการจับคู่ (บังคับ 1:1):** vertical chevron ทุกตัวต้องจับคู่กับ component ที่พาดข้ามแนวนอน (cross-spanning) เพียงหนึ่งตัวเท่านั้น และในทางกลับกันก็เช่นเดียวกัน component ที่จับคู่ได้มี 2 ชนิดคือ:
  - `kind: bar` — อยู่ภายใน cluster (แถวบนสุด) โดยทั่วไปจับคู่กับ `Orchestration`
  - `kind: cross-cutting` — อยู่ใต้ cluster โดยจัดเป็นหนึ่งแถวต่อหนึ่ง component จับคู่กับ `Security`, `Observability`, `Governance` ฯลฯ

  หากข้อมูลนำเข้าประกาศ vertical chevron โดยไม่มี component คู่กัน (หรือในทางกลับกัน) ให้หยุดการทำงานและถามผู้ใช้ — ไดอะแกรมยังไม่สมบูรณ์

- **ข้อจำกัดด้านจำนวน:** `len(verticals) == len(bars) + len(crosscuts)` แถบด้านขวาจะถูกแบ่งพื้นที่เท่าๆ กันตามจำนวน vertical ทั้งหมด (§2.9) ดังนั้นการจัดแนวสายตาระหว่าง chevron กับ bar/แถวของมันจึงเป็นเพียงค่าประมาณ — สิ่งสำคัญคือ *label* ไม่ใช่ตำแหน่งพิกเซลแกน y ที่ตรงกันเป๊ะ

- **ลำดับการประกาศ:** ให้ประกาศ vertical จากบนลงล่างตามลำดับนี้: ตัวที่จับคู่กับ bar ก่อน (Orchestration) ตามด้วยตัวที่จับคู่กับ crosscut ในลำดับเดียวกับที่ crosscut ปรากฏอยู่ใต้ cluster เพื่อให้ลำดับการอ่านสอดคล้องกัน

- **ไม่มี edge:** vertical chevron ไม่สร้างเส้นเชื่อมจากตัวมันเอง แต่ทำหน้าที่เป็น *ป้ายกำกับสำหรับคอลัมน์ของ cross-cutting concern*

- **ห้ามวาง node:** ห้ามกำหนด `kind: node` ให้อยู่ใน vertical chevron โดยเด็ดขาด node ต้องสังกัดอยู่ใน phase แนวนอนเสมอ

- **การสงวนพื้นที่แถบขวา:** หากมี vertical chevron อย่างน้อยหนึ่งตัว จะต้องกันพื้นที่แถบด้านขวาไว้ (`effective_w = 964`) และปรับลดความกว้างของ horizontal chevron **ทั้งหมด** รวมถึงขนาดของ cluster ลงตามสัดส่วน ห้ามวาด vertical chevron ทับลงบน cluster

ข้อตกลงเชิงภาพ: คอลัมน์ของ vertical chevron จะเป็นเสมือนเจ้าของแถว bar/cross-cutting ที่อยู่ในช่วงแกน y ใกล้เคียงกัน เช่น Orchestration (ด้านบนของแถบ) ↔ Airflow bar (ด้านบนของ cluster), Security ↔ Identity bar, Observability ↔ monitoring bar (ใต้ identity) เป็นต้น

---

## 6. Dark mode

`paper`, `ink`, `muted` และ `accent` จะสลับค่าตาม skin โดยดึงค่าจากคอลัมน์ dark ใน [`style-guide.md`](style-guide.md) ค่าที่คำนวณต่อในเอกสารอ้างอิงนี้ล้วนเป็น **role ที่ระบุความทึบแสง (opacity)** ดังนั้น `ink @ 0.18` จึงหมายถึงหมึกสีเข้มบนกระดาษสีอ่อน และหมึกสีอ่อนบนกระดาษสีเข้มได้ทันทีโดยไม่ต้องจัดการเพิ่มเติม

มีเพียงรายการต่อไปนี้เท่านั้นที่ต่างกันระหว่างโหมด:

| Element | Light | Dark | เหตุผลที่ต่างกัน |
|---|---|---|---|
| ข้อความรอง (muted text) | `muted` | `ink @ 0.65` | Dark mode ลดความเด่นของข้อความรองด้วยความทึบแสงแทนการเปลี่ยนเฉดสี |
| เส้นขอบประ (dashed border) | `ink @ 0.20` | `ink @ 0.22` | เส้นบางต้องการความคมชัดเพิ่มขึ้นเล็กน้อยบนพื้นหลังสีเข้ม |
| พื้นหลัง node | `#ffffff` (สีขาว) | `ink @ 0.06` | สีขาวทึบแสง แต่บนพื้นหลังสีเข้ม node จะถูกยกให้ลอยขึ้นจากพื้นแทน |
| เส้นขอบ node | `ink @ 0.25` | `ink @ 0.20` | หมึกสีอ่อนบนพื้นสีเข้มจะดูเด่นชัดกว่าเมื่อใช้ความทึบแสงเท่ากัน |
| พื้นหลัง focal | `accent @ 0.08` | `accent @ 0.12` | เช่นเดียวกัน |
| แถบ phase | `band-1` / `band-2` | `band-2` / `band-3` | การสลับสีจะขยับขึ้นหนึ่งระดับให้สว่างขึ้น (§6.1) |

สิ่งที่ไม่เปลี่ยนในทุกโหมด: เส้นขอบ cluster `ink @ 0.18`, ลายจุด `ink @ 0.10`, เส้นขอบ focal `accent`, เส้นเชื่อม accent `accent` และป้ายชื่อ chevron ซึ่งใช้ `band-label` เสมอ

### 6.1 ชุดสีแถบ Phase (Phase-band palette)

แถบ chevron ต้องการ**พื้นหลังสีเข้มพร้อมตัวอักษรสีอ่อนในทั้งสองโหมด** เนื่องจาก `ink` และ `paper` สลับที่กันระหว่างโหมด แถบนี้จึงใช้สีจากตัวแปรเหล่านั้นไม่ได้ แต่จะใช้ 4 token คงที่ซึ่งไม่เปลี่ยนตามโหมด light/dark:

| Token | Value | การใช้งาน |
|---|---|---|
| `band-1` | `#2d3142` | ระดับเข้มสุด: chevron ลำดับคี่, light mode |
| `band-2` | `#3d4460` | ระดับกลาง: chevron ลำดับคู่ใน light mode และลำดับคี่ใน dark mode |
| `band-3` | `#4a5270` | ระดับสว่างสุด: chevron ลำดับคู่, dark mode |
| `band-label` | `#f5f5f5` | สีป้ายชื่อคงที่: มีอัตราส่วน contrast 11.82:1, 8.78:1 และ 7.05:1 เทียบกับแถบทั้งสามระดับ |

**เหล่านี้คือ token ที่ผูกกับประเภทองค์ประกอบ ไม่ใช่ skin role จึงไม่กลับสีตามโหมด** และเป็นข้อยกเว้นเดียวที่ตั้งใจให้รหัส hex อยู่นอก [`style-guide.md`](style-guide.md) ทั้งนี้ `scripts/lint-skin.py` จะแจ้งว่า `band-2` และ `band-3` อยู่นอกชุดสี ซึ่งเป็นเหตุผลที่ตัวอย่างระดับสูงที่แนบมาถูกระบุไว้ใน `scripts/lint-skin-baseline.txt` ป้ายชื่อ phase ต้องใช้ `band-label` เสมอ และ `band-label` ต้องมีอัตราส่วน contrast อย่างน้อย 4.5:1 เมื่อเทียบกับแถบทุกสี เพราะเป็นตัวอักษรขนาด 7px ในทั้งสองโหมด เมื่อทำการเปลี่ยน skin ให้ไล่ระดับสีที่ใกล้เคียงกัน 3 ระดับจากสีกลางที่เข้มที่สุดของแบรนด์ใหม่ แล้วเลือกสีป้ายชื่อคงที่ที่รักษา contrast 4.5:1 ได้กับทั้งสามระดับ

---

## 7. รายการตรวจสอบ Reproducibility (the taste gate)

ก่อนสร้าง SVG ให้ตรวจสอบ**ทุก**ข้อ หากข้อใดไม่ผ่าน ให้แก้ไข — ห้ามส่งมอบ

1. ทุก `node.cx` ใน cluster ต้องเท่ากับ `cx` ของ chevron ที่ตรงกัน (§2.2 + §2.7) นี่คือสิ่งที่ทำให้ chevron banner ทำหน้าที่เป็น legend อย่างแท้จริง
2. `width` ของ chevron ทุกอันต้องหารด้วย 4 ลงตัว และ ≥ 120
3. แถบสำรองด้านขวา (28 px) จะมีอยู่**ก็ต่อเมื่อ**มีการประกาศ vertical chevron หากมี `effective_w = 964` หากไม่มี `effective_w = 1000`
4. ต้องมี `focal` node **เพียงหนึ่งเดียว** หากไม่ได้ตั้งค่า `focal` ใน inputs ให้ใช้ `kind: node` ตัวแรกภายใต้ chevron "Storage" เป็นค่าเริ่มต้น
5. ทุก edge ที่มี endpoint เป็น focal node ต้องใช้ `style: primary` (เส้น accent + marker `arrow-accent`)
6. ทุก edge ที่ออกจาก component ชนิด `kind: bar` ต้องใช้ `style: trigger` (เส้นประ + `arrow-sm`)
7. cross-cutting bar (ถ้ามี) ต้อง**ไม่มี**การลาก edge ออกไป
8. ต้องไม่มี node ใดที่มี outgoing edge > 3 เส้น ยกเว้นว่าจะเป็น `focal` / hub ที่ประกาศไว้
9. ตัวเชื่อมต่อ `<path>` และ `<line>` ทั้งหมดต้องถูกสร้าง**ก่อน** `<rect>` ของ node ใดๆ (z-order)
10. vertical chevron แต่ละอันต้องจับคู่ **1:1** กับ `bar` หรือ `cross-cutting` component เพียงหนึ่งตัวเท่านั้น (กฎการจับคู่ §5) `len(verticals) == len(bars) + len(crosscuts)`
11. `viewBox_h = max(540, strip_y_bot + 112)` — ขยาย canvas เมื่อมีการประกาศ crosscut หลายตัว เพื่อให้ legend ยังคงแสดงผลได้พอดี
12. สีที่กำหนดเองของ component (§3.4) ใช้ได้เฉพาะกับ container + icon + name เท่านั้น ส่วนตัวเชื่อมต่อยังคงอิงตาม topology จำกัดจำนวน component ที่กำหนดสีเองไม่เกิน 2 ตัว นอกเหนือจาก focal
13. ไดอะแกรมต้องผ่านเกณฑ์ SKILL.md §9 (grid 4-px; องค์ประกอบ accent ≤ 2 ชิ้น; ใช้ฟอนต์ mono เฉพาะเนื้อหาทางเทคนิค; เส้น hairline; ไม่มีเงา; ห้ามใช้ `rounded-2xl`)

---

## 8. Anti-patterns

- ละเว้น chevron banner — นี่คือส่วนสำคัญที่เชื่อมโยงคอลัมน์ในภาพเข้ากับ phase การทำงาน
- ตำแหน่ง x-center ของ node ไม่ตรงกับ chevron (§7 #1) — ทำให้หลักการ "banner-as-legend" เสียหาย
- วาด vertical chevron ทับบน cluster (overlay) แทนที่จะวางในแถบสำรองด้านขวา
- มี focal node มากกว่าหนึ่งตัว — MinIO/S3 (หรือ storage hub หลัก) ควรเป็นจุดโฟกัส*เพียงหนึ่งเดียว*
- External zone ใช้เส้นขอบทึบ — เส้นประคือสัญญาณที่บอกว่า component เหล่านี้อยู่นอก cluster
- วาง identity bar ไว้ในขอบเขตของ cluster — bar นี้ใช้กับทุก component และต้องพาดยาวเต็มความกว้างของ canvas
- มี vertical chevron โดยไม่มี bar/cross-cutting component คู่กัน — ดู กฎการจับคู่ §5
- วาด edge ของ bar-component เป็นเส้นทึบ — orchestration trigger ต้องเป็นเส้นประ
- Source กระจายเส้นไปยัง component >3 ตัวโดยไม่มี hub

---

## 9. ตัวอย่าง

- `assets/example-high-level.html` — แนวนอนอย่างเดียว, 5 phase, light skin
- `assets/example-high-level-dark.html` — เหมือนกัน, dark skin
- `assets/example-high-level-full.html` — เหมือนกัน, กรอบแบบ editorial-card
- `assets/example-high-level-vertical.html` — เพิ่ม vertical chevron สำหรับ Orchestration + Security, Airflow bar และ Keycloak cross-cutting **ตัวอย่างอ้างอิงของการเรนเดอร์รูปแบบ parametric เต็มรูปแบบ**
- `assets/example-high-level-vertical-dark.html` — รูปแบบแนวตั้ง, dark skin
- `assets/example-high-level-vertical-full.html` — รูปแบบแนวตั้ง, กรอบแบบ editorial-card
- `assets/example-datalake.html` — data stack 5 phase แบบไม่มี cluster (Sources → Ingest → Data Lake → Query → Consume), การไหลแบบแบ่ง zone โดยไม่มีขอบเขตของ container-orchestrator โดย MinIO lake เป็น focal node และส่วนงานแนวตั้งถูกยุบรวมไว้ใน chevron banner แนวนอน, light skin
- `assets/example-datalake-dark.html` — เหมือนกัน, dark skin
- `assets/example-datalake-full.html` — เหมือนกัน, กรอบแบบ editorial-card
