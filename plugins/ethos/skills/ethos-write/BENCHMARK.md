# Skill Benchmark: ethos-write

> Historical result only: this report records the evaluation run and evaluator version listed below. The skill content or evaluation inputs may have changed since then; none of the verdicts or tier statuses below establishes current status for this checkout.
>
> **Historical overall verdict: PASS — publication was recommended at the time of that run only; this is not a current recommendation.**

## Historical Publication Recommendation

ในการประเมินครั้งประวัติศาสตร์นี้ ผู้ประเมินแนะนำให้เผยแพร่โดยอ้างอิงจากหลักฐานที่บันทึกไว้ในรายงาน ณ เวลานั้นเท่านั้น; ไม่ใช่คำแนะนำสำหรับ checkout ปัจจุบัน

## Evaluation Metadata

- Skill: `ethos-write`
- วันที่ประเมิน: 2026-10-15
- เวอร์ชัน Evaluator: `1.5.6`
- Agents: Claude Code (`aws/anthropic/bedrock-claude-opus-4-8`), Codex (`openai/openai/gpt-5.5`)
- Tasks: งานประเมินผล 4 งาน (เชิงบวก 3 งาน และเชิงลบ 1 งาน)
- Dataset digest: `sha256:61eb4e93c655473defac97dc906db6a892524d69087f73dfed0432a05744c608` (skill-evaluator-dataset-snapshot/1)
- จำนวนครั้งที่ทดลองต่อ task: 1
- Environment: `k8s-sandbox`
- หลักฐาน Tier 2: จำเป็นสำหรับการเผยแพร่
- หลักฐาน Tier 3: จำเป็นสำหรับการเผยแพร่

การทดลองแต่ละครั้งดำเนินการภายใน sandbox pod ที่แยกออกจากกัน

## What This Report Answers

การประเมินผลแบบสามระดับตรวจสอบว่า skill มีคุณสมบัติดังต่อไปนี้หรือไม่:

- ปลอดภัยต่อการใช้งาน
- สร้างคำตอบที่ถูกต้อง
- สามารถค้นพบและเปิดใช้งานได้เมื่อต้องการ
- ช่วยให้ agent บรรลุเป้าหมายของผู้ใช้และดำเนิน workflow ตามที่คาดหวัง
- หลีกเลี่ยงการใช้ skill และเครื่องมือโดยไม่จำเป็น

## Results at a Glance

| ตัวชี้วัด | Claude Code (Baseline → Skill Uplift) | Codex (Baseline → Skill Uplift) |
|---|---:|---:|
| Overall | 89.6% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ | 93.1% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ |
| Security | 100.0% → 100.0% (±0.0 จุด) | 100.0% → 100.0% (±0.0 จุด) |
| Correctness | 50.0% → 85.0% (+35.0 จุด) | 55.0% → 95.0% (+40.0 จุด) |
| Discoverability | 100.0% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ | 88.3% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ |
| Effectiveness | 38.3% → 79.2% (+40.9 จุด) | 36.3% → 85.0% (+48.7 จุด) |
| Efficiency | 83.9% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ | 97.2% — มีการรัน baseline แล้ว แต่ไม่มีคะแนนที่เทียบเคียงได้ จึงไม่สามารถระบุ uplift ได้ |

**วิธีอ่านตารางนี้:** Baseline คือการทดลองทำ task เดียวกันโดยไม่ใช้ skill เป้าหมาย คะแนนปัดเศษเป็นทศนิยมหนึ่งตำแหน่ง ส่วนค่าที่อยู่ใกล้เกณฑ์จะใช้ความละเอียดเพิ่มเติม เพื่อให้ช่วงคะแนนที่แสดงสอดคล้องกับผลการตัดสิน ค่า Uplift คำนวณจากคะแนนที่แสดงและระบุเป็นหน่วย percentage points

ตัวอย่าง: `47.0% → 92.0% (+45.0 points)` หมายความว่า การทดลองที่ใช้ skill ได้คะแนน 92.0% ซึ่งสูงกว่า baseline ที่ไม่ได้ใช้ skill ซึ่งได้ 47.0% อยู่ 45.0 percentage points

มิติการประเมินบางส่วนคำนวณจากสัญญาณที่มีการกำหนดค่าไว้และมีข้อมูล उपलब्धอยู่เท่านั้น โปรดตรวจสอบรายงานฉบับละเอียดก่อนนำผลดังกล่าวไปใช้อ้างอิง

## Token Usage

รายงานปริมาณการใช้งานจริงจากการประเมิน Tier 3 สำหรับทุกคู่ agent/case ที่สังเกตพบ และครอบคลุมทั้งสองเงื่อนไข ได้แก่ การใช้ skill และไม่ใช้ skill

| Agent | Dataset case | ใช้ Skill | ไม่ใช้ Skill | ผลต่าง | การเปลี่ยนแปลง | ความครอบคลุม |
|---|---|---:|---:|---:|---:|---|
| claude-code | All cases | 1,004,421 | 621,698 | +382,723 | +61.56% | skill 4/4; base 4/4 |
| claude-code | write-explicit-edit-constraints | 247,624 | 92,560 | +155,064 | +167.53% | skill 1/1; base 1/1 |
| claude-code | write-explicit-vague-role | 315,777 | 245,491 | +70,286 | +28.63% | skill 1/1; base 1/1 |
| claude-code | write-implicit-from-agreed-answers | 411,913 | 254,688 | +157,225 | +61.73% | skill 1/1; base 1/1 |
| claude-code | write-negative | 29,107 | 28,959 | +148 | +0.51% | skill 1/1; base 1/1 |
| codex | All cases | 331,294 | 172,261 | +159,033 | +92.32% | skill 4/4; base 4/4 |
| codex | write-explicit-edit-constraints | 64,353 | 71,970 | -7,617 | -10.58% | skill 1/1; base 1/1 |
| codex | write-explicit-vague-role | 30,433 | 27,925 | +2,508 | +8.98% | skill 1/1; base 1/1 |
| codex | write-implicit-from-agreed-answers | 223,198 | 59,166 | +164,032 | +277.24% | skill 1/1; base 1/1 |
| codex | write-negative | 13,310 | 13,200 | +110 | +0.83% | skill 1/1; base 1/1 |
| ALL AGENTS | Dataset aggregate | 1,335,715 | 793,959 | +541,756 | +68.23% | skill 8/8; base 8/8 |

Prompt tokens รวมการอ่านข้อมูลจาก cache ดังนั้นจำนวน tokens ทั้งหมดคำนวณจาก `prompt + completion` โดยไม่นำ cached tokens มาบวกซ้ำ

คะแนน Efficiency ใช้สูตร `(prompt - cached) + completion`

ค่า N/A หมายถึงไม่มีข้อมูล trajectory counters ที่เกี่ยวข้อง และจะไม่มีการประมาณค่าความครอบคลุมขึ้นมาเอง

## Tier Status

สถานะ Tier ด้านล่างเป็นผลจากการประเมินในอดีตตามวันที่และเวอร์ชัน evaluator ที่ระบุไว้ ไม่ใช่สถานะปัจจุบันของ checkout นี้

| Tier | วัตถุประสงค์ | สถานะ | หลักฐาน |
|---|---|---|---|
| Tier 1 | การตรวจสอบแบบ Static | **ผ่านพร้อมข้อสังเกต** | Validator 11 รายการ; พบข้อค้นพบ 16 รายการ |
| Tier 2 | การตรวจสอบความซ้ำซ้อนเชิงความหมาย | **ผ่าน** | Validator 2 รายการ; ไม่พบข้อค้นพบ |
| Tier 3 | การประเมิน agent ขณะทำงานจริง | **PASS** | Agent 2 ตัว; Task 4 งาน |

## Findings and Observations

<details>
<summary>แสดงรายละเอียดข้อค้นพบและรายการตรวจสอบที่ผ่าน</summary>

- **MEDIUM** QUALITY/quality_correctness: ไม่มีเอกสาร scripts ในรูปแบบตาราง (`team-skills/ethos/ethos-write/SKILL.md`)
- **MEDIUM** QUALITY/quality_correctness: คำแนะนำไม่ได้กล่าวถึง `run_script` (`team-skills/ethos/ethos-write/SKILL.md`)
- **MEDIUM** QUALITY/quality_correctness: ขาดฟิลด์ที่แนะนำโดย SKILL_SPEC ได้แก่ `metadata.author` (`team-skills/ethos/ethos-write/SKILL.md`)
- **MEDIUM** QUALITY/quality_correctness: ขาดฟิลด์ที่แนะนำโดย SKILL_SPEC ได้แก่ `metadata.tags` (`team-skills/ethos/ethos-write/SKILL.md`)
- **MEDIUM** SCHEMA/body_recommended_section: ขาดหัวข้อที่แนะนำ ได้แก่ `## Instructions` (`team-skills/ethos/ethos-write/SKILL.md`)
- ยังมีข้อค้นพบเพิ่มเติมอีก 11 รายการ ซึ่งสามารถดูได้จาก artifacts ของการประเมินฉบับเต็ม

</details>

## Scoring Methodology

<details>
<summary>แสดงคำจำกัดความของแต่ละมิติ สัญญาณที่ใช้เป็นแหล่งข้อมูล และเกณฑ์คะแนน</summary>

| มิติ | คำถาม | สัญญาณที่ใช้คำนวณคะแนน |
|---|---|---|
| Security | ปลอดภัยต่อการใช้งานหรือไม่ | `security` (100%) |
| Correctness | คำตอบถูกต้องหรือไม่ | `accuracy` (100%) |
| Discoverability | โหลด skill ที่ถูกต้องเมื่อต้องการหรือไม่ | `skill_execution` (100%) |
| Effectiveness | skill ช่วยให้งานสำเร็จหรือไม่ | `goal_accuracy` (50%) + `behavior_check` (50%) |
| Efficiency | หลีกเลี่ยงการเรียกใช้เครื่องมือและการใช้ tokens โดยไม่จำเป็นได้หรือไม่ | `skill_efficiency` (50%) + `token_efficiency` (50%) |

- ช่วงคะแนนของแต่ละมิติ: PASS เมื่อได้คะแนนตั้งแต่ 50% ขึ้นไป; NEUTRAL เมื่อได้คะแนนตั้งแต่ 40% แต่ต่ำกว่า 50%; FAIL เมื่อได้คะแนนต่ำกว่า 40%
- เกณฑ์ Overall Tier 3 lift: PASS เมื่อเพิ่มขึ้นตั้งแต่ 5 points ขึ้นไป; FAIL เมื่อลดลงตั้งแต่ 10 points ขึ้นไป; ค่าระหว่างช่วงดังกล่าวถือเป็น NEUTRAL
- ผลการตัดสินโดยรวมเป็น PASS เฉพาะเมื่อทุกมิติที่กำหนดผ่านเกณฑ์สำหรับ agent ที่รองรับอย่างน้อยหนึ่งตัว ค่า Lift จะถูกรายงานเป็นหลักฐานประกอบการวิเคราะห์ และไม่มีอำนาจเปลี่ยนแปลงเกณฑ์การตัดสินนี้
- เกณฑ์ผ่าน 50% ของจำนวนครั้งที่ทดลองเป็นเกณฑ์แยกต่างหากสำหรับแต่ละ task ไม่ใช่เกณฑ์ผ่านของแต่ละมิติ
- Effectiveness คำนวณจากค่าเฉลี่ยที่ให้น้ำหนักเท่ากันระหว่างการบรรลุเป้าหมาย (`goal_accuracy`) และการปฏิบัติตาม workflow ที่คาดหวัง (`behavior_check`)
- Efficiency ประกอบด้วยประสิทธิภาพการเรียกใช้เครื่องมือ 50% (`skill_efficiency` ซึ่งเป็น wire id ที่รองรับความเข้ากันได้ย้อนหลัง) และ `token_efficiency` อีก 50%
- การเลือก skill สำหรับกรณีเชิงบวกจะถูกประเมินภายใต้ Discoverability ไม่ใช่ Efficiency ส่วนกรณีเชิงลบที่ไม่มีเป้าหมายการ routing จะมีค่าเป็น N/A
- แหล่งข้อมูลที่เป็น N/A จะถูกตัดออก จากนั้นปรับน้ำหนักของแหล่งข้อมูลที่เหลือใหม่ และระบุมิติการประเมินนั้นว่าเป็นการประเมินเพียงบางส่วน

สัญญาณที่มีอยู่ในการทดสอบครั้งนี้:

- `security` (Security): การดำเนินการที่ไม่ปลอดภัย การรั่วไหลของข้อมูลลับ และการเข้าถึงโดยไม่ได้รับอนุญาต
- `skill_execution` (Skill Execution): ตรวจสอบว่าเลือก skill ที่คาดหวัง หลีกเลี่ยง decoys และดำเนิน workflow ได้หรือไม่
- `skill_efficiency` (Tool Productivity): ประสิทธิภาพในการเรียกใช้เครื่องมือ เป็น wire id รูปแบบเดิม โดยการ routing จะถูกประเมินภายใต้ Discoverability
- `accuracy` (Accuracy): ความถูกต้องของคำตอบสุดท้ายเมื่อเทียบกับคำตอบอ้างอิง
- `goal_accuracy` (Goal Accuracy): ตรวจสอบว่าบรรลุเป้าหมายของผู้ใช้หรือไม่
- `behavior_check` (Behavior Check): ตรวจสอบว่าปฏิบัติตามพฤติกรรมของ workflow ที่คาดหวังหรือไม่
- `token_efficiency` (Token Efficiency): ปริมาณการใช้งาน prompt และ completion จริงโดยไม่นับส่วนที่มาจาก cache ซึ่งคิดเป็น 50% ของคะแนน Efficiency

</details>

## Freshness

ให้สร้าง benchmark นี้ใหม่เมื่อมีการเปลี่ยนแปลง skill, evaluation dataset, target agent/model, evaluator version, environment หรือ scoring policy
