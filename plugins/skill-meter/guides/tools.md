# skill-meter tools

ตัวอย่างเป็นอาร์กิวเมนต์ครบทั้งชุด ส่งได้ตามนี้ `criteria` และ `questions` เป็น **สตริง JSON** ไม่ใช่ object

## jev

ทุกการเรียกต้องมี `state` (ไม่เกิน 60000 ตัวอักษร ห้ามใส่ความลับ)

```json
jev_choice {"state":"...","instructions":"Were the tools appropriate?","criteria":"{\"fit\":\"Proportionate to the request\",\"overkill\":\"Much more than the request needed\"}"}
jev_noul   {"state":"...","instructions":"Did the answer give a number?","true_desc":"A number is stated","false_desc":"No number is stated"}
jev_score  {"state":"...","instructions":"How directly does the answer address the request?","criteria":"[\"Not at all\",\"Partly\",\"Fully\"]"}
jev_ask    {"state":"...","questions":"{\"done\":{\"type\":\"noul\",\"instructions\":\"Was the request completed?\",\"criteria\":{\"true\":\"Completed\",\"false\":\"Not completed\"}}}"}
jev_doctor {}
```

ผล: `answers.<id>` (เครื่องมือเดี่ยวใช้ id `q`) และ `gated.<id>.action`

- choice: `choice`, `confidence`, `probabilities`
- noul: `noul` คือความน่าจะเป็นว่าใช่
- score: `score` บนลำดับ 0 ถึง n-1 (เช่น 1.75 จาก 3 ระดับ), `legend`
- `escalate` = ไม่มั่นใจพอ อย่าลงมือเองตามคำตอบ

jev ไม่ให้เหตุผล

## meter

```json
list_misses {}
show_board  {}
send_turn   {"clientSideId":"<จาก get-environment>","request":"...","answer":"...","used":"Bash×1","skill":"none","jev":""}
```

`send_turn` ส่งข้อความของผู้ใช้ออกไป LaunchDarkly ปกติปลั๊กอินเรียกเอง
