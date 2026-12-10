import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'dist';
const entries = [
  'index.html',
  'galeri.html',
  'robots.txt',
  'sitemap.xml',
  'styles.css',
  'gallery-page.css',
  'admin.css',
  'assets',
  'server.mjs',
  'api',
  'src',
  'db',
];

await mkdir(output, { recursive: true });
await Promise.all(entries.map((entry) => cp(entry, join(output, entry), { recursive: true })));
const { engines } = JSON.parse(await readFile('package.json', 'utf8'));
const manifest = { type: 'module', scripts: { start: 'node server.mjs' }, engines };
await writeFile(join(output, 'package.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('Build artefact prepared in dist/.');
