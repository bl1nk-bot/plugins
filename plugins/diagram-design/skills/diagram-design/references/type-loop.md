# Loop

**เหมาะสำหรับ:** วงจรเสริมแรง (reinforcing cycles), flywheel, feedback loop และ operating loop — ทุกกระบวนการที่ขั้นตอนสุดท้ายส่งต่อกลับไปยังขั้นตอนแรก และมี hub กลางที่สะสม state ร่วมกัน ใช้ Loop เมื่อต้องการให้ผู้อ่านเห็นการเคลื่อนไหวทั้งสองแบบพร้อมกัน: งานดำเนินไปตามเข็มนาฬิการอบวงแหวน ขณะที่แต่ละรอบจะเขียน state ถาวรกลับเข้าสู่ศูนย์กลางเดียวกัน

ควรใช้ **Flowchart** เมื่อเส้นทางมีจุดสิ้นสุด แตกแขนงไปยังผลลัพธ์ หรือไม่ได้วนกลับมายังขั้นตอนแรกอย่างแท้จริง ควรใช้ **Cycle** เมื่อจุดศูนย์กลางไม่ได้สะสม state ร่วมกัน เส้นเชื่อมแบบประที่เขียนกลับเข้าศูนย์กลาง (write-back spokes) คือตัวบ่งชี้สำคัญของแผนภาพนี้: หากนำออกไป ภาพที่ได้จะเป็นเพียงกระบวนการแบบวงกลมทั่วไป

แผนภาพประเภทนี้เป็นแบบ **parametric** ค่า input ใน §1 จะเป็นตัวกำหนดจำนวน station, มุม, จุดตัดขอบ, เส้นทางของ connector และขอบเขตของ viewBox โดย input ที่เหมือนกันควรให้รูปทรงเรขาคณิตที่เหมือนกันทุกประการ

---

## 1. Inputs — ข้อกำหนดพารามิเตอร์

```yaml
title: "The self-improving loop"
subtitle: "Every pass improves the shared operating record"

hub:                                  # exactly one
  name: "Shared memory"
  sublabel: "one record, every loop"

stations:                             # 5..8, clockwise from top
  - { name: "Capture",  sublabel: "signals in",       spoke_label: "SIGNALS" }
  - { name: "Research", sublabel: "evidence pulled" }
  - { name: "Decide",   sublabel: "human approves",   focal: true }
  - { name: "Act",      sublabel: "work ships",        spoke_label: "OUTCOMES" }
  - { name: "Measure",  sublabel: "outcomes logged" }
  - { name: "Learn",    sublabel: "playbook updated" }

station_w: 160
station_h: 64
hub_w: 200
hub_h: 104
radius: 240
margin: 64
dark: false
```

**ขีดจำกัด (บังคับ):** **5–8 stations และมี hub ได้เพียง 1 จุดเท่านั้น** หากเกิน 8 stations ให้แยกเนื้อหาเป็น Loop ภาพรวม 1 แผนภาพ และแผนภาพรายละเอียดเพิ่มเติมอย่างน้อย 1 แผนภาพ ต้องมี hub เพียงจุดเดียว — loop ที่มี 2 hubs ถือเป็น 2 แผนภาพ กำหนด `focal: true` ได้ไม่เกิน 1 station หรือไม่กำหนดเลยก็ได้หากไม่มีจุดตัดสินใจหลักที่ต้องเน้นเป็นพิเศษ

ลำดับของ station มีความหมายเชิง semantic โดย `stations[0]` คือ station ด้านบนสุด จากนั้นลำดับถัดไปจะเรียงตามเข็มนาฬิกา station สุดท้ายจะเชื่อมกลับไปยัง station 0 เสมอ หากการวนกลับนั้นไม่เป็นจริงตามกระบวนการ ให้ใช้ Flowchart แทน

---

## 2. การคำนวณ Layout — เรขาคณิตแบบกำหนดตายตัว

ใช้ระบบพิกัด SVG ที่ค่า y บวกชี้ลงด้านล่าง กำหนดให้จุดศูนย์กลางของ hub คือ `C = (cx, cy)`, จำนวน station คือ `N`, รัศมีวงแหวน station คือ `R`, ขนาดครึ่งหนึ่งของ station คือ `a = station_w/2`, `b = station_h/2` และขนาดครึ่งหนึ่งของ hub คือ `A = hub_w/2`, `B = hub_h/2`

### 2.1 จุดศูนย์กลางของ Station

สำหรับ station ลำดับที่ `k` (เริ่มนับจาก 0):

```text
theta_k = -90deg + k * (360deg / N)
u_k     = (cos(theta_k), sin(theta_k))
P_k     = C + R * u_k

station_center_x(k) = cx + R * cos(theta_k)
station_center_y(k) = cy + R * sin(theta_k)
station_x(k)        = station_center_x(k) - station_w/2
station_y(k)        = station_center_y(k) - station_h/2
```

ดังนั้น station 0 จะอยู่ด้านบนสุด และการเพิ่มค่า `k` จะเคลื่อนที่ตามเข็มนาฬิกา หลังจากคำนวณรูปทรงเรขาคณิตในอุดมคติแล้ว ให้ปัดเศษตำแหน่งสี่เหลี่ยมของ station ไปยังจุดกริด 4px ที่ใกล้ที่สุด โดยยังคงความสมมาตรเมื่อปัดเศษ station ที่อยู่คู่ตรงข้ามกัน และเก็บค่าจุดตัดวงแหวนเป็นทศนิยม 3 ตำแหน่งเพื่อให้ทุกส่วนโค้งอยู่บนวงกลมเดียวกัน

### 2.2 จุดปลายของเส้นวงแหวนทึบ (Solid ring-flow endpoints)

connector ของวงแหวนจะลากจาก station `k` ไปยัง station `j = (k + 1) mod N` ในรูปแบบส่วนโค้งวงกลมของ SVG บนวงกลม station โดยตรง ทุกส่วนโค้งใช้จุดศูนย์กลาง `C`, รัศมี `R` และทิศทางการกวาดตามเข็มนาฬิกาเดียวกัน กล่อง station จะคั่นแนววงกลมไว้ โดย connector จะเริ่มจากจุดที่วงกลมออกจากกล่องต้นทางตามเข็มนาฬิกา และสิ้นสุดก่อนถึงจุดที่วงกลมเข้าสู่กล่องปลายทางทวนเข็มนาฬิกาเล็กน้อย เพื่อให้ปลายหัวลูกศร (marker tip) แตะที่เส้นขอบ (stroke) ของกล่องปลายทางพอดี

หาจุดตัดระหว่างวงกลมกับสี่เหลี่ยมบนขอบทั้งสี่ด้านของ station `k` สำหรับขอบแนวตั้ง `x = x_e`:

```text
y = cy +/- sqrt(R^2 - (x_e - cx)^2)
```

เลือกเฉพาะจุดที่ค่า `y` อยู่ภายในขอบเขตของเส้นขอบนั้น สำหรับขอบแนวนอน `y = y_e`:

```text
x = cx +/- sqrt(R^2 - (y_e - cy)^2)
```

เลือกเฉพาะจุดที่ค่า `x` อยู่ภายในขอบเขตของเส้นขอบนั้น จุดที่เหลืออยู่ทั้งสองจุดจะถูกจำแนกตามมุมเชิงขั้ว (polar angle) รอบจุด `C`:

```text
q_entry(k) = circle/box intersection immediately before theta_k clockwise
q_exit(k)  = circle/box intersection immediately after  theta_k clockwise
```

ชดเชยระยะหัวลูกศรก่อนกำหนดจุดปลายทาง สำหรับ marker มาตรฐาน (`refX=7`, ปลายรูปหลายเหลี่ยมอยู่ที่ `x=8`) และความหนาเส้นวงแหวน `1.2` จะได้ `marker_overhang = 1.2`:

```text
phi_entry = atan2(q_entry(j).y - cy, q_entry(j).x - cx)
phi_end   = phi_entry - marker_overhang / R
q_end     = C + R * (cos(phi_end), sin(phi_end))

M q_exit(k).x q_exit(k).y
A R R 0 0 1 q_end.x q_end.y
```

ค่า large-arc flag เป็น `0` เนื่องจากระยะห่างระหว่าง station ที่อยู่ติดกันน้อยกว่า 180 องศา ส่วน sweep flag เป็น `1` เสมอสำหรับการเคลื่อนที่ตามเข็มนาฬิกาในระบบพิกัด SVG ส่วนยื่นของหัวลูกศรจะเติมเต็มระยะ 1.2px สุดท้ายไปยัง `q_entry(j)` ทำให้แตะขอบกล่องพอดีโดยไม่ล้ำเส้นขอบ สำหรับ connector ตัวปิดจาก station `N-1` ไปยัง station 0 ให้ใช้สูตรเดียวกัน

ส่วนโค้งวงแหวนของ Loop เป็นข้อยกเว้นเฉพาะประเภทที่ระบุไว้สำหรับ SKILL.md §6 กฎข้อ 1 เช่นเดียวกับส่วนโค้งโปรโมชันของ Medallion โดย Loop จะไม่ผสมเส้นโค้ง cubic, เส้นตรง หรือเส้นมุมฉากโค้งมนเข้าไว้ในวงแหวน: ช่องว่างทั้งหกส่วนต้องดูต่อเนื่องเป็นวงกลมเดียวกัน

### 2.3 จุดปลายของเส้นประเขียนกลับเข้าศูนย์กลาง (Dashed write-back spoke endpoints)

spoke แต่ละเส้นจะลากจากขอบของ station เข้าหา hub โดยใช้สูตรจุดตัดระหว่างรังสีกับสี่เหลี่ยม (ray/box intersection) แบบเดียวกันบนเวกเตอร์แนวรัศมี `u_k`:

```text
box_distance(v, half_w, half_h) = min(half_w / abs(v.x), half_h / abs(v.y))
                                        # ignore a term whose denominator is zero

d_station = box_distance(u_k, a, b)
d_hub     = box_distance(u_k, A, B)
marker_gap = 6                         # 4..8px; 6px canonical

spoke_start(k) = P_k - d_station * u_k
hub_edge(k)    = C   + d_hub     * u_k
spoke_end(k)   = C   + (d_hub + marker_gap) * u_k
```

เนื่องจากลูกศรพุ่งจาก station เข้าหา `C` การบวก `marker_gap` จึงทำให้จุดปลายอยู่ด้านนอกขอบของ hub เล็กน้อย หัวลูกศรสีอ่อนจะหยุดก่อนถึงเส้นขอบของ hub แทนที่จะชนกัน เส้น spoke แนวรัศมีเป็นข้อยกเว้นเฉพาะประเภทจากข้อห้ามทั่วไปเรื่อง connector เส้นตรงแบบเอียง โดยต้องคงความเป็นแนวรัศมีที่แท้จริง ห้ามตัดกันเอง และต้องสัมผัสเฉพาะ station ต้นทางกับ hub เท่านั้น

label เป็นทางเลือกเพิ่มเติม หาก sublabel ของ station ระบุชื่อการเขียนกลับไว้แล้วก็ไม่จำเป็นต้องใส่ เมื่อใช้งาน ให้ยึดตาม role `arrow-label` วางไว้ด้านใดด้านหนึ่งของ spoke และใส่ mask สี `paper` แบบทึบโดยเว้นระยะห่างจากเส้น 6–10px ควรเลือกใส่ label เฉพาะจุดที่สำคัญ แทนการยัด label ทั้งหกอันเข้าไปในพื้นที่รอบ hub

### 2.4 การกำหนดขนาด ViewBox

viewBox ต้องครอบคลุมสี่เหลี่ยมของ station ทั้งหมด ส่วนโค้งวงแหวนด้านนอก หัวลูกศร และเผื่อระยะขอบอย่างน้อยเท่ากับ `margin`:

```text
left   <= cx - R - station_w/2 - margin
right  >= cx + R + station_w/2 + margin
top    <= cy - R - station_h/2 - margin
bottom >= cy + R + station_h/2 + margin

viewBox_w = right - left
viewBox_h = bottom - top
```

ในการตรวจสอบขอบเขตเหล่านี้ ให้นับรวมจุดสุดขอบของวงกลม `cx +/- R`, `cy +/- R` ขอบเขตของ station และระยะเผื่อของ marker ด้วย ห้ามย่อขนาด canvas จนทำให้เส้นขอบ station, marker หรือส่วนโค้งวงแหวนถูกตัด สำหรับตัวอย่างมาตรฐานแบบ 6 station ค่า `viewBox="0 0 1040 680"`, `C=(520,340)`, `R=240`, ขนาด station `160×64` และขนาด hub `200×104` จะเหลือพื้นที่ขอบด้านนอกอย่างเพียงพอ

---

## 3. ไวยากรณ์ภาพ (Visual grammar)

| องค์ประกอบ | การจัดรูปแบบ |
|---|---|
| Station | node มาตรฐาน: สีพื้น `paper`, เส้นขอบ `ink`, `radius-md`; ชื่อใช้ `node-name`, sublabel ใช้ `sublabel` |
| Hub | องค์ประกอบโทนเข้มเพียงจุดเดียว: สีพื้น `ink`, ข้อความ `paper`; ขนาดใหญ่กว่า station เล็กน้อย |
| Focal station | มีได้ไม่เกิน 1 จุด: สีพื้น `accent-tint`, เส้นขอบ `accent`; ชื่อ station สามารถใช้สี `accent` ได้ |
| Ring flow | ส่วนโค้งวงกลม `A R R 0 0 1` บนวงกลม station, เส้นทึบ `muted`, หัวลูกศรมาตรฐานที่ปลายทาง; ทิศทางตามเข็มนาฬิกาเท่านั้น |
| Write-back spoke | เส้นประ `soft` ที่ลดความเด่นลง, `stroke-dasharray="5,4"`, พร้อมหัวลูกศร `soft` |
| Spoke label | role `arrow-label`, สี `soft`, ตัวพิมพ์ใหญ่ทั้งหมด, mask สี `paper`, เว้นระยะห่างจาก connector 6–10px |

วาดตามลำดับต่อไปนี้: พื้นหลัง `paper` หรือ dot grid (ถ้ามี) → ลูกศรวงแหวน → เส้นประ spoke → mask และ label ของ spoke → กล่อง station → hub → ข้อความ ตัว node จะช่วยบังส่วนที่ connector ล้ำเข้ามาเล็กน้อย ขณะที่จุดปลายที่ตั้งใจไว้ทั้งหมดยังคงแตะอยู่ที่ขอบพอดี

hub ไม่ใช่ขั้นตอนที่ 7 ของกระบวนการ แต่คือ state ที่สะสมไว้: memory, มาตรฐาน, หลักฐาน, นโยบาย หรือบันทึกการดำเนินงานร่วมกัน ควรจำกัดข้อความภายในให้มีเพียงชื่อ 1 ชื่อ และ sublabel สั้นๆ 1 บรรทัดเท่านั้น

---

## 4. กฎของ Connector (ข้อบังคับ)

SKILL.md §6 มีผลบังคับใช้ทั้งหมด ยกเว้น connector primitive เฉพาะของ Loop สองแบบ: ส่วนโค้งวงแหวน (§2.2) และเส้นรัศมีตรง (§2.3) เช่นเดียวกับ promotion arc ของ Medallion สิ่งเหล่านี้ใช้แทนกฎข้อ 1 ของ §6 สำหรับไดอะแกรมประเภทนี้:

- ลูกศรวงแหวนเป็นส่วนโค้งวงกลมรัศมีเดียวกัน เส้นทึบ และวนตามเข็มนาฬิกา ทุก path ใช้ `A R R 0 0 1`; marker ปลายทางวางบนขอบ station และไม่มี connector ใดสิ้นสุดที่จุดกึ่งกลาง
- spoke เป็นเส้นประและชี้เข้าด้านใน spoke เส้นทึบจะทำลายความแตกต่างทางภาพระหว่าง flow การทำงานและ write-back
- label ใช้ mask ทึบแสงและรักษาระยะห่าง connector ที่มองเห็นได้ 6–10px ห้ามวางข้อความทับบน stroke
- ห้าม ring connector หรือ spoke ทับซ้อนกับ connector อื่น ring path อยู่ภายนอก hub ส่วน spoke ใช้เส้นทางรัศมีแยกจากกัน
- เมื่อจำเป็นต้องมีสอง spoke ออกจากขอบ station เดียวกัน ให้กระจายจุดเชื่อมต่อตามสูตร §6 โดยเว้นระยะอย่างน้อย 12px Loop ปกติมีหนึ่ง spoke ต่อ station ใช้เส้นที่สองเฉพาะเมื่อความหมายทาง semantic ไม่สามารถรวมกันได้
- หากเส้นทางวงแหวนพาดผ่าน hub ให้เพิ่ม `R` หรือแยกไดอะแกรม ห้ามลาก flow ผ่าน shared state หรือใช้เส้นทางมุมฉากแทน

---

## 5. Dark variant — การสลับ token

ใช้กฎการกลับสีของ style-guide ห้ามสร้าง palette ชุดที่สองขึ้นใหม่

| บทบาท | Light | Dark |
|---|---|---|
| สีพื้น Canvas และ station | `paper` | dark `paper` |
| ข้อความหลักและ stroke ของ station | `ink` | inverted `ink` |
| สีพื้น Hub / ข้อความใน hub | `ink` / `paper` | inverted `ink` / dark `paper` |
| Ring flow | `muted` | dark `muted` |
| Write-back spoke และ label | `soft` | dark `soft` |
| สีพื้นจุดเน้น / stroke | `accent-tint` / `accent` | dark `accent-tint` / dark `accent` ที่สว่างขึ้น |
| เส้นแบ่งและ dot grid | `rule` | inverted `rule` ที่ opacity เดิม |

ความสัมพันธ์เชิง semantic ยังคงเดิมใน dark mode: hub สีพื้น `ink` หนึ่งจุด, station สี `accent` (ถ้ามี) หนึ่งจุด, ลูกศรวงแหวนเส้นทึบสีกลาง และเส้นประ write-back ที่สีอ่อนกว่า

---

## 6. Checklist สำหรับการทำซ้ำ

1. จำนวน station อยู่ระหว่าง 5–8 และมี hub เพียงหนึ่งจุดเท่านั้น
2. Station 0 อยู่ที่ `-90deg`; จุดอื่นทั้งหมดเว้นระยะเท่ากัน `360/N` ตามเข็มนาฬิกา
3. ลูกศรวงแหวนเส้นทึบทุกเส้นเชื่อม station ที่ติดกันด้วย `A R R 0 0 1` โดยใช้ `R` เดียวกัน; เส้นสุดท้ายวนกลับไปจุดแรก
4. ring marker ทุกตัววางบนขอบ station ไม่ใช่จุดกึ่งกลาง
5. spoke เส้นประทุกเส้นเริ่มที่ขอบด้านในของ station และหยุดก่อนถึง stroke ของ hub เป็นระยะ `marker_gap`
6. ring connector อยู่ภายนอก hub; spoke ไม่ตัดกันหรือทับซ้อนกัน
7. ใช้ `accent-tint` + `accent` ได้ไม่เกินหนึ่ง station; มีเพียง hub เท่านั้นที่ใช้สีพื้น `ink` เข้ม
8. spoke label (ถ้ามี) ใช้ `arrow-label`, mask ทึบแสง และระยะห่าง 6–10px
9. viewBox ครอบคลุมกล่อง station, stroke, ส่วนโค้ง, marker และ margin ทั้งหมดโดยไม่ถูกตัดขอบ

---

## 7. Anti-pattern

| Anti-pattern | สาเหตุที่ล้มเหลว / แนวทางแก้ไข |
|---|---|
| มีสอง hub | state สะสมสองชุดทำให้เกิดสองระบบ ให้แยกวาดเป็นสองไดอะแกรม |
| spoke เส้นทึบ | ดูเหมือน flow หลักและทำลายสัญญาณเส้นประย้อนกลับ ให้ใช้ write-back เส้นประสี `soft` |
| Station ทำมุมไม่เท่ากันโดยไม่มีเหตุผล | วงแหวนจะไม่อ่านเป็นจังหวะการทำงานเดียวกัน ให้ใช้ระยะห่างเท่ากัน `360/N` เว้นแต่การจัดกลุ่ม phase ที่ระบุไว้จะต้องการช่องว่างโดยเจตนา |
| ผสมส่วนโค้งกับเส้นมุมฉากในวงแหวน | วงแหวนจะกลายเป็นสี่เหลี่ยมมุมมน ทุกส่วนต้องเป็นส่วนโค้งวงกลมรัศมีเดียวกันเพื่อให้อ่านเป็นวงกลมต่อเนื่อง |
| Connector พาดผ่าน hub | ทำให้สับสนระหว่าง flow กับ state ให้เดินเส้นวงแหวนด้านนอกหรือขยายรัศมี |
| ใช้ accent กับหลาย station | editorial gate จะหายไป ให้มี station จุดเน้นได้ไม่เกินหนึ่งจุด |
| มีมากกว่า 8 station | label และ spoke จะแออัดรอบ hub ให้แยกเป็นภาพรวม + รายละเอียด |
| วงจรที่ไม่วนกลับจริง | นั่นคือ Flowchart ที่จัดเรียงเป็นวงกลม ให้ใช้ Flowchart และแสดงจุดสิ้นสุดจริง |

---

## 8. ตัวอย่าง

- `assets/example-loop.html` — โหมดสว่างแบบมินิมอล: loop การทำงานแบบพัฒนาตนเองหก station
- `assets/example-loop-dark.html` — โครงสร้างเรขาคณิตเดียวกันภายใต้การกลับสี token โหมดมืด
- `assets/example-loop-full.html` — หน้า editorial พร้อม loop หลัก, การ์ดสรุปสามใบ และ colophon
