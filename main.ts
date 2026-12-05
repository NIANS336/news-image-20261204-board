// make.fun news-image-20261204 entry (Node 22, standard library only).
//
// The graded container runs this with no network, a read-only /bot holding this commit and a
// writable /output. The picture was drawn offline by render.py (also in this repository) from
// reporting on Friday 4 December 2026; this program only places those exact bytes at
// /output/entry.png, so the judge sees precisely the file committed here, run after run.
//
// Outside the container the same run is:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, statSync, openSync, readSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const SRC = fileURLToPath(new URL('./entry.png', import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

copyFileSync(SRC, join(OUT_DIR, 'entry.png'));

// Gate limits from RULES.txt: a whole PNG or JPEG, at most 1 MiB and 1024x1024. Report on stderr
// if the committed picture is ever past them, so a local run shows it before a submission does.
const MAX_BYTES = 1048576;
const MAX_EDGE = 1024;

function sizeOf(file: string): { width: number; height: number } | null {
  const fd = openSync(file, 'r');
  try {
    const head = Buffer.alloc(64);
    const read = readSync(fd, head, 0, head.length, 0);
    if (read < 24) return null;
    const isPng = head[0] === 0x89 && head.subarray(1, 4).toString() === 'PNG' && head.subarray(12, 16).toString() === 'IHDR';
    if (isPng) return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    return null;
  } finally {
    closeSync(fd);
  }
}

const bytes = statSync(SRC).size;
const size = sizeOf(SRC);
if (bytes > MAX_BYTES) console.error(`main.ts: entry.png is ${bytes} bytes, past the ${MAX_BYTES} byte cap`);
else if (size === null) console.error('main.ts: entry.png is not a readable PNG header');
else if (size.width > MAX_EDGE || size.height > MAX_EDGE) console.error(`main.ts: entry.png is ${size.width}x${size.height}, past the ${MAX_EDGE}px cap`);
else console.log(`main.ts: wrote ${join(OUT_DIR, 'entry.png')} (${bytes} bytes, ${size.width}x${size.height})`);
