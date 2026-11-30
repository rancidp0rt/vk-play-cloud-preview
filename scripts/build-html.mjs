import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const [template, css, ...modules] = await Promise.all([
  'index.html', 'src/styles.css', 'src/config.mjs', 'src/recommendation.mjs', 'src/views.mjs', 'src/app.mjs',
].map(read));

let script = modules.map((source) => source
  .replace(/^import .+;\r?\n/gm, '')
  .replace(/^export /gm, '')).join('\n');

const assetTypes = { jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
for (const asset of new Set(Array.from(script.matchAll(/\.\/assets\/[a-z0-9-]+\.(?:jpg|png|mp4)/g), ([path]) => path))) {
  const data = await readFile(new URL(asset, root));
  const mimeType = assetTypes[asset.split('.').at(-1)];
  script = script.replaceAll(asset, `data:${mimeType};base64,${data.toString('base64')}`);
}

const html = template
  .replace(/    <link rel="stylesheet"[^>]+>\r?\n/, () => `    <style>\n${css}\n    </style>\n`)
  .replace(/    <script type="module"[^>]+><\/script>\r?\n/, '')
  .replace('  </body>', () => `    <script>\n(() => {\n'use strict';\n${script}\n})();\n    </script>\n  </body>`);

const output = 'VK-Play-Cloud-Preview.html';
await writeFile(new URL(output, root), html);
console.log(`Standalone HTML: ${output} (${Buffer.byteLength(html)} bytes)`);
