# Git graph

**เหมาะสำหรับ:** branching models, release และ hotfix flows, backports และการอธิบาย rebase เทียบกับ merge ใช้เมื่อประเด็นหลักคือ *เกิดอะไรขึ้นบน branch ไหน* โดยเวลาเรียงจากซ้ายไปขวา และ merge จะปรากฏเฉพาะในรูป commit ที่มีสอง parent เท่านั้น

เลือกใช้ **Timeline** เมื่อเหตุการณ์เรียงตามปฏิทินโดยไม่มี branch topology, **Swimlane** เมื่อประเด็นหลักคือผู้รับผิดชอบและการส่งต่องาน, **Gantt** เมื่อระยะเวลาและการซ้อนทับสำคัญ และ **Dependency graph** เมื่อเรื่องราวเป็น package fan-in มากกว่า commit DAG Git graph มีหนึ่ง lane แนวนอนต่อหนึ่ง branch มี column grid ร่วมกันสำหรับเวลา และมี merge semantics ที่แผนภาพประเภทอื่นวาดไม่ได้

---

## 1. Inputs

```yaml
lanes:                         # 2..5, main/trunk first (top)
  - id: main
  - id: release/1.2
  - id: feat/billing
commits:                       # 4..16, left to right
  - id: c0
    lane: main
    column: 0
  - id: c1
    lane: feat/billing
    column: 1
  - id: c2
    lane: feat/billing
    column: 2
  - id: m1
    lane: main
    column: 3
    merge: [c0, c2]            # exactly two earlier parents on different lanes
  - id: c3
    lane: main
    column: 4                  # later parent of the release cut; not m1
  - id: r0
    lane: release/1.2
    column: 5
  - id: h1
    lane: release/1.2
    column: 6
    focal: true                # hotfix
  - id: r1
    lane: release/1.2
    column: 7
    focal: true                # tagged release
    tag: v1.2.0
  - id: m2
    lane: main
    column: 8
    merge: [c3, r1]            # tagged commit, not a column shared with r1
dark: false
```

กฎ:

- `lanes` มีได้ 2–5 รายการ โดย main/trunk อยู่ลำดับแรกและวาดอยู่บนสุด ถ้ามีหนึ่ง lane คือ timeline ถ้าเกินห้าให้แยกเป็นสองแผนภาพ
- `commits` มีได้ 4–16 รายการบน column grid เดียวกัน น้อยกว่าสี่จะแสดงการแยก branch และการ merge ไม่ได้ มากกว่าสิบหกต้องทำภาพรวมคู่กับภาพซูม
- merge commit ต้องระบุ parent สองตัวพอดี โดย parent ทั้งสองอยู่คนละ lane และอยู่บน column ก่อนหน้า การวาด merge เป็นเส้นธรรมดาโดยไม่มี merge commit ถือเป็นไวยากรณ์ที่ผิด
- กำหนด `focal: true` ได้ไม่เกินสอง commit โดยทั่วไปมักเป็น hotfix และ release ที่ติด tag
- `tag` เป็น optional และอ้างอิงชื่อ commit ที่มีอยู่จริง tag คือป้ายมีกรอบขนาดเล็กเหนือ commit นั้น ไม่ใช่ lane ที่ห้า

---

## 2. Layout grammar

canvas มาตรฐานแบบ `doc-wide` มีขนาด `1280×720` พิกัดโครงสร้างทั้งหมดวางอยู่บน 4px grid

```text
outer_x          = 80
lane_label_x     = 88
lane_ys (2–3)    = 240, 380, 520        # 140px pitch
lane_ys (4–5)    = 216, 312, 408, 504, 600   # 96px pitch, the minimum
col_origin       = 280
col_pitch        = 120                  # maximum; shrink for wide graphs (below)
col_x(i)         = col_origin + i * col_pitch
commit_r         = 8
merge_ring_r     = 12
tag_h            = 22
tag_gap          = 28                   # from commit centre up to tag baseline
```

เลือกระยะห่างของ lane (lane pitch) ตามจำนวน lane เพื่อให้ทุก rail อยู่ใน canvas ขนาด 720px การใช้ระยะห่าง 140px เกินสาม lane จะทำให้ rail ที่ห้าไปอยู่ที่ y=800 ซึ่งหลุดขอบ canvas เมื่อมีสี่หรือห้า lane ให้ย้ายป้ายกำกับ `time →` ขึ้นไปที่ y=160 และย้ายแถบ legend ลงมาให้เส้นแบ่งอยู่ที่ y≥648 ใต้ annotation ของ rail สุดท้าย หรือตัด legend ทิ้งหากพื้นที่ไม่พอ

เลือกระยะห่างของ column (column pitch) จากดัชนี column ที่มากที่สุดเพื่อให้ commit สุดท้ายยังอยู่ใน canvas: `col_x(max_col)` ต้องไม่เกิน 1240 ใช้สูตร `col_pitch = min(120, (1240 - col_origin) / max_col)` ปัดลงให้ตรงกับ 4px grid แปด column จะคงระยะห่างที่ 120px ส่วนสิบห้า column (สูงสุดสำหรับสิบหก commit) จะลดลงเหลือ 64px หาก tag หรือวงแหวน merge ชนกันที่ระยะนั้น ให้แยกกราฟเป็นภาพรวมคู่กับภาพซูม

เวลาอ่านจากซ้ายไปขวาบน column grid ทุก commit วางอยู่บนค่า `y` ของ lane ตัวเองและที่ตำแหน่ง `col_x(column)` ห้ามขยับจุดเพื่อ “เปิดพื้นที่ว่าง” เพราะตัว grid คือสาระหลัก

### Lanes

- วาด rail แนวนอนสีหม่นหนึ่งเส้นต่อหนึ่ง lane ตั้งแต่ commit แรกถึง commit สุดท้ายบน lane นั้น
- วางชื่อ branch ที่จุดเริ่มต้นของ lane (`lane_label_x`) จัดกึ่งกลางแนวตั้งตรงกับ rail ด้วยสไตล์ `{eyebrow}` / Geist Mono
- ทุก rail ใช้เส้นสีหม่นเดียวกัน ห้ามกำหนดสีต่างกันในแต่ละ lane

### Commits

- commit คือจุดทึบขนาดเล็กที่ตำแหน่ง `(col_x(i), lane_y)`
- merge commit คือจุดเดียวกันที่มีวงแหวนเส้นบางล้อมรอบ และเป็น vertex เดียวที่มีเส้นเชื่อมเข้าสองเส้น
- ปล่อยให้ commit ส่วนใหญ่ไม่มีป้ายชื่อ ระบุชื่อเฉพาะ merge, hotfix หรือ tag — ไม่ต้องใส่ทุก hash

### Connectors

- ประวัติบน lane เดียวกันเป็นเส้นแนวนอนไปตาม rail (`M x1,y H x2`)
- **การแยก branch (branch-off)** จะออกจาก parent ที่ column ของ parent: ลากแนวตั้งก่อน แล้วจึงลากแนวนอนบน lane ลูก (`M px,py V cy H cx`) การลากตาม rail แม่ไปก่อนแล้วค่อยหักลงจะสื่อความหมายผิดว่าแยกมาจาก column ที่ไม่มี commit เส้นเชื่อมทั้งหมดคือมุมหักฉากนั้นเท่านั้น — ห้ามมีมุมเพิ่ม เส้นทแยงมุมตามหลัง หรือคำสั่ง `M` ตัวที่สอง
- **การ merge** จะวิ่งบน lane ต้นทางแล้วหักเข้าหาจุด merge ที่ column ของ merge: ลากแนวนอนก่อนแล้วจึงลากแนวตั้ง (`M sx,sy H mx V my`) การหักขึ้นที่ column ต้นทางแล้ววิ่งตาม rail ปลายทางจะแยกไม่ออกจากตัว rail นั้น
- ห้ามมีส่วนใดของเส้นเชื่อมทับซ้อนในแนวเดียวกับเส้น lane อื่นที่ไม่ใช่ lane ต้นทางหรือ lane ลูกที่กำลังวาด เส้นเชื่อมสองเส้นบรรจบกันที่ commit ได้ แต่ห้ามใช้เส้นแนวตั้งหรือแนวนอนทับกัน ให้แตก release branch จาก main commit ที่อยู่ถัดจากจุด merge ของ feature เพื่อไม่ให้เส้นแนวตั้งทั้งสองทับกัน
- สอง commit ห้ามอยู่บน lane และ column เดียวกัน และห้ามอยู่บน column เดียวกันหากการ merge ต้องลากผ่านอีก commit หนึ่ง — ให้ขยับจุด merge ออกไปอีกหนึ่ง column
- สามารถมี column ว่างได้ โดย column `i` ยังคงอยู่ที่ `col_origin + i × col_pitch` ดัชนีที่ไม่ได้ใช้จะไม่ยืดระยะห่างระหว่างจุดที่มีข้อมูล
- วาดมุมหักเป็น path ต่อเนื่องด้วย `M/H/V/L` เส้นเฉียงที่มีหัวลูกศรไม่ถือเป็นเส้นเชื่อมที่ถูกต้อง (SKILL.md §6)
- เส้นเชื่อมห้ามวิ่งจากขวาไปซ้าย column ของ parent ต้องมาก่อนลูกเสมอ
- วาดเส้นเชื่อมให้อยู่ใต้จุด commit และไม่ต้องมีหัวลูกศร เพราะ grid บอกลำดับเวลาอยู่แล้ว

### Tags

- ป้ายมีกรอบขนาดเล็กหนึ่งอันเหนือ commit ที่ติด tag จัดกึ่งกลางตรงกับ column ของ commit นั้น
- ข้อความที่แสดงต้องตรงกับ `data-tag` และ `data-commit` ที่ผูกไว้ต้องมีอยู่จริง

---

## 3. Focal and color rules

ใช้สี coral กับ commit ได้ไม่เกินหนึ่งหรือสองจุด โดยทั่วไปคือ release หรือ hotfix ส่วน rail, commit ทั่วไป และเส้นเชื่อมให้ใช้สีหมึก / สีหม่น

ห้ามกำหนดสีรุ้งให้แต่ละ lane ตัวตนของ branch ระบุด้วยชื่อที่จุดเริ่มต้นของ rail ไม่ใช่ด้วยสี

---

## 4. Legend

ใช้แถบด้านล่างเมื่อจุด focal ต้องการคำอธิบายสัญลักษณ์ ตัวอย่างมาตรฐานประกอบด้วย:

- จุดสีหม่น — `Commit`
- จุดสี coral — `Hotfix / release`
- ชิปมีกรอบ — `Tag`

หากชื่อเรื่องระบุ release ที่ติด tag ไว้แล้วและจุดสี coral สื่อความหมายชัดเจน ให้ตัด legend ออก

---

## 5. Reproducibility checklist

1. จำนวน lane อยู่ที่ 2–5, main อยู่บนสุด, rail ห่างกันอย่างน้อย 96px และทุก rail อยู่ใน canvas (ระยะห่าง 140px สำหรับ 2–3 lane, 96px เริ่มที่ y=216 สำหรับ 4–5 lane)
2. จำนวน commit อยู่ที่ 4–16 ทุกจุดวางบนค่า `y` ของ lane ตัวเองและบน column grid เดียวกัน สอง commit ห้ามอยู่บน lane และ column เดียวกัน ดัชนี column ที่ไม่ได้ใช้ยังคงระยะห่างเท่าเดิม
3. ทุก merge commit มีเส้นเชื่อมเข้าสองเส้นพอดีจาก column ก่อนหน้าบนคนละ lane
4. การแยก branch ต้องเป็นมุมหักฉากจาก column แม่แล้วไปตาม lane ลูกทั้งเส้น การ merge ต้องเป็นมุมหักฉากจาก lane ต้นทางแล้วเข้าสู่ column ของ merge ทั้งเส้น ห้ามมี `M` ตัวที่สอง เส้นทแยงมุม หรือมุมหักเพิ่ม ห้ามมีส่วนใดวิ่งทับ lane อื่นที่ไม่ได้วาด เส้นเชื่อมสองเส้นห้ามใช้แนววิ่งร่วมกัน ห้ามวิ่งจากขวาไปซ้าย มุมหักต้องตั้งฉากเสมอ ไม่ใช่เส้นทแยงมุม
5. tag ต้องผูกกับ commit ที่มีอยู่จริง ใช้สี coral ได้ไม่เกินสอง commit โดยนับรวมค่า fill ที่กำหนดผ่าน `style` หรือสืบทอดมาจาก ancestor ด้วย
6. commit ส่วนใหญ่ไม่มีป้ายชื่อ และ lane ไม่ใช้สีรุ้ง
7. SVG ต้องใช้ accessible SVG contract และให้ wrapper เป็นตัวจัดการ horizontal scrolling

---

## 6. สิ่งที่ `verify-git-graph.py` ต้องการ

ตัวตรวจสอบจะอ่านจาก attribute ดังนั้น mark ทุกตัวต้องผูกตัวเองเข้ากับ lane, column และ (สำหรับ connector และ tag) commit ที่มันระบุชื่อ

- **Bindings.** แต่ละ commit คือ `<circle data-commit>` ที่มี `data-lane` และ `data-column` โดย merge commit จะมี `data-kind="merge"` ด้วย แต่ละ connector คือ `<path data-from data-to>` ที่มี `d` เป็นเส้นหักมุมแบบ absolute `M/H/V/L` แต่ละ tag คือ `<text data-tag data-commit>` แต่ละ lane มีเส้น rail `<line data-lane data-y>` หนึ่งเส้น และ label `<text data-lane>` หนึ่งตัว
- **Geometry.** `cy` ของทุก commit ต้องตรงกับ `data-y` ของ lane ตัวเอง และ `cx` ของทุก commit ต้องตรงกับ column ของตัวเองบนระยะห่างเดียวกัน (`col_origin + i × pitch` เพื่อไม่ให้ index ของ column ที่ไม่ได้ใช้มายืดระยะห่าง) ห้ามมี commit สองตัวอยู่บน lane และ column เดียวกัน Merge commit ต้องมี connector ขาเข้าสองเส้นพอดี โดยต้นทางต้องอยู่คนละ lane และอยู่ใน column ที่มาก่อนหน้า ปลายทางของ connector ต้องลงบน commit ที่ระบุชื่อไว้ และห้ามมีค่า `x` ใน path ที่ลดลง connector แต่ละเส้นต้องเป็นเส้นหักมุมตั้งฉากแบบ `M/H/V/L` ที่ต่อเนื่องกันเส้นเดียว — การมี moveto ตัวที่สองหรือคำสั่งที่ไม่รองรับไม่ถือเป็นการเชื่อมต่อ เส้นทางทั้งหมดของ branch connector ต้องเป็นแนวตั้งที่ column ของ parent แล้วค่อยเป็นแนวนอนบน lane ของ child ส่วนเส้นทางทั้งหมดของ merge connector ต้องเป็นแนวนอนบน lane ต้นทางแล้วค่อยเป็นแนวตั้งที่ column ของ merge ส่วนของเส้นแนวนอนต้องวางอยู่บน lane ที่กำลังวาดเท่านั้น ห้ามอยู่บน rail อื่น connector สองเส้นอาจมาบรรจบกันที่ commit ได้ แต่ห้ามใช้ส่วนของเส้นร่วมกัน connector ต้องไม่แตะจุด commit อื่นนอกจากสองจุดที่ระบุชื่อไว้ tag ต้องวางอยู่เหนือ commit ที่ระบุชื่อไว้ lane ต้องไม่ซ้อนทับกัน และ rail ของทุก lane ต้องอยู่ภายในความสูงของ `viewBox` ที่ root โดยเหลือพื้นที่สำหรับรัศมีของ commit ด้วย มี commit ที่ใช้สี accent ได้ไม่เกินสองจุด โดยอ่านจาก attribute `fill`, inline `style` หรือ ancestor ที่ใกล้ที่สุด
- **Unpositioned geometry.** พิกัดต้องเป็น attribute ดิบ การใช้ `transform`, inline `style` ที่ขยับตำแหน่ง mark หรือกฎ `<style>` ที่มี `transform` / property เชิงเรขาคณิตจะถือเป็นข้อผิดพลาด (finding) mark ที่ผูกข้อมูลไว้แต่ถูกซ่อนอยู่ (display, visibility, opacity เป็นศูนย์) ยังคงถูกนับ ดังนั้นจะไม่ผ่านแบบเงียบๆ แต่จะ fail ทันที — รวมถึงกฎ `<style>` ที่ซ่อน mark ที่ผูกไว้หรือซ่อน parent ของมันด้วย connector ที่ไม่มี stroke ที่มองเห็นได้ (`stroke="none"`, สีโปร่งใส หรือ `stroke-width="0"` ทั้งแบบ inline หรือสืบทอดมา) ก็ถือว่าถูกซ่อนและจะ fail เช่นเดียวกัน รวมถึงจุด commit ที่ไม่มีสีที่มองเห็นได้ (`fill="none"` หรือโปร่งใสและไม่มี stroke ที่มองเห็นได้)
- **Vocabulary treaty.** `data-commit` บน `<circle>` คือ contract ของหมวดนี้ ส่วน `data-value` (beeswarm), `data-q1` (box plot), `data-span` (arc diagram), `data-size` (bubble), `data-series` (slopegraph) และ `data-ranks` (bump) จะไม่ถูกนำมาผูกในที่นี่

ตัวอย่างภาพ commit สี่จุดขนาดเล็กสุดที่ผ่านการตรวจสอบ:

```html
<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="git-graph-min-title git-graph-min-desc">
  <title id="git-graph-min-title">Feature merge on main</title>
  <desc id="git-graph-min-desc">Main on top; a feature branch merges back at the coral commit.</desc>
  <rect width="100%" height="100%" fill="#f5f5f5"/>
  <line data-lane="main" data-y="240" x1="280" y1="240" x2="640" y2="240" stroke="#4f5d75"/>
  <line data-lane="feat" data-y="380" x1="400" y1="380" x2="520" y2="380" stroke="#4f5d75"/>
  <path data-from="c0" data-to="m1" d="M 280,240 H 640" fill="none" stroke="#4f5d75"/>
  <path data-from="c0" data-to="c1" d="M 280,240 V 380 H 400" fill="none" stroke="#4f5d75"/>
  <path data-from="c1" data-to="c2" d="M 400,380 H 520" fill="none" stroke="#4f5d75"/>
  <path data-from="c2" data-to="m1" d="M 520,380 H 640 V 240" fill="none" stroke="#4f5d75"/>
  <circle data-commit="c0" data-lane="main" data-column="0" cx="280" cy="240" r="8" fill="#2d3142"/>
  <circle data-commit="c1" data-lane="feat" data-column="1" cx="400" cy="380" r="8" fill="#2d3142"/>
  <circle data-commit="c2" data-lane="feat" data-column="2" cx="520" cy="380" r="8" fill="#2d3142"/>
  <circle data-commit="m1" data-lane="main" data-column="3" data-kind="merge" cx="640" cy="240" r="8" fill="#bf4520"/>
  <text data-lane="main" x="88" y="244">main</text>
  <text data-lane="feat" x="88" y="384">feat</text>
  <text data-tag="v1" data-commit="m1" x="640" y="212">v1</text>
</svg>
```

---

## 7. Anti-patterns

- การใส่ label ให้ทุก commit เพราะ grid จัดลำดับให้อยู่แล้ว การใส่ hash เพิ่มเติมจะกลายเป็น noise
- การใช้สี lane แบบสายรุ้ง ชื่อ branch ที่จุดเริ่มต้นของ rail ทำหน้าที่ระบุตัวตนอยู่แล้ว
- การให้ connector ตัดกัน, connector ที่วิ่งจากขวาไปซ้าย, connector ที่วิ่งไปตาม lane ที่ไม่ได้กำลังวาด หรือการที่ feature merge กับ release cut ใช้เส้นแนวตั้งร่วมกัน
- การวาด merge เป็นเส้นธรรมดาโดยไม่มีจุด merge commit (parent สองตัวต้องมาบรรจบกันที่จุดเดียว)
- การใช้ Timeline หรือ Swimlane สำหรับ branching model, release cut, hotfix backport หรือการเปรียบเทียบ rebase กับ merge
- การมี commit สี coral มากกว่าสองจุด หรือใช้สี coral กับทั้ง lane

## Examples

- `assets/example-git-graph.html` — ตัวอย่างโทนสว่างแบบ minimal
- `assets/example-git-graph-dark.html` — ตัวอย่างโทนมืดแบบ minimal ที่มี topology เดียวกัน
- `assets/example-git-graph-full.html` — ตัวอย่างแบบเต็มรูปแบบเชิง editorial โดยคง geometry เดิมไว้
