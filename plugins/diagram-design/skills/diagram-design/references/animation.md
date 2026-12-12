# Optional animation

Animation explains a complete static diagram; it never supplies missing meaning. Load this reference only when motion is explicitly requested or materially clarifies order, accumulation, evaluation, containment, or propagation. Otherwise use mode `none` and ship static HTML.

## Modes

Choose one mode per figure with `data-motion-mode="none|reveal|step|loop"`.

| Mode | Behavior | Controls / implementation | Use |
|---|---|---|---|
| `none` | Complete stable figure | No JavaScript | Default, print, screenshot, export, reduced-motion fallback with playback controls unavailable |
| `reveal` | One deterministic autoplay run ending complete | CSS-only for ≤5s; otherwise use the scoped controller | Short ordered explanation; never auto-replay |
| `step` | Paused semantic states | Minimal inline JS for Play, Pause, Replay, Previous, Next | Teaching, comparison, policy traces |
| `loop` | One decorative token repeats without changing meaning | CSS-only default | Quiet flow hint; ≥3s cycle |

Only `loop` repeats. Queue state, typing, field values, policy outcomes, containment, and audit entries use `reveal` or `step` and finish complete.

`reveal` is the sole sanctioned autoplay mode: it may run once on initial load when motion was explicitly requested, then remains complete. It never restarts on viewport re-entry or without an explicit Replay action.

## Static-first enhancement contract

1. **Source is complete.** Every semantic node, label, connector, status, and outcome is visible in the HTML/SVG before enhancement. Only selectors below `.motion-ready` may hide or transform them.
2. **Stable capture.** Initial `data-frame="static"`, `?motion=static`, print, no-JS, and standalone SVG export expose the complete frame and hide controls/decorative tokens. Do not capture after an arbitrary delay.
3. **CSS owns presentation.** Use CSS transitions/keyframes for appearance and travel. Minimal inline JavaScript is allowed only to bind explicit controls, update step/state attributes, schedule deterministic steps, and update the dedicated live-status region. No fetches, markup injection, path measurement, or mutation of semantic diagram labels or values.
4. **One clock.** Use `--motion-fast: 160ms`, `--motion-step: 480ms`, `--motion-hold: 720ms`, and `--motion-total` ≤ `8000ms`; derive delays from integer steps. No randomness, springs, or transition-event timing.
5. **Explicit order.** Mark items `data-motion-item data-step="N"` for integer steps 1–8. DOM order follows narrative order. At most two items enter per step.
6. **Stable end.** Completion exposes all items and sets `data-frame="end"`. Replay resets to step 0 first. Pause clears the pending timer and resume continues from the same step.
7. **Scoped state.** Controls operate on their nearest `[data-motion-root]`; IDs, timers, live regions, and step state never cross figure boundaries.
8. **Failure-safe startup.** JavaScript adds `.motion-ready` only after controls are bound and the initial render succeeds. A script error before that point leaves the complete source visible.

## Semantic primitives

Every primitive has text, count, symbol, pattern, or outline in addition to color.

| Primitive | Mechanism | Static / reduced-motion result | Limit |
|---|---|---|---|
| **Path draw** | Decorative duplicate path with `pathLength="1"` and animated dash offset | Base labeled connector remains visible | ≤2 paths; one active |
| **Staggered reveal** (stage reveal) | `data-motion-item` + opacity/translate ≤8px | All stages visible | ≤8 steps, 12 items |
| **Queue counter** (queue accumulation) | Stable slots; item reveal plus visible numeric count | Final queue and count visible | ≤5 items; no reorder |
| **Typing / field population** | Full accessible string; clipped decorative overlay or labeled row reveal | Complete text/fields visible once | ≤32 typed chars or 6 fields |
| **Policy evaluation** (rule evaluation) | Ordered rule rows with text statuses and a current-row outline | Every state and outcome visible | 3–6 rules; 2 traces |
| **Flow token** | `aria-hidden` token on a fixed path | Token hidden; connector remains | One token; loop ≥3s |
| **Containment** | Reveal children, then persistent labeled boundary | Children and boundary visible | One boundary transition |
| **Audit append** | Chronological rows revealed; stable timestamp/sequence | Complete ordered log visible | ≤5 appended rows |

Do not animate layout coordinates, connector routes, `viewBox`, node dimensions, or semantic text. Avoid zoom, parallax, bounce, shake, glow, particles, and indefinite blinking.

```css
:root {
  --motion-fast: 160ms;
  --motion-step: 480ms;
  --motion-hold: 720ms;
  --motion-total: 3600ms; /* five steps × hold; set this per diagram */
  --motion-ease: cubic-bezier(.2,.8,.2,1);
}
.motion-ready [data-motion-item] {
  opacity: .12;
  transform: translateY(8px);
  transition: opacity var(--motion-step) var(--motion-ease),
              transform var(--motion-step) var(--motion-ease);
}
.motion-ready [data-motion-item].is-visible,
.motion-ready[data-frame="end"] [data-motion-item] {
  opacity: 1;
  transform: none;
}
[data-motion-controls][hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
  [data-motion-item] { opacity: 1 !important; transform: none !important; }
  [data-motion-decorative] { display: none !important; }
  [data-motion-controls] { display: none !important; }
}
@media print {
  [data-motion-controls], [data-motion-decorative] { display: none !important; }
  [data-motion-item] { opacity: 1 !important; transform: none !important; }
}
```

## Interactive controls and keyboard

Every interactive `step` figure provides native buttons for **Play, Pause, Replay, Previous, and Next**, outside the SVG. Use `data-motion-action="play|pause|replay|prev|next"`, ≥44×44px targets, visible focus, disabled state for unavailable actions, and `aria-pressed` for play/pause state.

When focus is within the motion root: `ArrowRight` advances, `ArrowLeft` goes back, `Home` resets, `End` completes, `Space` toggles play/pause when focus is not already on a native control, and unmodified `R` replays. Never intercept `R` when Control, Command, or Alt is held. Do not capture keys from inputs, links, or unrelated regions. Never move focus as the frame changes.

Provide visible instructions and a scoped `role="status" aria-live="polite" aria-atomic="true"`. Keep that live region inside the motion root but outside `[data-motion-controls]`, so hiding controls for reduced/static states cannot hide announcements. Announce user actions such as “Step 3 of 5: first divergence”; do not announce every autoplay frame. Controls operate only on their nearest `[data-motion-root]`.

Use [`assets/template-motion.html`](../assets/template-motion.html) rather than inventing another controller. Its inline controller is the executable implementation contract: copy that script body verbatim. The skin linter rejects modified or additional controllers, even when they carry `data-diagram-controls`. Replace diagram content and slug-prefixed IDs, but preserve the controller and its state/control attributes.

## Reduced motion, color, and accessibility

- `prefers-reduced-motion: reduce` initializes at the complete static frame, disables and hides every playback control, hides decorative movement, and exposes `data-motion-state="reduced"` plus status text that playback is unavailable. It never presents partial-step announcements beside a complete frame.
- The SVG's `<title>` and `<desc>` describe the complete meaning, not the animation. Interaction instructions remain visible HTML text.
- Decorative overlays carry `aria-hidden="true" focusable="false"`. Semantic text exists once in the accessibility tree.
- State is never color-only: policy uses symbol + `PASS/FAIL/SKIPPED/NOT REACHED`; queues show counts; active stages use number/label/outline.
- Nothing flashes or changes luminance more than three times per second.

## Complexity and deterministic timing

Motion does not raise the static diagram budget: ≤8 semantic steps (target 3–6), ≤12 marked items, ≤2 simultaneous reveals, ≤2 drawn paths, one flow-token loop, 160–600ms transitions, 400–1200ms holds, ≤24px translation, and 3–8s total autoplay.

One scoped exception to the translation limit: a part in an exploded axonometric may travel straight up by exactly its explode distance, the declared `--lift` that `scripts/verify-exploded.py` checks against its geometry (`type-exploded.md`). Nothing else in that figure moves further than 24px, and every other type keeps the limit.

Declare `data-step-count`; do not infer steps from transition events. Set `--motion-total` to step count × `--motion-hold` and keep it within the 8-second budget. Use one `setTimeout` chain per root, derive its hold from `--motion-hold`, clear it on Pause/Replay/page hide and immediately after rendering the final step, and never use `setInterval` for semantic playback. Pause when `document.visibilityState` becomes hidden and do not catch up later. `?motion=step&step=N` may expose an exact zero-duration frame for visual regression only when `N` is a non-negative base-10 integer from 0 through `data-step-count`; missing, fractional, negative, and over-budget values leave normal playback in place.

The final-state capture contract is synchronous: `?motion=static`, `<html data-motion="static">`, or mode `none` exposes every semantic item, hides controls and decorative overlays, and sets `data-frame="static"`. Wait for `document.fonts.ready` before capture. The rendered clipping verifier uses this same static URL before comparing authored and overflow-released paint. Two captures from the same URL, viewport, fonts, and device scale must be pixel-identical; random delays, generated IDs, clocks, and runtime path measurement are forbidden.

## Export and verification

PNG and SVG exports are static final-state artifacts unless the user explicitly requests a named step. Before capture, open `?motion=static`, await `document.fonts.ready`, and assert `data-frame="static"`. SVG extraction omits HTML controls and scripts; source-visible semantic markup keeps the result complete.

Run:

```bash
python3 scripts/verify-motion.py path/to/animated-diagram.html
python3 scripts/test-verify-motion.py
python3 scripts/lint-skin.py path/to/animated-diagram.html
```

The verifier checks mode/state declarations, contiguous steps, motion budgets, complete SVG naming, no-JS source visibility, decorative accessibility, the full control set, live status, reduced-motion/print CSS, keyboard handling, page-hide pause, bounded static/test overrides, immediate final-step stop, and exact canonical-controller identity. Root SVG icons marked `aria-hidden="true"` are exempt from diagram naming checks, while the document still needs an accessible SVG (exactly one for the policy-trace example). Its adversarial tests mutate the canonical template to prove each failure is rejected.

Then verify in a browser:

1. Disable JavaScript: the complete diagram remains visible and meaningful.
2. Emulate `prefers-reduced-motion: reduce`: the final state is complete, playback controls are hidden and disabled, and the DOM status says playback is unavailable.
3. Use keyboard only: Tab reaches each native control; Enter/Space operate it; Left/Right/Home/End step without moving focus.
4. Pause, resume, and replay twice: ordering and final state are identical.
5. Capture `?motion=static` twice after `document.fonts.ready`: pixels are stable.
6. Print preview plus PNG/SVG export: controls and decorative tokens are absent, while all semantic labels and relationships remain.

## Anti-patterns

- Unrequested autoplay, autoplay outside the single sanctioned `reveal` run, viewport re-entry, or an endless semantic loop.
- A blank/partial no-JS or reduced-motion frame.
- Motion that rescues an over-dense or unlabeled static diagram.
- Pass/fail, queue fullness, or outcome encoded only by hue.
- Remote scripts, general application logic, runtime geometry, or duplicated semantic text.
- Capturing at wall-clock delay instead of the explicit static override.
- Disclosure that hides semantic content behind hover or `:target`. Motion explains an ordered change; on-demand detail belongs in a second diagram (overview + detail, SKILL.md §7), not a hidden panel. The default, no-interaction frame must carry every fact because PNG export, print, and embeds capture only that frame.

One allowance: a nested `<title>` inside a node group — the native tooltip — may carry a short elaboration of something the diagram already labels. It degrades to nothing rather than to missing meaning.
# แอนิเมชันเสริม (Optional Animation)

แอนิเมชันใช้อธิบายแผนภาพ static ที่สมบูรณ์อยู่แล้ว แต่ไม่สามารถสร้างความหมายที่ขาดหายไปได้ โหลด reference นี้เฉพาะเมื่อผู้ใช้ขอการเคลื่อนไหวอย่างชัดเจน หรือการเคลื่อนไหวช่วยอธิบายลำดับ การสะสม การประเมินผล การครอบคลุม หรือการแพร่กระจายได้จริง มิฉะนั้นให้ใช้โหมด `none` และส่งออก HTML แบบ static

## โหมด (Modes)

เลือกหนึ่งโหมดต่อหนึ่งรูปด้วย `data-motion-mode="none|reveal|step|loop"`

| Mode | Behavior | Controls / implementation | Use |
|---|---|---|---|
| `none` | แผนภาพที่คงที่และสมบูรณ์ | ไม่ใช้ JavaScript | ค่าเริ่มต้น สำหรับการพิมพ์ แคปหน้าจอ ส่งออก และ fallback เมื่อลดการเคลื่อนไหว โดยไม่มีตัวควบคุมการเล่น |
| `reveal` | เล่นอัตโนมัติหนึ่งครั้งแบบกำหนดแน่นอน จบที่สถานะสมบูรณ์ | ใช้ CSS อย่างเดียวได้สำหรับไม่เกิน 5 วินาที นอกเหนือจากนั้นใช้ controller ที่จำกัดขอบเขต | คำอธิบายสั้นที่มีลำดับ ไม่เล่นซ้ำอัตโนมัติ |
| `step` | หยุดเป็นสถานะเชิงความหมาย | JavaScript ขั้นต่ำสำหรับ Play, Pause, Replay, Previous, Next | การสอน การเปรียบเทียบ การติดตามนโยบาย |
| `loop` | โทเคนตกแต่งหนึ่งตัววนซ้ำโดยไม่เปลี่ยนความหมาย | ค่าเริ่มต้นใช้ CSS อย่างเดียว | ใบ้ทิศทางการไหลแบบเงียบ ๆ ช่วงวนอย่างน้อย 3 วินาที |

มีเพียง `loop` เท่านั้นที่วนซ้ำ สถานะคิว การพิมพ์ ค่าในฟิลด์ ผลการประเมินนโยบาย การครอบคลุม และรายการบันทึกตรวจสอบ ต้องใช้ `reveal` หรือ `step` และต้องจบที่สถานะสมบูรณ์

`reveal` เป็นโหมดเล่นอัตโนมัติเพียงโหมดเดียวที่ได้รับอนุญาต โดยเล่นได้หนึ่งครั้งเมื่อโหลดหน้าเริ่มต้น หากผู้ใช้ขอการเคลื่อนไหวไว้อย่างชัดเจน และหลังจากนั้นจะคงสถานะสมบูรณ์ ห้ามเริ่มใหม่เมื่อเลื่อนกลับเข้ามาในวิวพอร์ต หรือเล่นซ้ำโดยไม่มีการกด Replay อย่างชัดเจน

## ข้อกำหนดการปรับปรุงแบบ static-first

1. **ซอร์สต้องสมบูรณ์** ทุกโหนด ป้าย การเชื่อมต่อ สถานะ และผลลัพธ์เชิงความหมายต้องมองเห็นได้ใน HTML/SVG ก่อนการปรับปรุง มีเพียง selector ที่อยู่ใต้ `.motion-ready` เท่านั้นที่ซ่อนหรือแปลงรูปร่างได้
2. **การจับภาพที่คงที่** เมื่อเปิดครั้งแรกด้วย `data-frame="static"`, `?motion=static`, การพิมพ์, การปิด JavaScript และการส่งออก SVG แบบเดี่ยว ต้องแสดงเฟรมที่สมบูรณ์และซ่อนตัวควบคุมกับโทเคนตกแต่ง ห้ามจับภาพหลังจากรอช่วงเวลาตามอำเภอใจ
3. **CSS เป็นเจ้าของการแสดงผล** ใช้ CSS transition/keyframe สำหรับการปรากฏและการเคลื่อนที่ อนุญาตให้ใช้ JavaScript อินไลน์ขั้นต่ำเพื่อผูกตัวควบคุมที่ระบุชัดเจน อัปเดตแอตทริบิวต์ของขั้นตอนหรือสถานะ ตั้งเวลาขั้นตอนแบบกำหนดแน่นอน และอัปเดตพื้นที่สถานะสดที่กำหนดไว้เท่านั้น ห้ามมี fetch การแทรก markup การวัดเส้นทาง หรือการเปลี่ยนป้ายและค่าเชิงความหมายของแผนภาพ
4. **นาฬิกาเดียว** ใช้ `--motion-fast: 160ms`, `--motion-step: 480ms`, `--motion-hold: 720ms` และ `--motion-total` ไม่เกิน `8000ms` คำนวณดีเลย์จากจำนวนขั้นตอนที่เป็นจำนวนเต็ม ห้ามใช้การสุ่ม สปริง หรือการจับเวลาจาก transition event
5. **ลำดับที่ชัดเจน** ระบุรายการด้วย `data-motion-item data-step="N"` โดยที่ N เป็นจำนวนเต็ม 1–8 ลำดับ DOM ต้องตรงกับลำดับการเล่าเรื่อง และในแต่ละขั้นตอนเข้ามาได้ไม่เกินสองรายการ
6. **จุดจบที่คงที่** เมื่อเล่นจบ รายการทั้งหมดต้องแสดงและตั้ง `data-frame="end"` การ Replay ต้องรีเซ็ตกลับไปขั้นตอน 0 ก่อน การ Pause ต้องล้าง timer ที่รอดำเนินการ และการ Resume ต้องเดินต่อจากขั้นตอนเดิม
7. **สถานะที่จำกัดขอบเขต** ตัวควบคุมทำงานกับ `[data-motion-root]` ที่ใกล้ที่สุดเท่านั้น ID, timer, live region และสถานะขั้นตอนต้องไม่ข้ามขอบเขตของแต่ละรูป
8. **เริ่มต้นอย่างปลอดภัยเมื่อล้มเหลว** JavaScript จะเพิ่ม `.motion-ready` ก็ต่อเมื่อผูกตัวควบคุมแล้วและการเรนเดอร์เริ่มต้นสำเร็จ หากสคริปต์ผิดพลาดก่อนจุดนี้ ซอร์สที่สมบูรณ์จะยังคงมองเห็นอยู่

## ไพรมิทีฟเชิงความหมาย (Semantic primitives)

ทุกไพรมิทีฟต้องมีข้อความ ตัวเลข สัญลักษณ์ pattern หรือเส้นขอบ นอกเหนือจากสี

| Primitive | Mechanism | Static / reduced-motion result | Limit |
|---|---|---|---|
| **Path draw** (การวาดเส้นทาง) | เส้นทางตกแต่งที่ซ้ำกันพร้อม `pathLength="1"` และ dash offset ที่เคลื่อนไหว | การเชื่อมต่อที่มีป้ายพื้นฐานยังคงมองเห็น | ไม่เกิน 2 เส้นทาง ใช้งานได้ทีละเส้น |
| **Staggered reveal** (การปรากฏแบบทยอย) | `data-motion-item` และ opacity/translate ไม่เกิน 8px | ทุกขั้นตอนมองเห็นได้ | ไม่เกิน 8 ขั้นตอน 12 รายการ |
| **Queue counter** (การนับคิว) | ช่องคงที่ การปรากฏของรายการ และตัวเลขที่มองเห็นได้ | คิวสุดท้ายและจำนวนมองเห็นได้ | ไม่เกิน 5 รายการ ห้ามจัดลำดับใหม่ |
| **Typing / field population** (การพิมพ์หรือเติมฟิลด์) | สตริงที่เข้าถึงได้ครบถ้วน พร้อม overlay ตกแต่งที่ถูกตัด หรือการเปิดแถวที่มีป้าย | ข้อความหรือฟิลด์ที่สมบูรณ์แสดงครั้งเดียว | ไม่เกิน 32 ตัวอักษรที่พิมพ์ หรือ 6 ฟิลด์ |
| **Policy evaluation** (การประเมินกฎ) | แถวกฎตามลำดับพร้อมสถานะเป็นข้อความ และเส้นขอบแถวปัจจุบัน | ทุกสถานะและผลลัพธ์มองเห็นได้ | 3–6 กฎ 2 การติดตาม |
| **Flow token** (โทเคนการไหล) | โทเคนที่มี `aria-hidden` บนเส้นทางคงที่ | โทเคนถูกซ่อน การเชื่อมต่อยังคงอยู่ | โทเคนเดียว วนอย่างน้อย 3 วินาที |
| **Containment** (การครอบคลุม) | แสดงลูกก่อน แล้วจึงแสดงขอบเขตที่มีป้ายและคงอยู่ | ลูกและขอบเขตมองเห็นได้ | การเปลี่ยนขอบเขตหนึ่งครั้ง |
| **Audit append** (การต่อท้ายบันทึกตรวจสอบ) | แถวตามเวลาที่แสดงทีละแถว พร้อม timestamp และลำดับที่คงที่ | บันทึกลำดับที่สมบูรณ์มองเห็นได้ | ไม่เกิน 5 แถวที่ต่อท้าย |

ห้ามทำแอนิเมชันกับพิกัดเลย์เอาต์ เส้นทางการเชื่อมต่อ `viewBox` ขนาดโหนด หรือข้อความเชิงความหมาย ควรหลีกเลี่ยงการซูม parallax การเด้ง การสั่น เรืองแสง อนุภาค และการกะพริบแบบไม่สิ้นสุด

```css
:root {
  --motion-fast: 160ms;
  --motion-step: 480ms;
  --motion-hold: 720ms;
  --motion-total: 3600ms; /* five steps × hold; set this per diagram */
  --motion-ease: cubic-bezier(.2,.8,.2,1);
}
.motion-ready [data-motion-item] {
  opacity: .12;
  transform: translateY(8px);
  transition: opacity var(--motion-step) var(--motion-ease),
              transform var(--motion-step) var(--motion-ease);
}
.motion-ready [data-motion-item].is-visible,
.motion-ready[data-frame="end"] [data-motion-item] {
  opacity: 1;
  transform: none;
}
[data-motion-controls][hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
  [data-motion-item] { opacity: 1 !important; transform: none !important; }
  [data-motion-decorative] { display: none !important; }
  [data-motion-controls] { display: none !important; }
}
@media print {
  [data-motion-controls], [data-motion-decorative] { display: none !important; }
  [data-motion-item] { opacity: 1 !important; transform: none !important; }
}
```

## ตัวควบคุมแบบโต้ตอบและคีย์บอร์ด

ทุกรูป `step` ที่โต้ตอบได้ต้องมีปุ่มแบบ native สำหรับ **Play, Pause, Replay, Previous และ Next** โดยวางไว้นอก SVG ใช้ `data-motion-action="play|pause|replay|prev|next"` ขนาดปุ่มอย่างน้อย 44×44px มี focus ที่มองเห็นได้ มีสถานะ disabled สำหรับการกระทำที่ใช้ไม่ได้ และใช้ `aria-pressed` สำหรับสถานะ play/pause

เมื่อโฟกัสอยู่ภายใน motion root: `ArrowRight` ไปขั้นถัดไป `ArrowLeft` ย้อนกลับ `Home` รีเซ็ต `End` ไปจุดจบ `Space` สลับ play/pause เมื่อโฟกัสไม่ได้อยู่บนปุ่ม native อยู่แล้ว และปุ่ม `R` ที่ไม่มี modifier จะ Replay ห้ามดักปุ่ม `R` เมื่อกด Control, Command หรือ Alt อยู่ ห้ามดักปุ่มจาก input, ลิงก์ หรือส่วนที่ไม่เกี่ยวข้อง และห้ามย้ายโฟกัสเมื่อเฟรมเปลี่ยน

ต้องมีคำแนะนำที่มองเห็นได้ และ `role="status" aria-live="polite" aria-atomic="true"` ที่จำกัดขอบเขต พื้นที่สถานะสดนี้ต้องอยู่ใน motion root แต่อยู่นอก `[data-motion-controls]` เพื่อให้การซ่อนตัวควบคุมในโหมด reduced หรือ static ไม่ทำให้การประกาศหายไป ประกาศเฉพาะการกระทำของผู้ใช้ เช่น "ขั้นตอนที่ 3 จาก 5: จุดแยกแรก" ห้ามประกาศทุกเฟรมของการเล่นอัตโนมัติ ตัวควบคุมทำงานเฉพาะกับ `[data-motion-root]` ที่ใกล้ที่สุดเท่านั้น

ให้ใช้ [`assets/template-motion.html`](../assets/template-motion.html) แทนการสร้าง controller ใหม่ controller แบบ inline ในไฟล์นั้นคือข้อกำหนดการทำงานจริง ให้คัดลอกเนื้อหาสคริปต์นั้นตามตัวอักษร ตัว skin linter จะปฏิเสธ controller ที่ถูกแก้ไขหรือเพิ่มเข้ามา แม้จะมี `data-diagram-controls` ก็ตาม เปลี่ยนเนื้อหาแผนภาพและ ID ที่มี prefix เป็น slug ได้ แต่ต้องคงตัว controller และแอตทริบิวต์ของสถานะและตัวควบคุมไว้

## การลดการเคลื่อนไหว สี และการเข้าถึง

- `prefers-reduced-motion: reduce` จะเริ่มที่เฟรม static ที่สมบูรณ์ ปิดและซ่อนตัวควบคุมการเล่นทุกตัว ซ่อนการเคลื่อนไหวตกแต่ง และแสดง `data-motion-state="reduced"` พร้อมข้อความสถานะว่าการเล่นใช้ไม่ได้ จะไม่แสดงการประกาศขั้นตอนบางส่วนควบคู่กับเฟรมที่สมบูรณ์
- `<title>` และ `<desc>` ของ SVG อธิบายความหมายที่สมบูรณ์ ไม่ใช่แอนิเมชัน คำแนะนำการโต้ตอบยังคงเป็นข้อความ HTML ที่มองเห็นได้
- overlay ที่ตกแต่งต้องมี `aria-hidden="true" focusable="false"` ข้อความเชิงความหมายมีอยู่ในแผนผังการเข้าถึงเพียงครั้งเดียว
- สถานะต้องไม่ใช้สีอย่างเดียว การประเมินนโยบายใช้สัญลักษณ์ + `PASS/FAIL/SKIPPED/NOT REACHED` คิวแสดงจำนวน และขั้นตอนที่ active ใช้ตัวเลข/ป้าย/เส้นขอบ
- ห้ามให้มีอะไรกะพริบหรือเปลี่ยนความสว่างเกินสามครั้งต่อวินาที

## ความซับซ้อนและการกำหนดเวลาแบบแน่นอน

การเคลื่อนไหวไม่ได้เพิ่มงบประมาณของแผนภาพ static: ไม่เกิน 8 ขั้นตอนเชิงความหมาย (เป้าหมาย 3–6) ไม่เกิน 12 รายการที่ทำเครื่องหมาย ไม่เกิน 2 การปรากฏพร้อมกัน ไม่เกิน 2 เส้นทางที่วาด โทเคนการไหลวนเพียงหนึ่งวง transition 160–600ms ช่วงพัก 400–1200ms การเลื่อนไม่เกิน 24px และแอนิเมชันอัตโนมัติรวม 3–8 วินาที

มีข้อยกเว้นหนึ่งข้อสำหรับขอบเขตการเลื่อนในรูป exploded axonometric: ชิ้นส่วนอาจเลื่อนขึ้นตรง ๆ เป็นระยะเท่ากับระยะแยกชิ้นส่วนพอดี ซึ่งคือค่า `--lift` ที่ประกาศไว้ และ `scripts/verify-exploded.py` จะตรวจสอบกับเรขาคณิต (`type-exploded.md`) องค์ประกอบอื่นในรูปนั้นต้องเลื่อนไม่เกิน 24px และประเภทอื่นยังคงใช้ขีดจำกัดเดิม

ประกาศ `data-step-count` และห้ามอนุมานจำนวนขั้นตอนจาก transition event ตั้ง `--motion-total` เป็นจำนวนขั้นตอนคูณ `--motion-hold` และให้ค่านี้อยู่ในงบ 8 วินาที ใช้ `setTimeout` เพียงชุดเดียวต่อ root โดยให้ช่วงพักดึงจาก `--motion-hold` ล้างเมื่อ Pause, Replay, หน้าถูกซ่อน และทันทีหลังเรนเดอร์ขั้นตอนสุดท้าย ห้ามใช้ `setInterval` กับการเล่นเชิงความหมาย เมื่อ `document.visibilityState` เป็น hidden ให้ Pause และห้ามชดเชยเวลาที่พลาดไปภายหลัง `?motion=step&step=N` อาจแสดงเฟรมแน่นอนที่ไม่มีระยะเวลาเพื่อใช้ทดสอบการเปรียบเทียบภาพ เฉพาะเมื่อ `N` เป็นจำนวนเต็มฐานสิบที่ไม่ติดลบตั้งแต่ 0 ถึง `data-step-count` เท่านั้น หากค่าขาดหาย เป็นเศษส่วน ติดลบ หรือเกินงบ ให้ใช้การเล่นปกติ

สัญญาการจับภาพสถานะสุดท้ายเป็นแบบ synchronous: `?motion=static`, `<html data-motion="static">` หรือโหมด `none` จะแสดงทุกรายการเชิงความหมาย ซ่อนตัวควบคุมและ overlay ที่ตกแต่ง และตั้ง `data-frame="static"` รอ `document.fonts.ready` ก่อนจับภาพ ตัว verifier ของการตัดขอบ (clipping) ที่เรนเดอร์แล้วใช้ URL static เดียวกันนี้ก่อนเปรียบเทียบการวาดที่เขียนไว้กับการวาดหลังปล่อย overflow การจับภาพสองครั้งจาก URL, viewport, ฟอนต์ และ device scale เดียวกันต้องได้พิกเซลเหมือนกันทุกประการ ห้ามใช้ดีเลย์แบบสุ่ม ID ที่สร้างขึ้น นาฬิกา หรือการวัดเส้นทางขณะรัน

## การส่งออกและการตรวจสอบ

การส่งออก PNG และ SVG เป็นอาร์ติแฟกต์สถานะสุดท้ายแบบ static เว้นแต่ผู้ใช้ขอขั้นตอนที่ระบุชื่อไว้ชัดเจน ก่อนจับภาพให้เปิด `?motion=static` รอ `document.fonts.ready` และยืนยันว่า `data-frame="static"` การดึง SVG จะไม่รวมตัวควบคุม HTML และ script ซอร์สเชิงความหมายที่มองเห็นได้ทำให้ผลลัพธ์สมบูรณ์

รันคำสั่ง:

```bash
python3 scripts/verify-motion.py path/to/animated-diagram.html
python3 scripts/test-verify-motion.py
python3 scripts/lint-skin.py path/to/animated-diagram.html
```

verifier ตรวจการประกาศโหมดและสถานะ ลำดับขั้นตอนที่ต่อเนื่อง งบประมาณแอนิเมชัน การตั้งชื่อ SVG ที่สมบูรณ์ การมองเห็นของซอร์สโดยไม่มี JavaScript การเข้าถึงองค์ประกอบตกแต่ง ชุดตัวควบคุมครบถ้วน live status CSS สำหรับ reduced-motion และการพิมพ์ การจัดการคีย์บอร์ด การ pause เมื่อหน้าถูกซ่อน การ override ของ static/test ที่จำกัดขอบเขต การหยุดทันทีที่ขั้นตอนสุดท้าย และความตรงกันของ controller มาตรฐานแบบตรงตัว ไอคอน SVG ที่ root และมี `aria-hidden="true"` ได้รับการยกเว้นจากการตรวจการตั้งชื่อแผนภาพ แต่เอกสารยังต้องมี SVG ที่เข้าถึงได้ (ตัวอย่าง policy-trace ต้องมีเพียงหนึ่งชิ้น) เทสต์เชิงโจมตีจะแก้ไข template มาตรฐานเพื่อยืนยันว่าความล้มเหลวแต่ละข้อถูกปฏิเสธ

จากนั้นตรวจสอบในเบราว์เซอร์ดังนี้:

1. ปิด JavaScript: แผนภาพที่สมบูรณ์ยังคงมองเห็นและมีความหมายครบถ้วน
2. จำลอง `prefers-reduced-motion: reduce`: สถานะสุดท้ายสมบูรณ์ ตัวควบคุมการเล่นถูกซ่อนและปิดใช้งาน และสถานะ DOM แจ้งว่าการเล่นใช้ไม่ได้
3. ใช้คีย์บอร์ดเท่านั้น: Tab ไปถึงตัวควบคุม native แต่ละตัว Enter/Space ทำงานได้ Left/Right/Home/End ก้าวขั้นตอนได้โดยไม่ย้ายโฟกัส
4. Pause, Resume และ Replay สองครั้ง: ลำดับและสถานะสุดท้ายต้องเหมือนกัน
5. จับภาพ `?motion=static` สองครั้งหลัง `document.fonts.ready`: พิกเซลต้องคงที่
6. ดูตัวอย่างก่อนพิมพ์ และส่งออก PNG/SVG: ตัวควบคุมและโทเคนตกแต่งต้องไม่ปรากฏ ขณะที่ป้ายและความสัมพันธ์เชิงความหมายทั้งหมดยังคงอยู่

## Anti-patterns

- เล่นอัตโนมัติโดยไม่ได้ขอ เล่นอัตโนมัตินอกเหนือจากการเล่น `reveal` หนึ่งครั้งที่ได้รับอนุญาต เล่นซ้ำเมื่อเลื่อนกลับเข้าวิวพอร์ต หรือลูปเชิงความหมายที่ไม่สิ้นสุด
- เฟรม no-JS หรือ reduced-motion ที่ว่างเปล่าหรือไม่สมบูรณ์
- การเคลื่อนไหวที่พยายามกู้แผนภาพ static ที่หนาแน่นเกินไปหรือไม่มีป้ายกำกับ
- ผลผ่าน/ไม่ผ่าน ความเต็มของคิว หรือผลลัพธ์ที่แสดงด้วยเฉดสีเพียงอย่างเดียว
- สคริปต์จากระยะไกล ตรรกะแอปพลิเคชันทั่วไป การคำนวณเรขาคณิตขณะรัน หรือข้อความเชิงความหมายที่ซ้ำกัน
- การจับภาพโดยรอเวลานาฬิกาจริงแทนการ override แบบ static ที่ระบุชัดเจน
- การแสดงรายละเอียดที่ซ่อนเนื้อหาเชิงความหมายไว้หลัง hover หรือ `:target` การเคลื่อนไหวใช้อธิบายการเปลี่ยนแปลงตามลำดับ ส่วนรายละเอียดที่ต้องกดดูเมื่อต้องการควรอยู่ในแผนภาพที่สอง (ภาพรวมและรายละเอียด, SKILL.md §7) ไม่ใช่แผงที่ซ่อนไว้ เฟรมเริ่มต้นที่ไม่มีการโต้ตอบต้องแสดงข้อมูลทุกอย่าง เพราะการส่งออก PNG การพิมพ์ และ embed จะจับได้เฉพาะเฟรมนั้น

มีข้อยกเว้นหนึ่งข้อ: `<title>` ซ้อนอยู่ภายในกลุ่มโหนด ซึ่งเป็น tooltip ดั้งเดิมของเบราว์เซอร์ อาจมีคำอธิบายขยายสั้น ๆ ของสิ่งที่แผนภาพระบุป้ายไว้แล้ว หากไม่แสดง ก็ไม่สูญเสียความหมายที่สำคัญ