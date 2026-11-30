import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { imageComparison, media, previewClips } from '../src/config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const files = [
  'index.html', 'src/app.mjs', 'src/config.mjs', 'src/recommendation.mjs', 'src/views.mjs', 'src/styles.css',
  ...new Set([media.hero, media.cover, media.logo, ...media.frames.map((frame) => frame.src), imageComparison.hd, imageComparison.full,
    ...Object.values(previewClips).flatMap((clip) => [clip.src, clip.poster])]
    .filter(Boolean).map((file) => file.replace(/^\.\//, ''))),
];

async function verifyOutput(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relative = `${prefix}${entry.name}`;
    if (entry.isDirectory() && files.some((file) => file.startsWith(`${relative}/`))) {
      await verifyOutput(join(directory, entry.name), `${relative}/`);
    } else if (!entry.isFile() || !files.includes(relative)) {
      throw new Error(`Unexpected deployment output: ${relative}`);
    }
  }
}

await mkdir(output, { recursive: true });
await verifyOutput(output);
for (const file of files) {
  const target = join(output, file);
  await mkdir(dirname(target), { recursive: true });
  await copyFile(join(root, file), target);
}
console.log(`Production build: dist/ (${files.length} files)`);
