# การส่งออกเป็น PNG / SVG

แปลงไฟล์ HTML ของแผนภาพที่สร้างแล้วให้เป็น `.svg` และ/หรือ `.png` ที่อยู่ข้างไฟล์ต้นทาง **ใช้แบบแมนนวลเท่านั้น ห้ามรันโดยไม่ได้รับคำสั่ง**

## ทริกเกอร์

โหลดไฟล์นี้เมื่อ:

- ผู้ใช้เรียกใช้ `/diagram-design:export-diagram <html-file>` (slash command ของ plugin ที่กำหนดไว้ใน `commands/export-diagram.md` ที่ root ของ repo)
- ผู้ใช้ขอด้วยภาษาธรรมชาติให้ส่งออก บันทึก แรสเตอร์ แปลง หรือดาวน์โหลดแผนภาพในรูปแบบ `.svg` หรือ `.png` ตัวอย่างวลีที่พบบ่อย:
  - "export this as PNG"
  - "save as SVG"
  - "give me a PNG of that diagram"
  - "rasterize it"
  - "convert to png and svg"

slash command เป็นเพียงตัวห่อบาง ๆ ที่ส่งต่อมาที่นี่ ทั้งสองทางใช้ขั้นตอนเดียวกันด้านล่าง

## ขอบเขต

ทั้งสองรูปแบบส่งออก **เฉพาะตัวแผนภาพ** คือโหนด `<svg>` เท่านั้น ส่วนห่อหุ้มเชิงบรรณาธิการ (header, การ์ดสรุป, footer ในรูปแบบ `-full`) จะถูกตัดออกโดยตั้งใจ เพราะผลลัพธ์ที่ส่งออกคือตัวแผนภาพเอง ซึ่งเหมาะกับ Figma สไลด์ การ์ดโซเชียล หรือภาพในบล็อก

การส่งออกเฉพาะ SVG จะเก็บ `<title>` และ `<desc>` ดั้งเดิมไว้กับแผนภาพ โดยใช้ ID ที่มี prefix ต่อแผนภาพและต่อ variant เพื่อให้ชื่อที่เข้าถึงได้ไม่ซ้ำกันเมื่อหลาย figure อยู่ในหน้าเดียวกัน

การนำ SVG ที่ส่งออกหลายชิ้นไปวางรวมในเอกสาร host เดียวกันจำเป็นต้องมี ID ใน `<defs>` ที่มี namespace (marker, pattern, gradient, filter, clip path, mask, symbol) ขั้นตอนส่งออกจึงเพิ่ม prefix ให้ ID เหล่านั้นด้วยชื่อ slug ของไฟล์ต้นทาง และเขียน `url(#…)` / `href="#…"` ที่อ้างถึงใหม่ให้ตรงกัน เพื่อไม่ให้ figure แบบ light ที่วางคู่กับ `-dark` ใช้หัวลูกศรร่วมกันโดยไม่รู้ตัว การรับประกันชื่อที่เข้าถึงได้เพียงอย่างเดียวไม่เพียงพอ

หากผู้ใช้ขอ "screenshot ทั้งหน้ารวมการ์ด" นั่นเป็นคำขออีกแบบหนึ่ง ให้ใช้ screenshot เต็มหน้าตามปกติจากระบบปฏิบัติการหรือเบราว์เซอร์ของผู้ใช้

## ขั้นตอนส่งออก SVG

**ให้ใช้ตัวช่วยที่แพ็กมาก่อน** จากไดเรกทอรีของ skill นี้ รัน:

```
python3 scripts/export_svg.py <html-file> [<out.svg>] [--system-fonts]
```

ก่อนใช้งานครั้งแรก ติดตั้ง parser ที่ใช้ตรวจ XML อย่างปลอดภัยด้วย `python3 -m pip install -r scripts/requirements.txt` จากไดเรกทอรี skill

`--system-fonts` จะข้าม `@import` ของ Google Fonts และ `@font-face` ที่ติดมา (ขั้นที่ 5) เพื่อให้ SVG ไม่มีการร้องขอผ่านเครือข่าย ใช้เมื่อแหล่งฟอนต์ของสกินเป็น `system` (ดู [style-guide.md § Font source](style-guide.md#font-source)) CSS ของแผนภาพยังถูกคงไว้

การอ่านต้นทางหรือเขียนผลลัพธ์ล้มเหลวจะคืนค่า exit 2 พร้อมข้อความวินิจฉัย viewport ต้องมีค่า SVG จำนวนจริงสี่ค่าที่มีความกว้างและความสูงเป็นบวก viewport ที่ว่างเปล่าหรือถูกปิดใช้งานจะถูกปฏิเสธ gate ของ class-without-style ตรวจเฉพาะค่า `class` ที่ไม่ว่างจริง ส่วนความคิดเห็น ข้อความที่มองเห็น ค่า class ว่าง และ metadata แบบ `data-class` ไม่ต้องการ stylesheet การส่งออกเลือก SVG ที่ใช้งานได้จริงและนำ style block ที่ใช้งานอยู่ไปด้วย ความคิดเห็นใน HTML และ literal ใน script ไม่มีส่วนสร้างแผนภาพหรือ CSS SVG ที่เลือกจะสิ้นสุดที่แท็กปิดของตัวเอง ดังนั้น `<svg>` ของไอคอนที่ซ้อนอยู่จึงอยู่ภายในนั้น ความคิดเห็นภายใน SVG ที่เลือกจะคงอยู่ ยกเว้นว่า XML ไม่อนุญาต `--` ในความคิดเห็น และความคิดเห็นที่ลงท้ายด้วย `-` จะถูกแก้ไข: `--` แต่ละตัวกลายเป็น `- -` และ `-` ท้ายสุดจะเพิ่มช่องว่าง สคริปต์นี้เป็นแหล่งอ้างอิงหลักของการแปลงด้านล่าง (การส่งต่อ CSS, การใส่ namespace ให้ ID ใน defs, การทำให้ rgba เป็นมาตรฐาน และ gate ของ class-without-style) ให้เขียนใหม่เองเฉพาะเมื่อไม่มีตัวช่วย และต้องให้พฤติกรรมเหมือนเดิม

การอ้างอิงอักขระตัวเลขใน text และ attribute ทำตามการถอดรหัส HTML รวมถึงรูปแบบทศนิยมและเลขฐานสิบหกที่ไม่มีเซมิโคลอน และการแมป `&#128;` → `€` การอ้างอิงที่ถูก escape จะถูกถอดรหัสหนึ่งครั้ง ส่วนความคิดเห็น CDATA และเนื้อหา style/script ดิบจะไม่ถูกถอดรหัสโดยการทำให้เป็นมาตรฐานนี้ อักขระที่ XML แทนไม่ได้จะทำให้การส่งออกล้มเหลว แทนที่จะถูกลบเงียบ ๆ

### อัลกอริทึมแบบแมนนวล (สิ่งที่ตัวช่วยทำ)

1. อ่านไฟล์ HTML ต้นทาง
2. ดึง element `<svg ...>...</svg>` ระดับบนสุด **ตัวแรก** ข้ามความคิดเห็น HTML เนื้อหาใน `<script>` และ `<style>` จากนั้นนับการเปิด `<svg` และการปิด `</svg>` (การ `<svg .../>` แบบปิดในตัวไม่ได้เปิดรอบใหม่) และหยุดเมื่อตัวนับกลับเป็นศูนย์ อ่านค่า attribute ที่อยู่ในเครื่องหมายคำพูดทั้งค่า เพื่อไม่ให้ `>` หรือ `/>` ภายในค่าทำให้แท็กจบก่อนกำหนด regex แบบ non-greedy จะหยุดที่ `</svg>` ของไอคอนที่ซ้อนอยู่และตัดแผนภาพให้ขาด แผนภาพที่สร้างส่วนใหญ่มี SVG ระดับบนสุดเพียงตัวเดียว หากมีหลายตัว ตัวแรกคือแผนภาพ (ไฟล์แกลเลอรีเป็นข้อยกเว้น ดู *Edge cases*)
3. ทำให้เป็น standalone:
   - ตรวจว่าแท็กเปิดมี `xmlns="http://www.w3.org/2000/svg"` หากไม่มีให้เพิ่ม namespace ของ SVG ต้องเป็นของ element SVG รากเท่านั้น namespace ที่ element ลูกไม่ตอบโจทย์ หากมี namespace รากที่ไม่เข้ากันอย่างชัดเจน จะปฏิเสธ
   - ตรวจว่ามี `viewBox` หากไม่มี แม่แบบของ skill จะใส่เสมอ ให้เตือนผู้ใช้แทนการเดา
   - คง `role="img"`, `aria-labelledby` และ `<title>` / `<desc>` ที่เป็นลูกตัวแรกไว้ตามที่เขียนทุกประการ
   - เขียนไวยากรณ์ attribute แบบ HTML-only ให้เป็น XML: attribute ที่ไม่มีค่า (`<g data-motion-item>`) จะกลายเป็น `data-motion-item=""` และค่าที่ไม่มีเครื่องหมายคำพูดจะได้เครื่องหมายคำพูดคู่ การอ้างอิงอักขระ HTML ที่รู้จักในป้ายและ attribute จะกลายเป็นข้อความที่ปลอดภัยสำหรับ XML ที่เทียบเท่า (เช่น `&nbsp;` กลายเป็นช่องว่างที่ไม่ตัดคำ) ชื่อ legacy ของ HTML เช่น `&copy` และ `&nbsp` ก็ถอดรหัสได้โดยไม่มีเซมิโคลอน ยกเว้นภายในค่า attribute เมื่ออักขระถัดไปเป็นตัวอักษร ตัวเลข หรือ `=` ตามพฤติกรรมของเบราว์เซอร์ ถอดรหัสหนึ่งครั้งและ escape ตัวคั่นของ XML การอ้างอิงที่ escape แล้วจะยังคงเป็นแบบ escape ความคิดเห็น CDATA และเนื้อหา style/script คงไว้ตามเดิม โดย attribute ของแท็กเปิด style/script ใช้การแปลงการอ้างอิงแบบเดียวกับ attribute อื่น
   - ทำให้ความคิดเห็นเป็น XML ที่ถูกต้อง ภายใน `<!-- ... -->` ที่อยู่นอก CDATA ให้เปลี่ยน `--` ทุกตัวเป็น `- -` และเพิ่มช่องว่างหลังเนื้อความที่ลงท้ายด้วย `-` ปฏิเสธความคิดเห็นที่เบราว์เซอร์ปิดก่อน `-->` ตัวถัดไป (`<!-->`, `<!--->` หรือความคิดเห็นที่มี `--!>`) เพราะมาร์กอัปหลังจากนั้นจะกลายเป็นโค้ดที่ทำงาน และการเขียนความคิดเห็นใหม่จะซ่อนมันไว้
   - ตั้ง `id="<slug>-root"` บนแท็ก `<svg>` เปิด โดย `<slug>` คือชื่อไฟล์ต้นทางโดยไม่มีนามสกุล (เช่น `example-loop.html` → `example-loop`) หากการทำความสะอาด slug แบบ ASCII ไม่เหลืออะไร ให้ใส่เลขฐานสิบหกตัวพิมพ์เล็กของไบต์ UTF-8 ของชื่อไฟล์ระหว่าง `u-` กับ `-` ท้าย ID นี้ใช้กำหนดขอบเขต CSS ที่ส่งต่อ เพื่อไม่ให้กฎของ figure หนึ่งรั่วไปยังอีก figure เมื่อนำมาวางรวมกัน เมื่อแทนที่ ID ของ SVG root ที่มีอยู่ ให้ปรับ token ID ทั้งก้อนของ root นั้นในลำดับ CSS ที่ส่งต่อ รวมถึงรูปแบบ identifier ที่ escape ไว้ selector แบบ compound เช่น `.diagram#original` จะยังผูกกับ root โดยไม่เพิ่ม ancestor อีกชั้น ID ของ descendant และค่าใน quoted selector ไม่เปลี่ยน จุดที่ไม่ได้ escape เป็นของ class selector ไม่ใช่ส่วนหนึ่งของ ID token
4. **ส่งต่อ CSS ของหน้าเข้าไปใน SVG** แผนภาพที่ใช้ class จัดรูปแบบ (กลุ่ม loop, process, medallion, data-flow และอื่น ๆ) ประกาศ fill และตัวอักษรไว้ใน `<style>` block ของหน้า เช่น `.station`, `.hub`, `.node-name` หากดึง `<svg>` เปล่า ๆ ออกมาโดยไม่มีกฎเหล่านั้น จะได้กล่องสีดำ คัดลอกกฎของแผนภาพจากหน้าไปไว้ใน `<style>` ภายใน `<defs>` แล้ว:
   - ถอด CDATA ออกจากข้อความ stylesheet ของ SVG ก่อนแยกกฎ จากนั้นลบ CSS comment จริง เพื่อไม่ให้ตัวคั่นของ XML หรือความคิดเห็นกลายเป็นส่วนหนึ่งของ selector รักษาข้อความที่หน้าตาเหมือนความคิดเห็นไว้ภายในสตริงที่มีเครื่องหมายคำพูดและ escape: `[data-label="net/*retained*/revenue"]` ต้องยังจับคู่กับค่า attribute เดิมได้ เนื้อหา CDATA คงเป็นข้อความดิบ ไม่ถอดรหัสเป็น XML แล้วจึง escape ในสำเนาที่ส่งต่อด้านล่าง stylesheet ที่ฝังดั้งเดิมยังคงอยู่ใน SVG ข้อความที่หน้าตาเหมือน CDATA ใน stylesheet ของ HTML ยังคงเป็นข้อความตามตัวอักษร รวมถึงภายใน element `foreignObject`, `desc` หรือ `title` ของ SVG `<svg>` ที่ซ้อนอยู่ภายใน HTML จะกลับไปใช้การจัดการ stylesheet แบบ SVG
   - คงกฎของแผนภาพไว้ภายใต้เงื่อนไข `@media` เดิม รวมถึงเงื่อนไขที่ซ้อนกัน สีที่มีเฉพาะตอนพิมพ์ต้องไม่กลายเป็นสีตอนแสดงบนจอ ตัว body ของ keyframe คงสมบูรณ์ ชื่อ identifier ทั่วไป (รวมที่อยู่ในเครื่องหมายคำพูด) และ binding `animation` หรือ `animation-name` ทั้งใน stylesheet และ inline ที่ตรงกันจะถูกเติม prefix ด้วย ID ของ SVG root เพื่อไม่ให้ figure ที่วางรวมกันใช้ชื่อ animation ร่วมกัน การอ้างอิงอักขระใน inline style ถอดรหัสหนึ่งครั้งก่อนตรวจชื่อ CSS และ escape หนึ่งครั้งเมื่อเขียนเป็น XML คอมเมนต์ในการประกาศยังคงอยู่ ค่าของ custom property ที่อยู่ในวงเล็บ `{ … }` เป็นข้อมูล token และคงเป็นข้อความตามตัวอักษร รวมถึงข้อความ `animation` ที่อยู่ข้างใน ตัวแปรระยะเวลาที่ผูกกับชื่อ animation แบบ literal ยังรองรับ ชื่อที่ escape หรือซับซ้อน ชื่อ animation ที่เป็นตัวแปรแต่แก้ไม่ได้ ชื่อ keyword ของ shorthand ที่กำกวม stylesheet ของ animation ที่อยู่ใน SVG เอง และการประกาศ animation ในกฎธรรมดาที่ซ้อนอยู่และผูกกับ keyframe ที่ถูกเปลี่ยนชื่อ จะถูกปฏิเสธอย่างชัดเจน ไม่ถูกเปลี่ยนเป้าหมายเงียบ ๆ กรณี animation ที่ไม่รองรับเหล่านี้คืนค่า exit 2 และไม่เขียนไฟล์ SVG at-rule แบบบล็อกที่มีกฎธรรมดา เช่น `@layer` และ `@container` ยังคงการจัดกลุ่มและการระบายสีที่กำหนดขอบเขตไว้ บล็อกที่มีแต่การประกาศและไม่รองรับจะถูกตัดออกพร้อมคำเตือน เครื่องหมายปีกกาปิดที่หลงเหลือระหว่างกฎจะถูกข้าม ตามการกู้คืนของ browser CSS
   - เขียน custom property ใน `:root { … }` ใหม่ให้อยู่บน `#<slug>-root` เพื่อให้ figure มี token ของตัวเอง
   - selector ที่เริ่มจาก element `<svg>` ให้เปลี่ยนเป็น root แทน: `svg .zone` กลายเป็น `#<slug>-root .zone` และ `svg text` กลายเป็น `#<slug>-root text` element ที่ส่งออกเป็นตัว `<svg>` เอง ดังนั้น `#<slug>-root svg .zone` จะไม่ตรงกับอะไรเลย
   - แยก selector list เฉพาะที่เครื่องหมายจุลภาคระดับบนสุด รักษาค่า attribute ที่มีเครื่องหมายคำพูดและ escape อาร์กิวเมนต์ของฟังก์ชัน และช่องว่างที่มีความหมาย ขณะกำหนดขอบเขต
   - เติม prefix `#<slug>-root ` ให้ selector ที่เหลือทุกตัวที่คงไว้ (เช่น `.station` → `#example-loop-root .station`)
   - **ตัด** ส่วนประกอบของหน้า: `*`, `html`, `body`, `main`, `h1`/`h2`/`h3`, `p`, `.frame`, `.eyebrow`, `.summary`, `.card(s)`, `.footer`, `.header` และกฎเลย์เอาต์ `svg { min-width: … }` แบบเปล่า ๆ มีเพียง selector `svg` เปล่า ๆ เท่านั้นที่เป็นเลย์เอาต์ ส่วน `svg .zone` และ `svg text` เป็นกฎของแผนภาพ (ดูด้านบน) และต้องไม่ถูกตัดตามแฟรกเมนต์
   - ส่งต่อ `color` และ `font-family` จากกฎ `body` ที่ถูกตัดไปยัง `#<slug>-root` เนื้อหาของ SVG สืบทอดทั้งสองค่า: `stroke="currentColor"` อ่านค่า `color` และข้อความที่ไม่มีกฎฟอนต์ของตัวเองจะอ่าน `font-family`
   - **escape XML** ข้อความ CSS ที่ส่งต่อ (`&` → `&amp;`, `<` → `&lt;`) ก่อนแทรกเข้าไปใน SVG เนื้อหากฎอาจมีอักขระที่ XML ไวต่อการตีความ (เช่น `content: "R&D"`) และ `&` เปล่า ๆ จะทำให้ไฟล์ standalone parse ไม่ได้
5. แทรก `@import` ของ Google Fonts เพื่อให้ SVG แสดงตัวอักษรได้ถูกต้องในเบราว์เซอร์ **escape ตัวคั่น `&` เป็น `&amp;`** เพราะไฟล์ `.svg` standalone ถูก parse เป็น XML แบบเคร่งครัด ซึ่ง `&` เปล่า ๆ จะเริ่ม entity reference และทำให้ไฟล์ทั้งหมด parse ไม่ได้ (อย่าคัดลอก URL ดิบจาก `<link href>` ของ HTML เพราะรูปแบบ `&` นั้นใช้ได้เฉพาะใน HTML) รวมเข้ากับ `<style>` ใน `<defs>` เดียวกับกฎที่ส่งต่อ (อย่าเพิ่ม `<defs>` ที่สอง) หากจำเป็นต้องสร้าง `<defs>` ใหม่ ให้แทรกหลัง `<title>` และ `<desc>` นำหน้าที่มีอยู่ เพื่อรักษาข้อกำหนดชื่อที่เข้าถึงได้ซึ่งต้องเป็นลูกตัวแรก
     ```svg
     <defs>
       <style>@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&amp;family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@400;500;600&amp;family=Noto+Serif:ital@0;1&amp;family=Noto+Sans+KR:wght@400;500;600&amp;family=Noto+Serif+KR:wght@400&amp;family=Noto+Sans+TC:wght@400;500;600&amp;family=Noto+Serif+TC:wght@400&amp;display=swap');
       /* …scoped diagram rules… */
       </style>
       <!-- existing markers / patterns stay here -->
     </defs>
     ```
6. **ใส่ namespace ให้ ID ใน `<defs>`** เติม prefix `<slug>-` ให้ ID ทุกตัวที่อ้างอิงได้ ได้แก่ `marker`, `pattern`, `linearGradient`, `radialGradient`, `filter`, `clipPath`, `mask`, `symbol` และกราฟิกที่นำกลับมาใช้ (`g`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, `image`, `use`) และเขียนการอ้างอิง `url(#…)` และ `href="#…"` / `xlink:href="#…"` ที่ตรงกันใหม่ เปรียบเทียบค่า ID และ fragment หลังถอดรหัสการอ้างอิงอักขระ XML เพื่อให้การอ้างอิงแบบชื่อและแบบตัวเลขที่เทียบเท่ากันยังเชื่อมกันอยู่ สำหรับรูปแบบ URL ของ CSS ในเครื่องที่รู้จัก (`url(...)` แบบตรงตัว ไม่สนตัวพิมพ์) ใน attribute ของ paint/reference, inline style และ stylesheet ให้ถอดรหัส hex escape ก่อนเปรียบเทียบตัวตนของ fragment และคงรูปการ escape เดิมไว้เมื่อเติม prefix เช่น `url(#\70 aint)` ต้องยังเชื่อมกับ definition `paint` ที่มี namespace แล้ว ข้อความที่หน้าตาเหมือน URL ใน metadata และเนื้อหาของสตริง CSS ในเครื่องหมายคำพูดยังคงเป็นข้อความตามตัวอักษร เขียน ID selector ในกฎ style ที่ฝังใหม่ แต่ปล่อยสีในการประกาศและ ID ที่ไม่เกี่ยวข้องไว้ตามเดิม รักษาเครื่องหมายคำพูดรอบ URL และจับคู่ fragment ID แบบคำนึงถึงตัวพิมพ์เล็กใหญ่ (คำ `url` ของ CSS ไม่สนตัวพิมพ์) เขียนใหม่โดย **ยาวที่สุดก่อน** เพื่อไม่ให้ `arrow-accent` ถูกตัดโดยกฎ `arrow` ที่สั้นกว่า URL ในเครื่องที่อยู่ในเครื่องหมายคำพูด (`url("#arrow")`, `url('#arrow')` รวมถึงเครื่องหมายคำพูดที่ escape ใน attribute) ใช้การเขียนแบบเดียวกับ URL ที่ไม่มีเครื่องหมายคำพูด fragment ID ที่ไม่เกี่ยวข้องและ URL ที่ไม่ใช่ในเครื่องคงไว้ตามเดิม ตัวอย่าง: `id="arrow"` ใน `example-loop.html` กลายเป็น `id="example-loop-arrow"` พร้อม `marker-end="url(#example-loop-arrow)"`
7. ทำให้สีเป็นมาตรฐานสำหรับผู้ใช้ SVG 1.1 แบบเคร่งครัด โทเคนของระบบการออกแบบนี้เขียนเป็น `rgba(...)` (ดู `style-guide.md`) และแสดงผลถูกต้องทุกที่ที่อ่านสีเป็น CSS เช่น เบราว์เซอร์ Figma และ Illustrator แต่ตัวนำเข้า SVG ของ PowerPoint ไม่รองรับ มันไม่รู้จัก `rgba(...)` และ `transparent` และจะระบายเป็น **สีดำทึบ** ทำให้สีอ่อนจาง ๆ กลายเป็นบล็อกทึบที่บังป้ายข้างใน จึงทำให้เป็นมาตรฐานเฉพาะ presentation paint ที่รักษาค่าอัลฟาได้ โดยรวมอัลฟาของ presentation opacity ในเครื่อง แต่คง RGBA ไว้เมื่อ opacity ของ CSS หรือที่สืบทอดมา หรือการ override paint บน element หรือลูกของมัน ทำให้การแยกไม่ปลอดภัย กฎ CSS ง่าย ๆ ที่ไม่เกี่ยวข้องไม่ขัดขวางการทำให้เป็นมาตรฐาน ใช้สูตรเต็มนี้ก่อนเขียนไฟล์:

   ```python
   import re
   import math
   import html as html_entities
   from defusedxml import ElementTree as DefusedET
   from defusedxml.common import DefusedXmlException
   from typing import Callable


   CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)


   XML_OPAQUE_OPEN_RE = re.compile(r"<!--|<!\[CDATA\[")


   START_TAG_RE = re.compile(
       r"<([A-Za-z][\w:.-]*)"
       r"((?:\s+[^\s\"'<>/=]+(?:\s*=\s*(?:\"[^\"]*\"|'[^']*'|[^\s\"'=<>`]+))?)*)"
       r"(\s*/?)>"
   )


   TAG_ATTR_RE = re.compile(
       r"(\s+)([^\s\"'<>/=]+)(?:(\s*=\s*)(\"[^\"]*\"|'[^']*'|[^\s\"'=<>`]+))?"
   )


   STYLE_BLOCK_RE = re.compile(r"<style\b[^>]*>(.*?)</style\s*>", re.IGNORECASE | re.DOTALL)


   CSS_RULE_ATOM = r'''(?:/\*(?:[^*]|\*(?!/))*\*/|\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|/(?!\*)|[^{}"'\\/])'''


   RULE_RE = re.compile(rf"({CSS_RULE_ATOM}+)\{{({CSS_RULE_ATOM}*)\}}", re.DOTALL)


   RGBA_ATTR_RE = re.compile(
       r'(fill|stroke)="rgba\(\s*([+-]?\d+)\s*,\s*([+-]?\d+)\s*,\s*([+-]?\d+)\s*,\s*([+-]?\d*\.?\d+)\s*\)"'
   )


   def _rewrite_start_tags(svg: str, transform: Callable[[re.Match[str]], str]) -> str:
       """Transform actual start tags, preserving comments and CDATA sections."""
       out: list[str] = []
       pos = 0
       while True:
           opener = XML_OPAQUE_OPEN_RE.search(svg, pos)
           text_end = opener.start() if opener else len(svg)
           out.append(START_TAG_RE.sub(transform, svg[pos:text_end]))
           if opener is None:
               break
           closer = "-->" if opener.group(0) == "<!--" else "]]>"
           close_at = svg.find(closer, opener.end())
           stop = len(svg) if close_at == -1 else close_at + len(closer)
           out.append(svg[opener.start() : stop])
           pos = stop
           if close_at == -1:
               break
       return "".join(out)


   def _decoded_css_property_text(style: str) -> str:
       """Read opacity spellings conservatively without changing carried CSS."""
       style = CSS_COMMENT_RE.sub("", html_entities.unescape(style))

       def escape(match: re.Match[str]) -> str:
           hexadecimal, literal = match.groups()
           if hexadecimal is not None:
               value = int(hexadecimal, 16)
               return chr(value) if 0 < value <= 0x10FFFF and not 0xD800 <= value <= 0xDFFF else "\ufffd"
           return "" if literal in "\r\n\f" else literal

       return re.sub(r"\\(?:([0-9a-fA-F]{1,6})(?:\r\n|[ \t\r\n\f])?|([\s\S]))", escape, style)


   def _css_paint_may_target_descendants(selector: str, children: list[ET.Element]) -> bool:
       """Exclude provably unrelated simple selectors; preserve unknown CSS cascades."""
       for branch in selector.split(","):
           terminal = re.split(r"[\s>+~]+", branch.strip())[-1]
           # Unsupported selectors remain conservative, including escaped names,
           # attribute selectors and pseudo-classes that can affect descendant paint.
           if not re.fullmatch(r"(?:[A-Za-z][\w-]*|\*)?(?:[.#][\w-]+)*", terminal) or not terminal:
               return True
           tag = re.match(r"^[A-Za-z][\w-]*", terminal)
           classes = re.findall(r"\.([\w-]+)", terminal)
           ids = re.findall(r"#([\w-]+)", terminal)
           for child in children:
               if tag and child.tag.rsplit("}", 1)[-1] != tag.group(0):
                   continue
               if all(name in child.get("class", "").split() for name in classes) and all(
                   name == child.get("id") for name in ids
               ):
                   return True
       return False


   def normalize_rgba_presentation_attrs(svg: str) -> str:
       """Split rgba paint and combine its alpha with existing presentation opacity."""

       # A parent's paint and opacity may be inherited independently. Converting
       # its color alpha into opacity would also change children overriding paint.
       try:
           elements = list(DefusedET.fromstring(svg).iter())
           descendants = {
               index: list(element.iter())[1:]
               for index, element in enumerate(elements) if len(element)
           }
       except (DefusedXmlException, DefusedET.ParseError):
           return svg  # The existing final XML validator supplies the public error.
       opacity_counts = {"fill-opacity": 0, "stroke-opacity": 0}
       styles = list(STYLE_BLOCK_RE.findall(svg))

       def collect_opacity_context(match: re.Match[str]) -> str:
           for attr in TAG_ATTR_RE.finditer(match.group(2)):
               key, value = attr.group(2), attr.group(4)
               if key in opacity_counts:
                   opacity_counts[key] += 1
               elif key == "style" and value is not None:
                   styles.append(value[1:-1])
           return match.group(0)

       _rewrite_start_tags(svg, collect_opacity_context)
       css_opacity = {
           key for key in opacity_counts
           if any(re.search(rf"(?:^|[;{{])\s*{key}\s*:", _decoded_css_property_text(style), re.IGNORECASE)
                  for style in styles)
       }

       position = 0

       def normalize_tag(match: re.Match[str]) -> str:
           nonlocal position
           children = descendants.get(position, [])
           element = elements[position]
           position += 1
           name, attrs, end = match.groups()
           values = {
               attr.group(2): attr.group(4)[1:-1]
               for attr in TAG_ATTR_RE.finditer(attrs)
               if attr.group(4) is not None
           }
           updates: dict[str, str] = {}
           additions: list[str] = []
           for prop in ("fill", "stroke"):
               value = values.get(prop, "")
               if value == "transparent":
                   updates[prop] = "none"
                   continue
               rgba = RGBA_ATTR_RE.fullmatch(f'{prop}="{value}"')
               if rgba is None:
                   continue
               _, r, g, b, alpha = rgba.groups()
               opacity_name = f"{prop}-opacity"
               # Presentation opacity may be overridden by CSS or inherited from
               # another element. Preserve the color alpha when that cascade is
               # unresolved instead of replacing it with opaque RGB.
               # Converting a parent is safe when descendants inherit its paint.
               # Preserve alpha if a descendant overrides that paint, including
               # a conservatively detected stylesheet or inline declaration.
               inline_paint = re.search(
                   rf"(?:^|[;{{])\s*{prop}\s*:",
                   _decoded_css_property_text(element.get("style", "")), re.I,
               )
               descendant_paint = any(
                   prop in child.attrib
                   or re.search(rf"(?:^|[;{{])\s*{prop}\s*:",
                                _decoded_css_property_text(child.get("style", "")), re.I)
                   for child in children
               )
               stylesheet_paint = any(
                   re.search(rf"(?:^|[;{{])\s*{prop}\s*:", _decoded_css_property_text(rule.group(2)), re.I)
                   and _css_paint_may_target_descendants(rule.group(1), [element] + children)
                   for style in STYLE_BLOCK_RE.findall(svg)
                   for rule in RULE_RE.finditer(CSS_COMMENT_RE.sub("", style))
               )
               if inline_paint or descendant_paint or stylesheet_paint or opacity_name in css_opacity or opacity_counts[opacity_name] > int(opacity_name in values):
                   continue
               opacity = alpha if 0 <= float(alpha) <= 1 else "0" if float(alpha) < 0 else "1"
               if opacity_name in values:
                   try:
                       original = values[opacity_name].strip()
                       amount = float(original.rstrip("%")) / (100 if original.endswith("%") else 1)
                   except ValueError:
                       continue  # Keep paint intact when the opacity cannot be resolved here.
                   if not math.isfinite(amount):
                       continue
                   opacity = format(min(1, max(0, amount)) * max(0, min(1, float(alpha))), ".12g")
                   updates[opacity_name] = opacity
               else:
                   additions.append(f' {opacity_name}="{opacity}"')
               updates[prop] = "#{:02x}{:02x}{:02x}".format(*(max(0, min(255, int(c))) for c in (r, g, b)))

           def replace_attr(attr: re.Match[str]) -> str:
               space, key, _equals, _value = attr.groups()
               return f'{space}{key}="{updates[key]}"' if key in updates else attr.group(0)

           return f"<{name}{TAG_ATTR_RE.sub(replace_attr, attrs)}{''.join(additions)}{end}>"

       return _rewrite_start_tags(svg, normalize_tag)


   svg = normalize_rgba_presentation_attrs(svg)
   ```

   ค่าช่องสีและอัลฟาถูกจำกัดให้อยู่ในช่วง CSS คือ 0–255 และ 0–1 เพื่อให้ค่า rgba ที่เกินช่วงยังคงสี paint ของเบราว์เซอร์เมื่อแปลง `\s*` รอบแต่ละช่องรองรับ `rgba(45, 49, 66, 0.03)` ที่มีช่องว่าง รวมถึง `rgba(45,49,66,0.03)` แบบกระชับที่แม่แบบใช้ตามปกติ `\d*\.?\d+` รับค่าอัลฟาทั้งที่มีและไม่มีเลขศูนย์นำหน้า (ทั้ง `0.03` และ `.03` ปรากฏในโทเคนที่ส่งมาพร้อมระบบ) การจับคู่จำกัดอยู่ที่ attribute presentation `fill="..."` / `stroke="..."` แผนภาพที่ใช้ class จัดรูปแบบอาจยังมี `rgba(...)` อยู่ภายใน `<style>` block ผ่าน custom property (เช่น `--accent-tint`) รูปแบบนั้นถูกต้องในเบราว์เซอร์และใน Figma/Illustrator และอยู่นอกขอบเขตของการผ่านนี้ที่ทำกับ presentation attribute (palette ที่ onboard แล้วของแบรนด์ใน `style-guide.md` ในหลักการอาจเพิ่มรูปแบบที่สามเช่น `hsl()` แต่ปัจจุบันไม่มีโทเคนที่ส่งมาตัวใดใช้ จึงยังไม่รองรับ หากมีการเพิ่มในอนาคต ให้ขยาย regex)
8. **ประตูตรวจสอบ:** หาก SVG ที่ส่งออกยังมี `class=` แต่ไม่มีกฎ CSS ของแผนภาพ ให้หยุดและแก้ขั้นตอนส่งต่อ CSS เพราะส่วนนั้นจะแสดงเป็นกล่องดำ `<style>` ที่มีเฉพาะฟอนต์ (`@import` ของ Google Fonts โดยไม่มีกฎ) **ไม่** ผ่านประตูนี้
9. เติม `<?xml version="1.0" encoding="UTF-8"?>\n` ไว้ด้านหน้า เพื่อให้ไฟล์เป็น XML ที่ถูกรูปแบบ
10. เขียนเป็น `<basename>.svg` ข้างไฟล์ต้นทาง (เช่น `example-architecture.html` → `example-architecture.svg`) หากผู้ใช้ระบุพาธผลลัพธ์ ให้ใช้พาธนั้น

### ข้อควรทราบที่ต้องแจ้งผู้ใช้

เครื่องมือที่ไม่ดึงฟอนต์จากระยะไกลตอนนำเข้า (Illustrator แบบออฟไลน์ เส้นทางนำเข้าบางแบบของ Figma ตัวดู SVG รุ่นเก่า) จะใช้ฟอนต์สำรองแทน SVG จะแสดงผลถูกต้องในเบราว์เซอร์ปัจจุบันทุกตัว หากต้องการความแม่นยำของพิกเซลที่พกพาได้ ให้แนะนำการส่งออก PNG

## ขั้นตอนส่งออก PNG

แสดงผล **HTML ต้นฉบับ** (ไม่ใช่ SVG ที่สกัดออกมา) แล้ว screenshot เฉพาะกรอบ bounding box ของ element `<svg>` วิธีนี้ทำให้การโหลดฟอนต์เชื่อถือได้ (ผูกไว้ในไฟล์ต้นทางอยู่แล้ว) และยังคงกฎ "เฉพาะแผนภาพ" PNG จะมี **พื้นหลังโปร่งใสเสมอ** (`omit_background=True`) เพื่อให้วางบนสไลด์หรือเอกสารสีใดก็ได้โดยไม่มีขอบสีขาว สำหรับ HTML ที่เปิดการเคลื่อนไหว ให้เติม `?motion=static` รอ `document.fonts.ready` และยืนยันว่า motion root มี `data-frame="static"` ก่อนจับภาพ ห้ามส่งออกที่ดีเลย์ตามเวลานาฬิกาตามอำเภอใจ

### การตรวจจับ

ก่อนรันอะไร ให้ยืนยันว่า Playwright ถูกติดตั้งใน Python interpreter ที่จะใช้ส่งออก ลอง:

```
python3 -c "import playwright"
```

หากล้มเหลว ให้ลอง `python -c "import playwright"` (คำสั่งที่พบบ่อยบน Windows) ใช้ interpreter ที่ผ่านการ import สำหรับคำสั่งแรสเตอร์ด้านล่าง หากการ import ล้มเหลวทั้งคู่ ให้แสดงคำแนะนำต่อไปนี้แก่ผู้ใช้ตามตัวอักษร แล้วหยุด:

> Playwright ไม่พร้อมใช้งาน การส่งออก PNG ต้องใช้การติดตั้ง Playwright ที่ได้รับการอนุมัติและเบราว์เซอร์ที่เข้ากันได้ ซึ่งโฮสต์ต้องจัดเตรียมให้ skill ไม่ติดตั้ง runtime dependency ให้อัตโนมัติ
> เมื่อจัดเตรียมแล้ว ให้สั่งส่งออกอีกครั้ง

ห้ามติดตั้งอัตโนมัติ ผู้ใช้ขอฟีเจอร์เดียว ไม่ได้ขอการเปลี่ยนแปลงระบบ

### แรสเตอร์

คงโฟลเดอร์โปรเจกต์ของผู้ใช้ไว้เป็น working directory เพื่อให้พาธอินพุตและเอาต์พุตแบบสัมพัทธ์ยัง resolve ที่นั่น เรียกตัวแรสเตอร์ที่แพ็กมาด้วยพาธแบบ absolute ภายใต้ไดเรกทอรี skill ที่ resolve แล้ว ด้วย interpreter ที่ผ่านการตรวจจับ: `python3 <skill-dir>/scripts/export_png.py <src.html> <out.png> [scale]` หรือ `python <skill-dir>/scripts/export_png.py <src.html> <out.png> [scale]`

หากการรอ `networkidle` หมดเวลา (ฟอนต์หรือ stylesheet ค้างอยู่หลัง proxy) ตัวช่วยจะยกเลิกการโหลดที่ค้างด้วย `window.stop()` และจับภาพด้วยตัวอักษรสำรอง พร้อมพิมพ์คำเตือนไปยัง stderr ให้ส่งคำเตือนนั้นต่อให้ผู้ใช้ ข้อผิดพลาดอื่นจะถูกส่งต่อและทำให้การส่งออกล้มเหลวตามปกติ ตัวช่วยร้องขอเฟรม motion แบบ static ที่สมบูรณ์ รอความพร้อมของฟอนต์ และปฏิเสธ motion root ที่ยังไม่ถึง `data-frame="static"` แผนภาพธรรมดาที่ไม่มีสคริปต์ไม่ต้องมี motion root

ค่าเริ่มต้น `device_scale_factor=2` เพื่อให้ผลลัพธ์คมชัด ยอมรับ `1` สำหรับไฟล์ขนาดเล็ก หรือ `3` สำหรับงานพิมพ์/จอ retina ส่งเป็น CLI arg ตัวที่สาม ค่าเศษส่วนเช่น `1.25` ก็รับได้ภายในช่วง 1–4 ที่กำหนด เพื่อให้ได้ขนาดพิกเซลที่แน่นอน

การ release overflow ของตัวช่วยสำคัญกับ preset ที่กว้าง `min-width` เท่ากับความกว้าง viewBox (ดู [`output-spec.md`](output-spec.md)) ดังนั้น SVG แบบ `doc-wide` หรือ `slide-16x9` จะกว้าง 1280px ภายในกรอบ 1200px และ scroller `.diagram-container` จะตัด 80px สุดท้ายบนหน้าจอ การ screenshot ครอบคลุมกล่องของ SVG แต่ไม่ครอบคลุมส่วนที่ ancestor ตัดไป ดังนั้นถ้าไม่มีการ release PNG จะออกมาขนาดเต็มแต่ขอบขวาว่าง นี่คือส่วนฝั่งหน้าจอของกฎ `@media print` ใน template

### การตั้งชื่อผลลัพธ์

`example-architecture.html` → `example-architecture.png` เขียนไว้ข้างไฟล์ต้นทาง เคารพพาธที่ผู้ใช้ระบุชัดเจน ตัวแรสเตอร์แปลงพาธ absolute ของต้นทางเป็น file URI ดังนั้นอักขระ `#` และ `%` ที่เป็นตัวอักษรในชื่อไฟล์ยังคงเป็นส่วนหนึ่งของชื่อไฟล์

## ขั้นตอนส่งออก PDF

แสดงผล HTML ต้นฉบับด้วย Playwright Chromium เป็นไฟล์ `.pdf` เวกเตอร์หน้าเดียว เพื่อให้ตัวอักษรเลือกคัดลอกได้และเส้นคมชัดทุกระดับการซูม ใช้กฎการตรวจจับ Playwright เดียวกับข้างบน และห้ามติดตั้ง Playwright อัตโนมัติ

เรียกตัวช่วยที่แพ็กมาด้วยพาธ absolute ภายใต้ไดเรกทอรี skill ที่ resolve แล้ว:

```
python3 <skill-dir>/scripts/export_pdf.py <src.html> [<out.pdf>] [--page-size a4|a3|letter] [--full-page]
```

- **ค่าเริ่มต้น (ขอบเขต viewBox ที่แน่นอน เฉพาะแผนภาพ):** ร้องขอ `?motion=static` รอ `document.fonts.ready` (ใช้ timeout `networkidle` 15 วินาทีและคำเตือน fallback ของ webfont ที่ค้างด้วย `window.stop()` เหมือน `export_png.py`) ตรวจว่า `[data-motion-root]` เป็น `data-frame="static"` คงสีของ screen media ไว้ด้วย `print_background=True` เพื่อให้สกินมืดยังคงสีของตัวเอง แยก `<svg>` ระดับบนสุดตัวแรกที่ 1 CSS px ต่อหนึ่งหน่วย viewBox และเขียนเป็น PDF เวกเตอร์หน้าเดียวที่ไม่มีขอบ
- **`--page-size a4|a3|letter`:** สลับเป็น print media และจัดแผนภาพให้พอดีกับกระดาษ A4, A3 หรือ US Letter แนวนอน โดยมีขอบ 10 มม.
- **`--full-page`:** คง header เชิงบรรณาธิการ การ์ดสรุป และ footer จากรูปแบบ `-full` ไว้ แต่ตัดตัวควบคุมการเคลื่อนไหวและ overlay ตกแต่งออก เมื่อใช้ `--page-size` เลย์เอาต์ทั้งหมดจะถูกย่อให้พอดีกับกระดาษแผ่นเดียวกัน จึงยังพิมพ์ได้หนึ่งหน้า
- **การปฏิเสธ (exit 2):** ปฏิเสธไฟล์ที่ไม่มีอยู่ แกลเลอรี `assets/index.html` ไฟล์ที่ไม่มี `<svg>` และ `<svg>` ระดับรากที่ไม่มี `viewBox` ที่เป็นจำนวนจริงและไม่เป็นศูนย์
- **ค่าเริ่มต้นและการไม่ใช้ร่วมกัน:** `/diagram-design:export-diagram` ที่ไม่มีแฟล็กรูปแบบยังส่งออก `.svg` + `.png` เท่านั้น ส่ง `--pdf` เพื่อเพิ่ม `.pdf` หรือ `--pdf-only` เพื่อส่งออกเฉพาะ `.pdf` (`--svg-only`, `--png-only` และ `--pdf-only` ใช้ร่วมกันไม่ได้)

## การกำหนดขนาดผลลัพธ์

ขนาดพิกเซลของ PNG คือ `viewBox` ของ SVG × `device_scale_factor` แรสเตอร์ไรเซอร์กำหนด viewport ของการจับภาพจากขนาด viewBox ที่เป็นจำนวนจริงและไม่เป็นศูนย์ เพื่อไม่ให้ CSS ของหน้าขยายหรือย่อผลลัพธ์ที่สัญญาไว้ ดังนั้นการตัดสินใจเรื่องขนาดถูกทำไปแล้วตอนวาดแผนภาพ ดู [`output-spec.md` §2](output-spec.md) สำหรับ preset การส่งออกเลือกเพียงตัวคูณเท่านั้น

| ปลายทาง | Scale | ผลลัพธ์จาก `viewBox` 1280×720 |
|---|---|---|
| เอกสาร README, wiki | 2 | 2560×1440 |
| สไลด์ (ฉายจอ) | 2 | 2560×1440 |
| งานพิมพ์ / handout PDF | 3 | 3840×2160 |
| thumbnail ในบรรทัด, อีเมล | 1 | 1280×720 |

### การได้ขนาดพิกเซลที่แน่นอน

เมื่อผู้ใช้ต้องการขนาดเฉพาะ (การ์ด OG ขนาด 1200×630 พอดี หรือภาพสไลด์ 1920×1080) ให้คำนวณตัวคูณแทนการเดา Playwright รับค่าเศษส่วนได้:

```
scale = target_width / viewBox_width
```

`viewBox` กว้าง 960 ที่เป้าหมาย 1200px ได้ `scale=1.25` มีสองกฎ:

- **ห้ามย่อต่ำกว่า 1** เพื่อให้ได้เป้าหมายเล็ก เพราะจะทำให้ตัวอักษรเบลอ ให้วาดใหม่ด้วย preset ที่เล็กลงแทน
- **ห้ามขยายเกิน 4** เพราะเกินจุดนั้นคือการขยายเลย์เอาต์ที่ออกแบบมาให้ canvas เล็กกว่า ให้วาดใหม่ด้วย `slide-16x9` หรือ preset สำหรับการพิมพ์

หากอัตราส่วนเป้าหมายไม่ตรงกับอัตราส่วนของ `viewBox` ให้แจ้งและเสนอวาดใหม่ด้วย preset ที่ตรงกัน การเติม padding หรือตัดแผนภาพที่เสร็จแล้วให้พอดีกรอบไม่ใช่การส่งออก เพราะมันทำลาย safe margin 40px

## Edge cases

- **ต้นทางคือ `assets/index.html`** (แกลเลอรี ที่มีหลาย SVG ในไฟล์เดียว): ปฏิเสธการส่งออกและถามผู้ใช้ว่าหมายถึงไฟล์แผนภาพไหน ห้ามเดา
- **ไม่พบบล็อก `<svg>`**: ไฟล์ต้นทางไม่ใช่ไฟล์แผนภาพ แจ้งผู้ใช้และไม่เขียนอะไรทั้งสิ้น
- **HTML รอบข้างสำคัญกับผู้ใช้**: หากต้องการการ์ดหรือ header อยู่ในภาพ ให้แจ้งว่า skill นี้ส่งออกเฉพาะแผนภาพ และแนะนำ screenshot เต็มหน้าผ่านเบราว์เซอร์ (หรือพิมพ์เป็น PDF แยกต่างหาก)
- **ต้นทางขาดฟอนต์ตอนรัน**: Playwright จะใช้ฟอนต์สำรองและ screenshot จะดูผิดเพี้ยน ให้ตรวจว่า HTML ต้นทางมีแท็ก `<link href="...fonts.googleapis.com...">` ใน `<head>` หากไม่มี ไฟล์นั้นไม่ได้มาจากแม่แบบปัจจุบัน ให้แก้ที่ต้นทาง ไม่ใช่หลบปัญหาในขั้นส่งออก

## สิ่งที่คำสั่งนี้ไม่ทำ

- ไม่แก้ไข HTML ต้นทาง
- ไม่เพิ่มปุ่มส่งออกหรือแท็ก `<script>` แผนภาพ static ยังคงไม่มี script แผนภาพที่เปิดการเคลื่อนไหวอยู่แล้วอาจคง controller ที่จำกัดขอบเขตจาก [`animation.md`](animation.md) ไว้ได้ แต่การส่งออกจะไม่ฉีด controller อื่นเข้าไป
- ไม่สร้าง `.svg` หรือ `.png` อัตโนมัติควบคู่กับการสร้าง HTML ต้องสั่งแบบแมนนวลทุกครั้ง
- ไม่ฝังตัวห่อ HTML (การ์ด header) เข้าไปใน SVG ผ่าน `foreignObject` เพราะเปราะบางเกินไปข้ามตัวแสดงผลต่าง ๆ

ตัวส่งออกคงไว้ซึ่ง `@font-face` และกำหนดขอบเขตกฎธรรมดาภายใน at-rule แบบบล็อก เช่น `@supports`, `@media`, `@layer` และ `@container` โดยไม่ทำให้เงื่อนไขของมันแบน กลุ่มที่มีเฉพาะ keyframe หรือ font face ก็ถูกคงไว้ รวมถึงกลุ่มที่ซ้อนกัน เพื่อให้การอ้างอิงนอกกลุ่มยังมีนิยามอยู่ บล็อกที่ไม่รองรับซึ่งมีแต่การประกาศจะถูกตัดออกพร้อมคำเตือน แทนที่จะยกเลิกการส่งออก โหมด system-font ยังคงละ custom font-face declaration ต่อไป เครื่องหมายเซมิโคลอนภายในฟังก์ชัน CSS ที่อยู่ในวงเล็บ รวมถึง data URL ที่ไม่มีเครื่องหมายคำพูด ยังคงเป็นส่วนของค่า ไม่ปิดคำสั่ง

กลุ่มกฎ CSS จะถูกสแกนหนึ่งครั้งและคงไว้โดยไม่สแกนเนื้อหาที่ซ้อนอยู่ซ้ำแบบเรียกตัวเอง การส่งออกที่ลึกเกิน 1,024 ชั้นของบล็อก CSS ที่ซ้อนกันจะล้มเหลวพร้อม diagnostic ที่ชัดเจน (CLI exit 2) ก่อนเขียนผลลัพธ์

กลุ่ม `@scope` ที่มีกฎ paint ธรรมดาจะถูกปฏิเสธพร้อม diagnostic exit 2 ที่ชัดเจนก่อนเขียนผลลัพธ์ ส่วน scope ที่มีแต่นิยามจะคง keyframe และ font face ไว้ คำสั่ง order ของ `@layer` จะคงลำดับเดิมพร้อมบล็อก layer ของมัน รวมถึงภายใน grouping rule เพื่อให้ลำดับความสำคัญของ cascade ยังคงอยู่
ตัวส่งออกเก็บ defs แบบ optional ไว้ในความคิดเห็นโดยใส่ namespace เพื่อให้เปิดใช้ภายหลังได้ เฉพาะ element ประเภท defs ที่อ้างอิงได้เท่านั้นที่ถูกเปลี่ยนชื่อ ID ส่วน title และ element อื่นที่ใช้งานอยู่ยังคง ID และการอ้างอิงด้าน accessibility ไว้

ชื่อ property ของ animation ถูกเปรียบเทียบหลังถอดรหัส escape ของ CSS โดยยังคงรูปแบบที่เขียนไว้เดิม การกำหนด style ในหน้าและ inline attribute ยังผูกกับ keyframe ที่มี namespace รวมถึง `anim\61 tion` และ property ที่มี vendor prefix ส่วนการประกาศ animation ที่ซ้อนกันและ stylesheet ของ animation ที่อยู่ใน SVG เองยังไม่รองรับและจะล้มเหลวอย่างชัดเจน รวมถึง property ที่ถูก escape ด้วย
