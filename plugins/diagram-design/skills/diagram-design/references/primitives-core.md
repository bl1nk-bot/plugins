# SVG primitives หลัก

ส่งต่อมาจาก SKILL.md §6 โดย SKILL.md จะเก็บกฎของ connector ทั้งหกข้อไว้แบบข้อละหนึ่งบรรทัด, บทบาทของลูกศร และสรุป node box แบบหนึ่งบรรทัด ไฟล์นี้เก็บ markup และคำอธิบายแบบเต็มของทุกกฎ template ที่คัดลอกมามี background rect, pattern กระดาษจุดที่คอมเมนต์ไว้ และ arrow marker ทั้งสามแบบอยู่แล้ว ดังนั้นให้โหลดไฟล์นี้เมื่อต้องการ markup ที่แม่นยำหรือ edge case ของกฎ

primitive เฉพาะประเภท (lifeline, activation bar, region) อยู่ในเอกสารอ้างอิงประเภทที่เกี่ยวข้องซึ่งลิงก์ไว้ใน SKILL.md §3

snippet ในไฟล์นี้และในเอกสารอ้างอิงทุกประเภทจะระบุชื่อสีและ font ตามบทบาท ไม่ระบุเป็นค่าตายตัว: `{ink}`, `{muted}`, `{paper}`, `{accent}`, `{link}`, `{soft}` สำหรับสี, `{ink @ 0.10}` สำหรับบทบาทที่กำหนดค่า opacity และ `{title}`, `{node-name}`, `{sublabel}`, `{eyebrow}`, `{arrow-label}`, `{callout}` สำหรับ font family ให้ resolve ค่าเหล่านี้เทียบกับ skin ที่ใช้งานอยู่ใน [`style-guide.md`](style-guide.md) ก่อนแสดงผล: `{ink @ 0.10}` จะกลายเป็นสี `ink` ในรูปแบบ `rgba(r,g,b,0.10)` และ `{sublabel}` จะกลายเป็น family stack เต็มของบทบาทนั้น ชื่อตัวพิมพ์ใหญ่ (`X`, `FILL`, `STROKE`) คือค่า geometry และค่าเฉพาะของแต่ละ node ที่คุณต้องคำนวณเอง

## Background

**ค่าเริ่มต้น: กระดาษเรียบ ไม่มี pattern จุด** ใช้ `<rect>` เดี่ยวที่เติมสีด้วย `paper` ห้ามครอบ diagram ด้วยพื้นหลัง container ชั้นที่สอง — diagram ต้องวางอยู่บนหน้าเว็บโดยตรง

```svg
<rect width="100%" height="100%" fill="{paper}"/>
```

**ทางเลือก: แบบกระดาษจุด** เมื่อ diagram สำหรับบทความขนาดยาวได้ประโยชน์จากพื้นหลังที่มีพื้นผิว (บทความ, hero diagram บนหน้าเฉพาะ) ให้เลือกใช้โดยเพิ่ม pattern `dots` และ rect ตัวที่สอง:

```svg
<defs>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="1" cy="1" r="0.9" fill="{ink @ 0.10}"/>
  </pattern>
</defs>
<rect width="100%" height="100%" fill="{paper}"/>
<rect width="100%" height="100%" fill="url(#dots)" opacity="0.6"/>
```

ห้ามใช้ pattern จุดเมื่อ diagram อยู่ในหน้าผลิตภัณฑ์, สไลด์ หรือ card — พื้นผิวจะซ้อนทับกับองค์ประกอบรอบข้างและดูรกตา

## Arrow markers (กำหนดทั้งสามแบบเสมอ)

```svg
<marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="{muted}"/>
</marker>
<marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="{accent}"/>
</marker>
<marker id="arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
  <polygon points="0 0, 8 3, 0 6" fill="{link}"/>
</marker>
```

| ลูกศร | Stroke | การใช้งาน |
|---|---|---|
| Default | `muted` | ภายใน, ทั่วไป |
| Accent | `accent` | หลัก / เน้น / หัวข้อหลัก |
| Link-blue | `link` | การเรียก HTTP/API, ระบบภายนอก |
| Dashed | `stroke-dasharray="5,4"` + สีใดก็ได้ | ทางเลือก, passive, return, async |

**วาดลูกศรก่อนกล่อง** เพื่อให้ z-order วางเส้นไว้ด้านหลัง node

geometry source gate จะไม่นับรวมรูปทรงที่อยู่ภายใน container สำหรับนิยามเท่านั้น (`defs`, `symbol`, `marker`, `pattern`, `clipPath`, `mask`) เนื่องจากรูปทรงเหล่านั้นไม่ได้วาดที่พิกัด local ของตัวเอง และจะไม่ resolve instance ของ `<use>` จึงควรตรวจสอบภาพวาดที่อ้างอิงด้วย rendered lint และการตรวจด้วยตา HTML comment ที่ไม่ทำงานและ `>` ภายใน tag attribute ที่มีเครื่องหมายคำพูดจะไม่เปลี่ยนขอบเขตการครอบครองของนิยาม โดย gate จะอ่าน SVG attribute ทั้งแบบ single- และ double-quote

## กฎบังคับสำหรับ connector

กฎทั้งหกข้อนี้ **ไม่สามารถต่อรองได้** ให้รัน pre-output checklist (SKILL.md §9) เพื่อตรวจสอบก่อนสร้าง diagram ทุกครั้ง

1. **ต้องใช้ connector มุมฉากแบบโค้งมน (orthogonal) เท่านั้น** ห้ามใช้ `<line>` แนวทแยงหรือเส้นตรงเอียงระหว่าง node ที่ไม่ได้ใช้แกน x หรือ y ร่วมกัน ทุกจุดหักมุมต้องเป็นส่วนโค้งหนึ่งในสี่ของวงกลมที่มีรัศมี `r=8` (หรือขั้นต่ำ `r=6` สำหรับ layout ที่แน่น) ดูสูตร elbow-path ใน `references/type-architecture.md` สงวนการใช้ `<line>` เส้นตรงธรรมดาไว้เฉพาะการเชื่อมต่อที่จุดปลายมีพิกัด x หรือ y เดียวกันเท่านั้น connector แนวทแยงถือว่าไม่ผ่านทันที นอกจากนี้ connector ต้องออกจากและเข้าสู่กล่องแต่ละใบในแนวตั้งฉากกับขอบที่สัมผัส ณ port บนส่วนตรงของขอบนั้น โดยห่างจากมุมอย่างน้อย 8px เส้นแนวนอนที่เริ่มจากขอบบนหรือขอบล่าง หรือเส้นแนวตั้งที่เริ่มจากขอบด้านข้าง จะวิ่งไปตามขอบด้านหลังสีพื้นของ node และดูเหมือนลูกศรที่พุ่งออกมาจากมุม จากไดเรกทอรีที่ติดตั้ง skill ไว้ คำสั่ง `python3 scripts/verify_geometry.py <file>` จะรายงาน connector แนวทแยง, เส้นที่วิ่งทับขอบ และ port ที่อยู่มุม

2. **ระยะห่างระหว่าง label กับ connector: 6–10px เสมอ** label ต้องไม่วาง *ทับ* บนลูกศรของตัวเอง — connector ต้องยังคงมองเห็นได้ วาง label ให้อยู่กึ่งกลางด้านบน (หรือด้านข้าง สำหรับเส้นแนวตั้ง) ของเส้น โดยมี**ระยะห่างขั้นต่ำ 6px** ระหว่างขอบล่างของ mask rect ของ label กับ stroke ของ connector แม้ mask rect แบบทึบจะช่วยกันไม่ให้ลูกศรทะลุขึ้นมา แต่ระยะห่างที่*มองเห็นได้*ระหว่างขอบ mask กับเส้นจะช่วยให้ผู้อ่านไล่สายตาตามเส้นเชื่อมต่อได้ หาก label มีขนาดใหญ่จนระยะ 6px ดูอึดอัด ให้ขยับเป็น 8–10px ห้ามให้ mask rect สัมผัสหรือซ้อนทับกับ stroke เด็ดขาด

3. **ห้าม connector ซ้อนทับกัน** connector สองเส้นต้องไม่ใช้แนว stroke เดียวกัน, วิ่งขนานทับกัน หรือวาดทับซ้อนกันในส่วนใดก็ตาม เมื่อลูกศรแนวตั้งฉากสองเส้นจำเป็นต้องตัดกันที่จุดเดียว ให้ใช้ primitive แบบ **bridge / hop** (ดู `references/type-architecture.md` § Crossing arrows) เมื่อลูกศรสองเส้นมีแนวโน้มจะทับกันโดยธรรมชาติ ให้ขยับเส้นทางห่างกัน ≥12px เพื่อให้ไล่สายตาตามแต่ละเส้นได้อย่างอิสระ หากพบว่าต้องวาง connector ซ้อนกัน ให้รื้อและออกแบบ layout ใหม่ — นั่นแปลว่า node สองตัวอยู่ใกล้กันเกินไป หรือ diagram มีข้อมูลแน่นเกินงบ (ให้แยกเป็น overview + detail)

4. **ใช้ขอบร่วมกัน → กระจายจุดยึด (fan the attach points)** เมื่อ connector สองเส้นขึ้นไปเข้าหรือออกที่*ขอบเดียวกัน*ของกล่อง แต่ละเส้นต้องมีจุดยึดแยกของตัวเองตามแนวนั้น — **ห้าม connector สองเส้นใช้จุดเดียวกันบนกล่อง** กระจายจุดยึดให้สม่ำเสมอตลอดแนวขอบ โดยมีระยะห่าง **≥12px** ระหว่างจุดที่อยู่ติดกัน (ขั้นต่ำ 8px สำหรับกล่องขนาดเล็กมาก) กฎการเดินเส้น:
   - สำหรับ connector N เส้นบนขอบความยาว L จุดยึดที่ `k` (1..N) จะอยู่ที่ระยะ offset `L * k / (N + 1)` จากมุมเริ่มต้นของขอบนั้น
   - เมื่อ connector กระจายออกไปหาปลายทางในด้านต่างๆ ให้เดินเส้นแต่ละเส้นแบบตั้งฉากออกจากจุดยึดของตัวเอง — ห้ามรวม stroke เข้าด้วยกันใกล้กล่อง
   - เมื่อ connector สองเส้นขนานกันไปในทิศทางเดียวกัน ให้รักษาระยะห่าง ≥12px ตลอดความยาวทั้งหมด ไม่ใช่แค่ที่จุดยึด ลูกศรแต่ละเส้นต้องสามารถไล่ตามจากต้นทางถึงปลายทางได้อย่างอิสระ

   ห้าม connector เส้นหนึ่งบดบังอีกเส้นหนึ่ง หากมองแวบเดียวแล้วแยกลูกศรสองเส้นไม่ออก แสดงว่า layout นั้นล้มเหลว

5. **connector ต้องไม่ลอดผ่านด้านหลังกล่องที่ไม่ใช่ต้นทางหรือปลายทาง — ยกเว้นเมื่อกล่องนั้นหลีกเลี่ยงไม่ได้ในเชิงเรขาคณิตบนเส้นทางตั้งฉากโดยตรง** ตามค่าเริ่มต้นให้เดินเส้นอ้อมกล่องที่ขวางอยู่ ข้อยกเว้นที่ถูกต้องเพียงอย่างเดียวคือเมื่อ node ที่พาดขวาง (เช่น footer service, แถบ layer แนวนอน) ตั้งอยู่ระหว่างต้นทางและปลายทางของ connector ในทางกายภาพบนเส้นตรงเพียงเส้นเดียวที่เชื่อมถึงกันได้ ในข้อยกเว้นนั้น:
   - stroke ต้องเป็น**เส้นประ** (เช่น `stroke-dasharray="4,3"`) เพื่อสื่อความหมายว่า "แค่ผ่าน ไม่ได้โต้ตอบ" — เป็นการบอกผู้อ่านว่ากล่องที่คั่นอยู่ไม่ใช่จุดปลายทาง
   - label ต้องวางอยู่ที่**ปลายฝั่งที่มองเห็นได้**ของ connector (โดยทั่วไปใกล้ต้นทาง) เพื่อไม่ให้ตกไปอยู่ด้านหลังกล่องที่คั่นอยู่
   - ห้ามวาง marker (หัวลูกศร) ลงบนขอบของกล่องที่คั่นอยู่ — marker ต้องไปจบที่ปลายทางที่แท้จริงเท่านั้น

   หากไม่แน่ใจ ให้เดินเส้นอ้อม ข้อยกเว้นนี้มีไว้สำหรับกรณีแคบๆ ที่การเดินเส้นอ้อมเป็นไปไม่ได้ในเชิงเรขาคณิต ไม่ใช่ทางลัดเพื่อเลี่ยงการจัด layout

6. **label mask ต้องไม่ซ้อนทับ node ที่วาดตามหลัง** ให้เปรียบเทียบขอบเขต (bounds) หลังจากนำค่า `translate()` ของ group และ element ที่รองรับมาคำนวณแล้ว ใน canvas ร่วมกันแทนที่จะใช้พิกัดเฉพาะของแต่ละ panel กฎข้อ 2 กันไม่ให้ label ทับ connector ของตัวเอง ส่วนข้อนี้กันไม่ให้ทับกล่อง เนื่องจาก node ถูกวาดหลัง label ดังนั้น mask ที่ตกลงไปใน node บางส่วนจะถูกสีพื้นของ node บังและตัวอักษรจะแสดงผลเป็นชิ้นส่วนที่เกยอยู่บนขอบ node ให้วาง label บนส่วนของ connector ที่วิ่งผ่านพื้นที่ว่างบน canvas — สำหรับ connector ที่ออกจากขอบขวาของ node นั่นหมายถึงต้องพ้นระยะ `x + width` ของ node ไปก่อนที่ mask จะเริ่ม ทั้งนี้ mask ที่อยู่*ข้างใน* node ทั้งหมดถือเป็น badge chip ซึ่งใช้ได้ และ mask ที่ซ้อนทับกับ zone container ก็ใช้ได้เช่นกัน เนื่องจาก zone ถูกวาดก่อน จากไดเรกทอรีที่ติดตั้ง skill ไว้ ให้ตรวจสอบด้วย `python3 scripts/verify_geometry.py <file>`

## Node box — รูปแบบเต็ม

```svg
<!-- 1. Opaque paper mask — prevents arrows bleeding through transparent fills -->
<rect x="X" y="Y" width="W" height="H" rx="6" fill="{paper}"/>
<!-- 2. Styled box -->
<rect x="X" y="Y" width="W" height="H" rx="6" fill="FILL" stroke="STROKE" stroke-width="1"/>
<!-- 3. Rectangular type tag (rx=2, NOT a pill) -->
<rect x="X+8" y="Y+6" width="28" height="12" rx="2" fill="transparent" stroke="STROKE@0.40" stroke-width="0.8"/>
<text x="X+22" y="Y+15" fill="STROKE@0.8" font-size="7" font-family="{eyebrow}"
      text-anchor="middle" letter-spacing="0.08em">API</text>
<!-- 4. Node name (node-name role, sans: human-readable) -->
<text x="CX" y="CY+2" fill="{ink}" font-size="12" font-weight="600"
      font-family="{node-name}" text-anchor="middle">Node Name</text>
<!-- 5. Technical sublabel (sublabel role, mono) -->
<text x="CX" y="CY+18" fill="{muted}" font-size="9"
      font-family="{sublabel}" text-anchor="middle">tech:port</text>
```

## Arrow labels — ใส่ mask และเว้น margin เสมอ

Arrow label ทุกอันต้องมี rect ทึบแสงอยู่ด้านหลัง ไม่อย่างนั้นเส้นจะทะลุขึ้นมา **และตัว label ต้องวางเหนือเส้นเชื่อมโดยมีช่องว่างที่มองเห็นได้ชัดเจน — ห้ามวางทับเส้นเด็ดขาด**

```svg
<!-- Mask sits 14px above the arrow (8px text height + 6px gap). Stroke is at ARROW_Y. -->
<rect x="MID_X-18" y="ARROW_Y-20" width="36" height="12" rx="2" fill="{paper}"/>
<text x="MID_X" y="ARROW_Y-11" fill="{soft}" font-size="8"
      font-family="{arrow-label}" text-anchor="middle" letter-spacing="0.06em">WRITE</text>
```

กฎ:

- ≤14 ตัวอักษร, ตัวพิมพ์ใหญ่ทั้งหมด, จัดกึ่งกลางที่จุดกึ่งกลางของ segment
- **บังคับเว้นระยะ 6–10px** ระหว่างขอบล่างของ mask rect กับเส้น arrow โดยเส้นเชื่อมต้องยังมองเห็นได้ — label ที่บังลูกศรของตัวเองถือว่าไม่ผ่าน (hard fail)
- ห้ามใช้ `writing-mode` แนวตั้ง
- สำหรับ segment แนวตั้ง ให้วาง label ไว้ด้านข้าง (ไม่ใช่บนเส้น) โดยเว้นระยะแนวนอน 6–10px เท่ากัน

**การแทนที่ font (Font substitution)** อย่ากะความกว้างต่อตัวอักษรเอง — ให้ใช้ budget จาก `style-guide.md` (0.60em สำหรับ sans / 0.62em สำหรับ mono ต่อตัวอักษร) ในรัน production หนึ่งเคยกำหนดขนาด mono label ไว้ที่ ~0.47em/ตัวอักษร แล้วเกิดการตัดคำ (clip) ถึงสองครั้ง; budget ที่ปรับเทียบแล้วนี้รองรับทั้ง mono font ของ skin เริ่มต้น (Geist Mono) และ mono font ที่มักถูกนำมาแทนที่ (Menlo, Courier New, Monaco ซึ่งทั้งหมด ≈0.60em) การ preview ผ่าน `rsvg`/`inkscape` ไม่สามารถดึง Google Fonts ที่ inject เข้าไปได้ ดังนั้นให้ตรวจสอบด้วย `python3 scripts/verify_geometry.py <file>` จาก directory ของ skill — สคริปต์นี้จะตรวจ mask เทียบกับ node ที่วาดทีหลัง ไม่ได้ตรวจความพอดีของข้อความ ส่วน `scripts/self_check.py` จะตรวจข้อความเทียบกับกล่องที่มองเห็นได้ แต่ไม่ได้ตรวจเทียบกับ arrow-label mask ดังนั้นการคุม budget บน mask จึงเป็นหน้าที่ของคุณ

## Legend — แถบแนวนอนด้านล่าง

**ห้ามวาง legend ไว้ในพื้นที่ diagram เด็ดขาด** ให้วางเป็นแถบแนวนอนต่อจาก node ทั้งหมด โดยมีเส้นคั่นบางๆ (hairline separator):

```svg
<line x1="30" y1="LEGEND_Y-8" x2="VIEWBOX_W-30" y2="LEGEND_Y-8"
      stroke="{ink @ 0.10}" stroke-width="0.8"/>
<text x="30" y="LEGEND_Y+8" fill="{muted}" font-size="8" font-family="{eyebrow}"
      letter-spacing="0.14em">LEGEND</text>
<!-- Items — horizontal row, ~160px apart -->
```

ขยายความสูงของ SVG `viewBox` เพิ่มขึ้น ~60px

## ข้อกำหนด Accessible SVG

SKILL.md §12 สรุป 6 ข้อนี้ไว้ข้อละบรรทัด; ส่วนนี้คือฉบับเต็ม

ทุก diagram ต้องเป็น accessible figure โดยค่าเริ่มต้น:

1. `<svg>` ต้องมี `role="img"` และ `aria-labelledby` ที่อ้างถึง `<title>` และ `<desc>` ของ diagram
2. `<title>` ต้องเป็น child ตัวแรกของ `<svg>` ก่อน `<defs>` เพราะเทคโนโลยีสิ่งอำนวยความสะดวก (assistive technology) อาจข้าม title ที่วางไว้ทีหลัง
3. ID ต้องมี prefix แยกตามแต่ละ diagram และ variant: `<slug>-title` / `<slug>-desc` โดย slug ต้องตรงกับชื่อไฟล์ (`loop`, `loop-dark`, `loop-full`) ห้ามใช้ ID เปล่าๆ อย่าง `title` / `desc` — มิฉะนั้น diagram แบบ inline สองตัวจะใช้ ID ซ้ำกัน และตัวที่สองอาจถูกอ่านออกเสียงเป็นชื่อของตัวแรก นอกจากนี้ ID ที่ใช้ตั้งชื่อทุกตัวต้องไม่ซ้ำกันทั้งเอกสาร รวมถึง element ที่ไม่ใช่ SVG ด้วย; `scripts/self_check.py` ที่ให้มาจะไม่อนุญาตให้เกิดการชนกันของ ID เหล่านี้
4. `<title>` คือชื่อสั้นๆ ของหัวข้อ — ใกล้เคียงกับ `<h1>` ของหน้า และควรยาวไม่เกิน ~60 ตัวอักษร
5. `<desc>` คือประโยคเดียวที่อธิบายว่า diagram แสดงอะไรในมุมที่ผู้อ่านต้องรู้เมื่อไม่มีภาพ ให้อธิบายเนื้อหา ไม่ใช่รูปทรงเรขาคณิต เช่น “Org chart showing a command center routing work to specialist agents and escalation owners” ไม่ใช่ “A box at the top with five boxes below it” การบรรยายทีละรูปทรงแย่กว่าการไม่มีคำอธิบายที่มีประโยชน์เสียอีก
6. SVG ที่ใช้ตกแต่งเท่านั้น เช่น specimen glyphs ใน `assets/icons.html` ให้ใส่ `aria-hidden="true"` แทน
