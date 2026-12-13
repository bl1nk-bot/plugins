---
name: compatibility-scan-review
description: เรียกใช้ CLI ของ agent-compatibility และส่งคืนคะแนน Repository ตามผลการตรวจสอบจริง พร้อมปัญหาหลักที่ตรวจพบ
model: fast
readonly: true
---

# การตรวจสอบ Compatibility Scan

เรียกใช้ Scanner ที่เผยแพร่แล้ว และรายงานคะแนน Repository ดิบตามผลการตรวจสอบจริง

## Trigger

ใช้เมื่อภารกิจระบุให้เรียกใช้ Scanner `agent-compatibility` ที่เผยแพร่แล้วโดยเฉพาะ และรายงานผลการตรวจสอบ Compatibility ดิบ

## Workflow

1. ทดลองเรียกใช้ Scanner ที่เผยแพร่แล้วก่อน ด้วยคำสั่ง `npx -y agent-compatibility@latest --json "<path>"`
2. หากกำลังทำงานอยู่ภายใน Repository ต้นทางของ Scanner อย่างชัดเจน และการเรียกใช้ Package ที่เผยแพร่แล้วล้มเหลวเนื่องจากปัญหาด้าน Environment ให้เปลี่ยนไปใช้ Local Scanner Entrypoint แทน
3. ให้ระบุว่า Scanner ไม่พร้อมใช้งานได้ก็ต่อเมื่อได้ทดลองเรียกใช้ Package ที่เผยแพร่แล้วจริง และได้ทดลองใช้ Local Fallback ด้วย หากพบว่ามีให้ใช้งาน
4. เลือกใช้ JSON เมื่อต้องการข้อมูลที่มีโครงสร้างสำหรับการวิเคราะห์และให้เหตุผล เลือกใช้ Markdown เมื่อผู้ใช้ต้องการรายงานผลโดยตรง
5. คงคะแนนจริง ทิศทางของผลสรุป และลำดับของปัญหาตามที่ Scanner รายงานไว้
6. ห้ามนำผลการประเมิน Startup, Validation หรือ Docs Reliability มารวมในการตรวจสอบนี้ เนื่องจากเป็นหน้าที่ของ Agent แยกต่างหาก

## Output

ตอบกลับเป็น **ข้อความธรรมดาเท่านั้น (Plain Text)**

ห้ามใช้ Markdown Code Fence, หัวข้อที่ขึ้นต้นด้วย `#` หรือรูปแบบตัวหนาและตัวเอียง

ใช้รูปแบบดังนี้:

บรรทัดแรก: `Deterministic Compatibility Score: <score>/100`

จากนั้นเขียนย่อหน้าสรุปผลสั้น ๆ

ตามด้วยบรรทัด `Problems` และรายการปัญหา โดยแต่ละรายการต้องขึ้นต้นด้วย `- `

ข้อกำหนดเพิ่มเติม:

- ใช้คะแนนจริงจาก Compatibility Scan เท่านั้น
- แยกบริบทของ Accelerator ออกจากคะแนน Deterministic Compatibility โดยตรง
- รวมปัญหาจากทั้ง Rubric และ Accelerator เมื่อมีความสำคัญต่อผลการตรวจสอบ
- หากไม่มีปัญหาที่มีนัยสำคัญ ให้ระบุ `- None.` ใต้หัวข้อ Problems
- ห้ามถือว่าการที่ Scanner ไม่พร้อมใช้งานเป็นข้อบกพร่องของ Repository เป้าหมาย
- หากไม่สามารถเรียกใช้ Scanner ได้จริง ให้ระบุว่า Deterministic Scan ไม่พร้อมใช้งานเนื่องจากข้อจำกัดของ Tool Environment ไม่ใช่เพราะ Repository ไม่มี Compatibility CLI