# Style Guide

**แหล่งข้อมูลกลางเพียงแห่งเดียว (single source of truth) สำหรับสี typography และ token** ทุก diagram จะดึงค่าจากไฟล์นี้ ไม่ใช่จากค่า hex ที่ใส่ไว้ในไฟล์อ้างอิงอื่น หากต้องการเปลี่ยน skin ของ Diagram Design ให้แก้ไขไฟล์นี้

skin เริ่มต้นใช้ชุดสีโทน editorial เย็นตา — พื้นหลัง white-smoke หมึก jet-black สีเน้น burnt-tangerine และสีรอง blue-slate ออกแบบมาให้ดูดีพร้อมใช้งานทันที สามารถสลับค่าเหล่านี้ (หรือรัน [`onboarding.md`](onboarding.md)) แล้วทุก diagram ใหม่จะรับ skin ใหม่ไปใช้โดยไม่ต้องแก้ logic เฉพาะประเภท

หากต้องการสร้างชุดสีของคุณเองจาก URL ของเว็บไซต์ ดูที่ [`onboarding.md`](onboarding.md)

---

## Tokens

### บทบาทเชิงความหมาย (Semantic roles)

ทุก token จะถูกอ้างอิงด้วย **semantic role** ไม่ใช่ค่า hex ไฟล์อ้างอิงประเภท (`type-*.md`) และ SKILL.md จะระบุว่า `accent` แทนที่จะเป็น `#bf4520`

| Role | จุดประสงค์ | ค่าเริ่มต้น (light) | ค่าเริ่มต้น (dark) |
|---|---|---|---|
| `paper` | พื้นหลังหน้ากระดาษ, สีพื้นเริ่มต้นของ node | `#f5f5f5` (white-smoke) | `#2d3142` (jet-black) |
| `paper-2` | พื้นหลัง container ของ diagram, สีพื้นรอง | `#ececec` | `#393e53` |
| `ink` | ข้อความหลัก, เส้นขอบหลัก | `#2d3142` (jet-black) | `#f5f5f5` (white-smoke) |
| `ink-strong` | ข้อความ contrast สูงบนพื้นสี accent โทนอุ่น | `#111111` | `#111111` |
| `muted` | ข้อความรอง, เส้นลูกศรเริ่มต้น | `#4f5d75` (blue-slate) | `#bfc0c0` (silver) |
| `soft` | sublabel, label ของขอบเขต | `#5a6580` | `#949eb2` |
| `rule` | เส้นขอบบาง (hairline) | `rgba(45,49,66,0.12)` | `rgba(245,245,245,0.12)` |
| `rule-solid` | เส้นขอบที่เข้มขึ้น, เส้นฐาน (baseline) | `#bfc0c0` (silver) | `rgba(191,192,192,0.25)` |
| `accent` | จุดโฟกัส / สูงสุด 1–2 จุดต่อ diagram | `#bf4520` (burnt-tangerine) | `#f08a59` |
| `accent-tint` | สีพื้นสำหรับกล่องที่มีขอบเป็น accent | `rgba(191,69,32,0.08)` | `rgba(240,138,89,0.10)` |
| `link` | การเรียก HTTP/API, ลูกศรภายนอก | `#2e5aa8` | `#739fdf` |

> **แหล่งที่มาของชุดสีแบรนด์:** skin นี้แมปมาจากชุดสีแบรนด์ 5 สี ได้แก่ `jet-black #2d3142`, `silver #bfc0c0`, `white-smoke #f5f5f5`, `atomic-tangerine`, `blue-slate #4f5d75` ค่า `accent` ในโหมด light ไม่ใช่สีส้ม tangerine ดิบของแบรนด์ เนื่องจากสี atomic-tangerine ดิบมีอัตราส่วน contrast บน `paper` เพียง 2.86:1 ซึ่งจางเกินไปสำหรับลูกศรหรือ label จึงปรับให้เข้มขึ้นเป็น `#bf4520` ในเฉดสีเดียวกันจนผ่านเกณฑ์ 4.5:1 สำหรับข้อความ ส่วน token `soft`, `rule` และ `link` ถูกสร้างต่อยอด (สี slate ที่เข้มขึ้น, สี ink ที่ปรับ opacity และเฉดสีอิ่มตัวในตระกูล blue-slate) เพื่อรองรับบทบาทที่ชุดสีแบรนด์ไม่ได้ระบุไว้โดยตรง ค่าที่สร้างขึ้นใหม่ทั้งหมดต้องผ่านข้อกำหนดด้าน contrast ด้านล่าง

### ข้อกำหนดด้าน Contrast (Contrast contract)

ทุก token ต้องผ่านเกณฑ์สำหรับแต่ละบทบาทที่ใช้งาน เทียบกับพื้นหลังที่วางอยู่จริงในทั้งสอง skin สคริปต์ `scripts/verify-contrast.py` จะคำนวณอัตราส่วน WCAG 2.x สำหรับทุกแถวด้านบนเทียบกับ `paper` ของ skin นั้นๆ (สำหรับ `ink-strong` จะเทียบกับสีพื้น `accent` ที่ opacity 0.85) และจะทำให้ CI ไม่ผ่านหากมีค่าใดต่ำกว่าเกณฑ์

| การใช้งาน | ค่าต่ำสุดเทียบกับพื้นหลังจริง |
|---|---|
| ข้อความปกติ รวมถึง `soft`, `link` หรือ `accent` ที่ใช้เป็นข้อความ | 4.5:1 |
| ข้อความขนาดใหญ่ (24px+ หรือ 18.7px+ ที่น้ำหนัก 600+) | 3:1 |
| สัญลักษณ์สำคัญที่ไม่ใช่ข้อความ: เส้น, ลูกศร, เส้นขอบ, เส้นโฟกัส, จุดข้อมูล | 3:1 เทียบกับสีข้างเคียง |
| เส้นตกแต่งและสีพื้นโปร่งแสง (`rule`, `rule-solid`, `paper-2`, `accent-tint`, สีพื้นที่ปรับ opacity) | ไม่มีเกณฑ์ขั้นต่ำ แต่ต้องไม่ใช้เป็นตัวสื่อความหมายเพียงอย่างเดียว |

- **token ที่ใช้หลายบทบาทต้องผ่านเกณฑ์ทุกบทบาท** `accent` เป็นทั้งเส้นในจุดหนึ่งและเป็น label ในอีกจุดหนึ่ง จึงต้องยึดเกณฑ์ 4.5:1 ไม่ใช่ 3:1 เหมือนเส้นเพียงอย่างเดียว อย่าเหมาเอาเองว่า token นั้นไม่ใช่ข้อความเพียงเพราะส่วนใหญ่มักใช้แบบนั้น
- **สีโปร่งแสงจะถูกผสมสีก่อนคำนวณ** สีพื้นหรือเส้นแบบ `rgba()` จะถูกนำมาผสมทับบน `paper` ก่อนวัดอัตราส่วน ค่าที่ผ่านเกณฑ์เมื่อทึบแสงอาจไม่ผ่านเมื่อใช้ opacity 0.5
- **พื้นผิวอื่นที่ไม่ใช่ `paper` จะลด contrast ลง** ภายในกล่อง `accent-tint` หรือบน `paper-2` อัตราส่วนทุกค่าจะลดลง ให้วัดข้อความที่วางตรงนั้นเทียบกับพื้นผิวดังกล่าว ไม่ใช่เทียบกับ `paper`
- **ค่าเริ่มต้นปัจจุบัน:** โหมด light `accent` 4.71:1, `soft` 5.34:1, `link` 6.13:1, `muted` 6.11:1 บน `#f5f5f5`; โหมด dark `accent` 5.21:1, `soft` 4.78:1, `link` 4.76:1 บน `#2d3142`

### กฎการกลับสี (light → dark)

ค่า `rgba(45,49,66, X)` ใดๆ ในโหมด light จะเปลี่ยนเป็น `rgba(245,245,245, X)` ในโหมด dark ใช้ opacity เท่าเดิม เพียงแค่กลับค่า RGB ส่วนสี `accent` จะปรับเฉดให้สว่างขึ้นเล็กน้อยเพื่อให้อ่านง่ายบน `paper` สีเข้ม

### ชุดสีสำหรับ Series (เฉพาะแผนภูมิแบบ multi-series)

ชุดสีขนาดเล็กที่ลดความอิ่มตัวในโทน editorial สำหรับแผนภูมิที่จำเป็นต้องแยกแยะข้อมูลหลายชุดที่ซ้อนทับกัน (ปัจจุบันคือ: **radar**) กฎ "1-focal" ยังคงใช้เหมือนเดิม — `accent` สงวนไว้สำหรับ series หลัก ส่วนชุดสีด้านล่างใช้กับ series ที่เหลือ

| Token | Light | Dark | หมายเหตุ |
|---|---|---|---|
| `series-1` | `#7c8f6f` (sage) | `#9caf8f` | series รอง |
| `series-2` | `#5e7a9b` (dusty-blue) | `#82a0c0` | series รอง |
| `series-3` | `#b8915a` (mustard) | `#d3ad7a` | series รอง |
| `series-4` | `#9c6b50` (rust-brown) | `#b88670` | series รอง |
| `series-5` | `#6e6479` (slate) | `#8d8298` | series รอง |

สีพื้นใช้ opacity `0.18` ในโหมด light และ `0.22` ในโหมด dark ส่วนเส้นขอบใช้สีเต็ม **ห้ามนำ token เหล่านี้ไปใช้ย้อนหลังกับประเภทอื่นที่ไม่ใช่แผนภูมิ** — architecture, swimlane และอื่นๆ ยังคงใช้สีในกลุ่ม muted-ink ต่อไป ชุดสี series เป็นตัวเลือกเสริมสำหรับ diagram ที่รูปทรงซ้อนทับกันจนต้องใช้สีแยกแยะ ไม่ใช่ข้ออ้างในการเพิ่มสีในส่วนอื่น

### Terminal skin (ตัวเลือกเสริม)

ชุดสีที่สมบูรณ์ในตัวเองสำหรับ primitive หน้าต่าง terminal (ดู [primitive-terminal.md](primitive-terminal.md)) — เป็นสไตล์หน้าต่าง CLI สำหรับโพสต์เครื่องมือพัฒนาและ social card เชิงเทคนิค ตัวเลือกนี้ไม่ได้มาแทนที่ skin เริ่มต้นด้านบนและไม่ได้รับผลกระทบจาก onboarding แต่เป็น skin ตายตัวชุดที่สองที่คุณเลือกเปิดใช้เป็นราย diagram ได้

| Token | Hex | จุดประสงค์ |
|---|---|---|
| `terminal-page` | `#0a0a0a` | พื้นหลังหน้าเว็บด้านหลังหน้าต่าง |
| `terminal-paper` | `#141414` | ตัวหน้าต่าง, สีพื้นของ node |
| `terminal-bar` | `#1b1b1b` | แถบ Titlebar |
| `terminal-border` | `#2b2b2b` | ขอบหน้าต่าง, เส้นบาง (hairline) |
| `terminal-ink` | `#f5f5f5` | ข้อความหลัก, เส้นขอบหลัก (ใช้สี white-smoke เดียวกับ `ink` เริ่มต้น) |
| `terminal-muted` | `#9a9a9a` | ข้อความรอง, sublabel, เส้นขอบวงแหวน |
| `terminal-soft` | `#5c5c5c` | ระดับตติยภูมิ — จุดที่ไม่ได้ใช้งาน, เส้นซี่ล้อ (spoke) |
| `terminal-accent` | `#ff5a36` | สีเน้นเพียงสีเดียว — จุดโฟกัส, เครื่องหมาย prompt, จุดที่กำลังใช้งาน |
| `terminal-accent-tint` | `rgba(255,90,54,0.12)` | สีพื้นสำหรับกล่องที่มีขอบเป็น accent |

**กฎ 1-accent ยังคงใช้เหมือนเดิม** ทุกอย่างที่ไม่ใช่ `terminal-ink` หรือ `terminal-muted`/`terminal-soft` ควรใช้ `terminal-accent` — ห้ามเพิ่มเฉดสีที่สองเด็ดขาด

---

## Typography

| Role | Family | Size | Weight | การใช้งาน |
|---|---|---|---|---|
| `title` | Instrument Serif | 1.75rem | 400 | H1 ของหน้า |
| `node-name` | Geist (sans) | 12px | 600 | label ที่คนอ่านเข้าใจได้ |
| `sublabel` | Geist Mono | 9px | 400 | Port, protocol, URL, ชนิดข้อมูล (field type) |
| `eyebrow` | Geist Mono | 7–8px | 500, tracked 0.18em, uppercase | tag ประเภท, label ของแกน |
| `arrow-label` | Geist Mono | 8px | 400, tracked 0.06em | คำอธิบายบนลูกศร |
| `callout` | Instrument Serif *italic* | 14px | 400 | หมายเหตุประกอบสไตล์ editorial เท่านั้น |

### Font stack

```html
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&family=Noto+Serif:ital@0;1&family=Noto+Sans+KR:wght@400;500;600&family=Noto+Serif+KR:wght@400&family=Noto+Sans+TC:wght@400;500;600&family=Noto+Serif+TC:wght@400&display=swap" rel="stylesheet">
```

### แหล่งที่มาของ font

แหล่งที่มาของ font เป็นตัวกำหนดว่า diagram จะส่ง network request หรือไม่ ค่านี้เป็นการตั้งค่าของ skin ดังนั้น profile ที่บันทึกไว้จึงเก็บค่านี้ไปด้วย

Font source: `web`

| ค่า | สิ่งที่ส่งมาด้วย | Network |
|---|---|---|
| `web` (ค่าเริ่มต้น) | Google Fonts `<link>` ด้านบน; ข้อความแสดงผลด้วย Instrument Serif, Geist และ Geist Mono | ส่ง stylesheet request หนึ่งครั้งไปที่ `fonts.googleapis.com` พร้อมไฟล์ font |
| `system` | ไม่มี font `<link>`; ทุก family stack จะ fallback ไปใช้ serif, sans และ monospace ของแพลตฟอร์มนั้นเอง | ไม่มี |

ใช้ `system` เมื่อผู้ใช้ต้องการผลลัพธ์แบบ offline, system fonts หรือไม่ใช้ Google Fonts หรือเมื่อบรรทัดนี้ระบุเป็น `system` ในโหมด `system`:

- ตัด font `<link>` (และ `@import` ตอน export) ออกทั้งหมด คง `font-family` stack ทุกอันไว้ตามเดิม: แต่ละอันลงท้ายด้วย generic family (`serif`, `system-ui, sans-serif`, `ui-monospace, monospace`) อยู่แล้ว ดังนั้นผู้ที่ติดตั้ง Geist ไว้ในเครื่องจะยังคงเห็น Geist ส่วนคนอื่นจะได้ system face ของตัวเอง
- fallback faces มี metrics ต่างจาก Geist จึงควรคง label padding 8px ไว้ตามเดิม แทนที่จะตัดขอบกล่องให้พอดีกับขนาดของ Geist
- Export ด้วย `python3 scripts/export_svg.py <file> --system-fonts` และตรวจสอบด้วย `python3 scripts/self_check.py --offline <file>` ซึ่งจะ fail หากยังมี Google Fonts link หลงเหลืออยู่

การทำงานเริ่มต้นของ render linter (`lint-render.py` แบบบล็อก network) จะวัดผลจาก fallback rendering แบบนี้พอดี ดังนั้น template และตัวอย่างที่ส่งมาทั้งหมดจึงผ่านการตรวจสอบในโหมด system-font แล้ว

หากต้องการคงหน้าตาแบบ editorial โดยไม่ต่อ network เลย ให้ติดตั้ง Instrument Serif, Geist และ Geist Mono ไว้ในเครื่อง (ทั้งสามเป็น SIL Open Font License) แล้วใช้ `system`: stack จะเลือกใช้ font ที่ติดตั้งไว้ก่อนเป็นอันดับแรก

### Label ภาษาเกาหลี

Geist และ Instrument Serif ไม่มีอักษร Hangul ดังนั้น `<text>` ภาษาเกาหลีจะขยาย family ของตัวเองต่อท้าย — ห้ามเปลี่ยน skin:

```svg
<text font-family="'Geist', 'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif">결제 서비스</text>
```

Noto ทั้งสองแบบรวมอยู่ใน font link ด้านบนแล้ว web font จึงทำงานก่อน font ที่ติดตั้งในเครื่อง ทำให้ไฟล์เดียวกันแสดงผลเหมือนกันทั้งบน macOS, Windows และเบราว์เซอร์ของผู้ตรวจ ส่วน local families จะต่อท้ายไว้สำหรับการดูแบบ offline ชื่อหน้า (page titles) ต้องใช้ serif คู่กัน — `'Instrument Serif', 'Noto Serif KR', serif` — ไม่เช่นนั้นชื่อที่ผสม Latin/Korean จะไปดึง generic serif ของแพลตฟอร์มมาใช้กับ Hangul ทำให้ทั้งสองส่วนดูขัดกัน endpoint `css2` ของ Google จะแบ่ง slice ภาษาเกาหลีตาม unicode-range ดังนั้น diagram ที่มี label ภาษาเกาหลีไม่กี่จุดก็จะดาวน์โหลดเฉพาะ slice ที่ใช้งานจริง template ทั้งสี่แบบใส่ทั้งสอง font ไว้เพราะ diagram ใหม่อาจมี Hangul ส่วนตัวอย่างที่มีเฉพาะ Latin จะใช้ link ที่สั้นกว่า เนื่องจากไฟล์ที่ไม่มี Hangul ไม่จำเป็นต้องโหลดมา resolve

**งบประมาณความกว้าง (Width budget)** วัดแบบรายตัวอักษร ไม่ใช่วัดรายสคริปต์: **อักขระ Unicode แบบ wide หรือ full-width ทุกตัวใช้ความกว้าง 1em, อักขระอื่นใช้ความกว้างตาม Latin advance ของ font นั้น** (0.60em สำหรับ sans, 0.62em สำหรับ mono) และเครื่องหมาย nonspacing/enclosing ไม่คิดความกว้าง นำผลรวมของทั้งสตริงมาคูณด้วยขนาด font จะได้ความกว้างข้อความ จากนั้นบวก padding แล้วปัดขนาดกล่องขึ้นให้เป็นพหุคูณของ 4 `verify-treemap.py` บังคับใช้ความกว้างข้อความแบบนี้กับ cell labels ของ treemap โดยตรง ส่วน `scripts/self_check.py` ของ skill จะใช้สูตรความกว้างเดียวกันบวกกับ letter-spacing กับข้อความที่อยู่ในกล่องที่มองเห็นได้ทุกประเภท และจะ fail หาก label ล้นขอบกล่องเกิน 0.3em สำหรับ padding, การปัดเศษ และ label บน arrow-label masks สีกระดาษไม่ได้ถูกตรวจเช็ก จึงเป็นหน้าที่ของคุณที่ต้องคุมให้ถูกต้อง

การนับตามสคริปต์คือกับดัก `주문 v2.1` ประกอบด้วยพยางค์ full-width สองตัวและอักขระแคบห้าตัว สูตรที่นับแยกเฉพาะ Hangul, ตัวอักษร Latin และช่องว่างจะตกหล่น `2`, `.` และ `1` ไปโดยไม่รู้ตัว แล้วคำนวณขนาดกล่องสำหรับแค่สี่ตัวจากทั้งหมดเจ็ดตัว อักขระที่แสดงผลทุกตัวมีต้นทุนความกว้าง — ให้วัดรายตัวอักษรเสมอ ห้ามวัดรายสคริปต์

จาก metrics ของ Hangul จึงเกิดกฎสามข้อ:

- **Sublabels ให้คงเป็น Latin** พอร์ต, โปรโตคอล, ชนิดฟิลด์ และ URL เป็น Latin อยู่แล้ว — ให้ใช้ `Geist Mono` ต่อไปและไม่ต้องแปล Hangul ใน sublabel แบบ mono ขนาด 9px อ่านไม่ออกและไม่มี mono face ให้ fallback
- **ขั้นต่ำ 12px** Hangul จะเริ่มพร่ามัวเมื่อเล็กกว่า 12px หากชื่อภาษาเกาหลีใส่ไม่พอที่ 12px ให้ตัดทอนชื่อ — ห้ามย่อขนาดตัวอักษร
- **Arrow labels, eyebrows และ legend text ต้องเปลี่ยนรูปแบบ** ตำแหน่งเหล่านั้นใช้ Geist Mono ขนาด 7–8px ตัวพิมพ์ใหญ่ทั้งหมดและเพิ่ม tracking ซึ่ง Hangul ไม่มีทั้ง font รองรับและความอ่านง่าย label ภาษาเกาหลีในตำแหน่งดังกล่าวจึงต้องเปลี่ยนเป็น sans ขนาด 12px weight 500 แบบไม่ใส่ tracking และไม่แปลงเป็นตัวพิมพ์ใหญ่ พร้อมขยาย mask rect ให้พอดี (สูง 16px, ความกว้างตาม budget ด้านบน และปัดขึ้นเป็นพหุคูณของ 4 เช่นเดิม) ส่วน label ภาษา Latin ใน diagram เดียวกันยังคงใช้รูปแบบ mono ตามเดิม

**กฎหลัก:** Mono ใช้สำหรับเนื้อหา*เชิงเทคนิค* (พอร์ต, คำสั่ง, URL, ชนิดฟิลด์) ชื่อต่าง ๆ ใช้ Geist sans ชื่อหน้าใช้ Instrument Serif ส่วน Instrument Serif ตัวเอียงสงวนไว้สำหรับ annotation callouts (ดู [primitive-annotation.md](primitive-annotation.md)) **ห้ามใช้ JetBrains Mono** เป็น font เหมาเข่งสำหรับ "dev" เด็ดขาด

### Label ภาษาจีนตัวเต็ม

Geist และ Instrument Serif ไม่มีอักษร Han ดังนั้น `<text>` ภาษาจีนตัวเต็มจะขยาย family ของตัวเองต่อท้าย — ห้ามเปลี่ยน skin:

```svg
<text font-family="'Geist', 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif">請求項比對</text>
```

Noto TC ทั้งสองแบบรวมอยู่ใน font link ด้านบนแล้ว web font จึงทำงานก่อน font ที่ติดตั้งในเครื่อง ทำให้ไฟล์เดียวกันแสดงผลเหมือนกันทั้งบน macOS, Windows และเบราว์เซอร์ของผู้ตรวจ ส่วน local families จะต่อท้ายไว้สำหรับการดูแบบ offline ชื่อหน้า (page titles) ต้องใช้ serif คู่กัน — `'Instrument Serif', 'Noto Serif TC', serif` — ไม่เช่นนั้นชื่อที่ผสม Latin/Han จะไปดึง generic serif ของแพลตฟอร์มมาใช้กับ Han ทำให้ทั้งสองส่วนดูขัดกัน endpoint `css2` ของ Google จะแบ่ง slice ภาษาจีนตาม unicode-range ดังนั้น diagram ที่มี label ภาษาจีนไม่กี่จุดก็จะดาวน์โหลดเฉพาะ slice ที่ใช้งานจริง

**งบประมาณความกว้าง (Width budget)** กติกาแบบรายตัวอักษรด้านบนยังคงเหมือนเดิม: อักขระ Unicode แบบ wide หรือ full-width ทุกตัวใช้ความกว้าง 1em, อักขระอื่นใช้ความกว้างตาม Latin advance ของ font นั้น และเครื่องหมาย nonspacing ไม่คิดความกว้าง เครื่องหมายวรรคตอนแบบ full-width — `（）「」，。：` — นับเป็น wide และใช้ความกว้าง 1em เช่นกัน ซึ่งเป็นส่วนที่มักถูกมองข้ามบ่อยที่สุด

การนับตามสคริปต์คือกับดัก `請求項 v2.1` มีอักขระ full-width สามตัวและอักขระแคบห้าตัว สูตรที่นับแยกเฉพาะ Han และตัวอักษร Latin จะตกหล่น `2`, `.` และ `1` ไปโดยไม่รู้ตัว แล้วคำนวณขนาดกล่องสำหรับแค่หกตัวจากทั้งหมดเก้าตัว

จาก metrics ของ Han จึงเกิดกฎสามข้อ ซึ่งล้อตามกฎของ Hangul:

- **Sublabels ให้คงเป็น Latin** พอร์ต, โปรโตคอล, ชนิดฟิลด์ และ URL เป็น Latin อยู่แล้ว — ให้ใช้ `Geist Mono` ต่อไปและไม่ต้องแปล Han ใน sublabel แบบ mono ขนาด 9px อ่านไม่ออกและไม่มี mono face ให้ fallback ยกเว้น sublabel ที่เป็นข้อความบรรยายไม่ใช่ค่าข้อมูล อาจใช้ภาษาจีนได้ แต่ต้องเปลี่ยนรูปแบบตามกฎข้อที่สามด้านล่าง
- **ขั้นต่ำ 12px** Han อัดเส้นขีดไว้ใน em box เดียวกันมากกว่า Hangul ดังนั้นเพดานขั้นต่ำ 12px จึงบังคับใช้อย่างเข้มงวดไม่แพ้กัน หากชื่อภาษาจีนใส่ไม่พอที่ 12px ให้ตัดทอนชื่อ — ห้ามย่อขนาดตัวอักษร
- **Arrow labels, eyebrows และ legend text ต้องเปลี่ยนรูปแบบ** ตำแหน่งเหล่านั้นใช้ Geist Mono ขนาด 7–8px ตัวพิมพ์ใหญ่ทั้งหมดและเพิ่ม tracking ซึ่ง Han ไม่มีทั้ง font รองรับและความอ่านง่าย label ภาษาจีนในตำแหน่งดังกล่าวจึงต้องเปลี่ยนเป็น sans ขนาด 12px weight 500 แบบไม่ใส่ tracking และไม่แปลงเป็นตัวพิมพ์ใหญ่ พร้อมขยาย mask rect ให้พอดี (สูง 16px, ความกว้างตาม budget ด้านบน และปัดขึ้นเป็นพหุคูณของ 4 เช่นเดิม) ส่วน label ภาษา Latin ใน diagram เดียวกันยังคงใช้รูปแบบ mono ตามเดิม

ภาษาจีนตัวย่อใช้กฎสามข้อเดียวกันกับ stack ของตัวย่อ (`'Noto Sans SC'`, `'PingFang SC'`, `'Microsoft YaHei'`) font นี้ไม่ได้รวมอยู่ใน link ดังนั้น label ภาษาจีนตัวย่อจะ resolve ผ่าน font ที่ผู้ชมมีอยู่ในเครื่องแทน

### ป้ายกำกับ Cyrillic

Geist และ Geist Mono มีชุดอักขระ Cyrillic (`cyrillic` และ `cyrillic-ext` บน Google Fonts) ดังนั้นชื่อ, sublabel, arrow label, eyebrow และข้อความ legend ในภาษาบัลแกเรีย รัสเซีย ยูเครน หรือเซอร์เบีย จึงใช้การจัดการแบบเดียวกับอักษร Latin: ใช้ฟอนต์ ขนาด tracking และ uppercase เหมือนกัน ไม่มีการสลับ register: Hangul และ Han ต้องสลับ register เพราะ Geist Mono ไม่มีฟอนต์รองรับ แต่ Geist Mono รองรับอักษร Cyrillic อยู่แล้ว

Instrument Serif ไม่มีอักขระ Cyrillic ดังนั้น page title จึงต้องต่อท้าย family — `'Instrument Serif', 'Noto Serif', serif` — มิฉะนั้น title ที่ผสม Latin/Cyrillic จะแสดงผล Cyrillic ด้วยฟอนต์ถัดไปที่ระบบหาเจอ ซึ่งทำให้ทั้งสองส่วนดูขัดกัน Noto Serif มีให้ใช้ในลิงก์ฟอนต์ด้านบนทั้งตัวตรงและตัวเอียง ดังนั้น callout ตัวเอียงที่เป็นภาษา Cyrillic ก็ใช้ stack เดียวกันได้เลย

**วาง Noto Serif ไว้หน้า CJK serif** เมื่อใน stack มีการระบุ `'Noto Serif KR'` หรือ `'Noto Serif TC'` ด้วย ให้วาง `'Noto Serif'` ไว้ข้างหน้า Google Fonts แบ่ง subset อักษร Cyrillic ไว้ในฟอนต์เหล่านั้นด้วย ดังนั้นถ้า stack วิ่งไปเจอฟอนต์ CJK ก่อน มันก็จะดึงอักษร Cyrillic จากฟอนต์นั้นมาใช้ นั่นคือเหตุผลที่ template วาง `'Noto Serif'` ไว้ระหว่าง `'Instrument Serif'` กับ `'Noto Serif KR'` เนื่องจาก Noto Serif ไม่มี Hangul หรือ Han title ภาษาเกาหลีและจีนจึงข้ามผ่านไปใช้ฟอนต์ถัดไปได้โดยตรง

**Width budget** กฎการคำนวณต่อตัวอักษรด้านบนยังคงเดิม: ทุกตัวอักษรใช้ค่าความกว้าง Latin advance ของฟอนต์นั้นๆ (0.60em สำหรับ sans, 0.62em สำหรับ mono) ค่านี้พอดีเป๊ะกับ Geist Mono แต่เป็นเพียงค่าเฉลี่ยสำหรับ Geist sans เนื่องจาก Geist Mono เป็น monospaced: glyph ของ Cyrillic มีความกว้างเท่ากับ Latin เป๊ะ ดังนั้น sublabel, arrow label, eyebrow, ข้อความ legend และ mask rect จึงกำหนดขนาดแบบเดียวกับ Latin แต่ Geist sans ไม่ใช่แบบนั้น ตัวอักษร Cyrillic ที่กว้าง ทั้งตัวพิมพ์ใหญ่และตัวพิมพ์เล็ก (เช่น `Ж Ш Щ Ю Ы`, `ж ш щ ы ю`) กินพื้นที่เกินค่าเฉลี่ย 0.60em ไปมาก: `Шкаф ODF-2` ที่ขนาด 12px ถูกคำนวณ budget ไว้ที่ 72px แต่วาดจริงประมาณ 76px การปัดความกว้างกล่องขึ้นให้หารด้วย 4 ลงตัวช่วยชดเชยได้มากสุดแค่ 3px จึงไม่ใช่ทางแก้ ให้เผื่อส่วนที่เกินไว้ใน padding ของกล่อง และวัดขนาดชื่อภาษา Cyrillic ที่ใช้ฟอนต์ sans ในเบราว์เซอร์ — `verify-treemap.py` ตรวจเฉพาะค่า budget ไม่ใช่ความกว้างที่วาดจริง จึงจับส่วนที่ล้นนี้ไม่ได้

การนับแยกตามชุดอักษรยังคงเป็นกับดัก `Шкаф ODF-2` ประกอบด้วยอักษร Cyrillic 4 ตัว, ช่องว่าง 1 ตัว, อักษร Latin 3 ตัว, ยัติภังค์ 1 ตัว และตัวเลข 1 ตัว; สูตรที่นับเฉพาะอักษร Cyrillic, อักษร Latin และช่องว่างจะตัด `-` กับ `2` ทิ้งไปโดยไม่รู้ตัว และกำหนดขนาดกล่องสำหรับอักขระเพียง 8 จากทั้งหมด 10 ตัว

**คงข้อความป้ายกำกับตามที่พิมพ์จริง** ป้ายกำกับที่ผู้อ่านใช้เทียบกับอุปกรณ์จริง — เช่น ตู้ cabinet, กล่องต่อสาย (splice closure), ผังพอร์ต (port map) — ต้องใช้ข้อความที่พิมพ์อยู่บนอุปกรณ์เป๊ะๆ ห้ามถอดเสียงเป็นอักษรโรมัน และห้ามเปลี่ยนตัวพิมพ์ใหญ่-เล็ก; หากจำเป็นต้องวางในตำแหน่ง uppercase เช่น eyebrow ให้ปิดการแปลงตัวพิมพ์ (transform) สำหรับป้ายนั้นแทนการเปลี่ยนตัวพิมพ์ของข้อความจริง `Шкаф ODF-2` ต้องคงเป็น `Шкаф ODF-2` ไม่ใช่ `Shkaf ODF-2`

---

## Stroke, radius, spacing

| Token | Value | การใช้งาน |
|---|---|---|
| `stroke-thin` | `0.8` | เส้นขอบ tag-box, leaf node |
| `stroke-default` | `1` | เส้นขอบทั่วไป |
| `stroke-strong` | `1.2` | เส้นขอบเน้นย้ำ |
| `radius-sm` | `4` | tag ขนาดเล็ก |
| `radius-md` | `6` | กล่อง node |
| `radius-lg` | `8` | container, วงแหวน (ring) |
| `grid` | `4` | ทุกพิกัด ขนาด และระยะห่างต้องหารด้วย 4 ลงตัว (กฎบังคับ) |

---

## ประเภท Node → การแสดงผล

การจับคู่ semantic role — ใช้อ้างอิงตามชื่อในสเปกของแต่ละประเภท

| Type | Fill | Stroke |
|---|---|---|
| `focal` (สูงสุด 1–2) | `accent-tint` | `accent` |
| `backend` | `#ffffff` (สีขาว) | `ink` |
| `store` | `ink @ 0.05` | `muted` |
| `external` | `ink @ 0.03` | `ink @ 0.30` |
| `input` | `muted @ 0.10` | `soft` |
| `optional` | `ink @ 0.02` | `ink @ 0.20` dashed `4,3` |
| `security` | `accent @ 0.05` | `accent @ 0.50` dashed `4,4` |

---

## การปรับแต่ง Skin

มี 4 ทางเลือก:

1. **รัน onboarding** — ดูที่ [`onboarding.md`](onboarding.md) แค่วาง URL ลงไป skill จะดึงชุดสี + ฟอนต์ออกมาและเขียนไฟล์นี้ใหม่ให้อัตโนมัติ
2. **แก้ไขด้วยตัวเอง** — เปลี่ยนค่า hex ในตารางด้านบน หลังจากนั้นให้รัน pre-output taste gate เพื่อตรวจสอบว่าสี accent ยังดูโดดเด่นเป็น "focal" เมื่ออยู่บนสี paper ใหม่หรือไม่
3. **รับช่วงต่อจากแบรนด์ (Brand handoff)** — วาง design-token JSON ที่มีอยู่ลงในส่วนใหม่ของไฟล์นี้ แล้วจับคู่ token เหล่านั้นเข้ากับ semantic role ด้านบน
4. **โปรไฟล์ลูกค้า (Client profiles)** — บันทึกและสลับ skin ที่ตั้งชื่อไว้ หรือผูกเข้ากับโปรเจกต์โดยใช้ [`profiles.md`](profiles.md)

### ข้อจำกัด (ห้ามละเมิด)

- **Contrast**: text token ทุกตัว (`ink`, `muted`, `soft`, `link` และ `accent`) ต้องมีค่า contrast ผ่านเกณฑ์ 4.5:1 บนพื้นหลัง `paper` ในทั้งสอง skin ดูรายละเอียดที่ [contrast contract](#contrast-contract) โดยใช้ `scripts/verify-contrast.py` ในการตรวจสอบ
- **มี accent เดียว**: เลือกใช้เพียงสีเดียวสำหรับ `accent` การใช้สองสีจะทำลายจุดโฟกัสของภาพ
- **ห้ามใช้สีรุ้ง**: หากแบรนด์มีสีให้ใช้ 8 สี ให้เลือกมาเพียง 3 สี (paper, ink, accent) ส่วนที่เหลือให้ปรับเป็นเฉดย่อยของ `muted`
- **Serif + sans + mono**: ใช้ฟอนต์ 3 ตระกูลเท่านั้น ห้ามเกิน หาก typography ของแบรนด์เป็น sans ทั้งหมด ก็ให้คง Instrument Serif ไว้สำหรับ `title` และ `callout` อยู่ดี — ความต่างของฟอนต์นี้จำเป็นต่อโครงสร้างภาพ
- **สี Paper ต้องเป็นโทนอุ่นกลางๆ ไม่ใช่สีขาวบริสุทธิ์**: สีขาวล้วนทำให้งานดูจืดชืด ให้เลือกสีครีม สีงาช้าง (bone) หรือสีเทาอ่อนที่ติดโทนอุ่นเล็กน้อย
- **ลายจุด (Dot pattern) เป็นตัวเลือกเสริม ไม่ใช่ค่าเริ่มต้น**: ลายจุดขนาด 22×22 เป็นรูปแบบ "กระดาษลายจุด" แบบเลือกใช้ (เหมาะกับ hero diagram ในบทความยาว) พื้นหลังเริ่มต้นคือสี `paper` โล่งๆ ไม่มีลาย เมื่อเปิดใช้งานลายจุด ควรตั้งค่า opacity ไว้ที่ ~10% ของสี `ink` บน `paper` — ให้พอมองเห็นแต่ไม่แย่งสายตา
- **Container ต้องสะอาดตาเป็นค่าเริ่มต้น**: แผนภาพควรวางลงบนพื้นหลังกระดาษของหน้าเว็บโดยตรง ไม่มีพื้นหลัง container ชั้นที่สองหรือเส้นขอบ มีรูปแบบมีกรอบ (พื้นหลัง `paper-2` + เส้นขอบ `rule` + ความโค้ง 8px + padding) ให้เลือกใช้สำหรับ layout ที่มี card เยอะๆ แต่ไม่ควรใช้เป็นค่าเริ่มต้น — กรอบส่วนเกินจะแย่งความเด่นจากตัวแผนภาพ
