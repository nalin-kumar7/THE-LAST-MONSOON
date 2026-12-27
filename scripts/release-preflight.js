import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baselineCommit = 'e48321ba2966944af8d1f7af8e4fa627116705f8';
const results = [];

function git(args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) return null;
  return result.stdout.trim();
}

function record(label, status, detail) {
  results.push({ label, status, detail });
  console.log(`[${status}] ${label}: ${detail}`);
}

const branch = git(['branch', '--show-current']);
record('Development branch', branch === 'full-game-development' ? 'PASS' : 'FAIL', branch || 'detached HEAD');

const baseline = git(['rev-parse', 'phase-0-7-baseline']);
const checkpoint = git(['rev-parse', 'phase-0-7-checkpoint^{}']);
const mergeBase = git(['merge-base', 'phase-0-7-baseline', 'full-game-development']);
record('Phase 0–7 branch', baseline === baselineCommit ? 'PASS' : 'FAIL', baseline ?? 'missing ref');
record('Phase 0–7 checkpoint tag', checkpoint === baselineCommit ? 'PASS' : 'FAIL', checkpoint ?? 'missing tag');
record('Baseline merge base', mergeBase === baselineCommit ? 'PASS' : 'FAIL', mergeBase ?? 'could not determine merge base');

const status = git(['status', '--porcelain']);
record('Clean working tree', status === '' ? 'PASS' : 'FAIL', status === null ? 'git status failed' : status ? 'uncommitted changes present' : 'clean');

const requiredDocs = ['MASTER_SPECIFICATION.md', 'DEVELOPMENT_STATUS.md', 'ASSET_MANIFEST.md', 'KNOWN_ISSUES.md', 'README.md', 'CONTROLS.md', 'WINDOWS_INSTALL.md', 'RELEASE_QA_MATRIX.md', 'RELEASE_NOTES.md', 'PHASE13_FINAL_QA_REPORT.md'];
const missingDocs = requiredDocs.filter((file) => !existsSync(path.join(root, file)));
record('Release documentation', missingDocs.length === 0 ? 'PASS' : 'FAIL', missingDocs.length ? `missing: ${missingDocs.join(', ')}` : `${requiredDocs.length} required documents present`);

const manifest = JSON.parse(readFileSync(path.join(root, 'src/assets/asset-manifest.json'), 'utf8'));
const missingAssets = [];
for (const asset of manifest.assets ?? []) {
  for (const field of ['sourceFile', 'runtimeFile']) {
    const value = asset[field];
    if (value && !existsSync(path.join(root, value))) missingAssets.push(`${asset.assetId}:${field}=${value}`);
  }
}
record('Asset manifest paths', missingAssets.length === 0 ? 'PASS' : 'FAIL', missingAssets.length ? missingAssets.join('; ') : `${manifest.assets?.length ?? 0} records; all non-null local paths exist`);

const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
const threeInstalled = existsSync(path.join(root, 'node_modules/three/package.json'));
const viteInstalled = existsSync(path.join(root, 'node_modules/vite/package.json'));
record('Runtime dependencies', threeInstalled && viteInstalled ? 'PASS' : 'BLOCKED', `three ${threeInstalled ? 'installed' : 'missing'}; vite ${viteInstalled ? 'installed' : 'missing'}`);
const lockfile = ['package-lock.json', 'npm-shrinkwrap.json'].some((file) => existsSync(path.join(root, file)));
record('Reproducible npm lockfile', lockfile ? 'PASS' : 'BLOCKED', lockfile ? 'lockfile present' : 'no package-lock.json or npm-shrinkwrap.json; run npm install after network restoration');
record('Production build output', existsSync(path.join(root, 'dist/index.html')) ? 'PASS' : 'BLOCKED', existsSync(path.join(root, 'dist/index.html')) ? 'dist/index.html exists' : 'no dist/index.html; production build has not succeeded');
const desktopConfigured = Boolean(pkg.devDependencies?.electron || pkg.dependencies?.electron || pkg.devDependencies?.['electron-builder'] || pkg.scripts?.['package:windows']);
record('Windows desktop packaging', desktopConfigured ? 'REVIEW' : 'BLOCKED', desktopConfigured ? 'packaging metadata found; still requires Windows build/device testing' : 'no Electron/Tauri/Windows packaging configuration found');

const failed = results.filter((item) => item.status === 'FAIL');
const blocked = results.filter((item) => item.status === 'BLOCKED');
console.log(`\nPreflight summary: ${results.length - failed.length - blocked.length} pass/review, ${blocked.length} blocked, ${failed.length} failed.`);
if (failed.length || blocked.length) process.exitCode = 1;
