# Environment doctor

Load this file when the user asks to run diagnostics, health checks, or first-run troubleshooting, or when they invoke `/diagram-design:doctor` or `/doctor`.

The goal is a one-shot report that checks local readiness for Diagram Design import/export and command routing, without mutating user files or installing dependencies.

Resolve the Diagram Design installation from this loaded reference, not from the
user's current working directory. A normal project directory is the expected
place to invoke the doctor and must not be treated as a repository-path error.

Use two diagnostic modes:

- **Installed-skill mode** (default): check the runtime and the resolved skill
  installation. Do not require maintainer-only repository files.
- **Maintainer-checkout mode**: use this only when the resolved installation
  root contains `CONTRIBUTING.md`, `.github/workflows/ci.yml`, and
  `scripts/verify-plugin-package.py`. Add the repository integrity checks below.

## Inputs

Optional flags:

- `--strict` — treat warnings as failures in the final summary.
- `--json` — print a machine-readable JSON report in addition to human summary.

If no flags are provided, run in standard mode.

## Required checks

Run all checks in this order and report each as `pass`, `warn`, or `fail`.

1. Python runtime
- Resolve `python3` first, then `python`. A name that is on PATH but cannot report
  its own version does not win the resolution: fall through to the next candidate.
  (Windows ships a `python3` App Execution Alias that is a Microsoft Store stub, not
  an interpreter, and it sits on PATH ahead of a python.org install.) A name that
  cannot be launched at all counts as the same kind of dud, and is reported as a
  failed check rather than ending the run.
- Require version >= 3.10.
- `fail` if no Python interpreter is found.
- `fail` if version is below 3.10.

2. Playwright availability for PNG export
- Check whether Playwright import works in the active Python interpreter (`import playwright`); an optional package version attribute is not required.
- Verify the default headless Chromium can launch in that interpreter and close it after the probe. This includes a supported headless-shell-only installation; the full Chromium executable path is not required for default PNG export. Bound browser startup to 5 seconds and the subprocess probe to 10 seconds, then terminate the owned probe tree on timeout. Windows tree cleanup and parent reaping each have an additional 2-second limit; report cleanup failures as warnings.
- If missing, mark `warn` and report that the host environment must provision
  an approved Playwright installation and compatible browser.
- Never auto-install dependencies.

3. Expected script presence (maintainer-checkout mode only)
- Verify these repository scripts exist:
  - `scripts/verify-drawio-import.py`
  - `scripts/verify-mermaid-import.py`
  - `scripts/verify-excalidraw-import.py`
  - `scripts/verify-plantuml-import.py`
  - `scripts/verify-motion.py`
  - `scripts/lint-skin.py`
  - `scripts/verify-docs-sync.py`
- Missing scripts are `fail` in maintainer-checkout mode.
- In installed-skill mode, report that maintainer scripts are not applicable;
  their absence is not a warning or failure.

4. Plugin wiring surfaces (maintainer-checkout mode only)
- Verify Claude command files exist and point to their references:
  - `commands/export-diagram.md` -> `references/export.md`
  - `commands/import-drawio.md` -> `references/import-drawio.md`
  - `commands/import-mermaid.md` -> `references/import-mermaid.md`
  - `commands/import-excalidraw.md` -> `references/import-excalidraw.md`
  - `commands/import-plantuml.md` -> `references/import-plantuml.md`
  - `commands/profile.md` -> `references/profiles.md`
  - `commands/doctor.md` -> `references/doctor.md`
- Verify Pi prompt files exist and point to their references:
  - `prompts/export-diagram.md` -> `references/export.md`
  - `prompts/import-mermaid.md` -> `references/import-mermaid.md`
  - `prompts/import-excalidraw.md` -> `references/import-excalidraw.md`
  - `prompts/import-plantuml.md` -> `references/import-plantuml.md`
  - `prompts/profile.md` -> `references/profiles.md`
  - `prompts/doctor.md` -> `references/doctor.md`
- Missing files are `fail`.
- Mismatched reference routing is `fail`.
- In installed-skill mode, report that maintainer command/prompt wiring is not
  applicable; partial or absent repository routing trees are not failures.

5. Common path mistakes
- Verify `SKILL.md` beneath the resolved installation root. Do not search for it
  relative to the user's current project and do not instruct users to enter the
  maintainer repository.
- Detect Windows path quoting risk when paths contain spaces and the provided command examples omit quotes.
- Detect references to local installed skill paths that do not exist (if command output includes one).
- Mark these as `warn` with a precise fix suggestion.
- A missing resolved `SKILL.md` should suggest reinstalling or updating Diagram
  Design, not changing into a repository checkout.

## Output contract

Always print:

1. A compact summary line:
- `Doctor summary: <PASS|WARN|FAIL> (<pass_count> pass, <warn_count> warn, <fail_count> fail)`

2. A checklist with one line per check:
- `[PASS] Python 3.11.9 found at ...`
- `[WARN] Playwright not installed ...`
- `[FAIL] Missing scripts/verify-docs-sync.py`

3. A `Next actions` section only when warn/fail exists.

4. If `--json` is present, append JSON object with:
- `status`, `counts`, `checks[]` (`name`, `status`, `message`, `fix` optional), `timestamp`.

## Safety and behavior rules

- Read-only diagnostics only: do not modify files, do not install packages, do not run destructive git commands.
- If any command fails unexpectedly, capture stderr and continue remaining checks.
- Never claim a check passed unless verified directly in this run.
- Prefer explicit, copy-pastable remediation commands.

## Example result

```text
Doctor summary: WARN (6 pass, 2 warn, 0 fail)
[PASS] Python 3.11.9 found at /usr/bin/python3
[WARN] Playwright package not found in active interpreter
[PASS] scripts/verify-drawio-import.py present
...

Next actions
- Provision an approved PNG export renderer, then re-run the doctor check
- Re-run: /diagram-design:doctor --strict
```
# การวินิจฉัยสภาพแวดล้อม (Environment Doctor)

โหลดไฟล์นี้เมื่อผู้ใช้ขอให้รันการวินิจฉัย ตรวจสุขภาพระบบ หรือแก้ปัญหาในการใช้งานครั้งแรก หรือเมื่อผู้ใช้เรียกใช้ `/diagram-design:doctor` หรือ `/doctor`

เป้าหมายคือรายงานแบบครั้งเดียวที่ตรวจความพร้อมของเครื่องสำหรับการนำเข้า/ส่งออกของ Diagram Design และการกำหนดเส้นทางคำสั่ง โดยไม่แก้ไขไฟล์ของผู้ใช้และไม่ติดตั้ง dependency

ให้ค้นหาการติดตั้ง Diagram Design จาก reference ที่โหลดนี้ ไม่ใช่จากไดเรกทอรีทำงานปัจจุบันของผู้ใช้ โดยทั่วไปการเรียก doctor จากโฟลเดอร์โปรเจกต์ปกติเป็นเรื่องที่คาดไว้ และต้องไม่ถือว่าเป็นข้อผิดพลาดของพาธ repository

ใช้โหมดการวินิจฉัยสองแบบ:

- **Installed-skill mode** (ค่าเริ่มต้น): ตรวจสอบรันไทม์และการติดตั้ง skill ที่ค้นพบ ไม่ต้องมีไฟล์ของ repository ที่ใช้เฉพาะผู้ดูแลระบบ
- **Maintainer-checkout mode**: ใช้เฉพาะเมื่อ root ของการติดตั้งที่ค้นพบมี `CONTRIBUTING.md`, `.github/workflows/ci.yml` และ `scripts/verify-plugin-package.py` จึงจะเพิ่มการตรวจความสมบูรณ์ของ repository ด้านล่าง

## Inputs

แฟล็กที่เป็นตัวเลือก:

- `--strict` — ถือว่า warning เป็น failure ในสรุปท้ายรายงาน
- `--json` — แสดงรายงาน JSON ที่เครื่องอ่านได้ นอกเหนือจากสรุปสำหรับมนุษย์

หากไม่ระบุแฟล็กใด ให้รันในโหมดมาตรฐาน

## Required checks

รันการตรวจทั้งหมดตามลำดับนี้ และรายงานแต่ละรายการเป็น `pass`, `warn` หรือ `fail`

1. **Python runtime**
- ค้นหา `python3` ก่อน แล้วจึงค้นหา `python` ชื่อที่อยู่ใน PATH แต่รายงานเวอร์ชันของตัวเองไม่ได้ จะไม่ถือว่าผ่านการค้นหา ให้ลองตัวเลือกถัดไปแทน (บน Windows มี App Execution Alias ชื่อ `python3` ที่เป็นตัวแทนของ Microsoft Store ไม่ใช่ตัวแปลภาษาจริง และอยู่ใน PATH ก่อนการติดตั้งจาก python.org) ชื่อที่เรียกใช้ไม่ได้เลยถือเป็นตัวปลอมประเภทเดียวกัน และให้รายงานเป็นการตรวจที่ล้มเหลว โดยไม่หยุดการทำงานทั้งหมด
- ต้องมีเวอร์ชัน >= 3.10
- `fail` หากไม่พบตัวแปลภาษา Python
- `fail` หากเวอร์ชันต่ำกว่า 3.10

2. **ความพร้อมของ Playwright สำหรับการส่งออก PNG**
- ตรวจว่า `import playwright` ทำงานได้ใน Python interpreter ที่ใช้งานอยู่หรือไม่ ไม่จำเป็นต้องมี attribute เวอร์ชันของแพ็กเกจแบบไม่บังคับ
- ตรวจว่า Chromium แบบ headless เริ่มต้นสามารถเปิดได้ใน interpreter นั้น และปิดหลังการทดสอบ รวมถึงการติดตั้งที่มีเฉพาะ headless shell ที่รองรับ ไม่จำเป็นต้องมีพาธของไฟล์ Chromium เต็มรูปแบบสำหรับการส่งออก PNG เริ่มต้น จำกัดเวลาเริ่มเบราว์เซอร์ไว้ที่ 5 วินาที และจำกัด subprocess probe ไว้ที่ 10 วินาที เมื่อหมดเวลาให้ terminate process tree ที่ probe เป็นเจ้าของ การล้าง process tree บน Windows และการ reap parent แต่ละขั้นมีเวลาเพิ่มอีก 2 วินาที หากล้มเหลวให้รายงานเป็น warning
- หากไม่พบ ให้กำหนดเป็น `warn` และรายงานว่าโฮสต์ต้องจัดเตรียม Playwright ที่ได้รับการอนุมัติและเบราว์เซอร์ที่เข้ากันได้
- ห้ามติดตั้ง dependency อัตโนมัติเด็ดขาด

3. **การมีอยู่ของสคริปต์ที่คาดหวัง (เฉพาะ maintainer-checkout mode)**
- ตรวจว่าสคริปต์ของ repository เหล่านี้มีอยู่:
  - `scripts/verify-drawio-import.py`
  - `scripts/verify-mermaid-import.py`
  - `scripts/verify-excalidraw-import.py`
  - `scripts/verify-plantuml-import.py`
  - `scripts/verify-motion.py`
  - `scripts/lint-skin.py`
  - `scripts/verify-docs-sync.py`
- สคริปต์ที่หายไปเป็น `fail` ใน maintainer-checkout mode
- ใน installed-skill mode ให้รายงานว่าสคริปต์สำหรับผู้ดูแลระบบไม่เกี่ยวข้อง การไม่มีสคริปต์เหล่านี้ไม่ถือเป็น warning หรือ failure

4. **พื้นผิวการเชื่อมต่อของ plugin (เฉพาะ maintainer-checkout mode)**
- ตรวจว่าไฟล์คำสั่งของ Claude มีอยู่และชี้ไปยัง reference ที่ถูกต้อง:
  - `commands/export-diagram.md` -> `references/export.md`
  - `commands/import-drawio.md` -> `references/import-drawio.md`
  - `commands/import-mermaid.md` -> `references/import-mermaid.md`
  - `commands/import-excalidraw.md` -> `references/import-excalidraw.md`
  - `commands/import-plantuml.md` -> `references/import-plantuml.md`
  - `commands/profile.md` -> `references/profiles.md`
  - `commands/doctor.md` -> `references/doctor.md`
- ตรวจว่าไฟล์ prompt ของ Pi มีอยู่และชี้ไปยัง reference ที่ถูกต้อง:
  - `prompts/export-diagram.md` -> `references/export.md`
  - `prompts/import-mermaid.md` -> `references/import-mermaid.md`
  - `prompts/import-excalidraw.md` -> `references/import-excalidraw.md`
  - `prompts/import-plantuml.md` -> `references/import-plantuml.md`
  - `prompts/profile.md` -> `references/profiles.md`
  - `prompts/doctor.md` -> `references/doctor.md`
- ไฟล์ที่หายไปเป็น `fail`
- การกำหนดเส้นทาง reference ที่ไม่ตรงกันเป็น `fail`
- ใน installed-skill mode ให้รายงานว่าการเชื่อมต่อคำสั่งและ prompt ของผู้ดูแลระบบไม่เกี่ยวข้อง โครงสร้างการกำหนดเส้นทางของ repository ที่ไม่สมบูรณ์หรือไม่มีเลยไม่ถือเป็น failure

5. **ข้อผิดพลาดด้านพาธที่พบบ่อย**
- ตรวจว่ามี `SKILL.md` อยู่ใต้ root ของการติดตั้งที่ค้นพบ อย่าค้นหาจากโปรเจกต์ปัจจุบันของผู้ใช้ และอย่าแนะนำให้ผู้ใช้เข้าไปยัง repository ของผู้ดูแลระบบ
- ตรวจหาความเสี่ยงของการใส่เครื่องหมายคำพูดในพาธบน Windows เมื่อพาธมีช่องว่างและตัวอย่างคำสั่งที่ให้ไว้ไม่มีเครื่องหมายคำพูด
- ตรวจหาการอ้างอิงถึงพาธของ skill ที่ติดตั้งในเครื่องซึ่งไม่มีอยู่จริง (หากผลลัพธ์ของคำสั่งมีพาธดังกล่าว)
- ให้กำหนดรายการเหล่านี้เป็น `warn` พร้อมคำแนะนำการแก้ไขที่ชัดเจน
- หากไม่พบ `SKILL.md` ที่ค้นพบ ให้แนะนำให้ติดตั้งหรืออัปเดต Diagram Design ใหม่ ไม่ใช่ให้เปลี่ยนไปยังไดเรกทอรี repository checkout

## Output contract

ต้องแสดงเสมอดังนี้:

1. บรรทัดสรุปแบบกระชับ:
- `Doctor summary: <PASS|WARN|FAIL> (<pass_count> pass, <warn_count> warn, <fail_count> fail)`

2. รายการตรวจสอบ หนึ่งบรรทัดต่อหนึ่งการตรวจ:
- `[PASS] พบ Python 3.11.9 ที่ ...`
- `[WARN] ยังไม่ได้ติดตั้ง Playwright ...`
- `[FAIL] ไม่พบ scripts/verify-docs-sync.py`

3. ส่วน `Next actions` จะแสดงเฉพาะเมื่อมี warn หรือ fail

4. หากมี `--json` ให้ต่อท้ายด้วยอ็อบเจ็กต์ JSON ที่มี:
- `status`, `counts`, `checks[]` (`name`, `status`, `message`, `fix` เป็นตัวเลือก) และ `timestamp`

## Safety and behavior rules

- ทำการวินิจฉัยแบบอ่านอย่างเดียวเท่านั้น: ห้ามแก้ไขไฟล์ ห้ามติดตั้งแพ็กเกจ และห้ามรันคำสั่ง git ที่ทำลายข้อมูล
- หากคำสั่งใดล้มเหลวโดยไม่คาดคิด ให้เก็บ stderr และทำการตรวจที่เหลือต่อไป
- ห้ามอ้างว่าการตรวจผ่าน เว้นแต่ได้ตรวจสอบโดยตรงในการรันนี้
- ให้ความสำคัญกับคำสั่งแก้ไขที่ชัดเจนและคัดลอกไปวางได้ทันที

## Example result

```text
Doctor summary: WARN (6 pass, 2 warn, 0 fail)
[PASS] Python 3.11.9 found at /usr/bin/python3
[WARN] Playwright package not found in active interpreter
[PASS] scripts/verify-drawio-import.py present
...

Next actions
- Provision an approved PNG export renderer, then re-run the doctor check
- Re-run: /diagram-design:doctor --strict
```