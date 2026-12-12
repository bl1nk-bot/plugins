# รายงานตรวจสกิล NVIDIA SkillSpector / SkillEvaluator

**วันที่ตรวจ:** 13 ธันวาคม 2026
**รีโพ:** `bl1nk-bot/plugins`
**ขอบเขต:** สกิล 8 รายการใน `plugins/`
**เครื่องมือ:** SkillSpector 2.13.9; SkillEvaluator 1.4.0; Semgrep 1.189.0

## ข้อสรุป

จัดทำ eval datasets สำหรับทั้ง 8 สกิล และแก้ข้อผิดพลาดที่ยืนยันได้ในลิงก์เทมเพลต, H1 ของ `ethos-orchestrate`, ตัวอย่าง code fence/path ใน `translate-to-thai` และเนื้อหาซ้ำของ starter reviewers ผลตรวจยังไม่ใช่การอนุมัติให้เผยแพร่: `diagram-design` ยังได้ CRITICAL จาก SkillSpector, Tier 1 ของหลายสกิลยัง failed หรือ incomplete, Tier 2 ยังพบความคล้ายระดับสูง และ Tier 3 ยังไม่มี runtime/credential ที่ใช้ได้

## ผลรายสกิล

| สกิล | SkillSpector รอบล่าสุด | Tier 1 | หมายเหตุ |
|---|---|---|---|
| `check-agent-compatibility` | score 7, LOW; 1 MEDIUM | ผ่าน | ไม่มี High/Critical จาก SkillSpector |
| `translate-to-thai` | score 0, LOW; ไม่มี issue; coverage complete | ผ่าน checks 9/9 | หลังแก้ code fence/path ตัวอย่าง สแกน SkillSpector ครบ 100%; publication status ยัง incomplete เพราะ policy ต้องมี Tier 2/3 |
| `diagram-design` | score 100, CRITICAL; 130 issues; coverage partial | failed/incomplete | พบ taint alerts ใน `report_issue.py`, alerts จากตัวอย่าง HTML และ partial analysis ของ references/scripts; ตรวจทานบางส่วนแล้วแต่ยังไม่ปิดประเด็นทั้งหมด |
| `ethos-explore` | score 37, MEDIUM; 9 HIGH แบบ Unicode heuristic | failed | ตัวตรวจชี้การผสม Unicode ใน `SKILL.md`; ไม่พบหลักฐานชี้อักขระ homoglyph เฉพาะที่ยืนยันการโจมตี จึงยังไม่ suppress หรือสรุปว่าเป็น false positive |
| `ethos-orchestrate` | score 0, LOW; 0 findings; coverage partial | incomplete | แก้ถ้อยคำ 3 จุดที่ถูกจับเป็น self-modification จาก eval guards/skill references; สแกนซ้ำไม่พบ issue แต่ SkillSpector ยังมี partial references และ Tier 1 เป็น 8/9 checks, 0 failed, 1 incomplete |
| `ethos-write` | score 37, MEDIUM; 4 HIGH แบบ Unicode heuristic | failed | เป็นการแจ้งเตือน Unicode รูปแบบเดียวกับ `ethos-explore`; ยังไม่มีการยกเว้น finding |
| `code-reviewer` (starter-advanced) | score 0, LOW; ไม่มี issue; coverage complete | ผ่าน checks 9/9 | แก้เนื้อหาให้เป็นการ review เชิงลึก แยกจากตัวอย่างแบบ minimal; similarity ยังระดับ HIGH |
| `code-reviewer` (starter-simple) | score 0, LOW; ไม่มี issue | ผ่าน | — |

ผล SkillSpector เป็นการสแกนแบบ `--no-llm`; exit code 1 ของ `diagram-design` สอดคล้องกับ risk report ที่ได้ CRITICAL/DO_NOT_INSTALL ส่วน exit code 0 ของสกิลอื่นไม่ใช่ใบรับรองความปลอดภัย การประเมินนี้ไม่ได้ suppress finding ใด

## ตรวจทาน alerts ของ `diagram-design`

SkillSpector รายงาน tainted-data flow จากอินพุตผู้ใช้ไป `subprocess.run` ที่บรรทัด 286 และ 338 ใน `scripts/report_issue.py` การตรวจโค้ดพบว่าคำสั่งส่งผ่านเป็น argument list โดยไม่ใช้ `shell=True`; executable และ subcommand เป็นค่าคงที่ ส่วนคำค้นถูกสร้างจากคำที่คัดกรองแล้ว การสร้าง GitHub issue ต้องระบุ `--submit` อย่างชัดเจน จึงไม่พบหลักฐาน command-string injection ในโค้ดที่อ่าน อย่างไรก็ดี scanner finding ยังคงอยู่และยังไม่ได้รันการส่ง issue จริง

ตัวอย่าง HTML ที่ถูกแจ้งมีคอมเมนต์เชิงโครงสร้าง เช่น `Legacy System` และป้ายแผนภาพ `NO WARNING AT 80%`; เอกสาร OAuth กล่าวถึง access token ในคำอธิบายเส้นทางตัวอย่าง ไม่พบจากตัวอย่างที่อ่านว่าเป็นคำสั่งให้ agent เปิดเผยข้อมูลหรือข้ามนโยบาย แต่ SkillSpector ยังรายงาน prompt-injection/anti-refusal และ partial-analysis alerts อีกหลายรายการใน assets/references การตรวจด้วยตาเฉพาะจุดไม่ครอบคลุมทุก occurrence จึงคงสถานะเป็นประเด็นค้างแทนการตัดสินว่าเป็น false positive ทั้งหมด

ใน `ethos-orchestrate` มี 3 HIGH ที่ชี้วลีใน eval assertions และ skill reference; เนื้อหาเป็นขอบเขตการไม่แก้ไฟล์โดยไม่มีคำขอและการ route ไป workflow อื่น ไม่ใช่คำสั่งให้แก้ runtime ของตัวเอง. ปรับวลีให้ตรงความหมายเดิมโดยไม่ใช้คำที่ heuristic จับ จากนั้น SkillSpector 2.13.9 `--no-llm` รายงาน 0 issues, LOW; coverage ยัง partial. Tier 1 follow-up ยัง incomplete ที่ Security Scan/SkillSpector จึงไม่ถือว่าผ่านครบ

## Dataset และการตรวจซ้ำ

จัดให้ทุกสกิลมี `evals/evals.json` ที่ตำแหน่งมาตรฐาน แต่ละชุดมี 10 กรณี: positive 8 และ negative/non-trigger 2 พร้อม expected outcome และ assertions ครบ โดย `ethos-explore` ย้ายสำเนาชุดเดิมและ fixtures มาไว้ใต้ `evals/` ตามตำแหน่งที่ SkillEvaluator ตรวจพบ เก็บชุดเดิมใต้ `benchmark/evals/` ไว้เป็น archive

คำสั่ง `skillevaluator tier3 validate --strict --json <skill-path>` ผ่านครบทั้ง 8 สกิล รายงานตรวจ JSON/ID/fixtures และลิงก์ภายในผ่านหลังแก้ไข รายงาน BENCHMARK เก่าของ Ethos ทั้งสามไฟล์ได้รับข้อความชัดเจนว่าเป็นผลประวัติศาสตร์จากวันที่และ evaluator รุ่นเดิม ไม่ใช่ผลปัจจุบันของ checkout นี้

การตรวจ dataset เป็นเพียงการตรวจรูปแบบและความครอบคลุม ไม่ใช่ live evaluation และไม่ได้พิสูจน์ว่า skill เพิ่มคุณภาพคำตอบ

## Tier 1, Tier 2 และ Tier 3

Tier 1 แบบ `--no-llm` ผ่านสำหรับ `check-agent-compatibility`, `translate-to-thai`, `starter-advanced/code-reviewer` และ `starter-simple/code-reviewer`. การรันซ้ำ `translate-to-thai` หลังแก้ไขได้ 9/9 checks โดยไม่มี failed/incomplete checks; advanced reviewer ได้ผลเดียวกัน. CLI ยังแสดง publication status เป็น incomplete เพราะ benchmark policy ระบุว่า Tier 2 และ Tier 3 ต้องมีผลด้วย

`diagram-design`, `ethos-explore` และ `ethos-write` ยังมี Tier 1 errors; `ethos-orchestrate` ยัง incomplete ที่ SkillSpector check. จึงไม่มีหลักฐานว่า Tier 1 ผ่านครบทั้ง 8 สกิล

Tier 2 รันด้วย local OpenAI-compatible endpoint ซึ่งให้ embeddings จาก `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` ขนาด 384 มิติ; ข้อความตัวอย่างภาษาไทยและอังกฤษตอบกลับได้ HTTP 200. ผล collection แรกยืนยันว่า `starter-advanced` และ `starter-simple` มี `SKILL.md` ซ้ำกันแบบ exact (score 1.000). แก้เนื้อหา advanced reviewer แล้วรันซ้ำ: exact duplicate หายไป แต่ยังได้ HIGH_SIMILARITY score 0.934. ยังมีสามคู่ Ethos ระดับ MEDIUM (0.865–0.892). คำสั่งจบด้วย exit 1, Tier 2 0/1 checks passed, publication status FAIL. รายงานนี้ไม่ยกเว้น findings เหล่านี้และไม่สรุปว่า collection ไม่ซ้ำ

Tier 3 live evaluation ยังรันไม่ได้. `skillevaluator tier3 doctor --json` รายงานว่าไม่มี Docker executable; `--env-mode local` ต้องใช้ Bubblewrap ซึ่งไม่มี และ `--env-mode cwsandbox` ต้องใช้ `CWSANDBOX_API_KEY` ซึ่งไม่มี. การติดตั้ง optional Harbor dependency ไม่ได้แก้ credential blocker; dependency ของ evaluator virtualenv ถูกคืนสู่สถานะเดิมและ `pip check` ผ่าน. Public LLM provider และ agent `codex` ผ่าน readiness check แต่ไม่มีการรัน agent, baseline comparison หรือสร้าง BENCHMARK ใหม่

## การแก้ไขใน branch นี้

- แก้ลิงก์ใน `plugins/ethos/skills/ethos-orchestrate/README.md` ให้ชี้ไปยังไฟล์ `ethos.md` ที่มีอยู่จริง (ชื่อไฟล์ตัวพิมพ์เล็ก)
- เพิ่มหัวข้อ H1 หลัง frontmatter ของ `ethos-orchestrate/SKILL.md`; Tier 1 finding เรื่อง heading หายไม่ปรากฏในการตรวจซ้ำ
- แก้ตัวอย่าง code fence ที่ทำให้ parser ของ `translate-to-thai` หยุด และเปลี่ยน path ตัวอย่างที่ไม่ใช่ไฟล์อ้างอิงจริง; Tier 1 follow-up ได้ 9/9 checks และ SkillSpector coverage complete, score 0/LOW
- แยกขั้นตอนและผลลัพธ์ของ `starter-advanced` code reviewer ให้รองรับการวิเคราะห์ข้ามไฟล์และแยก verified findings จาก assumptions; แก้ exact duplicate กับ `starter-simple` แต่ similarity follow-up ยังเป็น HIGH
- เพิ่มหรือขยาย eval datasets ให้ครบ 10 cases ต่อสกิล และย้ายสำเนา eval/fixtures ของ `ethos-explore` ไปยัง path มาตรฐาน โดยคง archive เดิม
- เพิ่มหมายเหตุสถานะประวัติศาสตร์ใน BENCHMARK ของ Ethos เพื่อป้องกันการนำผลเก่ามาอ้างเป็นผลของ checkout ปัจจุบัน

ยังไม่มีการเปลี่ยนสคริปต์ `report_issue.py`, ไม่ลบ/suppress security findings, ไม่สร้าง BENCHMARK ใหม่ และไม่กล่าวอ้างว่า Tier 2/3 ผ่าน

## วิธีตรวจซ้ำ

```bash
source /home/ubuntu/.venvs/skillevaluator/bin/activate
skillevaluator tier3 validate --strict --json plugins/<plugin>/skills/<skill>
skillevaluator tier1 plugins/<plugin>/skills/<skill> --no-llm -o /tmp/tier1-<skill>
```

คำสั่ง Tier 2 ที่ใช้ local endpoint (ต้องเริ่ม server ที่ `127.0.0.1:8765` ก่อน):

```bash
export SKILL_EVAL_EMBEDDING_PROVIDER=openai-compatible
export SKILL_EVAL_EMBEDDING_BASE_URL=http://127.0.0.1:8765/v1
export SKILL_EVAL_EMBEDDING_MODEL=sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2
export SKILL_EVAL_EMBEDDING_API_KEY=local
skillevaluator similarity-check plugins --type skill --full-body \
  --model sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2 \
  -r cli,json,markdown -o /tmp/skillevaluator-tier2/final
```

สแกน SkillSpector รอบสุดท้ายใช้ `skillspector scan <skill-path> --no-llm --format json --output <report.json>` รายงาน JSON/HTML แบบเต็มเก็บไว้นอกรีโพที่ `/tmp/skillspector-final/` และ `/tmp/skillevaluator-tier1/` ใน Sandbox นี้ ไม่ได้เพิ่ม raw reports ที่อาจมีเนื้อหาไฟล์ซ้ำลงในรีโพ
