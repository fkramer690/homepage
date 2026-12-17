// Runs after `astro build`: no generated file may contain "[object Object]", the text
// JavaScript writes when an object is joined or interpolated as a string (meta tags,
// schema.org, search index, feeds, SVG drawings). Preview images are PNG, so
// src/lib/og.ts refuses non-string text before rendering.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const TEXT = new Set(['.html', '.xml', '.json', '.txt', '.js', '.svg', '.webmanifest', '.css']);
const NEEDLE = '[object Object]';
const errors = [];
let files = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (TEXT.has(extname(name))) {
      files++;
      const text = readFileSync(path, 'utf8');
      const at = text.indexOf(NEEDLE);
      if (at >= 0) errors.push(`${path.slice(dist.length)}: …${text.slice(Math.max(0, at - 60), at + 40).replace(/\s+/g, ' ')}…`);
    }
  }
}

walk(dist);
if (errors.length) {
  console.error(`Generated text check failed: "${NEEDLE}" in ${errors.length} file(s). Pass the label, not the object:\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`Generated text check passed: no "${NEEDLE}" in ${files} files.`);
