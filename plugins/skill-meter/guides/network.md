# skill-meter: เมื่อเครือข่ายถูกบล็อก

อาการ: `ERR_PROXY_TUNNEL` หรือ `403 Forbidden (agent proxy: no rule or network setting allows this host)`
ข้อความบอก host ที่ถูกบล็อก เปิดเฉพาะ host ของส่วนที่ผู้ใช้ใช้จริง

| ส่วน | host |
| --- | --- |
| `jev` ผ่าน TypeSafe | `api.typesafe.ai` |
| `jev` ผ่าน Neon AI Gateway | host ใน `NEON_AI_GATEWAY_BASE_URL` |
| `jev` ผู้ให้บริการอื่น | host ใน `base_url` |
| MCP `LaunchDarkly` | `mcp.launchdarkly.com` และ `app.launchdarkly.com` |
| `meter.send_turn` | `otel.observability.app.launchdarkly.com` (port 443) |

## วิธีเปิด

1. บอกผู้ใช้ก่อนว่าจะเปิด host อะไร ที่ไหน และให้ผู้ใช้ตกลง อย่าเปิดเอง
2. Claude Code บนคลาวด์: ตั้งใน Allowed domains ของ environment (หรือใช้ `update_environment` ถ้ามี tool ซึ่งจะขออนุมัติ) รอประมาณ 30 วินาทีแล้วลองใหม่
3. `plugin.json` `network.hosts` และ CSP ของบอร์ดเป็นการประกาศ ยังไม่เคยเห็นว่าเปิด network ให้โปรเซสของปลั๊กอิน
