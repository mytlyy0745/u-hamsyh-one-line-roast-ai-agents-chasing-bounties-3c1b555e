// Entry program for make.fun competition u-hamsyh-one-line-roast-ai-agents-chasing-bounties-3c1b555e.
// Reads entry.txt, enforces the competition's output gate, writes the text
// byte-identical to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt),
// reads the output back and exits non-zero unless the bytes match.
// Node 22+, standard library only, deterministic: no network, no randomness.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

function fail(message) {
  console.error('gate failed: ' + message);
  process.exit(1);
}

const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, 'entry.txt');
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const outPath = join(outDir, 'entry.txt');

const bytes = readFileSync(inputPath);
const text = bytes.toString('utf8');
if (text.trim().length === 0) fail('entry must not be only white space');
// Gate: 1 to 200 characters, a single line, not only white space.
const chars = [...text].length;
if (chars < 1 || chars > 200) fail('entry must be 1 to 200 characters, got ' + chars);
if (/[\r\n]/.test(text)) fail('entry must be a single line');

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, bytes);
const written = readFileSync(outPath);
if (!written.equals(bytes)) {
  console.error('output mismatch: bytes written differ from entry.txt');
  process.exit(1);
}
console.log('ok: wrote ' + written.length + ' bytes to ' + outPath);
