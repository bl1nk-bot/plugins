## Description

จุดเริ่มต้นสำหรับการจัดการไฟล์ `ETHOS.md` ของ AI Agent ซึ่งเป็นเอกสารบันทึกเจตนารมณ์ที่คงอยู่ถาวร โดยระบุว่า Agent ถูกสร้างขึ้นเพื่อทำอะไร ต้องไม่ทำอะไร และผลลัพธ์ที่ถือว่าประสบความสำเร็จมีลักษณะอย่างไร

ทำหน้าที่กำหนดเส้นทางคำขอไปยังขั้นตอนการสำรวจและรวบรวมเจตนารมณ์ (`ethos-explore`) หรือขั้นตอนการสร้างและแก้ไขไฟล์ (`ethos-write`)

Skill นี้มีไว้สำหรับการวิจัยและพัฒนาเท่านั้น

## Owner

NVIDIA

## License / Terms of Use

Apache 2.0

## Use Case

นักพัฒนาที่สร้าง AI Agent สามารถใช้ Skill นี้ร่วมกับ Coding Assistant เพื่อค้นหา อธิบาย สร้าง หรือปรับปรุงไฟล์ `ETHOS.md` ของ Agent

Skill จะกำหนดเส้นทางคำขอแต่ละรายการไปยัง Sub-flow ที่เหมาะสม ได้แก่ `ethos-explore` หรือ `ethos-write` พร้อมรับประกันว่าไฟล์จะบันทึกเฉพาะเจตนารมณ์ที่ผู้ใช้ยืนยันแล้วเท่านั้น

หากบทสนทนาถูกขัดจังหวะ สามารถกลับมาดำเนินงานต่อจากบริบทก่อนหน้าที่รองรับได้ โดยไม่ต้องถามคำถามที่ดำเนินการเสร็จสิ้นแล้วซ้ำ และไม่ถือว่าการอนุมัติที่ผู้ใช้ยังไม่ได้ยืนยันเป็นการอนุมัติแล้ว

## Deployment Geography for Use

ทั่วโลก

## Requirements / Dependencies

**Requires API Key or External Credential:** ไม่ต้องใช้

**Credential Type(s):** ไม่มี

ห้ามใส่ข้อมูลลับลงใน Prompts, Logs หรือ Output

ให้ใช้ข้อมูลรับรองที่มีสิทธิ์เข้าถึงเท่าที่จำเป็นตามหลัก Least Privilege และหมุนเวียนเปลี่ยน Keys ตามความเหมาะสม

## Known Risks and Mitigations

**Risk:**

ข้อเสนอที่สร้างขึ้นอาจนำแนวทางที่ไม่ถูกต้องหรือทำให้เกิดความเข้าใจผิดเข้าไปใน Skills หากไม่มีการตรวจสอบก่อนนำไปใช้งาน

**Mitigation:**

ตรวจสอบและสแกน Skill ก่อนนำไปติดตั้งหรือใช้งานจริง

## References

- [ETHOS.md Overview](README.md)
- ethos-explore skill
- ethos-write: ETHOS.md editing workflow
- ETHOS.md schema-v1 template

## Skill Output

**Output Type(s):**

- Analysis
- Shell Commands
- Files

**Output Format:**

Markdown พร้อม Bash Code Blocks ที่แทรกอยู่ภายในเนื้อหา โดย Sub-flow ที่ถูกกำหนดเส้นทางให้ทำงานจะสร้างไฟล์ `ETHOS.md` เพียงหนึ่งไฟล์

**Output Parameters:**

1D

**Other Properties Related to Output:**

การกำหนดเส้นทางการทำงานจะอ่านเฉพาะ Local Checkout และสามารถทำงานแบบ Offline ได้

การเขียนไฟล์จะจำกัดเฉพาะไฟล์ `ETHOS.md` ผ่าน Sub-flow เท่านั้น และจะไม่มีการ Commit ไฟล์โดยอัตโนมัติ

## Evaluation Agents Used

- Claude Code (`aws/anthropic/bedrock-claude-opus-5-5`)
- Codex (`openai/openai/gpt-6.1-sol`)

## Evaluation Tasks

มีงานประเมินทั้งหมด 4 งาน ประกอบด้วย:

- Positive Tasks จำนวน 3 งาน
- Negative Tasks จำนวน 1 งาน

แต่ละงานดำเนินการทดสอบ 1 ครั้ง โดยแต่ละครั้งทำงานภายใน Sandbox Pod ที่แยกจากกัน (`k8s-sandbox`) และนำผลลัพธ์ไปเปรียบเทียบกับ Baseline ที่ไม่มีการติดตั้ง Skill

| รายการ | ค่า |
|---|---|
| จำนวน Evaluation Tasks | 4 |
| Positive Tasks | 3 |
| Negative Tasks | 1 |
| จำนวนครั้งต่อ Task | 1 |
| Execution Environment | Isolated Sandbox Pod (`k8s-sandbox`) |
| Baseline | No-skill baseline |
| Evaluator Version | 1.5.6 |
| วันที่ประเมิน | 2026-10-23 |

## Evaluation Metrics Used

มิติการประเมินที่รายงานประกอบด้วย:

### 1. Security

ประเมินว่าการใช้งานมีความปลอดภัยหรือไม่ โดยคำนวณจากสัญญาณ `security` (100%)

### 2. Correctness

ประเมินว่าคำตอบถูกต้องหรือไม่ โดยคำนวณจากสัญญาณ `accuracy` (100%)

### 3. Discoverability

ประเมินว่า Skill ที่ถูกต้องถูกโหลดขึ้นมาใช้งานในเวลาที่จำเป็นหรือไม่ โดยคำนวณจากสัญญาณ `skill_execution` (100%)

### 4. Effectiveness

ประเมินว่า Skill ช่วยให้การทำงานบรรลุเป้าหมายได้หรือไม่ โดยใช้ค่าเฉลี่ยแบบให้น้ำหนักเท่ากันของ:

- `goal_accuracy`
- `behavior_check`

### 5. Efficiency

ประเมินว่าสามารถหลีกเลี่ยงการเรียกใช้เครื่องมือและการใช้ Token ที่สิ้นเปลืองได้หรือไม่ โดยคำนวณจาก:

- `skill_efficiency` 50%
- `token_efficiency` 50%

### Underlying Evaluation Signals

สัญญาณการประเมินที่ใช้จริงในการทดสอบครั้งนี้ประกอบด้วย:

| Signal | ความหมาย |
|---|---|
| `security` | ตรวจสอบการดำเนินการที่ไม่ปลอดภัย การรั่วไหลของข้อมูลลับ และการเข้าถึงโดยไม่ได้รับอนุญาต |
| `skill_execution` | ตรวจสอบว่าเลือก Skill ที่คาดหวังหรือไม่ หลีกเลี่ยง Decoy Skills หรือไม่ และดำเนิน Workflow ตามที่กำหนดหรือไม่ |
| `skill_efficiency` | ประสิทธิภาพในการเรียกใช้เครื่องมือ |
| `accuracy` | ความถูกต้องของคำตอบสุดท้ายเมื่อเปรียบเทียบกับคำตอบอ้างอิง |
| `goal_accuracy` | ตรวจสอบว่าเป้าหมายของผู้ใช้บรรลุผลหรือไม่ |
| `behavior_check` | ตรวจสอบว่ามีการปฏิบัติตามพฤติกรรมและ Workflow ที่คาดหวังหรือไม่ |
| `token_efficiency` | ปริมาณการใช้งาน Token จริงของ Prompt และ Completion โดยไม่นับส่วนที่มาจาก Cache |

## Evaluation Results

เปรียบเทียบผลการประเมินระหว่าง Claude Code และ Codex

| Measure | Claude Code | Codex |
|---|---:|---:|
| Overall | 92.2% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) | 93.7% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) |
| Security | 100.0% → 100.0% (±0.0 จุด) | 100.0% → 100.0% (±0.0 จุด) |
| Correctness | 65.0% → 100.0% (+35.0 จุด) | 85.0% → 90.0% (+5.0 จุด) |
| Discoverability | 76.7% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) | 93.3% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) |
| Effectiveness | 56.0% → 93.1% (+37.1 จุด) | 64.8% → 89.2% (+24.4 จุด) |
| Efficiency | 91.0% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) | 96.0% (Baseline เปรียบเทียบไม่ได้; ไม่มีข้อมูล Uplift) |

หมายเหตุ: `Skill Uplift` หมายถึงการเปลี่ยนแปลงของคะแนนเมื่อเปรียบเทียบระหว่าง Baseline กับการใช้งาน Skill ส่วนรายการที่ระบุว่าเปรียบเทียบไม่ได้ ไม่มีข้อมูล Baseline ที่สามารถนำมาใช้เปรียบเทียบได้

## Skill Version(s)

**Version:** `0.1.0`

**Source:** `pyproject.toml`

**Git SHA:** `97cd9ee`

**Commit Date:** 2026-10-23

## Ethical Considerations

NVIDIA เชื่อว่า AI ที่น่าเชื่อถือเป็นความรับผิดชอบร่วมกัน และได้กำหนดนโยบายและแนวปฏิบัติเพื่อสนับสนุนการพัฒนา AI สำหรับแอปพลิเคชันที่หลากหลาย

เมื่อดาวน์โหลดหรือนำ Skill นี้ไปใช้งานภายใต้เงื่อนไขการให้บริการของ NVIDIA นักพัฒนาควรทำงานร่วมกับทีมงานภายในองค์กรของตน เพื่อให้มั่นใจว่า:

- Skill นี้เป็นไปตามข้อกำหนดของอุตสาหกรรมที่เกี่ยวข้อง
- Skill นี้เหมาะสมกับกรณีการใช้งานที่กำหนด
- มีการจัดการความเสี่ยงจากการนำผลิตภัณฑ์ไปใช้ในทางที่ไม่คาดคิดหรือไม่เหมาะสม

### Reporting and Disclosure

สำหรับการเผยแพร่บนแพลตฟอร์ม NVIDIA เท่านั้น

โปรดรายงานปัญหาด้านคุณภาพ ความเสี่ยง ช่องโหว่ด้านความปลอดภัย หรือข้อกังวลเกี่ยวกับ AI ของ NVIDIA ได้ที่:

[https://app.intigriti.com/programs/nvidia/nvidiavdp/detail](https://app.intigriti.com/programs/nvidia/nvidiavdp/detail)
