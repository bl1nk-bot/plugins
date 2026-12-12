# Layer Stack

**เหมาะสำหรับ:** OSI model, CSS cascade, context hierarchy, tech stack, abstraction layers, memory hierarchy

## แนวทางการจัด Layout
- แถบแนวนอนเรียงซ้อนกันในแนวตั้ง แต่ละ layer เป็นสี่เหลี่ยมผืนผ้าเต็มความกว้าง (x เดียวกัน, width เท่ากัน) รวมทั้งหมด 4–6 layers
- ความสูงของ layer อยู่ที่ 56–72px ความกว้างโดยทั่วไป 800–880px ภายใน viewBox ขนาด 1000px
- แต่ละแถวประกอบด้วย (ซ้าย→ขวา):
  1. **Index tag** ที่ด้านซ้ายสุด (`L3`, `07`, `APPLICATION`) — role `eyebrow`, ขนาด 8–9px
  2. **ชื่อ Layer** ถัดจากด้านซ้ายมาเล็กน้อย — role `node-name`, ขนาด 14–16px น้ำหนัก 600
  3. **Sublabel / หมายเหตุ** ที่ด้านขวาสุด — role `sublabel`, ขนาด 9–10px, สี `muted`
- เส้นคั่นระหว่าง layer: เส้นบาง 1px `ink @ 0.12` (role `rule`) เส้นขอบด้านนอก 1px `ink` หรือ `muted`
- สีพื้น (Fills): ใช้เฉดสีอ่อนสลับกัน (paper / paper-2) หรือใช้ paper ทั้งหมดโดยมีเส้นคั่นบางๆ เลือกใช้อย่างใดอย่างหนึ่งให้สม่ำเสมอ
- ตัวบอกทิศทางที่ขอบด้านซ้าย (นอก stack): ลูกศรขึ้น/ลงขนาดเล็ก + label ที่ใช้ role `eyebrow` (`abstraction ↑`, `packets ↓`)
- ใช้สี Coral กับ layer ที่เป็นจุดสนใจ **เพียงหนึ่ง** layer (stroke + สีพื้นจางๆ) — เช่น จุดคอขวด, layer สำคัญที่เป็นแกนหลัก หรือ layer ที่กำลังอธิบายอยู่

## Anti-patterns
- Layer ที่ไม่ได้เรียงลำดับชั้นจริงๆ (ควรใช้ swimlane หรือ architecture แทน)
- เลขลำดับกระโดดข้าม (เช่น L4 หายไประหว่าง L3 กับ L5 โดยไม่มีคำอธิบาย)
- ทุก layer ใช้สีต่างกันหมด — ทำให้มองไม่เห็นลำดับชั้น
- ความสูงของ layer ไม่เท่ากันโดยไม่มีเหตุผล

## ตัวอย่าง
- `assets/example-layers.html` — minimal โทนสว่าง
- `assets/example-layers-dark.html` — minimal โทนมืด
- `assets/example-layers-full.html` — editorial แบบเต็มรูปแบบ
