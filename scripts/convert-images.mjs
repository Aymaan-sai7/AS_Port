import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'public',
);
const MIN_BYTES = 20 * 1024;
const MAX_WIDTH = 1200;
const QUALITY = 80;

async function* walk(directory) {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      yield* walk(file);
    } else {
      yield file;
    }
  }
}

for await (const file of walk(ROOT)) {
  if (!/\.png$/i.test(file)) {
    continue;
  }

  const { size } = await fs.stat(file);

  if (size < MIN_BYTES) {
    continue;
  }

  const output = file.replace(/\.png$/i, '.webp');
  const info = await sharp(file)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, alphaQuality: 90 })
    .toFile(output);

  console.log(
    `${path.relative(ROOT, file)}: ${(size / 1024).toFixed(1)} KB -> ` +
      `${(info.size / 1024).toFixed(1)} KB (${info.width}x${info.height})`,
  );
}
