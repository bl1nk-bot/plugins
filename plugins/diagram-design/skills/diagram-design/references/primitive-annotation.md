# Annotation Callout (ข้อความเสริมแบบ italic-serif)

ใช้สำหรับข้อความเสริมเชิงบรรณาธิการ — "ตัวชี้แบบ italic" ที่เน้นรายละเอียดโดยไม่แย่งความเด่นจาก grammar หลักของ diagram ให้คิดถึงโน้ตขอบหน้ากระดาษ: *"structure IS the index"*, *"no imports, no configuration"*

## Grammar

```svg
<!-- 1. Italic serif text: the `callout` role from style-guide.md -->
<text x="904" y="36" fill="{ink}" font-size="14" font-style="italic"
      font-family="{callout}" text-anchor="end">no imports, no configuration</text>
<!-- 2. Dashed Bézier leader -->
<path d="M 820 44 Q 700 84 520 216" fill="none"
      stroke="{ink @ 0.40}" stroke-width="1" stroke-dasharray="4,3"/>
<!-- 3. Landing dot -->
<circle cx="520" cy="216" r="2" fill="{ink}"/>
```

## กฎการใช้งาน
- การใช้ italic + serif ร่วมกันสื่อถึง "เสียงเชิงบรรณาธิการ" ตัดกับเนื้อหาหลักของ diagram ที่เป็น sans/mono ห้ามใช้ italic sans หรือ italic mono แทน — การจับคู่นี้มีความสำคัญต่อโครงสร้างความหมาย
- เส้นประ (`stroke-dasharray="4,3"`) ใช้แยกเส้นชี้ของ callout ออกจากลูกศรหลัก (ที่เป็นเส้นทึบ)
- วาง callout ไว้ในส่วน margin (ขวาบน, ซ้ายล่าง) ห้ามวางภายในพื้นที่หลักของ diagram
- จำกัดไม่เกิน 2 callouts ต่อ diagram หากมากกว่านี้จะกลายเป็นคำอธิบายยืดยาว ไม่ใช่จุดเน้น

## สี

| วัตถุประสงค์ | ข้อความ | เส้นชี้ |
|---|---|---|
| ข้อความเสริมทั่วไป | `ink` | `ink @ 0.40` |
| จุดเน้น / accent | `accent` | `accent @ 0.50` |
| ระดับรอง (muted) | `muted` | `ink @ 0.30` |

## Anti-patterns
- เส้นชี้แบบลูกศรทึบ (จะถูกตีความว่าเป็นลูกศรแสดง flow)
- การใช้ italic sans หรือ italic mono — ฟอนต์ serif มีความสำคัญต่อโครงสร้างความหมาย
- Callout ที่ตัดผ่านลูกศรหลัก / lifeline — ให้ขยับออกไปไว้ใน margin ที่โล่ง
- การใช้ callout เพื่อติดป้ายชื่อสิ่งที่ diagram ควรระบุโดยตรง — ให้ใส่ label ลงบน element นั้นเลย
