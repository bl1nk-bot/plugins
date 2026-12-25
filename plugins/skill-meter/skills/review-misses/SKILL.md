---
name: review-misses
description: ใช้ก่อนเลือกสกิลหรือ tool สำหรับงานที่ผู้ใช้สั่ง และเมื่อผู้ใช้ถามว่าเคยพลาดอะไร
---

# ดูข้อที่เคยพลาด

1. `list_misses` คืน 10 ข้อล่าสุดของ repo นี้ หรือ `show_board` ถ้าผู้ใช้อยากดูเป็นตาราง
2. ข้าม repo: ถ้าตั้ง `ld_project` ใช้ `search-traces` กับ `{"projectKey":"<ค่า ld_project>","startDate":"now-24h","query":"service_name=skill-meter","fields":["skill_meter.*"]}` ช่วงละไม่เกิน 24 ชั่วโมง มีเฉพาะข้อที่กด ✗
3. ตอบผู้ใช้ว่าเคยพลาดอะไรที่เกี่ยวกับงานนี้ และครั้งนี้จะทำต่างยังไง
