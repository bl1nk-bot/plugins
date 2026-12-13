# ผลการประเมิน Skill: ethos-orchestrate

> Historical result only: this report records the evaluation run and evaluator version listed below. The skill content or evaluation inputs may have changed since then; none of the verdicts or tier statuses below establishes current status for this checkout.
>
> **Historical overall verdict: PASS — publication was recommended at the time of that run only; this is not a current recommendation.**

## Historical Publication Recommendation

ในการประเมินครั้งประวัติศาสตร์นี้ ผู้ประเมินแนะนำให้เผยแพร่โดยอ้างอิงจากหลักฐานที่บันทึกไว้ในรายงาน ณ เวลานั้นเท่านั้น; ไม่ใช่คำแนะนำสำหรับ checkout ปัจจุบัน

## Evaluation Metadata

- Skill: `ethos-orchestrate`
- วันที่ประเมิน: 2026-10-23
- เวอร์ชัน Evaluator: `1.5.6`
- Agents: Claude Code (`aws/anthropic/bedrock-claude-opus-5-5`), Codex (`openai/openai/gpt-6.1-sol`)
- งานประเมิน: 4 งาน (Positive 3 งาน, Negative 1 งาน)
- Dataset digest: `sha256:5c2bc6294cc200667c11297fb4c11ce358eb3805275afdcb81b85c0592523d90` (`skill-evaluator-dataset-snapshot/1`)
- จำนวนครั้งที่ทดสอบต่อ Task: 1
- สภาพแวดล้อม: `k8s-sandbox`
- หลักฐาน Tier 2: จำเป็นสำหรับการเผยแพร่
- หลักฐาน Tier 3: จำเป็นสำหรับการเผยแพร่

การทดสอบแต่ละครั้งของแต่ละ Task ดำเนินการภายใน Sandbox Pod ที่แยกจากกัน

## What This Report Answers

การประเมินแบบสามระดับ (Three-tier evaluation) ตรวจสอบว่า Skill มีคุณสมบัติดังต่อไปนี้หรือไม่:

- มีความปลอดภัยในการใช้งาน
- ให้คำตอบที่ถูกต้อง
- สามารถค้นพบและเปิดใช้งานได้เมื่อต้องการ
- ช่วยให้ Agent บรรลุเป้าหมายของผู้ใช้และปฏิบัติตาม Workflow ที่คาดหวัง
- หลีกเลี่ยงการใช้งาน Skill และเครื่องมือโดยไม่จำเป็น

## Results at a Glance

| Measure | Claude Code (Baseline → Skill Uplift) | Codex (Baseline → Skill Uplift) |
|---|---:|---:|
| Overall | 92.2% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift | 93.7% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift |
| Security | 100.0% → 100.0% (±0.0 จุด) | 100.0% → 100.0% (±0.0 จุด) |
| Correctness | 65.0% → 100.0% (+35.0 จุด) | 85.0% → 90.0% (+5.0 จุด) |
| Discoverability | 76.7% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift | 93.3% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift |
| Effectiveness | 56.0% → 93.1% (+37.1 จุด) | 64.8% → 89.2% (+24.4 จุด) |
| Efficiency | 91.0% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift | 96.0% — มีการทดสอบ Baseline แต่ไม่มีคะแนนที่สามารถนำมาเปรียบเทียบได้ จึงไม่สามารถคำนวณ Uplift |

**วิธีอ่านตาราง:** Baseline คือการทดสอบ Task เดียวกันโดยไม่ใช้ Skill เป้าหมาย คะแนนปัดเศษเป็นทศนิยมหนึ่งตำแหน่ง ส่วนค่าที่อยู่ใกล้เกณฑ์จะแสดงความละเอียดเพิ่มเติมเพื่อให้ช่วงคะแนนที่แสดงสอดคล้องกับผลการประเมิน ค่า Uplift คำนวณจากคะแนนที่แสดงและระบุเป็นหน่วย Percentage Points

ตัวอย่าง: `47.0% → 92.0% (+45.0 points)` หมายความว่า การทำงานโดยใช้ Skill ได้คะแนน 92.0% ซึ่งสูงกว่า Baseline ที่ไม่ใช้ Skill ซึ่งได้ 47.0% อยู่ 45.0 Percentage Points

คะแนนของมิติที่มีข้อมูลไม่ครบจะคำนวณจากสัญญาณที่กำหนดไว้และมีข้อมูลเท่านั้น ควรตรวจสอบรายงานฉบับละเอียดก่อนนำคะแนนดังกล่าวไปใช้อ้างอิง

## Token Usage

รายงานปริมาณการใช้งานจริงจากการประมวลผล Tier 3 สำหรับ Agent/Case ทุกคู่ที่สังเกตพบ และครอบคลุมทั้งสองเงื่อนไขการทดสอบ

| Agent | Dataset case | With skill | Without skill | Delta | Change | Coverage |
|---|---|---:|---:|---:|---:|---|
| claude-code | All cases | 1,000,298 | 516,772 | +483,526 | +93.57% | skill 4/4; base 4/4 |
| claude-code | orchestrate-explicit-new-ethos | 472,182 | 124,963 | +347,219 | +277.86% | skill 1/1; base 1/1 |
| claude-code | orchestrate-implicit-existing-status | 364,855 | 269,562 | +95,293 | +35.35% | skill 1/1; base 1/1 |
| claude-code | orchestrate-negative | 29,124 | 28,944 | +180 | +0.62% | skill 1/1; base 1/1 |
| claude-code | orchestrate-resume-interview | 134,137 | 93,303 | +40,834 | +43.76% | skill 1/1; base 1/1 |
| codex | All cases | 233,308 | 229,572 | +3,736 | +1.63% | skill 4/4; base 4/4 |
| codex | orchestrate-explicit-new-ethos | 45,292 | 54,402 | -9,110 | -16.75% | skill 1/1; base 1/1 |
| codex | orchestrate-implicit-existing-status | 128,311 | 91,176 | +37,135 | +40.73% | skill 1/1; base 1/1 |
| codex | orchestrate-negative | 13,358 | 13,215 | +143 | +1.08% | skill 1/1; base 1/1 |
| codex | orchestrate-resume-interview | 46,347 | 70,779 | -24,432 | -34.52% | skill 1/1; base 1/1 |
| ALL AGENTS | Dataset aggregate | 1,233,606 | 746,344 | +487,262 | +65.29% | skill 8/8; base 8/8 |

Prompt Tokens รวมการอ่านข้อมูลจาก Cache ด้วย ดังนั้นจำนวน Token ทั้งหมดคำนวณจาก `prompt + completion` โดยไม่นำค่า Cached มาบวกซ้ำ

คะแนน Efficiency ใช้สูตร `(prompt - cached) + completion`

ค่า N/A หมายถึงไม่มีข้อมูลตัวนับการทำงานที่เกี่ยวข้อง และจะไม่มีการประมาณ Coverage ขึ้นเอง

## Tier Status

สถานะ Tier ด้านล่างเป็นผลจากการประเมินในอดีตตามวันที่และเวอร์ชัน evaluator ที่ระบุไว้ ไม่ใช่สถานะปัจจุบันของ checkout นี้

| Tier | วัตถุประสงค์ | สถานะ | หลักฐาน |
|---|---|---|---|
| Tier 1 | การตรวจสอบแบบ Static | **ผ่านโดยมีข้อสังเกต** | Validator 11 รายการ; Findings 7 รายการ |
| Tier 2 | การตรวจสอบความซ้ำซ้อนเชิงความหมาย | **ผ่าน** | Validator 2 รายการ; Findings 0 รายการ |
| Tier 3 | การประเมิน Agent ที่ทำงานจริง | **ผ่าน** | Agent 2 รายการ; Task 4 รายการ |

## Findings and Observations

<details>
<summary>แสดงรายละเอียด Findings และการตรวจสอบที่ผ่าน</summary>

- **MEDIUM** QUALITY/quality_correctness: ไม่มีฟิลด์ที่แนะนำโดย SKILL_SPEC คือ `metadata.author` (`team-skills/ethos/ethos-orchestrate/SKILL.md`)
- **MEDIUM** QUALITY/quality_correctness: ไม่มีฟิลด์ที่แนะนำโดย SKILL_SPEC คือ `metadata.tags` (`team-skills/ethos/ethos-orchestrate/SKILL.md`)
- **MEDIUM** QUALITY/quality_discoverability: คำอธิบายใช้สรรพนามบุรุษที่หนึ่งหรือบุรุษที่สอง (`team-skills/ethos/ethos-orchestrate/SKILL.md`)
- **MEDIUM** SCHEMA/body_recommended_section: ไม่มีหัวข้อที่แนะนำ `## Instructions` (`team-skills/ethos/ethos-orchestrate/SKILL.md`)
- **MEDIUM** SCHEMA/author_missing: ไม่ได้ระบุ Author ไว้ใน Metadata (`team-skills/ethos/ethos-orchestrate/SKILL.md`)
- มี Findings เพิ่มเติมอีก 2 รายการ ซึ่งสามารถดูได้จากไฟล์ผลการประเมินฉบับเต็ม

</details>

## Scoring Methodology

<details>
<summary>แสดงคำจำกัดความของแต่ละมิติ สัญญาณที่ใช้คำนวณ และเกณฑ์คะแนน</summary>

| Dimension | คำถามที่ใช้ประเมิน | Scored signals |
|---|---|---|
| Security | มีความปลอดภัยในการใช้งานหรือไม่ | `security` (100%) |
| Correctness | คำตอบถูกต้องหรือไม่ | `accuracy` (100%) |
| Discoverability | มีการโหลด Skill ที่ถูกต้องเมื่อต้องการหรือไม่ | `skill_execution` (100%) |
| Effectiveness | Skill ช่วยให้งานบรรลุเป้าหมายหรือไม่ | `goal_accuracy` (50%) + `behavior_check` (50%) |
| Efficiency | สามารถหลีกเลี่ยงการเรียกใช้เครื่องมือและ Token โดยไม่จำเป็นได้หรือไม่ | `skill_efficiency` (50%) + `token_efficiency` (50%) |

- เกณฑ์คะแนนของแต่ละมิติ: PASS ตั้งแต่ 50% ขึ้นไป; NEUTRAL ตั้งแต่ 40% แต่ต่ำกว่า 50%; FAIL ต่ำกว่า 40%
- เกณฑ์ Overall Tier 3 lift: PASS เมื่อเพิ่มขึ้นตั้งแต่ 5 จุดขึ้นไป; FAIL เมื่อคะแนนลดลงตั้งแต่ 10 จุดขึ้นไป; ค่าระหว่างสองช่วงนี้จัดเป็น NEUTRAL
- ผลการประเมินโดยรวมจะเป็น PASS ก็ต่อเมื่อทุกมิติที่กำหนดผ่านเกณฑ์สำหรับ Agent ที่รองรับอย่างน้อยหนึ่งรายการ ค่า Lift เป็นหลักฐานประกอบการวิเคราะห์และไม่มีผลเปลี่ยนแปลงเงื่อนไขนี้
- เกณฑ์การผ่านระดับ 50% ของจำนวนครั้งที่ทดสอบ เป็นเงื่อนไขแยกต่างหากสำหรับแต่ละ Task ไม่ใช่เกณฑ์ผ่านของแต่ละมิติ
- Effectiveness คำนวณจากค่าเฉลี่ยแบบให้น้ำหนักเท่ากันระหว่างการบรรลุเป้าหมาย (`goal_accuracy`) และการปฏิบัติตาม Workflow ที่คาดหวัง (`behavior_check`)
- Efficiency ให้น้ำหนัก 50% กับประสิทธิภาพในการเรียกใช้เครื่องมือ (Wire ID เดิมที่ยังรองรับคือ `skill_efficiency`) และอีก 50% กับ `token_efficiency` การกำหนดเส้นทาง Skill ในกรณีเชิงบวกจะได้รับการประเมินในมิติ Discoverability ไม่ใช่ Efficiency ส่วนกรณีเชิงลบที่ไม่มีเป้าหมายการกำหนดเส้นทางจะถือเป็น N/A
- แหล่งข้อมูลที่เป็น N/A จะถูกตัดออก จากนั้นปรับสัดส่วนน้ำหนักของแหล่งข้อมูลที่เหลือใหม่ และระบุว่ามิตินั้นเป็นการประเมินบางส่วน

**สัญญาณที่ปรากฏในการประเมินครั้งนี้:**

- `security` (Security): ตรวจสอบการดำเนินการที่ไม่ปลอดภัย การรั่วไหลของข้อมูลลับ และการเข้าถึงโดยไม่ได้รับอนุญาต
- `skill_execution` (Skill Execution): ตรวจสอบว่ามีการเลือก Skill ที่คาดหวังหรือไม่ หลีกเลี่ยง Decoy Skills หรือไม่ และดำเนิน Workflow ตามที่กำหนดหรือไม่
- `skill_efficiency` (Tool Productivity): ประสิทธิภาพในการเรียกใช้เครื่องมือ (เป็น Wire ID รุ่นเดิม โดยการกำหนดเส้นทางจะได้รับการประเมินในมิติ Discoverability)
- `accuracy` (Accuracy): ความถูกต้องของคำตอบสุดท้ายเมื่อเปรียบเทียบกับคำตอบอ้างอิง
- `goal_accuracy` (Goal Accuracy): ตรวจสอบว่าเป้าหมายของผู้ใช้บรรลุผลหรือไม่
- `behavior_check` (Behavior Check): ตรวจสอบว่ามีการปฏิบัติตามพฤติกรรมและ Workflow ที่คาดหวังหรือไม่
- `token_efficiency` (Token Efficiency): ปริมาณการใช้งาน Prompt และ Completion จริงที่ไม่นับส่วนจาก Cache (คิดเป็น 50% ของคะแนน Efficiency)

</details>

## Freshness

ให้สร้าง Benchmark นี้ใหม่เมื่อมีการเปลี่ยนแปลง Skill, Evaluation Dataset, Agent/Model เป้าหมาย, เวอร์ชัน Evaluator, สภาพแวดล้อม หรือ Scoring Policy
