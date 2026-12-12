# Terminal Window (รูปแบบ CLI-chrome)

Skin แบบเต็มหน้า (ตัวเลือกเสริม) ที่ครอบ diagram ด้วยหน้าต่าง terminal จำลอง — มี titlebar พร้อมจุด 3 จุด, บรรทัด prompt `$`, และใช้ฟอนต์ monospace ทั้งหมด ใช้สำหรับประกาศเปิดตัว dev-tool, โพสต์สินค้า CLI, และ social card เชิงเทคนิคที่ต้องการให้ภาพหน้าจอสื่อถึง "terminal" ไม่ใช่ "บทความ"

นี่คือ **skin ชุดที่สองแบบตายตัว** — ดูตาราง token ได้ที่ [style-guide.md § Terminal skin](style-guide.md#terminal-skin-opt-in-alternate) โดยไม่ได้สืบทอด brand token จาก `onboarding.md` และไม่อยู่ในกฎการสลับสี light/dark; ตัวอย่าง terminal ทุกชิ้นจะใช้ 9 token เดิมเหมือนกันทั้งหมดโดยไม่ขึ้นกับแบรนด์ของเว็บไซต์หลัก

## โครงสร้าง (Grammar)

```html
<div class="terminal">
  <div class="titlebar">
    <div class="dot accent"></div>
    <div class="dot"></div>
    <div class="dot"></div>
    <div class="titlebar-name">loop.sh — self-improving-loop</div>
  </div>
  <main class="frame">
    <p class="prompt">
      <span class="sign">$</span> diagram-design render --type loop
    </p>
    <h1># The self-improving loop</h1>
    <svg>...</svg>
  </main>
</div>
```

```css
body {
  background: var(--terminal-page);
}
.terminal {
  background: var(--terminal-paper);
  border: 1px solid var(--terminal-border);
  border-radius: 12px;
}
.titlebar {
  background: var(--terminal-bar);
  border-bottom: 1px solid var(--terminal-border);
}
.dot {
  background: var(--terminal-soft);
}
.dot.accent {
  background: var(--terminal-accent);
}
```

ภายใน SVG ให้สลับ token เริ่มต้นของ light/dark แบบ 1:1 เป็น `terminal-*` ที่คู่กัน: `paper` → `terminal-paper`, `ink` → `terminal-ink`, `muted`/`soft` → `terminal-muted`/`terminal-soft`, `accent`/`accent-tint` → `terminal-accent`/`terminal-accent-tint` ส่วนรูปแบบ hub/focal-node (การสลับสี fill สำหรับ element ที่ต้องการเน้น 1 จุด) ยังคงใช้เหมือนเดิม

## Typography

**ทุกอย่างเป็น monospace** — นี่คือรูปแบบเดียวที่ทำแบบนี้แล้วถูกต้อง ให้ตัด Instrument Serif และ Geist sans ออกทั้งหมด แล้วตั้งชื่อหน้าด้วยฟอนต์ mono ตัวหนา นำหน้าด้วย `# ` (ให้อ่านเหมือนบรรทัดคอมเมนต์) ส่วน eyebrow จะกลายเป็น shell prompt: `$ ` ใช้สี `terminal-accent` และคำสั่งใช้สี `terminal-muted`

ปรับขนาดข้อความทุกบทบาทให้**ใหญ่ขึ้นประมาณ 1–2px** จากสเกลเริ่มต้นใน `style-guide.md` (เช่น `node-name` 12px → 14px, `sublabel`/`arrow-label` 8–9px → 9–10px, hub label 16px → 18px) เนื่องจากฟอนต์ monospace ในขนาดเริ่มต้นจะดูเล็กกว่าฟอนต์แบบ sans/serif ที่มาแทน และการ์ดเหล่านี้มักถูกดูในขนาด social-feed ไม่ใช่แบบเต็มหน้าจอ

## จุดบน Titlebar

วงกลมขนาด 10px จำนวน 3 จุด สไตล์ macOS โดย**กฎ 1-accent ยังคุมการใช้สีตรงนี้ด้วย**: จุดหนึ่งใช้สี `terminal-accent` ส่วนอีกสองจุดใช้สี `terminal-soft` ห้ามใช้สีไฟจราจรแดง/เหลือง/เขียว — เพราะนั่นจะเพิ่ม hue ที่สองและสามเข้ามา ซึ่งผิดกฎของ palette

## กฎสำคัญ

- ห้ามใช้สีดำสนิท (`#000000`) — ให้ใช้ `terminal-page` (`#0a0a0a`) / `terminal-paper` (`#141414`) เป็นกฎเดียวกับ skin เริ่มต้น ด้วยเหตุผลเดียวกัน: สีดำสนิทจะเกิดอาการ clip บนหน้าจอ OLED และงานพิมพ์
- ใช้สี accent ได้สีเดียวเท่านั้น หาก diagram ต้องการจุดเน้นที่สอง ให้ใช้สี `terminal-ink` (สีขาว) เพื่อเน้นผ่านน้ำหนักหรือขนาดแทนการเพิ่มสีที่สอง
- ลวดลาย dot-grid พื้นหลัง (หากใช้) ให้คงไว้ที่ `rgba(255,255,255,0.06–0.08)` — เป็นเพียงพื้นผิวที่มองเห็นจางๆ ไม่แย่งความเด่นจากกรอบ titlebar

## เมื่อไหร่ควรใช้

- โพสต์เปิดตัว dev-tool / สินค้า CLI (npm package, CLI flag, workflow ที่ทำงานบน terminal)
- Social card เชิงเทคนิคที่ต้องการสื่อสารว่า "นี่คือเครื่องมือสำหรับวิศวกร"
- ภาพหน้าจอที่ต้องการให้โดดเด่นในฟีดที่เน้น dark mode (X, Discord, บล็อกสาย dev)

## เมื่อไหร่ไม่ควรใช้

- บทความเชิงบรรณาธิการ / โพสต์ขนาดยาว — ให้ใช้คู่กับรูปแบบ light เริ่มต้นหรือแบบ full-editorial แทน
- งานที่ต้องอิงสีแบรนด์จาก `onboarding.md` — terminal เป็น skin แบบตายตัว ไม่ได้ใช้ brand token อย่าพยายามนำทั้งสองอย่างมาผสมกัน
- Diagram ที่กลุ่มผู้ชมไม่ใช่นักพัฒนา ซึ่งอาจไม่ได้เข้าใจว่า `$`/`#`/จุดบน titlebar เป็นเพียงกรอบตกแต่งไม่ใช่เนื้อหา
