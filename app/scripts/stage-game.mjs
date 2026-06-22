import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gameDir = path.join(appDir, 'static', 'game');
const buildDir = path.join(appDir, 'build');

async function copyRecursive(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  for (const entry of await fs.readdir(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyRecursive(from, to);
    } else {
      await fs.copyFile(from, to);
    }
  }
}

await copyRecursive(gameDir, buildDir);
console.log('[build] Staged static game files into build/');
