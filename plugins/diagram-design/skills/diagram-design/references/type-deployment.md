# Deployment

**เหมาะสำหรับ:** แสดงจุดที่ซอฟต์แวร์*รันจริง* — host, VM, pod และ managed service ที่วางอยู่ภายใน environment หรือ network-boundary zone พร้อมระบุจำนวน replica และเวอร์ชันของ artifact ให้ชัดเจน แผนภาพ Architecture ตอบคำถามว่า "อะไรคุยกับอะไร" ส่วน Deployment ตอบว่า "อะไรถูกติดตั้งบน host ไหน ใน environment ใด หลังขอบเขตเครือข่ายแบบไหน และมีกี่ replica" หากไดอะแกรมไม่ได้แสดงการตัดสินใจเรื่องการจัดวางเชิงกายภาพ — ไม่มีขอบเขต zone, ไม่มีจำนวน replica, ไม่มีเวอร์ชันที่สำคัญ — ให้ใช้ `type-architecture.md` แทน การวาด logical architecture ซ้ำแล้วแปะชื่อ host เข้าไปเฉยๆ เป็น anti-pattern ของ deployment ที่พบบ่อยที่สุด

## แนวทางการจัดวาง Layout

การซ้อนทับ 3 ระดับ จากนอกสุดเข้าในสุด — ใช้หลักการบรรจุ (containment grammar) จาก `type-nested.md` แต่ปรับใช้เฉพาะสำหรับ infrastructure:

1. **Zone** — ขอบเขตของ environment หรือเครือข่าย (`edge`, `prod / eu-west-1`, `data`) เป็นสี่เหลี่ยมขนาดใหญ่ `rx=8`, fill `ink @ 0.02`, stroke `ink @ 0.20` เส้นประ `4,4` มีป้ายกำกับตัวพิมพ์ใหญ่แบบมีช่องไฟ (tracked) ในบทบาท `eyebrow` ขนาด 8px (หรือ 7px สำหรับ layout ที่แน่น) วางอยู่มุมบนซ้ายด้านใน บน mask สีกระดาษที่ทับเส้นขอบ ต้องวาด Zone **ก่อน** — ก่อนลูกศรและ node — เพื่อให้ป้ายกำกับและกล่องวาดทับลงไปได้ (z-order: bg → zones → arrows → labels → nodes)
2. **Infrastructure node** — host, VM, pod หรือ managed service ภายใน zone ใช้รูปแบบ node-box ตาม §6 (SKILL.md; ดู markup ใน [primitives-core.md](primitives-core.md#node-box--full-pattern)) ที่ `rx=6` พร้อมแท็กประเภททรงสี่เหลี่ยม (`rx=2`, **ไม่ใช่**ทรงแคปซูล) ระบุ `POD` / `VM` / `MANAGED` / `CDN` ที่มุมบนซ้าย
3. **Artifact chip** — สิ่งที่ถูก deploy ลงบน node นั้น เป็นสี่เหลี่ยมเล็กสูง 24px `rx=4`, fill `ink @ 0.05`, stroke `muted` บรรจุชื่อ image หรือ service ด้วยฟอนต์ตระกูล `node-name` ขนาด 12px (ชิดซ้าย) พร้อมแท็กเวอร์ชันบทบาท `sublabel` ขนาด 9px (ชิดขวา เช่น `v2.4.1`) หนึ่ง node สามารถมีได้มากกว่าหนึ่ง chip (วางซ้อนกันโดยมีระยะห่าง 8px) เมื่อมี artifact หลายตัวอยู่ร่วมกัน (เช่น sidecar)

**Replica badge** node ที่รัน N ชุดจะมี badge บทบาท `eyebrow` ขนาด 8px (`x3`) ชิดขวา อยู่ในกล่องเล็ก `rx=2` ของตัวเองที่มุมบนขวาของ node ทั้งนี้ mask ที่อยู่ภายใน node ทั้งหมดถือเป็น badge chip และเป็นข้อยกเว้นที่ถูกต้องตามกฎ "mask ต้องไม่ทับซ้อน node ถัดไป" (SKILL.md §6 กฎข้อ 6) — เพราะเป็นส่วนหนึ่งของ node เดียวกัน

**Network paths** เส้นหักมุมตั้งฉากระหว่าง node (SKILL.md §6, สูตรการหักมุมและกฎการเลือก port ดูใน `type-architecture.md`) ติดป้ายกำกับโปรโตคอลและ port ในบทบาท `arrow-label` ขนาด 8px (`HTTPS:443`, `TLS:5432`) เส้นทางที่ข้ามขอบเขต zone ใช้สี `link`-blue ส่วนเส้นทางที่อยู่ภายใน zone เดียวกันใช้สี `muted` เส้นทางแบบ async หรือ replication ใช้เส้นประ `5,4`

**กฎจุดโฟกัส (Focal rule)** องค์ประกอบสี accent 2 จุดคือจุดที่เสี่ยงต่อการล่มจุดเดียว (single-point-of-failure) หรือส่วนที่เพิ่มเข้ามาใหม่ — ห้ามเกิน 2 จุด ในตัวอย่างมาตรฐานคือ: RDS primary (fill สี accent-tint, stroke สี accent) และเส้นทาง replication ไปยัง standby (สี accent, เส้นประ)

## ขอบเขตความซับซ้อน (Complexity budget)

| ขีดจำกัด | กฎ |
|---|---|
| จำนวน zone สูงสุด | 3 |
| จำนวน infrastructure node สูงสุด | 6 |
| จำนวน artifact chip สูงสุด | 9 |
| จำนวน network path สูงสุด | 8 |
| จำนวนองค์ประกอบ accent สูงสุด | 2 |

เกินขีดจำกัด → แยกเป็น deployment diagram ละ 1 environment

## Anti-patterns

- วาด logical architecture ซ้ำแล้วแปะชื่อ host เข้าไป หากไม่เห็นการตัดสินใจเรื่องการจัดวาง (host ไหน, zone ใด, กี่ replica) ให้ใช้ `type-architecture.md` แทน
- Zone ที่เป็นแค่การจัดกลุ่มทางสายตาโดยไม่มีความหมายเชิงขอบเขต — zone ต้องเป็นขอบเขตของ environment หรือเครือข่ายจริง ไม่ใช่แค่ความสะดวกในการจัด layout
- Artifact chip ที่ไม่มีแท็กเวอร์ชัน เวอร์ชันคือเหตุผลของการมีไดอะแกรมนี้ chip ที่ไม่มีเวอร์ชันจึงเป็นกล่องที่สูญเปล่า
- วาดแยกหนึ่ง node ต่อหนึ่ง replica แทนที่จะใช้ node เดียวพร้อม replica badge
- ใช้ไอคอนผู้ให้บริการคลาวด์จำนวนมากแทนการตั้งชื่อ node — ให้ระบุชื่อ host หรือ service ไม่ใช่แค่ตกแต่ง
- Network path ที่ไม่มีป้ายกำกับ โปรโตคอลและ port คือเนื้อหาหลักของ deployment diagram ไม่ใช่ของตกแต่ง
- ผสมสอง environment ในไดอะแกรมเดียว (เช่น วาง node ของ staging และ production ข้างกันโดยไม่มีขอบเขต zone ที่แยกออกจากกันจริง)

## ตัวอย่าง

- `assets/example-deployment.html` — แบบมินิมอล สว่าง (light)
- `assets/example-deployment-dark.html` — แบบมินิมอล มืด (dark)
- `assets/example-deployment-full.html` — แบบสมบูรณ์ (full editorial)
