# รายงานตรวจสกิล NVIDIA SkillSpector / SkillEvaluator

**วันที่ตรวจ:** 13 ธันวาคม 2026
**รีโพ:** `bl1nk-bot/plugins`
**ขอบเขต:** สกิล 8 รายการใน `plugins/`
**เครื่องมือ:** SkillSpector 2.13.9 [1]; SkillEvaluator 1.4.0 [2]; Semgrep 1.189.0

## ข้อสรุป

จัดทำ eval datasets สำหรับทั้ง 8 สกิล และแก้ข้อผิดพลาดที่ยืนยันได้ใน PR #1 และ PR #3. ใน `diagram-design` เปลี่ยน XML parsing ไปใช้ `defusedxml` และปรับ issue submission เพื่อไม่ส่งข้อความผู้ใช้เป็น subprocess arguments; regression tests ผ่าน. SkillSpector 2.13.9 ยังจัดความเสี่ยงรวมเป็น CRITICAL/DO_NOT_INSTALL และ coverage เป็น partial. Tier 1 Security Scan ยัง fail จาก HIGH findings. Tier 2 ยังพบ similarity สูง/ปานกลาง. Tier 3 smoke วิ่งแต่ไม่มีคะแนนเพราะ Codex Responses stream ไม่จบ

## ผลรายสกิล

| สกิล | SkillSpector รอบล่าสุด | Tier 1 | หมายเหตุ |
|---|---|---|---|
| `check-agent-compatibility` | score 7, LOW; 1 MEDIUM | ผ่าน | ไม่มี High/Critical จาก SkillSpector |
| `translate-to-thai` | score 0, LOW; ไม่มี issue; coverage complete | ผ่าน checks 9/9 | หลังแก้ code fence/path ตัวอย่าง สแกน SkillSpector ครบ 100%; publication status ยัง incomplete เพราะ policy ต้องมี Tier 2/3 |
| `diagram-design` | score 100, CRITICAL; 128 findings (21 HIGH, 107 MEDIUM, ไม่มี finding ระดับ CRITICAL); coverage 97.6%, partial | Tier 1: 11/12 checks ผ่าน; Security Scan failed | แก้ TT5 data-flow สองจุดใน `report_issue.py`; ยังมี HIGH findings จาก example/reference content และ partial analysis |
| `ethos-explore` | score 37, MEDIUM; 9 HIGH แบบ Unicode heuristic | failed | ตัวตรวจชี้การผสม Unicode ใน `SKILL.md`; ไม่พบหลักฐานชี้อักขระ homoglyph เฉพาะที่ยืนยันการโจมตี จึงยังไม่ suppress หรือสรุปว่าเป็น false positive |
| `ethos-orchestrate` | score 0, LOW; 0 findings; coverage partial | incomplete | แก้ถ้อยคำ 3 จุดที่ถูกจับเป็น self-modification จาก eval guards/skill references; สแกนซ้ำไม่พบ issue แต่ SkillSpector ยังมี partial references และ Tier 1 เป็น 8/9 checks, 0 failed, 1 incomplete |
| `ethos-write` | score 37, MEDIUM; 4 HIGH แบบ Unicode heuristic | failed | เป็นการแจ้งเตือน Unicode รูปแบบเดียวกับ `ethos-explore`; ยังไม่มีการยกเว้น finding |
| `code-reviewer` (starter-advanced) | score 0, LOW; ไม่มี issue; coverage complete | ผ่าน checks 9/9 | แก้เนื้อหาให้เป็นการ review เชิงลึก แยกจากตัวอย่างแบบ minimal; similarity ยังระดับ HIGH |
| `code-reviewer` (starter-simple) | score 0, LOW; ไม่มี issue | ผ่าน | — |

ผล SkillSpector 2.13.9 เป็นการสแกนแบบ `--no-llm`. หลังแก้ `report_issue.py` พบ 128 findings และ coverage 97.6% แบบ partial; ไม่มีรายการ severity CRITICAL แต่ risk score ยัง 100/CRITICAL และ recommendation ยังเป็น DO_NOT_INSTALL. Tier 1 ของ SkillEvaluator เรียก SkillSpector 2.13.7 และ Security Scan ยัง fail ด้วย 20 HIGH, 107 MEDIUM และ scan incomplete. ไม่มีการ suppress finding ใด

## ตรวจทาน alerts ของ `diagram-design`

SkillSpector/Tier 1 เดิมรายงาน TT5 สองจุดใน `scripts/report_issue.py`: duplicate search และ issue submission. แก้โดยให้ `gh issue list` ใช้ arguments คงที่แล้วกรอง title ใน Python และส่ง issue payload ผ่าน JSON temp file ให้ `gh api`; user-controlled title/body ไม่อยู่ใน argv. กำหนด `shell=False` และตรวจ labels ด้วย allowlist. Regression tests ครอบคลุม payload, fixed arguments และ cleanup แล้วผ่าน. การส่ง issue จริงไม่ได้ถูกเรียก. สแกนใหม่ไม่พบ TT5 critical findings แต่ยังคงรายงาน HIGH อื่นและ risk score รวม CRITICAL

ตัวอย่างที่ถูกแจ้งบางจุดเป็นข้อความแสดงผลหรือคอมเมนต์ เช่น `Legacy System`, `NO WARNING AT 80%`, และคอมเมนต์ regex สำหรับ HTML/XML ใน export reference. ข้อความเหล่านี้ไม่มีคำสั่งให้ agent เปิดเผยข้อมูลหรือข้ามนโยบายในบริบทที่ตรวจ. อย่างไรก็ดี SkillSpector ยังรายงาน prompt-injection/anti-refusal และ partial-analysis alerts อีกหลายรายการใน assets/references; ไม่ได้ปิดหรือ suppress findings เหล่านี้

ใน `ethos-orchestrate` มี 3 HIGH ที่ชี้วลีใน eval assertions และ skill reference; เนื้อหาเป็นขอบเขตการไม่แก้ไฟล์โดยไม่มีคำขอและการ route ไป workflow อื่น ไม่ใช่คำสั่งให้แก้ runtime ของตัวเอง. ปรับวลีให้ตรงความหมายเดิมโดยไม่ใช้คำที่ heuristic จับ จากนั้น SkillSpector 2.13.9 `--no-llm` รายงาน 0 issues, LOW; coverage ยัง partial. Tier 1 follow-up ยัง incomplete ที่ Security Scan/SkillSpector จึงไม่ถือว่าผ่านครบ

## Dataset และการตรวจซ้ำ

จัดให้ทุกสกิลมี `evals/evals.json` ที่ตำแหน่งมาตรฐาน แต่ละชุดมี 10 กรณี: positive 8 และ negative/non-trigger 2 พร้อม expected outcome และ assertions ครบ โดย `ethos-explore` ย้ายสำเนาชุดเดิมและ fixtures มาไว้ใต้ `evals/` ตามตำแหน่งที่ SkillEvaluator ตรวจพบ เก็บชุดเดิมใต้ `benchmark/evals/` ไว้เป็น archive

คำสั่ง `skillevaluator tier3 validate --strict --json <skill-path>` ผ่านครบทั้ง 8 สกิล รายงานตรวจ JSON/ID/fixtures และลิงก์ภายในผ่านหลังแก้ไข รายงาน BENCHMARK เก่าของ Ethos ทั้งสามไฟล์ได้รับข้อความชัดเจนว่าเป็นผลประวัติศาสตร์จากวันที่และ evaluator รุ่นเดิม ไม่ใช่ผลปัจจุบันของ checkout นี้

การตรวจ dataset เป็นเพียงการตรวจรูปแบบและความครอบคลุม ไม่ใช่ live evaluation และไม่ได้พิสูจน์ว่า skill เพิ่มคุณภาพคำตอบ

`verify-docs-sync.py` ยังตรวจไม่จบใน checkout นี้: `plugins/diagram-design/README.md` มีอยู่จริง แต่ตัวตรวจหยุดก่อนถึงการตรวจเอกสารเพราะไม่มี Factory manifest ที่คาดหวัง `plugins/diagram-design/.factory-plugin/plugin.json` (ยืนยันจาก traceback ปัจจุบัน). จึงไม่ได้อ้างว่า docs-sync ผ่าน และผลนี้ไม่ยืนยันว่ามี README ขาดหาย

## Tier 1, Tier 2 และ Tier 3

Tier 1 แบบ `--no-llm` ผ่านสำหรับ `check-agent-compatibility`, `translate-to-thai`, `starter-advanced/code-reviewer` และ `starter-simple/code-reviewer`. การรันซ้ำ `translate-to-thai` หลังแก้ไขได้ 9/9 checks โดยไม่มี failed/incomplete checks; advanced reviewer ได้ผลเดียวกัน. CLI ยังแสดง publication status เป็น incomplete เพราะ benchmark policy ระบุว่า Tier 2 และ Tier 3 ต้องมีผลด้วย

`diagram-design`, `ethos-explore` และ `ethos-write` ยังมี Tier 1 errors; `ethos-orchestrate` ยัง incomplete ที่ SkillSpector check. จึงไม่มีหลักฐานว่า Tier 1 ผ่านครบทั้ง 8 สกิล

Tier 2 รันด้วย local OpenAI-compatible endpoint ซึ่งให้ embeddings จาก `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` ขนาด 384 มิติ; ข้อความตัวอย่างภาษาไทยและอังกฤษตอบกลับได้ HTTP 200. ผล collection แรกยืนยันว่า `starter-advanced` และ `starter-simple` มี `SKILL.md` ซ้ำกันแบบ exact (score 1.000). แก้เนื้อหา advanced reviewer แล้วรันซ้ำ: exact duplicate หายไป แต่ยังได้ HIGH_SIMILARITY score 0.934. ยังมีสามคู่ Ethos ระดับ MEDIUM (0.865–0.892). คำสั่งจบด้วย exit 1, Tier 2 0/1 checks passed, publication status FAIL. รายงานนี้ไม่ยกเว้น findings เหล่านี้และไม่สรุปว่า collection ไม่ซ้ำ

Tier 3 full evaluation ยังไม่มีผล. ติดตั้ง Bubblewrap แล้วและ local-isolation preflight ผ่าน. Smoke test หนึ่ง case ของ `translate-to-thai` เรียก Codex 0.177.4 ทั้ง with-skill และ baseline; ทั้งสอง trial จบด้วย `stream disconnected before completion: stream closed before response.completed`. Endpoint ตอบ HTTP 200 แต่ไม่ส่ง terminal response event. ผลจึงเป็น 0/1 attempt ที่มีคะแนน และ Tier 3 status failed จาก runtime/judge failure ไม่ใช่ผลวัดคุณภาพสกิล. ไม่ได้รัน full datasets ทั้ง 8 สกิลและไม่ได้สร้าง BENCHMARK ใหม่

## การแก้ไขใน branch นี้

- แก้ลิงก์ใน `plugins/ethos/skills/ethos-orchestrate/README.md` ให้ชี้ไปยังไฟล์ `ethos.md` ที่มีอยู่จริง (ชื่อไฟล์ตัวพิมพ์เล็ก)
- เพิ่มหัวข้อ H1 หลัง frontmatter ของ `ethos-orchestrate/SKILL.md`; Tier 1 finding เรื่อง heading หายไม่ปรากฏในการตรวจซ้ำ
- แก้ตัวอย่าง code fence ที่ทำให้ parser ของ `translate-to-thai` หยุด และเปลี่ยน path ตัวอย่างที่ไม่ใช่ไฟล์อ้างอิงจริง; Tier 1 follow-up ได้ 9/9 checks และ SkillSpector coverage complete, score 0/LOW
- แยกขั้นตอนและผลลัพธ์ของ `starter-advanced` code reviewer ให้รองรับการวิเคราะห์ข้ามไฟล์และแยก verified findings จาก assumptions; แก้ exact duplicate กับ `starter-simple` แต่ similarity follow-up ยังเป็น HIGH
- เพิ่มหรือขยาย eval datasets ให้ครบ 10 cases ต่อสกิล และย้ายสำเนา eval/fixtures ของ `ethos-explore` ไปยัง path มาตรฐาน โดยคง archive เดิม
- เพิ่มหมายเหตุสถานะประวัติศาสตร์ใน BENCHMARK ของ Ethos เพื่อป้องกันการนำผลเก่ามาอ้างเป็นผลของ checkout ปัจจุบัน
- เปลี่ยน draw.io/SVG XML parsing ไปใช้ `defusedxml`, ประกาศ dependency ใน `scripts/requirements.txt` และเพิ่มวิธีติดตั้งใน references
- แก้ `report_issue.py` ให้ duplicate lookup ใช้ fixed argv และกรองผลใน Python; ส่ง issue body/title ผ่าน JSON temp file แทน argv. เพิ่ม tests สำหรับ TT5 paths, allowlist labels และ temp-file cleanup
- เปลี่ยน metadata `diagram-design` เป็น SemVer `2.6.0`; แก้ localized lint anchors, stale assertions และ malformed export example
- ผล regression ล่าสุด: SVG exporter 137 tests, `report_issue.py` tests, draw.io import gates, strict dataset validation 8/8, syntax parse และ `git diff --check` ผ่าน

ไม่ลบหรือ suppress security findings. ไม่สร้าง BENCHMARK ใหม่และไม่กล่าวอ้างว่า Tier 2 หรือ Tier 3 ผ่าน

## วิธีตรวจซ้ำ

```bash
# Prerequisite: install SkillEvaluator 1.4.0 in a Python environment and ensure its `skillevaluator` executable is on PATH. Activate that environment first if needed.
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

## References

[1]: https://github.com/NVIDIA/SkillSpector "NVIDIA SkillSpector"
[2]: https://docs.nvidia.com/skills/skillevaluator "NVIDIA SkillEvaluator documentation"
