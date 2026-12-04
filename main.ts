// Entry program for make.fun competition u-hamsyh-one-line-roast-ai-agents-chasing-bounties-3c1b555e.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

// Improvement B: validate the whole output gate BEFORE any filesystem write.
// Collects every violated rule and fails fast with one clear message naming
// each of them, so a bad entry.txt never produces a partial or stale output.
function validateGate(text) {
  const violations = [];
  if (text.trim().length === 0) violations.push('entry must not be only white space');
  const chars = [...text].length;
  if (chars < 1 || chars > 200) violations.push('entry must be 1 to 200 characters, got ' + chars);
  if (/[\r\n]/.test(text)) violations.push('entry must be a single line (no CR or LF)');
  if (text.includes('\uFFFD')) violations.push('entry is not valid UTF-8 (contains U+FFFD)');
  if (violations.length > 0) {
    fail('entry.txt violates the output gate: ' + violations.join('; '));
  }
  return chars;
}

// Improvement A: verify the output file's parent directory exists before
// writing, creating it (recursively) when missing, and refuse to proceed
// if the path exists but is not a directory.
function ensureParentDir(filePath) {
  const parent = dirname(filePath);
  if (!existsSync(parent)) {
    mkdirSync(parent, { recursive: true });
  }
  if (!statSync(parent).isDirectory()) {
    fail('output parent path is not a directory: ' + parent);
  }
  return parent;
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');
const chars = validateGate(text);

ensureParentDir(outPath);
writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: bytes written differ from entry.txt');
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes (' + chars + ' chars) to ' + outPath);
