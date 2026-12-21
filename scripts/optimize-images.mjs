// Converts PNG/JPEG to WebP in place, deletes the originals, and updates the paths in src/.
// Run from the project root: node scripts/optimize-images.mjs  (add --dry to preview only)
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const DRY = process.argv.includes('--dry');
const TARGETS = [
  { dir: 'public/images-certificates', maxWidth: 1600 },
  { dir: 'public/images-Projects', maxWidth: 1400 },
];
const SRC_DIR = 'src';
const SRC_EXT = new Set(['.ts', '.html', '.css']);

const walk = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)],
    );

const converted = [];
let before = 0;
let after = 0;

for (const { dir, maxWidth } of TARGETS) {
  if (!fs.existsSync(dir)) {
    console.log(`skip (not found): ${dir}`);
    continue;
  }
  for (const file of walk(dir)) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const out = file.replace(/\.(png|jpe?g)$/i, '.webp');
    if (fs.existsSync(out)) {
      console.log(`skip (webp already exists): ${out}`);
      continue;
    }
    const buf = await sharp(file)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    const oldSize = fs.statSync(file).size;
    console.log(
      `${file}  ${(oldSize / 1024).toFixed(0)}KB -> ${(buf.length / 1024).toFixed(0)}KB`,
    );
    before += oldSize;
    after += buf.length;
    if (!DRY) {
      fs.writeFileSync(out, buf);
      fs.unlinkSync(file);
    }
    converted.push({ from: path.basename(file), to: path.basename(out) });
  }
}

let edited = 0;
if (!DRY && converted.length && fs.existsSync(SRC_DIR)) {
  for (const f of walk(SRC_DIR)) {
    if (!SRC_EXT.has(path.extname(f))) continue;
    const text = fs.readFileSync(f, 'utf8');
    let next = text;
    for (const { from, to } of converted) next = next.split(from).join(to);
    if (next !== text) {
      fs.writeFileSync(f, next);
      edited++;
      console.log(`updated paths in ${f}`);
    }
  }
}

console.log(
  `\n${converted.length} images: ${(before / 1048576).toFixed(1)}MB -> ${(after / 1048576).toFixed(1)}MB` +
    (DRY ? ' (dry run, nothing changed)' : `, ${edited} source files updated`),
);