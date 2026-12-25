# bl1nk-work

สกิลแปลเอกสารอังกฤษเป็นไทย

## ติดตั้ง

เพิ่ม marketplace (ครั้งเดียว)

```bash
claude plugin marketplace add bl1nk-bot/plugins
```

ติดตั้งปลั๊กอิน

```bash
claude plugin install bl1nk-work@bl1nk-plugins
```

## มีอะไรในนี้

| ชนิด | ชื่อ |
| --- | --- |
| สกิล | `translate-to-thai` |

## ใช้เมื่อไร

สั่งให้แปลไฟล์เดียว หลายไฟล์ หรือทั้งโฟลเดอร์จากอังกฤษเป็นไทย รองรับ Markdown และไฟล์ localization โดยตรวจรูปแบบของโปรเจกต์ก่อนแปล
ไฟล์คำแปลที่มีอยู่แล้วจะถูกข้าม ถ้าต้องการให้เขียนทับ ให้ใส่ `--force`
