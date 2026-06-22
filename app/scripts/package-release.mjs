import fs from 'node:fs/promises';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bundleRoot = path.join(appDir, 'src-tauri', 'target', 'release', 'bundle');
const outDir = process.env.RELEASE_DIR ?? path.join(appDir, 'release');
const platform = process.env.TARGET_OS ?? process.platform;
const sha = (process.env.GITHUB_SHA ?? 'local').slice(0, 7);

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function findFirst(dir, pattern) {
  if (!(await exists(dir))) return null;
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const nested = await findFirst(fullPath, pattern);
      if (nested) return nested;
    } else if (pattern.test(entry.name)) {
      return fullPath;
    }
  }
  return null;
}

async function copyIntoStage(stageDir, sourcePath) {
  await fs.mkdir(stageDir, { recursive: true });
  const dest = path.join(stageDir, path.basename(sourcePath));
  await fs.copyFile(sourcePath, dest);
  return dest;
}

function zipDirectory(sourceDir, zipPath) {
  const parent = path.dirname(sourceDir);
  const folder = path.basename(sourceDir);
  execSync(`cd "${parent}" && zip -r "${zipPath}" "${folder}"`, { stdio: 'inherit' });
}

async function packageLinux() {
  const appImage = await findFirst(bundleRoot, /\.AppImage$/i);
  if (!appImage) {
    throw new Error(`Linux AppImage not found under ${bundleRoot}`);
  }

  const stageDir = path.join(outDir, 'linux', `ShrekEscape-linux-x64-${sha}`);
  await copyIntoStage(stageDir, appImage);

  const zipPath = path.join(outDir, `ShrekEscape-linux-x64-${sha}.zip`);
  await fs.mkdir(path.dirname(zipPath), { recursive: true });
  zipDirectory(stageDir, zipPath);
  console.log(`[release] ${zipPath}`);
  return zipPath;
}

async function packageWindows() {
  const nsisExe = await findFirst(bundleRoot, /setup\.exe$/i);
  const releaseExe = await findFirst(
    path.join(appDir, 'src-tauri', 'target', 'release'),
    /\.exe$/i
  );

  const primary = nsisExe ?? releaseExe;
  if (!primary) {
    throw new Error(`Windows executable not found under ${bundleRoot}`);
  }

  const stageDir = path.join(outDir, 'windows', `ShrekEscape-windows-x64-${sha}`);
  await copyIntoStage(stageDir, primary);

  const zipPath = path.join(outDir, `ShrekEscape-windows-x64-${sha}.zip`);
  await fs.mkdir(path.dirname(zipPath), { recursive: true });
  zipDirectory(stageDir, zipPath);
  console.log(`[release] ${zipPath}`);
  return zipPath;
}

await fs.mkdir(outDir, { recursive: true });

if (platform === 'linux' || platform === 'linux-gnu') {
  await packageLinux();
} else if (platform === 'win32' || platform === 'windows') {
  await packageWindows();
} else {
  throw new Error(`Unsupported TARGET_OS/platform: ${platform}`);
}
