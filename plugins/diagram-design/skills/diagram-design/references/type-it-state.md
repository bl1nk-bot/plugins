# IT current-state

**เหมาะสำหรับ:** การจัดทำเอกสารภาพ *ก่อนปรับปรุง* ของข้อเสนอการปรับระบบให้ทันสมัย (modernization proposal) — ภาพรวมโครงสร้าง IT เดิมที่จัดกลุ่มตามเฟสหรือแผนก (Collection → Processing → Dissemination, หรือ Frontend / Backend / Storage, หรือ Survey → Analysts → Reports) พร้อมระบุจุดที่เป็น pain-point, ติดป้ายกำกับการส่งต่อแบบไฟล์ (CSV / Excel / Email / Copy) และแสดงเครื่องมือที่ใช้ก่อนมีแพลตฟอร์ม ใช้คู่กับ `type-dp-integration.md`: รูปแบบนี้จะแสดงช่องว่าง (gap) ที่ข้อเสนอ data-platform จะเข้ามาปิด

ใช้เมื่อผู้มีส่วนได้ส่วนเสียต้องการเห็นอุปสรรคในระบบปัจจุบัน — สคริปต์ที่แยกส่วนกัน, การโยนไฟล์ด้วยมือ, การขาด version control, จุดที่อาจล้มเหลวเพียงจุดเดียว (single-points-of-failure) — และเส้นทางจากจุดเหล่านั้นไปยังโครงสร้างแพลตฟอร์มเป้าหมาย

รูปแบบนี้เป็นแบบ **parametric** — schema ของ inputs ใน §1 จะกำหนดทุกพิกัดผ่านสูตรใน §2 โครงสร้างกฎจะล้อตาม `type-dp-integration.md` (zones + แถบ footer แบบ cross-cutting), `type-process.md` (เส้นเชื่อมมุมฉากโค้งมน), และ `type-medallion.md` (การ override `color` รายองค์ประกอบ) เพื่อให้กฎ focal, การ override สี, dark mode และรายการตรวจสอบความสามารถในการทำซ้ำ (reproducibility checklist) อ่านเข้าใจตรงกันทุกประเภท

---

## 1. Inputs — สัญญาพารามิเตอร์ (parameter contract)

```yaml
title:    "Current IT Landscape"
subtitle: "Data pipeline before the platform"
eyebrow:  "NatStat · Before the platform"

orientation: horizontal      # horizontal (default, zones L→R) | vertical (zones T→B)

zones:                       # 2..4 zones, ordered along the orientation axis
  - name: "COLLECTION"
    components:              # 1..5 components per zone
      - id: survey-solutions
        name: "Survey Solutions"
        sub:  "CAPI · PostgreSQL"
        icon: postgres               # any id from references/primitive-icons.md
        kind: standard               # standard | focal | external (external → dashed stroke)
      - { id: aspnet,    name: "ASP.NET Apps",    sub: "migration · admin portals", icon: server }
      - { id: civil-reg, name: "Civil Registry",  sub: "external · CRVS data",      icon: database, kind: external }
  - name: "PROCESSING"
    components:
      - { id: shared-drive,  name: "Shared Drive",     sub: "No version control · Windows file share", icon: file,      kind: focal }
      - { id: analyst-mach,  name: "Analyst Machines", sub: "SPSS · SAS · Stata · Excel",              icon: desktop }
      - { id: sql-server,    name: "SQL Server",       sub: "on-premises · core RDBMS",                icon: sqlserver, color: "#7a8c47" }  # custom olive
  - name: "DISSEMINATION"
    components:
      - { id: legacy-portal,   name: "LegacyPortal",      sub: "manual bottleneck",     icon: cloud,    kind: focal }
      - { id: natstat-website, name: "NatStat Website",   sub: "public · static pages", icon: internet }
      - { id: ministry,        name: "Ministry Partners", sub: "~6 ministries",         icon: users,    kind: external }

connectors:                   # ordered list; each links two component ids
  - { from: survey-solutions, to: shared-drive,   label: "CSV",     icon: csv,   style: link }
  - { from: aspnet,           to: shared-drive,   label: "EMAIL",   icon: file,  style: link }      # `mail` MISSING in catalog → falls back to `file`
  - { from: civil-reg,        to: shared-drive,   label: "EXCEL",   icon: excel, style: link, dashed: true }
  - { from: shared-drive,     to: analyst-mach,   label: "COPY",                 style: accent, dashed: true }
  - { from: analyst-mach,     to: sql-server,     label: "LOAD",                 style: neutral }
  - { from: analyst-mach,     to: legacy-portal,   label: "EXCEL",  icon: excel, style: accent }
  - { from: legacy-portal,    to: natstat-website, label: "WEB",                 style: neutral }
  - { from: natstat-website,  to: ministry,        label: "CSV DL", icon: csv,   style: link, dashed: true }

footer:                       # 0..3 optional full-canvas-width bars (cross-cutting concerns)
  - { name: "Identity Manager", sub: "Active Directory · LDAP · SSO", icon: active-directory }
  - { name: "Observability",    sub: "logs · metrics · alerts",       icon: monitoring }

legend:                       # auto-generated from styles used; user can override labels
  - { swatch: link,    label: "data flow" }
  - { swatch: accent,  label: "pain-point" }
  - { swatch: dashed,  label: "external" }
  - { swatch: focal,   label: "bottleneck" }

dark: false
```

**ความหมายของฟิลด์ที่สงวนไว้:**

- `orientation` — `horizontal` (zone เรียงจากซ้ายไปขวา L→R, component ซ้อนกันในแนวตั้งภายในแต่ละ zone) หรือ `vertical` (zone ซ้อนกันจากบนลงล่าง T→B, component เรียงจากซ้ายไปขวา L→R ภายในแต่ละ zone)
- `zones[i].name` — ป้ายข้อความสั้นตัวพิมพ์ใหญ่ (≤ 14 ตัวอักษร) แสดงที่มุมซ้ายบนของกล่อง zone ใน role `eyebrow` พร้อม letter-spacing 0.14em บนช่องว่างที่บังเส้นขอบ zone ด้วยสีกระดาษ (paper-masked break)
- `components[i][k].id` — slug ที่ไม่ซ้ำกันทั้งระบบ; ใช้อ้างอิงโดย `connectors[].from/to`
- `components[i][k].name` — role `node-name` (ป้ายชื่อที่คนอ่านเข้าใจ)
- `components[i][k].sub` — role `sublabel` ขนาด 10px สี muted (ป้ายกำกับย่อยทางเทคนิค; แสดงได้สูงสุด 2 บรรทัดแบบ auto-wrap เมื่อความสูงของ component เพิ่มเป็น 72)
- `components[i][k].icon` — id ใดก็ได้จาก `references/primitive-icons.md` หากไม่ระบุ → ไม่มีไอคอน ชื่อจะเลื่อนไปทางซ้าย (แคตตาล็อกมี 41 ไอคอน; ปัจจุบันยังไม่มี `mail` — ให้ใช้ `icon: file` เป็น fallback สำหรับการส่งต่อทางอีเมล)
- `components[i][k].kind` — `standard | focal | external` ค่า `focal` จะเปิดใช้ชุดสี accent (§5); ค่า `external` จะเปลี่ยนเป็นเส้นประแบบ 4-2 และสีหมึก muted เพื่อสื่อว่า "อยู่นอกเหนือขอบเขตของเรา"
- `components[i][k].color` — ตัวเลือก override สีราย component (§4) จะไม่ถูกนำมาใช้กับ `kind: focal` (สี accent มีลำดับความสำคัญสูงสุด)
- `connectors[k].from` / `connectors[k].to` — อ้างอิงถึง `id` ของ component สามารถเชื่อมข้าม zone, ข้ามแถว, แนวตั้งใน zone เดียวกัน และแนวนอนใน zone เดียวกันได้ทั้งหมด; การเดินเส้น (routing) กำหนดโดย §3
- `connectors[k].label` — ข้อความสั้นตัวพิมพ์ใหญ่ (≤ 8 ตัวอักษร) ใช้ role `arrow-label` ขนาด 9px, weight 600
- `connectors[k].icon` — ไอคอนแบบ inline (ตัวเลือกเสริม) ทางด้านซ้ายของข้อความ ใช้แคตตาล็อกเดียวกับไอคอนของ component
- `connectors[k].style` — `neutral | link | accent` กำหนดสีเส้น (stroke) และหัวลูกศร (marker)
- `connectors[k].dashed` — `true | false`
- `footer[k]` — แถบ cross-cutting (ตัวเลือกเสริม) กว้างเต็มความกว้าง canvas หักระยะขอบ ไม่มีเส้นเชื่อม (connector) ลากออกจาก footer
- `legend[k].swatch` — `link | accent | dashed | focal | neutral` จัดชุดให้อัตโนมัติตามสิ่งที่ใช้งานจริงในแผนภาพ; ผู้ใช้สามารถเรียงลำดับใหม่หรือเปลี่ยนชื่อได้

---

## 2. สูตรการจัดวาง (Layout formulas) — เรขาคณิตแบบกำหนดตายตัว

```
# Horizontal orientation (default)
left_pad        = 16
right_pad       = 16
zone_gap        = 20
zone_y          = 52
zone_h          = 360
n_zones         = len(zones)

# Zone widths: base 200 + 24 per component to give vertical room for icons + 2-line subs.
# In the canonical example (3 / 3 / 3 components) the replication used 256 / 360 / 272 —
# the formula approximates that with hand-picked widths in the worked YAML (§10).
zone_w(i)       = base + n_components_i * comp_slack             # base ≈ 200, slack ≈ 24
viewBox_w       = left_pad + Σ zone_w(i) + (n_zones-1) * zone_gap + right_pad

# Component placement within zone i
comp_pad_x      = 20                                              # x-inset from zone border
comp_h          = 56                                              # 68 for focal (2-line sub), 72 if both sub lines present
comp_gap        = 32
comp_y(i, k)    = zone_y + 28 + k * (comp_h + comp_gap)

# Component centerlines (used for connector routing)
comp_x(i)       = zone_x(i) + comp_pad_x
comp_w(i)       = zone_w(i) - 2 * comp_pad_x
comp_cx(i)      = comp_x(i) + comp_w(i)/2
comp_cy(i, k)   = comp_y(i, k) + comp_h/2

# Footer bars (if present)
footer_bar_h    = 56
footer_gap      = 8
footer_top      = zone_y + zone_h + 24
footer_y(k)     = footer_top + k * (footer_bar_h + footer_gap)
footer_bottom   = footer_top + N_footer * (footer_bar_h + footer_gap) - footer_gap

# Total canvas height
legend_block_h  = 40
content_bottom  = N_footer > 0 ? footer_bottom : zone_y + zone_h
viewBox_h       = content_bottom + legend_block_h + 24
```

### 2.1 พื้นหลังและกรอบ zone

เติมสีพื้นแบบทึบ (solid paper fill) ทั่วทั้ง `viewBox` ไม่มีลวดลายจุด (dot pattern) กล่อง zone แต่ละกล่อง:

```svg
<rect x="zone_x(i)" y="zone_y" width="zone_w(i)" height="zone_h"
      fill="{ink @ 0.02}" stroke="{ink @ 0.10}" stroke-width="0.8" rx="8"/>
<!-- paper-masked break for the zone label -->
<rect x="zone_x(i)+20" y="zone_y-8" width="{label_w}" height="16" fill="{paper}"/>
<text x="zone_x(i)+24" y="zone_y+4" fill="{soft}"
      font-family="{eyebrow}" letter-spacing="0.14em">{name}</text>
```

### 2.2 กล่อง component

รูปแบบการแสดงผล 3 แบบ:

| `kind` | Fill | Stroke | Stroke width | Stroke dash | Name ink | Sub ink |
| --- | --- | --- | --- | --- | --- | --- |
| `standard` | `#FFFFFF` | `ink` | 1 | — | `ink` | `muted` |
| `focal` | `accent @ 0.07` | `accent` | 1.4 | — | `ink` | `accent` (บรรทัด 1) + `muted` (บรรทัด 2) |
| `external` | `#FFFFFF` | `muted` | 1 | `4,3` | `ink` | `muted` |

**ตำแหน่งไอคอน** (24×24, monochrome ผ่าน `currentColor` — ดู `references/primitive-icons.md`):

```svg
<g transform="translate(comp_x + 12, comp_y + (comp_h - 24)/2)" color="{ink_for_kind}">
  <use href="#icon-{name}"/>            <!-- or inline the SVG path from the catalog -->
</g>
```

ไอคอนใช้พื้นที่ 24 × 24 → รวมพื้นที่แนวนอนทั้งหมด 36 px เมื่อรวมระยะห่างซ้าย 12 px โดย baseline ของชื่อและ sub-label จะเลื่อนไปทางขวา 40 px

**Baseline ของชื่อ + sub** (จัดชิดซ้าย โดยมีไอคอนอยู่ทางซ้าย):

```
name_x = comp_x + 44
name_y = comp_y + (comp_h/2) - 2
sub_y  = comp_y + (comp_h/2) + 14
```

### 2.3 เรขาคณิตของ connector (§3 มีกฎการลากเส้น)

```
src_right  = comp_x(i_src) + comp_w(i_src)
src_left   = comp_x(i_src)
src_top    = comp_y(i_src, k_src)
src_bot    = src_top + comp_h_src
src_cy     = src_top + comp_h_src/2

dst_left   = comp_x(i_dst)
dst_right  = comp_x(i_dst) + comp_w(i_dst)
dst_top    = comp_y(i_dst, k_dst)
dst_bot    = dst_top + comp_h_dst
dst_cx     = comp_cx(i_dst)
dst_cy     = dst_top + comp_h_dst/2

# Corridor x for cross-zone H+Q+V routing
corridor_x = dst_cx                            # land arrow on dst horizontal center, enter via top/bot
```

### 2.4 Footer bar

```svg
<rect x="left_pad" y="footer_y(k)" width="viewBox_w - 2*left_pad" height="footer_bar_h"
      fill="{ink @ 0.03}" stroke="{ink @ 0.18}" stroke-width="0.8" rx="8"/>
<g transform="translate(left_pad + 20, footer_y(k) + (footer_bar_h - 24)/2)" color="{ink}">
  <use href="#icon-{name}"/>
</g>
<text x="left_pad + 56" y="footer_y(k) + 24" font-family="{node-name}" font-size="14" fill="{ink}">{name}</text>
<text x="left_pad + 56" y="footer_y(k) + 40" font-family="{sublabel}" font-size="12" fill="{muted}">{sub}</text>
```

Footer bar คือ service ที่ครอบคลุมทั้ง layer **ห้ามลาก connector ออกจากส่วนนี้** โดยจะวางอยู่ใต้ zone ต่างๆ เพื่อให้ผู้อ่านเห็น cross-cutting concerns ได้ในพริบตา

### 2.5 แถบ Legend

เส้นแบ่งแบบ hairline ที่ `y = content_bottom + 16` ตามด้วยแถวของตัวอย่างสี (swatch) + label ที่ `y = content_bottom + 36` ให้แสดงเฉพาะ style ที่ `connectors[]` ใช้งานจริง (รวมถึง `focal` และ `external` หากมี component ชนิดนั้นอยู่ในแผนภาพ)

---

## 3. กฎของ connector (บังคับ)

### 3.1 รูปทรงของ path — มุมฉากโค้งมนแบบ Q-bezier, r = 8

นำมาจาก `type-process.md` §3.1 ทั้งหมด ห้ามใช้เส้นทแยงมุมเด็ดขาด

```svg
<!-- Same zone, adjacent component (same vertical column): single vertical line -->
<line x1="{src_cx}" y1="{src_bot}" x2="{dst_cx}" y2="{dst_top}"
      stroke="…" stroke-width="…" marker-end="…"/>

<!-- Cross-zone or cross-row: exit right → H → Q-bend → V → enter top (or bottom) -->
<path d="M {src_right},{src_cy}  H {dst_cx - 8}  Q {dst_cx},{src_cy} {dst_cx},{src_cy ± 8}  V {dst_top_or_bottom}"
      fill="none" stroke="…" stroke-width="…" marker-end="…"/>
```

- ใช้ `{src_cy + 8}` และ `V {dst_top}` เมื่อปลายทางอยู่ต่ำกว่าต้นทาง
- ใช้ `{src_cy − 8}` และ `V {dst_bottom}` เมื่อปลายทางอยู่สูงกว่าต้นทาง

### 3.2 ด้านที่ออก / เข้า (ปรับแต่งได้; ค่าเริ่มต้นตามด้านล่าง)

| Topology | ด้านที่ออกจากต้นทาง (ค่าเริ่มต้น) | ด้านที่เข้าปลายทาง (ค่าเริ่มต้น) |
| --- | --- | --- |
| Same zone, ปลายทางอยู่ด้านล่าง | bottom | top |
| Same zone, ปลายทางอยู่ด้านบน | top | bottom |
| Cross-zone, ทิศทางแนวนอน | right | top (หรือ bottom ฝั่งที่ใกล้ src_cy มากกว่า) |
| แผนภาพแนวตั้ง | bottom | top |

สามารถ override ได้ผ่าน `connectors[k].from_side` / `connectors[k].to_side` (`top | right | bottom | left`) **การอ้างอิงย้อนกลับ (Backward references)** (ขวา→ซ้าย ในแนววางแนวนอน หรือชี้ขึ้นในแนววางแนวตั้ง) อนุญาตให้ใช้ได้เฉพาะเมื่อปลายทางอย่างน้อยหนึ่งฝั่งมี `kind: external` และต้องกำหนด `dashed: true` เท่านั้น

### 3.3 Marker ต้องแตะขอบสี่เหลี่ยมปลายทางพอดี

คำสั่งสุดท้ายของ path ต้องจบที่ขอบสี่เหลี่ยมของปลายทาง (`V {dst_top}` หรือ `H {dst_left}`) **ไม่ใช่** ที่จุดศูนย์กลาง (centroid) เมื่อกำหนด `refX=7` บน marker แล้ว รูปสามเหลี่ยมจะแนบสนิทกับเส้นขอบพอดี การลากเส้นไม่ถึงขอบ หรือลากเข้าไปที่จุดศูนย์กลางจนหัวลูกศรจมอยู่ในกรอบสี่เหลี่ยมถือว่าผิดพลาดร้ายแรง (hard fail)

### 3.4 Style → stroke + marker

| `style` | สี stroke | ความหนา stroke | Marker |
| --- | --- | --- | --- |
| `neutral` | `muted` | 1.0 | `url(#arrow)` |
| `link` | `link` | 1.2 | `url(#arrow-link)` |
| `accent` | `accent` | 1.4 | `url(#arrow-accent)` |

เพิ่ม `stroke-dasharray="4 3"` เมื่อกำหนด `dashed: true`

**บล็อก Defs** (ต้องสร้างทั้งสามอันเสมอ):

```svg
<defs>
  <marker id="arrow"        markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{muted}"/></marker>
  <marker id="arrow-link"   markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{link}"/></marker>
  <marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="{accent}"/></marker>
</defs>
```

### 3.5 Label ของ connector = ไอคอนแบบ inline + ข้อความ วางที่จุดเริ่มต้นของ connector โดยมีระยะห่างตั้งฉาก

Label จะวางอยู่ **ใกล้ฝั่งต้นทาง** ของ connector (ไม่ใช่กึ่งกลางเส้น) และ **เยื้องออกในแนวตั้งฉากกับเส้น** เพื่อไม่ให้ทับกับเส้น stroke ส่วนไอคอน (เมื่อกำหนด `icon:`) จะอยู่ภายใน mask สีเดียวกับพื้นกระดาษ (paper-fill) ทางซ้ายของข้อความ

```svg
<g transform="translate({label_cx}, {label_cy})">
  <rect x="-{w/2}" y="-9" width="{w}" height="18" rx="3" fill="{paper}" stroke="none"/>
  <use href="#icon-{icon}" x="-{w/2 + 4}" y="-6" width="12" height="12" color="{stroke_color}"/>     <!-- if icon set -->
  <text x="{icon ? (-(w/2) + 22) : 0}" y="3" text-anchor="{icon ? 'start' : 'middle'}"
        font-family="{arrow-label}" font-size="9" font-weight="600"
        letter-spacing="0.08em" fill="{stroke_color}">{label}</text>
</g>
```

**สูตรการจัดวางตำแหน่ง** (กล่อง label สูง 18px × กว้าง `w`; จัดกึ่งกลางที่ `{label_cx, label_cy}`):

| ช่วงเส้นที่ออกจากต้นทาง | `label_cx` | `label_cy` | ผลลัพธ์ |
| --- | --- | --- | --- |
| แนวนอน (ออกทางขวา) | `src_right + 6 + w/2` | `src_cy − 14` | Label อยู่เลยต้นทางไปทางขวา 6 px และอยู่เหนือเส้น 5 px |
| แนวนอน (ออกทางซ้าย, ย้อนกลับ) | `src_left − 6 − w/2` | `src_cy − 14` | Label อยู่ก่อนถึงต้นทาง 6 px และอยู่เหนือเส้น 5 px |
| แนวตั้ง (ออกทางด้านล่าง) | `src_cx + 6 + w/2` | `src_bot + 14` | Label อยู่ทางขวาของเส้น 6 px และอยู่ใต้ขอบต้นทาง 5 px |
| แนวตั้ง (ออกทางด้านบน, ย้อนกลับ) | `src_cx + 6 + w/2` | `src_top − 14` | Label อยู่ทางขวาของเส้น 6 px และอยู่เหนือขอบต้นทาง 5 px |

สำหรับเส้นทางข้าม zone แบบ H+Q+V ให้ผูก label ไว้กับช่วงเส้น **แนวนอน** เนื่องจากเป็นช่วงที่ยึดติดกับต้นทาง ให้วาง label ไว้ช่วงต้นของเส้นแนวนอนนั้น — ห้ามวางบนส่วนโค้ง Q-bend หรือส่วนหางแนวตั้ง

- `w = text_w + (icon ? 30 : 12)` — ปรับขนาดอัตโนมัติ (auto-fit)
- ค่า `fill` ของ mask จะใช้สี `paper` ใน light mode และ `ink` ใน dark mode โดยยังคง mask ไว้เป็นตัวกันชน — แม้ label จะไม่ได้ทับบนเส้นแล้ว แต่อาจเฉียดพื้นหลังของ zone หรือสีพื้นของ component ได้ ซึ่ง mask จะช่วยรักษา contrast ไว้
- `stroke_color` ยึดตาม §3.4 (ข้อความ + ไอคอนจะสืบทอดสี accent / link / neutral ของ connector)

### 3.6 ลำดับการซ้อนทับ (Z-order)

Connector ทั้งหมด (paths + lines + labels) ต้องวาดก่อน rect ของ component เสมอ เพื่อให้สีพื้นของ node บังปลายเส้นได้ ยกเว้น label ของ connector ที่ต้องวาดทีหลังเส้นของตัวเองเพื่อให้ mask อยู่ด้านบน

---

## 4. การกำหนดสีทับให้ component (ระดับ per-component `color: "#hex"`)

กำหนดระดับ per-component โดยใช้รูปแบบเดียวกับ parametric type อื่นๆ ใน skill นี้

| องค์ประกอบ | Light | Dark |
| --- | --- | --- |
| สีพื้น container | `rgba(C, 0.06)` | `rgba(C_light, 0.10)` |
| เส้นขอบ container | `rgba(C, 0.45)` (ความหนา 1) | `rgba(C_light, 0.55)` |
| ข้อความชื่อ component | `C` | `C_light` |
| ไอคอน glyph | สืบทอดสี ink ผ่าน `currentColor` (ไม่เปลี่ยน) | สืบทอดสี ink (ไม่เปลี่ยน) |
| Sub-label | สี muted (ไม่เปลี่ยน) | สี muted (ไม่เปลี่ยน) |
| Connector ที่เชื่อมกับ component นี้ | **ไม่เปลี่ยน** — กำหนดตาม topology | **ไม่เปลี่ยน** |

`C_light` = ค่า hex เดียวกันที่ปรับให้สว่างขึ้น ~15 % เพื่อ contrast ใน dark mode (เช่น `#7a8c47` → `#9aac67`, `#b85450` → `#d97a78`)

**กฎ:**
- **ห้ามใช้กับ focal component** `kind: focal` จะแสดงผลเป็นสี accent เสมอ โดยค่า `color` จะถูกเพิกเฉยโดยไม่แจ้งเตือน
- **ห้ามใช้กับ connector** สไตล์ของ connector กำหนดตาม topology หากต้องการเส้น edge ที่มีสี ให้เลือก `style: accent` / `link` / `neutral` แทนการกำหนดสีของ component
- **จำกัด: ≤ 3 component ที่กำหนดสีเองต่อไดอะแกรม** (ไม่นับรวม focal component) หากเกิน 3 จุด สัญญาณภาพจะเริ่มกระจัดกระจาย

**ชุดสีแนะนำที่ใช้ร่วมกันข้าม type** (เหมือนใน `type-medallion.md` / `type-process.md` / `type-dp-integration.md` / `type-dp-security-matrix.md`):

- `#b85450` rust-red — security / governance / pain-point ที่ไม่ใช่ focal
- `#5a7d9a` slate-blue — observability / quality / monitoring gate
- `#7a8c47` olive-green — ระบบที่ยังคงใช้งานต่อ (survivor system — เครื่องมือเดียวที่แพลตฟอร์มใหม่เก็บไว้)
- `#c9a23a` warm yellow — sandbox / dev / scratch
- `#8c6d3f` warm-brown — archive / cold / DR

---

## 5. กฎสำหรับ Focal

- `kind: focal` component: **≤ 2 ชิ้นต่อไดอะแกรม** (หรือ 0 ชิ้นก็ได้สำหรับไดอะแกรมที่ไม่มี pain-point หลักเพียงจุดเดียว)
- การจัดสไตล์อัตโนมัติ: เส้นขอบ accent ขนาด 1.4, สีพื้นโทน accent 7 %, `node-name` แบบ ink-bold, `sublabel` บรรทัดที่ 1 สี accent
- connector ใดก็ตามที่มีปลายด้านหนึ่งเป็น focal จะแสดงผลเป็น `style: accent` โดยอัตโนมัติ และค่า `style:` ใน YAML จะถูกเพิกเฉย
- ค่า `color: "#hex"` ที่กำหนดเองบน focal component จะถูกเพิกเฉยโดยไม่แจ้งเตือน — สี accent ชนะเสมอ

หากไดอะแกรมของคุณต้องการ focal component มากกว่า 2 ชิ้น แสดงว่าคุณรวบสองเรื่องเล่าไว้ด้วยกัน ให้แยกเป็น: ไดอะแกรม "collection pain-points" 1 รูป + ไดอะแกรม "dissemination pain-points" 1 รูป

---

## 6. Dark mode

| บทบาท | Light | Dark |
| --- | --- | --- |
| paper | `paper` | `ink` |
| ink | `ink` | `paper` |
| muted | `muted` | `muted` |
| accent | `accent` | `accent` |
| link | `link` | `link` |
| พื้นหลัง zone | `ink @ 0.02` | `paper @ 0.04` |
| เส้นขอบ zone | `ink @ 0.10` | `paper @ 0.14` |
| สีพื้น standard component | `#FFFFFF` | `paper @ 0.04` |
| เส้นขอบ standard component | `ink` | `paper @ 0.32` |
| สีพื้น focal | `accent @ 0.07` | `accent @ 0.12` |
| เส้นขอบ focal | `accent` | `accent` |
| เส้นขอบ external | `muted` (เส้นประ) | `muted` (เส้นประ) |
| สีพื้น footer | `ink @ 0.03` | `paper @ 0.05` |
| เส้นขอบ footer | `ink @ 0.18` | `paper @ 0.20` |
| สีพื้น label mask | `paper` | `ink` |
| component ที่กำหนดสีเอง | `C` | `C_light` (≈ +15 %) |

---

## 7. รายการตรวจสอบความสม่ำเสมอ (taste gate)

ก่อนส่งออก SVG ให้ตรวจสอบ**ทุก**ข้อต่อไปนี้:

1. Eyebrow + title + subtitle อยู่ในตำแหน่งแกน y มาตรฐาน (24 / 36 / 52); body padding 32 px
2. มี 2..4 zones; แต่ละ zone มี label ตัวพิมพ์ใหญ่อยู่ที่มุมซ้ายบนของกล่อง zone บนช่องว่างของเส้นขอบที่บังด้วย mask สี paper
3. ทุก component มี `id`, `name` ส่วน `sub`, `icon`, `kind`, `color` เป็นค่าทางเลือก (optional)
4. มี component ที่เป็น `kind: focal` ≤ 2 ชิ้น; ใช้สไตล์ focal อัตโนมัติ (พื้น accent 7 %, เส้นขอบ accent 1.4, sub บรรทัดที่ 1 ตัวเอียง)
5. ทุก connector ออกจากด้านขวา (หรือด้านล่าง) ของต้นทาง และเข้าสู่ด้านบน (หรือด้านซ้าย) ของปลายทาง; ใช้มุมฉากโค้งแบบ Q-bezier `r=8` ที่ทุกจุดหักมุม; หัวลูกศรสามเหลี่ยมสัมผัสขอบสี่เหลี่ยมปลายทางอย่างชัดเจน
6. label ของ connector อยู่ที่**จุดเริ่มต้น**ของ connector (ไม่ใช่กึ่งกลางเส้น) และเยื้องออกในแนว**ตั้งฉาก**กับเส้น (เว้นระยะ 5 px ด้านบนสำหรับเส้นแนวนอน, 6 px ด้านขวาสำหรับเส้นแนวตั้ง) — ห้ามทับเส้นขอบเด็ดขาด คง mask สี paper ไว้หลังข้อความ; ไอคอน (เมื่อตั้งค่า `icon:`) วางอยู่ด้านซ้ายของข้อความภายใน mask เดียวกัน
7. มี component ที่กำหนดสีเอง ≤ 3 ชิ้น; ห้ามใช้กับ focal
8. มี footer bar ≤ 3 แถบ; แต่ละแถบกว้าง `viewBox_w − 2*left_pad`; ห้ามมี connector ออกจาก footer ใดๆ
9. Legend ด้านล่าง: เส้นคั่นบางๆ + ตัวอย่างสี (swatch) หนึ่งอันต่อหนึ่งสไตล์ที่ใช้งานจริง
10. ใช้ `arrow-label` สำหรับ label ของ connector, `eyebrow` สำหรับ eyebrow ของหน้าและ label ของ zone, `title` สำหรับชื่อเรื่องของหน้า, `node-name` สำหรับ subtitle และชื่อ component และ `sublabel` สำหรับ sub-label เชิงเทคนิค
11. นิยาม Marker `#arrow` / `#arrow-link` / `#arrow-accent` เพียงครั้งเดียวใน `<defs>`; ห้ามนิยาม marker แบบ inline
12. รุ่น Dark mode: แปลงทุก semantic token ผ่านค่าสำหรับ dark-mode; ปรับสีที่กำหนดเองให้สว่างขึ้น ~15 %

---

## 8. รูปแบบที่ควรหลีกเลี่ยง (Anti-patterns)

- **ลูกศรแนวทแยง** งานต้นแบบ NatStat มีอยู่หนึ่งเส้น (analyst → LegacyPortal) type ใหม่นี้ห้ามใช้เด็ดขาด — ต้องเป็นมุมฉากโค้งแบบ Q-bezier เสมอ
- **หัวลูกศรไม่สัมผัสเป้าหมาย** เส้น path จบที่จุดกึ่งกลางหรือหยุดก่อนถึงเส้นขอบ
- **label ของ connector แบบ `text` inline ที่ไม่มีกรอบ mask** เส้น connector อาจทะลุผ่านตัวอักษรทำให้อ่านไม่ออก
- **label วางทับอยู่บนเส้น connector ช่วงกึ่งกลาง** label ควรอยู่ที่*จุดเริ่มต้น*ของ connector พร้อมระยะห่างแนวตั้งฉาก (ดู §3.5) — การวางไว้กลางเส้นจะบดบังทิศทางจากต้นทางไปปลายทาง และบังคับให้สายตาผู้อ่านต้องเพ่งสู้กับ mask
- **ใช้ text badge ขนาดเล็กแทนไอคอน** ต้นฉบับใช้ badge `DB` / `APP` / `EXT` ขนาด 7-px; type นี้ใช้ไอคอนจริงขนาด 24-px จาก catalog โดย text badge ยอมรับได้เฉพาะเป็นข้อความ label เท่านั้น ไม่ใช่เป็น "ไอคอน" ของ component
- **กำหนดสีเองบน focal component** focal ชนะเสมอ; ค่า `color` ที่ผู้ใช้ตั้งไว้จะถูกเพิกเฉยโดยไม่แจ้งเตือนบน `kind: focal`
- **เชื่อม footer bar เข้ากับ component เดียว** Footer = ส่วนที่ครอบคลุมข้ามทุกเลเยอร์; การลาก connector จาก footer ไปยัง component เฉพาะเจาะจงถือเป็นความผิดพลาดเชิงหมวดหมู่ (ให้ใช้รูปแบบเส้น AUTH ของ `type-dp-integration.md` เฉพาะเมื่อบริการใน footer ทำหน้าที่ยืนยันตัวตนให้ *ทุก* component จริงๆ และถึงอย่างนั้นเส้นก็ควรไปสิ้นสุดที่ขอบล่างของ zone ไม่ใช่ที่เครื่องมือใดเครื่องมือหนึ่ง)
- **มี component รวม > 16 ชิ้น หรือ > 5 ชิ้นต่อ zone** ขีดจำกัดความหนาแน่น; ให้แยกออกเป็นสองไดอะแกรม
- **ผสมทิศทางภายในไดอะแกรมเดียว** เลือกเพียงแบบเดียว — `horizontal` หรือ `vertical` — แล้วใช้กับทุก zone
- **ใช้ `kind: focal` เพื่อเน้นทุกจุดที่เป็นปัญหา** Focal มีไว้สำหรับ pain-point หลักในการเล่าเรื่อง ≤ 2 จุด; สำหรับกรณี "แย่แต่ไม่ใช่ประเด็นหลัก" ให้ใช้สี `color: "#b85450"` rust-red แทน

---

## 9. ตัวอย่าง

- `assets/example-it-state.html` — minimal light (ต้นแบบมาตรฐาน NatStat: 3 zones, 9 components, 8 connectors, 0 footer bars, SQL Server โทนสี olive) ค่าเริ่มต้นของแกลเลอรี
- `assets/example-it-state-dark.html` — เหมือนกัน, สกิน dark
- `assets/example-it-state-full.html` — เหมือนกัน, กรอบแบบ editorial-card พร้อมการ์ดสรุป

---

## 10. ตัวอย่าง YAML — input ทั้งหมดสำหรับ `example-it-state.html`

input ฉบับสมบูรณ์ที่ map เข้ากับตัวอย่างมาตรฐานที่ให้มา ทุกพิกัดใน SVG นั้นสามารถคำนวณได้จาก §2 โดยใช้ input เหล่านี้

```yaml
title:    "Current IT Landscape"
subtitle: "Data pipeline before the platform"
eyebrow:  "NatStat · Before the platform"

orientation: horizontal

zones:
  - name: "COLLECTION"
    components:
      - { id: survey-solutions, name: "Survey Solutions", sub: "CAPI · PostgreSQL",          icon: postgres }
      - { id: aspnet,           name: "ASP.NET Apps",     sub: "migration · admin portals", icon: server   }
      - { id: civil-reg,        name: "Civil Registry",   sub: "external · CRVS data",      icon: database, kind: external }
  - name: "PROCESSING"
    components:
      - { id: shared-drive,  name: "Shared Drive",     sub: "No version control · Windows file share", icon: file,      kind: focal }
      - { id: analyst-mach,  name: "Analyst Machines", sub: "SPSS · SAS · Stata · Excel",              icon: desktop }
      - { id: sql-server,    name: "SQL Server",       sub: "on-premises · core RDBMS",                icon: sqlserver, color: "#7a8c47" }
  - name: "DISSEMINATION"
    components:
      - { id: legacy-portal,   name: "LegacyPortal",      sub: "manual bottleneck",     icon: cloud,    kind: focal }
      - { id: natstat-website, name: "NatStat Website",   sub: "public · static pages", icon: internet }
      - { id: ministry,        name: "Ministry Partners", sub: "~6 ministries",         icon: users,    kind: external }

connectors:
  - { from: survey-solutions, to: shared-drive,   label: "CSV",    icon: csv,   style: link }
  - { from: aspnet,           to: shared-drive,   label: "EMAIL",  icon: file,  style: link }
  - { from: civil-reg,        to: shared-drive,   label: "EXCEL",  icon: excel, style: link, dashed: true }
  - { from: shared-drive,     to: analyst-mach,   label: "COPY",                style: accent, dashed: true }
  - { from: analyst-mach,     to: sql-server,     label: "LOAD",                style: neutral }
  - { from: analyst-mach,     to: legacy-portal,   label: "EXCEL",  icon: excel, style: accent }
  - { from: legacy-portal,    to: natstat-website, label: "WEB",                 style: neutral }
  - { from: natstat-website,  to: ministry,        label: "CSV DL", icon: csv,   style: link, dashed: true }

dark: false
```

### 10.1 สิ่งที่ YAML นี้พิสูจน์

- `n_zones = 3`, จำนวน component ต่อ zone `= [3, 3, 3]`, จำนวน custom color = 1 (SQL Server), จำนวน focal = 2 (Shared Drive, LegacyPortal), จำนวน external = 2 (Civil Registry, Ministry Partners)
- ความกว้างของ zone ในตัวอย่างมาตรฐาน: 256 / 360 / 272 ⇒ `viewBox_w = 16 + 256 + 20 + 360 + 20 + 272 + 16 = 960` ✓
- `viewBox_h = 52 + 360 + 40 + 24 = 500` (ไม่มี footer bar) ✓
- Shared Drive (focal) ที่ zone 2, row 0: `x = 340, y = 80, w = 264, h = 68` (focal ยืดเป็น 68 เพื่อรองรับ sub 2 บรรทัด) ✓
- LegacyPortal (focal) ที่ zone 3, row 0: `x = 704, y = 80, w = 208, h = 60` ✓
- SQL Server (custom olive) ที่ zone 2, row 2: container fill `rgba(122,140,71,0.06)`, stroke `rgba(122,140,71,0.45)`, สีข้อความชื่อ `#7a8c47` ✓
- Connector 4, 5 (ภายใน zone 2) และ 7, 8 (ภายใน zone 3) เป็น element `<line>` แนวตั้งแบบเรียบง่าย ส่วน connector ข้าม zone จะใช้เส้นทางที่เป็นไปตามกฎ (ดู SKILL.md §6 กฎข้อ 4 และ 5):
  - **Connector ทั้งสามตัวจากฝั่ง Survey → Shared Drive (C1 / C2 / C3) จะเข้าที่ขอบซ้าย (LEFT edge) ของ Shared Drive** การเข้าทางขอบบนจะดันตัว marker (ย้อนกลับไป 7 px ตามทิศทางการเดินเส้น เนื่องจาก `refX = 7`) เข้าไป *ข้างใน* กล่องปลายทาง ซึ่งจะถูก paper-fill mask ของกล่องบังไว้ — จะเห็นแค่ปลายแหลม 1-pixel โผล่พ้นเส้นขอบเท่านั้น การเข้าที่ขอบซ้ายด้วย path ที่วิ่งไปทางขวาจะทำให้ตัว marker อยู่นอกกล่องและเห็นหัวลูกศรได้ชัดเจน (แสดง ~7 px ทางซ้ายของขอบกล่อง) จุดเชื่อมต่อขอบซ้ายทั้งสามจุดจะกระจายอยู่ที่ **y = 108 / 124 / 140** (ระยะห่าง 16 px ซึ่งมากกว่าค่าขั้นต่ำ 12 px ในกฎข้อ 4)
  - **C1** (Survey → Shared Drive) ค่า y ต้นทางตรงกับ y ปลายทาง: เป็นเส้นแนวนอนเส้นเดียว `M 252,108 H 340` ไม่ต้องหักมุม
  - **C2** (ASP.NET → Shared Drive) อ้อมขึ้นผ่านพื้นหลังของ zone-2 — เส้นแนวตั้งที่ `x = 316` (พ้นจากขอบซ้ายของ Shared Drive ที่ `x = 340`): `H 308 Q 316,196 316,188 V 132 Q 316,124 324,124 H 340` ลงจอดที่ `(340, 124)`
  - **C3** (Civil Registry → Shared Drive) อ้อมขึ้นผ่านพื้นหลังของ zone-2 — เส้นแนวตั้งที่ `x = 332` (พ้นจาก Analyst Machines ซึ่งเริ่มที่ `x = 340`): `H 324 Q 332,284 332,276 V 148 Q 332,140 340,140` ลงจอดที่ `(340, 140)` ผ่านโค้ง Q ตัวสุดท้าย (ไม่ต้องมี H ต่อท้าย)
  - **C6** (Analyst Machines → LegacyPortal) ไม่สามารถใช้ H+Q+V เข้าที่ขอบซ้ายของ LegacyPortal ได้โดยตรง — Analyst Machines และ LegacyPortal อยู่คนละ row กัน และเส้นแนวนอนตรงที่ `y = 268` จะตัดผ่าน NatStat Website จึงต้องอ้อมผ่านช่องว่างระหว่าง zone และ **ข้ามเหนือ** LegacyPortal: `H 654 Q 662,268 662,260 V 72 Q 662,64 670,64 H 800 Q 808,64 808,72 V 80` — แนวตั้งที่ `x = 662` (ในช่องว่างระหว่าง zone), แนวนอนที่ `y = 64` (เหนือขอบบนของ LegacyPortal) จากนั้นลากลงเข้าสู่กึ่งกลางด้านบนของ LegacyPortal โดย path จะเข้าหา LegacyPortal จาก **ด้านบน** ลงมาด้านล่าง ทำให้ตัวหัวลูกศรอยู่เหนือกล่อง (มองเห็นได้) และมีเพียงปลายแหลม 1 px เท่านั้นที่เข้าไปในกล่อง

**หลักการคร่าวๆ เรื่องการมองเห็น marker:** ด้วย arrow marker มาตรฐาน (`markerWidth = 8`, `refX = 7`) ตัวหัวลูกศรจะยืด *ย้อนกลับ* จากจุดปลายทางไปตามทิศทางของ path เป็นระยะ 7 px เพื่อให้หัวลูกศรยังคงมองเห็นได้ ส่วนหาง 7-px นั้นต้องอยู่ *นอก* กล่องปลายทาง กล่าวคือ:
- เข้าที่ **ขอบบนโดยวิ่งขึ้น (TOP edge going UP)** (ทิศทาง path ขึ้น, กล่องอยู่ด้านล่าง) → ตัวลูกศรอยู่ข้างในกล่อง **เห็นเพียง 1 px ควรหลีกเลี่ยง**
- เข้าที่ **ขอบบนโดยวิ่งลง (TOP edge going DOWN)** (ทิศทาง path ลง, กล่องอยู่ด้านล่าง) → ตัวลูกศรอยู่เหนือกล่อง เห็น ~7 px ✓
- เข้าที่ **ขอบซ้ายโดยวิ่งไปทางขวา (LEFT edge going RIGHT)** → ตัวลูกศรอยู่ทางซ้ายของกล่อง เห็น ~7 px ✓
- เข้าที่ **ขอบขวาโดยวิ่งไปทางซ้าย (RIGHT edge going LEFT)** → ตัวลูกศรอยู่ทางขวาของกล่อง เห็น ~7 px ✓
- เข้าที่ **ขอบล่างโดยวิ่งลง (BOTTOM edge going DOWN)** (กล่องอยู่ด้านบน) → ตัวลูกศรอยู่ข้างในกล่อง **เห็นเพียง 1 px ควรหลีกเลี่ยง**
- เข้าที่ **ขอบล่างโดยวิ่งขึ้น (BOTTOM edge going UP)** (กล่องอยู่ด้านบน) → ตัวลูกศรอยู่ใต้กล่อง เห็น ~7 px ✓

เมื่อ row ต้นทางตรงกับช่วงค่า y ของ row ปลายทาง (เช่น Survey ที่ y=108 กับ Shared Drive ที่ y=80–148) ให้เลือกเข้าทาง **ขอบด้านข้าง (side-edge)** — เป็น path แนวนอนเส้นเดียวที่เห็นหัวลูกศรครบถ้วน เมื่อ row ต้นทางเยื้องกัน ให้อ้อมผ่านพื้นหลังของ zone ที่ใกล้ปลายทางที่สุดเพื่อเข้าทางขอบด้านข้าง แทนที่จะพุ่งเข้าหาขอบบน/ล่างจากด้านที่ผิด

เมื่อมีการเพิ่ม footer bar (`N_footer > 0`) ค่า `viewBox_h` จะขยายขึ้นตามสูตร canvas ใน §2 เพื่อรองรับ footer row และ custom color
