#!/usr/bin/env node
// Checks the Claude Code marketplace: JSON schemas in schema/, then `claude plugin validate`.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const errors = [];
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const run = (label, command, args) => {
  try {
    execFileSync(command, args, { stdio: "pipe" });
  } catch (error) {
    errors.push(`${label}: ${String(error.stderr || "") + String(error.stdout || "") || error.message}`.trim());
  }
};
const schema = (kind, file) =>
  run(file, "bunx", ["ajv-cli@5", "validate", "--strict=false", "--validate-formats=false",
    "-s", `schema/claude.schema.${kind}.json`, "-d", file]);

const market = ".claude-plugin/marketplace.json";
schema("marketplace", market);
run(market, "claude", ["plugin", "validate", "."]);

const listed = new Set();
let entries = [];
try {
  entries = json(market).plugins;
  if (!Array.isArray(entries)) throw new Error("`plugins` is not an array");
} catch (error) {
  errors.push(`${market}: ${error.message}`);
  entries = [];
}
for (const entry of entries) {
  // The schema check above already reported it.
  if (!entry || typeof entry !== "object") continue;
  listed.add(entry.name);
  // A remote source, or strict:false, has no local manifest to check.
  if (typeof entry.source !== "string" || (entry.strict === false && !existsSync(`${entry.source}/.claude-plugin/plugin.json`))) continue;
  const manifest = `${entry.source}/.claude-plugin/plugin.json`;
  if (!existsSync(manifest)) {
    errors.push(`${entry.name}: ${manifest} is missing`);
    continue;
  }
  try {
    if (json(manifest).name !== entry.name) errors.push(`${entry.name}: name in plugin.json differs from the marketplace`);
  } catch (error) {
    errors.push(`${manifest}: ${error.message}`);
  }
  schema("plugin", manifest);
  run(entry.name, "claude", ["plugin", "validate", entry.source]);
}

for (const dir of readdirSync("plugins")) {
  if (existsSync(`plugins/${dir}/.claude-plugin/plugin.json`) && !listed.has(dir)) {
    errors.push(`${dir}: has a Claude manifest but is not in ${market}`);
  }
}

if (errors.length > 0) {
  console.error(`Validation failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`Validation passed: ${listed.size} plugins.`);
