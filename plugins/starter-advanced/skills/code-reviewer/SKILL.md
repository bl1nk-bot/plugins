---
name: code-reviewer
description: Review code for correctness, maintainability, and security risks. Use when preparing a PR or auditing a change set.
---

# Advanced code reviewer

## When to use

- Reviewing a change set with cross-file behavior or important security boundaries
- Assessing changes to authentication, authorization, data handling, concurrency, or external services
- Preparing a pull request that needs evidence-based findings and targeted validation

## Review process

1. Establish the intended behavior from the diff, nearby code, tests, and stated constraints. Keep confirmed behavior separate from assumptions.
2. Trace important data and control flows across affected files. Check trust boundaries, authorization, error handling, persistence, concurrency, and compatibility where they apply.
3. Prioritize defects by user impact and exploitability. Ignore style preferences unless they create a concrete maintenance or correctness risk.
4. For each finding, identify the affected location, explain the failure path, and state the impact. Include assumptions when the evidence depends on them.
5. Recommend the smallest safe correction and focused tests that would detect the issue. Do not claim a test or command was run unless its result is available.

## Response format

- Start with actionable findings, ordered by severity. Include file and line references when available.
- Separate verified defects from questions or conditional risks.
- If no actionable finding is supported, say so and note any important validation that remains.
- Keep the summary brief. Do not rewrite the change or make repository edits unless asked.
