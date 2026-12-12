# Service Blueprint

**เหมาะที่สุดสำหรับ:** แสดงให้เห็นว่าบริการทำงานจริงอย่างไรในแต่ละ stage — ลูกค้าทำอะไร สิ่งที่ลูกค้ามองเห็น และสิ่งที่ถูกซ่อนไว้ **line of visibility** คือองค์ประกอบหลัก: การกระทำของลูกค้าและ frontstage จะอยู่เหนือเส้น ส่วน backstage และ support จะอยู่ใต้เส้น บน stage grid เดียวกัน ใช้เมื่อผู้อ่านต้องเห็นว่าความล้มเหลวเกิดจาก billing job, queue หรือการตรวจสอบการทุจริต (fraud check) แม้ว่าแถวของลูกค้าจะยังดูเหมือนการ retry ธรรมดา

**ไม่ใช่แผนภาพประเภทนี้:**

- ความรู้สึก (sentiment) ในแต่ละ stage โดยไม่มี backstage → **User journey** (`type-journey.md`) องค์ประกอบหลักของ journey คือเส้นโค้งความรู้สึก หากไม่สามารถระบุการแบ่ง frontstage/backstage ได้ แสดงว่าไม่ได้กำลังวาด blueprint
- Flow ที่มีการส่งต่องานข้าม owner ที่ระบุชื่อ → **Swimlane** (`type-swimlane.md`) ลูกศรคือจุดสำคัญของแผนภาพนั้น ส่วน blueprint เป็น census: ลำดับ stage คือลำดับเหตุการณ์ และระยะเวลารอคือข้อความใน cell
- Node ตามลำดับพร้อม data payload → **Process** (`type-process.md`)
- Phase, การรอ และการ retry ของคนคนเดียว → **Lifecycle phase map** ใน State machine (`semantic-patterns.md` § 9)
- Census ของ state ในรูปแบบคอลัมน์ โดยไม่มี visibility line → **Kanban** (`type-kanban.md`) คอลัมน์ในนั้นคือ *state* ไม่ใช่ stage เชิงเล่าเรื่อง
- โครงเรื่องหลัก × รอบการปล่อย (release slice) → **Story map** (`type-story-map.md`) เส้นตัดคือ scope ไม่ใช่การมองเห็น
- ชั้นของ abstraction โดยไม่มีคอลัมน์ stage → **Layer stack** (`type-layers.md`)

## Layout conventions

- **การจัดวาง (Orientation):** stage เป็นคอลัมน์ขนาดเท่ากัน (ซ้าย → ขวา ตามลำดับเรื่อง), layer เป็นแถวที่มีป้ายกำกับ (บน → ล่าง) ไม่มีลูกศรเชื่อมในเวอร์ชันนี้ — นั่นเป็นหน้าที่ของ swimlane
- **ViewBox:** `0 0 1280 720` สำหรับตัวอย่างแบบ minimal ส่วน full editorial ใช้ SVG เดิมและเพิ่ม card
- **ระยะขอบซ้าย (Left margin):** 96px สำหรับป้ายกำกับ layer ใช้ Geist Mono 8px, ตัวพิมพ์ใหญ่ (uppercase), แนวนอน, `text-anchor="end"` ที่ x=88 **ห้ามใช้** `writing-mode: vertical`
- **Stage grid:** 4–6 คอลัมน์ ตัวอย่างใช้งานจริงคือ 5 × 208px มี gutter 16px (`col_x = 96 + i·224`) header แต่ละตัวมี `data-stage` บน rect ที่จุดเริ่มต้นของคอลัมน์; ทุก cell ในคอลัมน์นั้นใช้ค่า `x` เดียวกัน
- **ลำดับ layer จากบนลงล่าง:**
  1. Physical evidence (ไม่บังคับ) — 48px
  2. Customer actions (บังคับ) — 64px
  3. Line of interaction (hairline)
  4. Frontstage actions — พนักงานหน้างานหรือผลิตภัณฑ์ที่มองเห็นได้ (บังคับ) — 64px
  5. **Line of visibility** (องค์ประกอบหลัก; หนากว่าเส้นอื่น)
  6. Backstage actions (บังคับ) — 64px
  7. Line of internal interaction (hairline)
  8. Support processes (ไม่บังคับ) — 48px
- **Hairlines:** แถบสูง 8px รวม stroke แล้ว interaction และ internal-interaction เป็นเส้น 1px `rule` (`data-role="interaction"` / `data-role="internal-interaction"`) ส่วน visibility เป็นเส้น 2px `ink` ที่ opacity 0.55 (`data-role="visibility"`) ซึ่งต้องมี contrast ผ่านเกณฑ์ 3:1 บนพื้นกระดาษ — ค่า 0.45 จะไม่ผ่านเกณฑ์บนกระดาษสีอ่อน ดังนั้นห้ามใช้บางกว่านี้
- **Cells:** หนึ่ง action ต่อหนึ่ง stage ต่อหนึ่ง layer ใช้ Geist 12px บรรทัดเดียว จัดกึ่งกลางคอลัมน์ อนุญาตให้มีบรรทัดที่สองแบบ muted mono สำหรับระบุระบบหรือเวลารอ (`dunning-job · 4h`) อนุญาตให้ cell ใน layer บังคับว่างได้เฉพาะเมื่อใส่ `—` หรือ `Not applicable` เป็นทั้ง `data-name` และข้อความที่แสดง
- **Fills:** customer และ frontstage ใช้พื้นกระดาษ/สีขาวพร้อม stroke สี `ink` ส่วน backstage และ support ใช้โทนสี `ink` อ่อน เพื่อให้แถบใต้เส้นดูเป็นงานเบื้องหลังที่ซ่อนอยู่ ไม่ใช่แถวหน้างานอีกแถว
- **Focal cell (≤1, ไม่บังคับ):** จุดที่เกิดความล้มเหลว การรอ หรือการส่งต่องานที่ภาพนี้ต้องการสื่อ — มักอยู่บนหรือใต้ visibility line ใช้สีพื้น accent `rgba(191,69,32,0.12)` (โหมดมืด: `rgba(240,138,89,0.18)`), stroke สี accent และ `data-focal="true"`
- **Legend:** แถบแนวนอนหลังเส้น hairline มี 3 key เรียงตามลำดับนี้ — visibility line, backstage layer, focal cell

### Machine-readable data contract

ทุก layer group: `data-layer="evidence|customer|frontstage|backstage|support"`

ทุก cell: `data-stage="<stage-id>"` ที่ตรงกับ `data-stage` ของ header พร้อม `data-name` สำหรับ action ที่แสดงผล

Visibility line: `data-role="visibility"` และ hairline ทั้งสองเส้น: `data-role="interaction"` และ `data-role="internal-interaction"`

Focal cell (ไม่บังคับ): `data-focal="true"` บน cell ได้ไม่เกินหนึ่งจุด

ห้ามใช้ `transform`, `style` ที่กำหนด geometry หรือกฎ `<style>` ที่ขยับตำแหน่ง mark

`scripts/verify-service-blueprint.py` จะอ่านค่าเหล่านี้และทำให้ build ล้มเหลวหากภาพที่วาดไม่ตรงกับค่าที่ประกาศไว้

### Service-blueprint element pattern

```svg
<!-- Stage header at column origin x=96; cells in this column reuse that x -->
<rect x="96" y="24" width="208" height="48" fill="none" data-stage="sign-up"/>
<text x="200" y="60" fill="#2d3142" font-size="12" font-weight="600"
      font-family="'Geist', sans-serif" text-anchor="middle">Sign up</text>

<g data-layer="customer">
  <rect x="544" y="128" width="208" height="64" rx="4" fill="#ffffff" stroke="#2d3142"
        stroke-width="1" data-stage="hit-limit" data-name="Retry payment"/>
  <text x="648" y="164" fill="#2d3142" font-size="12" font-family="'Geist', sans-serif"
        text-anchor="middle">Retry payment</text>
</g>

<!-- Visibility line: 2px ink @ 0.55, between frontstage bottom and backstage top -->
<line x1="96" y1="268" x2="1200" y2="268" stroke="rgba(45,49,66,0.55)" stroke-width="2"
      data-role="visibility"/>

<g data-layer="backstage">
  <rect x="544" y="272" width="208" height="64" rx="4" fill="rgba(191,69,32,0.12)"
        stroke="#bf4520" stroke-width="1" data-stage="hit-limit"
        data-name="dunning-job timeout" data-focal="true"/>
  <text x="648" y="300" fill="#bf4520" font-size="12" font-weight="600"
        font-family="'Geist', sans-serif" text-anchor="middle">dunning-job timeout</text>
  <text x="648" y="318" fill="#4f5d75" font-size="8" font-family="'Geist Mono', monospace"
        text-anchor="middle">dunning-job · 4h</text>
</g>
```

## Anti-patterns

- **ไม่มี visibility line** หรือเส้นอยู่ในช่องว่างที่ไม่ถูกต้อง (ไม่ได้อยู่ระหว่าง frontstage กับ backstage) หากไม่มีเส้นนี้ แผนภาพก็เป็นเพียงตารางที่มีหลายแถว
- **ใส่เส้นโค้งความรู้สึก (sentiment curve) บน blueprint** นั่นคือ journey ให้แยกแผนภาพออกเป็นคนละรูป
- **ลูกศรพาดข้าม layer** นั่นคือ swimlane
- **ใส่สี accent บนทุก cell ที่ล้มเหลว** ให้มี focal cell เพียงจุดเดียว ส่วนที่เหลือของ grid เป็น census
- **ปล่อย layer บังคับว่างไว้** โดยไม่มีเครื่องหมาย `—` / `Not applicable`
- **มีมากกว่า 6 stage**; มีข้อความใน cell มากกว่าสองบรรทัด
- **ป้ายกำกับ layer แนวตั้งด้วย `writing-mode`** ให้ใช้แนวนอนในระยะขอบซ้ายเท่านั้น

## Honesty rules

- **Grid เป็น census ไม่ใช่ flow chart** ลำดับ stage คือลำดับเหตุการณ์ เวลารอและชื่อระบบเป็นข้อความใน cell ไม่ใช่ edge
- **Layer บังคับต้องครบถ้วน** ทุก stage ต้องมี customer cell, frontstage cell และ backstage cell ช่องที่ว่างยังคงต้องอยู่ในคอลัมน์และระบุไว้อย่างชัดเจน
- **Visibility line ต้องตรวจสอบได้** ต้องพาดยาวตลอดพื้นที่ plot อยู่ในช่องว่างระหว่าง frontstage/backstage และความเข้มของ stroke ต้องมี contrast ผ่าน 3:1 เมื่อเทียบกับพื้นกระดาษ
- **ข้อความที่แสดงต้องตรงกับ `data-name`** cell ที่วาดคำว่า "Retry payment" แต่ประกาศ action เป็นอย่างอื่นถือเป็นคนละเรื่องกัน

กฎเหล่านี้สามารถรันตรวจสอบได้จริง: `scripts/verify-service-blueprint.py` จะอ่านค่าที่ประกาศและแจ้ง error เมื่อพบปัญหาเรื่องลำดับ layer, visibility, grid, census, focal, budget, printed-label, contrast หรือ mark ที่ถูกย้ายด้วย CSS ส่วน `scripts/test-verify-service-blueprint.py` ใช้พิสูจน์ทั้งสองฝั่ง — ตัวอย่างที่ให้มาต้องผ่านทั้งหมด และ mutation แต่ละประเภทข้างต้นต้องล้มเหลวพร้อมระบุชื่อข้อผิดพลาด

## Examples

- `assets/example-service-blueprint.html` — minimal light *Trial to paid — what the customer never sees*, 5 stages, focal backstage `dunning-job timeout` ใต้ "Hit the limit"
- `assets/example-service-blueprint-dark.html` — minimal dark ใช้ชุดข้อมูลเดียวกัน
- `assets/example-service-blueprint-full.html` — full editorial: กรอบ container + summary card ขนาดต่างกัน 3 ใบ + footer
