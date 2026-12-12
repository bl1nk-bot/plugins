# รายงานตรวจสกิล NVIDIA SkillSpector / SkillEvaluator

**วันที่ตรวจ:** 13 ธันวาคม 2026
**รีโพ:** `bl1nk-bot/plugins`
**ขอบเขต:** สกิล 8 รายการใน `plugins/`
**เครื่องมือ:** SkillSpector 2.13.7; SkillEvaluator 1.4.0; Semgrep 1.189.0

## ข้อสรุป

เตรียม eval dataset ให้ครบตามเกณฑ์ความเพียงพอของ SkillEvaluator และแก้ข้อผิดพลาดที่ยืนยันได้ 2 จุด ได้แก่ลิงก์เทมเพลตที่เสียและหัวข้อ H1 ที่ขาดใน `ethos-orchestrate` ผลตรวจยังไม่ใช่การอนุมัติให้เผยแพร่: SkillSpector ยังรายงาน Critical สำหรับ `diagram-design`; Tier 1 ของหลายสกิลล้มเหลวหรือสแกนไม่ครบ; Tier 2 ใช้งานไม่ได้เพราะไม่มี embedding endpoint; และ Tier 3 ไม่มี Docker runtime

## ผลรายสกิล

| สกิล | SkillSpector รอบสุดท้าย | Tier 1 | หมายเหตุ |
|---|---|---|---|
| `check-agent-compatibility` | score 7, LOW; 1 MEDIUM | ผ่าน | ไม่มี High/Critical จาก SkillSpector |
| `translate-to-thai` | score 0, LOW; ไม่มี issue; coverage partial | incomplete | ตัวแยกวิเคราะห์หยุดที่ code fence บรรทัด 87; ตัวอย่างบรรทัด 182 อ้างไฟล์ input ที่ไม่มีในชุดสกิล |
| `diagram-design` | score 100, CRITICAL; 130 issues; coverage partial | failed/incomplete | พบ taint alerts ใน `report_issue.py`, alerts จากตัวอย่าง HTML และ partial analysis ของ references/scripts; ตรวจทานบางส่วนแล้วแต่ยังไม่ปิดประเด็นทั้งหมด |
| `ethos-explore` | score 37, MEDIUM; 9 HIGH แบบ Unicode heuristic | failed | ตัวตรวจชี้การผสม Unicode ใน `SKILL.md`; ไม่พบหลักฐานชี้อักขระ homoglyph เฉพาะที่ยืนยันการโจมตี จึงยังไม่ suppress หรือสรุปว่าเป็น false positive |
| `ethos-orchestrate` | score 37, MEDIUM; 3 HIGH ที่ชี้ข้อความใน evals/skill-card | incomplete | อ่านหลักฐานแล้วเป็นข้อความทดสอบเรื่องไม่เขียนทับไฟล์และลิงก์ไปยัง write skill ไม่ใช่คำสั่งให้สกิลแก้โค้ด; Tier 1 รอบใหม่ผ่าน 8/9 checks, 0 failed, 1 incomplete (SkillSpector) |
| `ethos-write` | score 37, MEDIUM; 4 HIGH แบบ Unicode heuristic | failed | เป็นการแจ้งเตือน Unicode รูปแบบเดียวกับ `ethos-explore`; ยังไม่มีการยกเว้น finding |
| `code-reviewer` (starter-advanced) | score 0, LOW; ไม่มี issue | ผ่าน | — |
| `code-reviewer` (starter-simple) | score 0, LOW; ไม่มี issue | ผ่าน | — |

ผล SkillSpector เป็นการสแกนแบบ `--no-llm`; exit code 1 ของ `diagram-design` สอดคล้องกับ risk report ที่ได้ CRITICAL/DO_NOT_INSTALL ส่วน exit code 0 ของสกิลอื่นไม่ใช่ใบรับรองความปลอดภัย การประเมินนี้ไม่ได้ suppress finding ใด

## ตรวจทาน alerts ของ `diagram-design`

SkillSpector รายงาน tainted-data flow จากอินพุตผู้ใช้ไป `subprocess.run` ที่บรรทัด 286 และ 338 ใน `scripts/report_issue.py` การตรวจโค้ดพบว่าคำสั่งส่งผ่านเป็น argument list โดยไม่ใช้ `shell=True`; executable และ subcommand เป็นค่าคงที่ ส่วนคำค้นถูกสร้างจากคำที่คัดกรองแล้ว การสร้าง GitHub issue ต้องระบุ `--submit` อย่างชัดเจน จึงไม่พบหลักฐาน command-string injection ในโค้ดที่อ่าน อย่างไรก็ดี scanner finding ยังคงอยู่และยังไม่ได้รันการส่ง issue จริง

ตัวอย่าง HTML ที่ถูกแจ้งมีคอมเมนต์เชิงโครงสร้าง เช่น `Legacy System` และป้ายแผนภาพ `NO WARNING AT 80%`; เอกสาร OAuth กล่าวถึง access token ในคำอธิบายเส้นทางตัวอย่าง ไม่พบจากตัวอย่างที่อ่านว่าเป็นคำสั่งให้ agent เปิดเผยข้อมูลหรือข้ามนโยบาย แต่ SkillSpector ยังรายงาน prompt-injection/anti-refusal และ partial-analysis alerts อีกหลายรายการใน assets/references การตรวจด้วยตาเฉพาะจุดไม่ครอบคลุมทุก occurrence จึงคงสถานะเป็นประเด็นค้างแทนการตัดสินว่าเป็น false positive ทั้งหมด

## Dataset และการตรวจซ้ำ

จัดให้ทุกสกิลมี `evals/evals.json` ที่ตำแหน่งมาตรฐาน แต่ละชุดมี 10 กรณี: positive 8 และ negative/non-trigger 2 พร้อม expected outcome และ assertions ครบ โดย `ethos-explore` ย้ายสำเนาชุดเดิมและ fixtures มาไว้ใต้ `evals/` ตามตำแหน่งที่ SkillEvaluator ตรวจพบ เก็บชุดเดิมใต้ `benchmark/evals/` ไว้เป็น archive

คำสั่ง `skillevaluator tier3 validate --strict --json <skill-path>` ผ่านครบทั้ง 8 สกิล รายงานตรวจ JSON/ID/fixtures และลิงก์ภายในผ่านหลังแก้ไข รายงาน BENCHMARK เก่าของ Ethos ทั้งสามไฟล์ได้รับข้อความชัดเจนว่าเป็นผลประวัติศาสตร์จากวันที่และ evaluator รุ่นเดิม ไม่ใช่ผลปัจจุบันของ checkout นี้

การตรวจ dataset เป็นเพียงการตรวจรูปแบบและความครอบคลุม ไม่ใช่ live evaluation และไม่ได้พิสูจน์ว่า skill เพิ่มคุณภาพคำตอบ

## Tier 1, Tier 2 และ Tier 3

Tier 1 ดำเนินการแบบ no-LLM ครบทั้ง 8 สกิล ผลเดิมผ่าน 3 สกิล, ไม่ผ่านหรือ incomplete ในสกิลอื่น และรันซ้ำ `ethos-orchestrate` หลังเพิ่ม H1 แล้ว ได้ 8/9 checks ผ่านโดยไม่มี checks ที่ failed แต่ SkillSpector check incomplete จึงยังไม่ผ่าน publication eligibility ทั้งภาพรวมไม่ควรเรียกว่า Tier 1 ผ่านครบ

Tier 2 ทำต่อไม่ได้ในสภาพแวดล้อมนี้: embedding endpoint ตอบ HTTP 404 สำหรับ `text-embedding-3-small` และไม่มี embedding model ใน model catalog ที่ตรวจ การสร้างผล deduplication หรือการอ้างว่าไม่ซ้ำจึงยังทำไม่ได้

Tier 3 ทำต่อไม่ได้: `skillevaluator tier3 doctor --json` รายงานว่าไม่มี Docker Compose v2 (`docker` executable missing) ก่อนหน้านี้ตรวจไม่พบ Docker daemon/socket หรือ remote Harbor credentials และ local mode ใช้ไม่ได้เพราะไม่มี Bubblewrap จึงไม่มีการรัน agent, ไม่มี baseline comparison และไม่มี BENCHMARK ใหม่

## การแก้ไขใน branch นี้

- แก้ลิงก์ใน `plugins/ethos/skills/ethos-orchestrate/README.md` ให้ชี้ไปยังไฟล์ `ethos.md` ที่มีอยู่จริง (ชื่อไฟล์ตัวพิมพ์เล็ก)
- เพิ่มหัวข้อ H1 หลัง frontmatter ของ `ethos-orchestrate/SKILL.md`; Tier 1 finding เรื่อง heading หายไม่ปรากฏในการตรวจซ้ำ
- เพิ่มหรือขยาย eval datasets ให้ครบ 10 cases ต่อสกิล และย้ายสำเนา eval/fixtures ของ `ethos-explore` ไปยัง path มาตรฐาน โดยคง archive เดิม
- เพิ่มหมายเหตุสถานะประวัติศาสตร์ใน BENCHMARK ของ Ethos เพื่อป้องกันการนำผลเก่ามาอ้างเป็นผลของ checkout ปัจจุบัน

ยังไม่มีการเปลี่ยนสคริปต์ `report_issue.py`, ไม่ลบ/suppress security findings, ไม่สร้าง BENCHMARK ใหม่ และไม่กล่าวอ้างว่า Tier 2/3 ผ่าน

## วิธีตรวจซ้ำ

```bash
source /home/ubuntu/.venvs/skillevaluator/bin/activate
skillevaluator tier3 validate --strict --json plugins/<plugin>/skills/<skill>
skillevaluator tier1 plugins/<plugin>/skills/<skill> --no-llm -o /tmp/tier1-<skill>
```

สแกน SkillSpector รอบสุดท้ายใช้ `skillspector scan <skill-path> --no-llm --format json --output <report.json>` รายงาน JSON/HTML แบบเต็มเก็บไว้นอกรีโพที่ `/tmp/skillspector-final/` และ `/tmp/skillevaluator-tier1/` ใน Sandbox นี้ ไม่ได้เพิ่ม raw reports ที่อาจมีเนื้อหาไฟล์ซ้ำลงในรีโพ
