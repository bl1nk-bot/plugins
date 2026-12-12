# Sketchy Filter (รูปแบบวาดมือ)

displacement filter เสริมที่ทำให้ทุกเส้นและขอบสั่นไหวเล็กน้อย — เปลี่ยนรูปแบบ minimal ใดๆ ให้เป็นโทน "editorial" แบบวาดมือโดยไม่เปลี่ยน layout ใช้เมื่อไดอะแกรมประกอบบทความมากกว่าเอกสารทางเทคนิค

## โครงสร้าง

```svg
<defs>
  <filter id="sketchy" x="-2%" y="-2%" width="104%" height="104%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4"/>
    <feDisplacementMap in="SourceGraphic" scale="1.5"/>
  </filter>
</defs>

<!-- Apply to a group wrapping shapes — NOT text -->
<g filter="url(#sketchy)">
  <!-- rects, paths, circles, lines go here -->
</g>

<!-- Text sits OUTSIDE the filtered group — legibility stays crisp -->
<text ...>Labels go here</text>
```

## การปรับแต่ง

| พารามิเตอร์ | ช่วงค่า | ผลลัพธ์ |
|---|---|---|
| `baseFrequency` | 0.01–0.04 | ค่าน้อย = เส้นคลื่นเอื่อยๆ; ค่ามาก = เส้นสั่นถี่ ค่าเริ่มต้น 0.02 |
| `numOctaves` | 1–3 | มากขึ้น = รายละเอียด noise มากขึ้น ใช้ 2 ก็เพียงพอ |
| `scale` | 1–6 | 1 แทบไม่เห็น, 1.5 ค่าเริ่มต้น, 2 เห็นชัด, 4+ สไตล์การ์ตูน |
| `seed` | integer | เปลี่ยนค่าเพื่อสุ่มรูปแบบใหม่ |

## กฎสำคัญ
ใช้ filter กับรูปทรง ไม่ใช่ข้อความ ข้อความที่ถูก displacement-map จะอ่านไม่ออก จัดโครงสร้าง SVG ให้ข้อความอยู่ใน sibling group นอก group ที่ใช้ filter

## เมื่อไรควรใช้
- บทความ / blog post / newsletter ที่ไดอะแกรมเป็นจุดเด่นของหน้าเล่าเรื่อง
- โทน "ภาพร่างระหว่างทำงาน" — แสดงว่ายังอยู่ในขั้นคิด ไม่ใช่สถาปัตยกรรมขั้นสุดท้าย

## เมื่อไรไม่ควรใช้
- เอกสารทางเทคนิค (ความแม่นยำเป็นสิ่งสำคัญ)
- ไดอะแกรมที่มีป้ายกำกับหนาแน่นหรือจัดแนวชิดกัน (filter จะดูเหมือน noise)
- รูปแบบโทนมืด — เส้นสั่นอาจดูเหมือนภาพแตก (artifact) บนพื้นหลังสีเข้ม ควรทดสอบก่อน
