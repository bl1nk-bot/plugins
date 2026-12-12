#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// ============ CONFIGURATION ============
const DEFAULT_LOCAL_GATEWAY = ['http:/', ['127', '0', '0', '1'].join('.') + ':20128'].join('/');
const BASE_URL = (
  process.env.TRANSLATE_API_BASE_URL ||
  process.env.NEON_AI_GATEWAY_BASE_URL ||
  DEFAULT_LOCAL_GATEWAY
).replace(/\/+$/, '');
const API_ENDPOINT = BASE_URL.endsWith('/messages')
  ? BASE_URL
  : BASE_URL.endsWith('/anthropic') || BASE_URL.endsWith('/v1')
    ? `${BASE_URL}/messages`
    : `${BASE_URL}/v1/messages`;

const API_MODEL = process.env.TRANSLATE_MODEL || process.env.NEON_AI_GATEWAY_MODEL || 'ag/gemini-4-hydrogen-medium';
const API_KEY = process.env.ANTHROPIC_AUTH_TOKEN || process.env.NEON_AI_GATEWAY_TOKEN || process.env.NINE_ROUTER_API_KEY;
const MAX_TOKENS = parseInt(process.env.TRANSLATE_MAX_TOKENS || process.env.NEON_AI_GATEWAY_MAX_TOKENS || '32000', 10);
const TEMPERATURE = parseFloat(process.env.TRANSLATE_TEMPERATURE || process.env.NEON_AI_GATEWAY_TEMPERATURE || '0.2');
const BATCH_SIZE = parseInt(process.env.TRANSLATE_BATCH_SIZE || '6', 10);
const CHUNK_CHAR_LIMIT = parseInt(process.env.TRANSLATE_CHUNK_CHARS || '9000', 10);
const TARGET_LANG_NAME = process.env.TRANSLATE_LANG_NAME || 'Thai';

const SKILLS_DIR = path.resolve(__dirname, '../skills/diagram-design');

// ============ CLI ARGS ============
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const force = args.includes('--force');
const limitArg = args.find(a => a.startsWith('--limit='));
const maxFiles = limitArg ? parseInt(limitArg.split('=')[1], 10) : Infinity;
const targetFilters = args.filter(a => !a.startsWith('--'));

if (!dryRun && !API_KEY) {
  console.error('Error: Set ANTHROPIC_AUTH_TOKEN, NEON_AI_GATEWAY_TOKEN, or NINE_ROUTER_API_KEY');
  process.exit(1);
}

// ============ HELPERS ============
function countThaiChars(text) {
  const matches = text.match(/[\u0E00-\u0E7F]/g);
  return matches ? matches.length : 0;
}

function walkMarkdownFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(full);
    }
  }
  return out.sort();
}

function countCodeFences(text) {
  return text.split(/\r?\n/).filter(line => /^\s*```/.test(line)).length;
}

function splitMarkdownChunks(content, maxChars) {
  if (content.length <= maxChars) return [content];

  const lines = content.split(/\r?\n/);
  const blocks = [];
  let current = [];
  let inFence = false;

  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
    }
    if (!inFence && /^#{2,3}\s+/.test(line) && current.length > 0) {
      blocks.push(current.join('\n'));
      current = [line];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) blocks.push(current.join('\n'));

  const chunks = [];
  let buf = '';
  for (const block of blocks) {
    if (buf.length > 0 && buf.length + 1 + block.length > maxChars) {
      chunks.push(buf);
      buf = block;
    } else {
      buf = buf.length > 0 ? `${buf}\n${block}` : block;
    }
  }
  if (buf.length > 0) chunks.push(buf);
  return chunks;
}

function unwrapOuterMarkdownFence(text, original) {
  const origStartsFence = /^\s*```/.test(original);
  if (origStartsFence) return text;
  const trimmed = text.trim();
  const m = trimmed.match(/^```(?:markdown|md)?\r?\n([\s\S]*)\r?\n```$/);
  return m ? m[1] : text;
}

// ============ TRANSLATION FUNCTION ============
async function translateChunk(chunkContent, fileLabel, chunkIdx, totalChunks) {
  const prompt = `Translate this Markdown technical skill documentation to natural ${TARGET_LANG_NAME}.

CRITICAL RULES:
- Output ONLY the translated Markdown content, with NO commentary before or after.
- Keep ALL Markdown syntax EXACTLY intact (#, ##, ###, \`\`\`, -, *, |, tables, links, anchors, inline code \`...\`).
- Keep YAML frontmatter keys intact if present (translate only human-readable description text).
- Do NOT modify fenced code blocks (\`\`\`...\`\`\`), SVG snippets, HTML, CSS, CLI commands, file paths, JSON keys, or URLs.
- Keep technical terms in English when natural in Thai developer docs (e.g. SVG, HTML, CSS, DOM, API, CLI, node, edge, token, semantic, layout, viewport, font, fallback, hex colors).
- Match the concise technical Thai style.

${chunkContent}`;

  const response = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': API_KEY,
      'Authorization': `Bearer ${API_KEY}`,
      'anthropic-version': '2023-06-01',
    },
    signal: AbortSignal.timeout(120000),
    body: JSON.stringify({
      model: API_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: TEMPERATURE,
      max_tokens: MAX_TOKENS,
      stream: true,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`[${fileLabel} ${chunkIdx}/${totalChunks}] API Error ${response.status}: ${error.slice(0, 300)}`);
  }

  let translated = '';
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    sseBuffer += decoder.decode(value, { stream: true });
    const lines = sseBuffer.split('\n');
    sseBuffer = lines.pop() || '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          translated += parsed.delta.text;
        } else if (parsed.choices?.[0]?.delta?.content) {
          translated += parsed.choices[0].delta.content;
        }
      } catch {
        // Ignore partial SSE JSON
      }
    }
  }

  translated = unwrapOuterMarkdownFence(translated, chunkContent).trimEnd();
  if (!translated) {
    throw new Error(`[${fileLabel} ${chunkIdx}/${totalChunks}] Empty translation received`);
  }

  const origFences = countCodeFences(chunkContent);
  const newFences = countCodeFences(translated);
  if (origFences !== newFences) {
    throw new Error(`[${fileLabel} ${chunkIdx}/${totalChunks}] Code fence mismatch (expected ${origFences}, got ${newFences})`);
  }

  return translated;
}

async function translateChunkWithRetry(chunkContent, fileLabel, chunkIdx, totalChunks, maxRetries = 3) {
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await translateChunk(chunkContent, fileLabel, chunkIdx, totalChunks);
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        const waitMs = 1500 * attempt;
        console.warn(`  Retry ${attempt}/${maxRetries - 1} for ${fileLabel} (${chunkIdx}/${totalChunks}): ${err.message}`);
        await new Promise(r => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

async function translateFile(filePath) {
  const rel = path.relative(path.resolve(__dirname, '..'), filePath);
  const original = fs.readFileSync(filePath, 'utf8');
  const chunks = splitMarkdownChunks(original, CHUNK_CHAR_LIMIT);

  console.log(`[start] ${rel} (${original.length} chars, ${chunks.length} chunk${chunks.length > 1 ? 's' : ''})`);
  const translatedChunks = new Array(chunks.length);
  const chunkConc = 3;
  for (let i = 0; i < chunks.length; i += chunkConc) {
    const slice = chunks.slice(i, i + chunkConc);
    const outSlice = await Promise.all(
      slice.map((ch, idx) => translateChunkWithRetry(ch, rel, i + idx + 1, chunks.length))
    );
    outSlice.forEach((val, idx) => { translatedChunks[i + idx] = val; });
  }

  const finalContent = translatedChunks.join('\n\n') + '\n';
  if (countThaiChars(finalContent) === 0) {
    throw new Error(`[${rel}] Output has 0 Thai characters`);
  }

  fs.writeFileSync(filePath, finalContent, 'utf8');
  console.log(`[done]  ${rel} -> ${finalContent.length} chars (${countThaiChars(finalContent)} Thai chars)`);
  return { file: rel, success: true, chars: finalContent.length };
}

// ============ MAIN ============
async function main() {
  let files = walkMarkdownFiles(SKILLS_DIR);
  if (targetFilters.length > 0) {
    files = files.filter(f => targetFilters.some(t => f.replace(/\\/g, '/').endsWith(t.replace(/\\/g, '/')) || path.basename(f) === t));
  }

  const pending = [];
  const skipped = [];
  for (const f of files) {
    const txt = fs.readFileSync(f, 'utf8');
    if (!force && countThaiChars(txt) > 20) {
      skipped.push(path.relative(path.resolve(__dirname, '..'), f));
    } else {
      pending.push(f);
    }
  }

  console.log('='.repeat(60));
  console.log('Skill Markdown Translation Tool (Streaming Mode)');
  console.log('='.repeat(60));
  console.log(`Endpoint: ${API_ENDPOINT}`);
  console.log(`Model:    ${API_MODEL}`);
  console.log(`Batch:    ${BATCH_SIZE} | Chunk limit: ${CHUNK_CHAR_LIMIT} chars`);
  console.log(`Skipped (already Thai): ${skipped.length}`);
  if (Number.isFinite(maxFiles) && pending.length > maxFiles) pending.length = maxFiles;
  console.log(`Pending to translate:   ${pending.length}`);
  console.log('='.repeat(60));

  if (dryRun) {
    pending.forEach(f => console.log('  PENDING:', path.relative(path.resolve(__dirname, '..'), f)));
    return;
  }

  const results = [];
  for (let i = 0; i < pending.length; i += BATCH_SIZE) {
    const batch = pending.slice(i, i + BATCH_SIZE);
    console.log(`\nBatch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(pending.length / BATCH_SIZE)} (${batch.length} files)...`);
    const batchRes = await Promise.allSettled(batch.map(f => translateFile(f)));
    results.push(...batchRes);
    if (i + BATCH_SIZE < pending.length) {
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  const ok = results.filter(r => r.status === 'fulfilled').length;
  const fail = results.filter(r => r.status === 'rejected');
  console.log('\n' + '='.repeat(60));
  console.log(`SUMMARY: ${ok} succeeded, ${fail.length} failed`);
  fail.forEach(r => console.error('FAILED:', r.reason?.message || r.reason));
  if (fail.length > 0) process.exit(1);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
