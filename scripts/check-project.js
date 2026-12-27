import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'package.json', 'index.html', 'vite.config.js', 'MASTER_SPECIFICATION.md', 'DEVELOPMENT_STATUS.md',
  'src/main.js', 'src/app/GameApplication.js', 'src/core/GameClock.js', 'src/rendering/RendererFactory.js',
  'src/rendering/CameraDirector.js', 'src/rendering/CameraOrbitModel.js', 'src/assets/AssetManager.js', 'src/world/TestWorld.js',
  'src/player/PlayerController.js', 'src/interactions/InteractionSystem.js', 'src/characters/ProceduralCharacter.js', 'src/characters/CharacterRoster.js', 'src/characters/CharacterModelLoader.js',
  'src/characters/CharacterSaveManager.js', 'src/characters/CharacterAbilitySystem.js', 'src/world/NpcObstacleNavigation.js', 'src/ui/CharacterSelectionController.js',
  'src/rendering/QualityProfiles.js', 'src/rendering/ProceduralTextureMaps.js', 'src/rendering/MaterialFactory.js', 'src/rendering/PostProcessingPipeline.js', 'src/rendering/EnvironmentProbe.js',
  'src/world/VillageSliceWorld.js', 'src/world/VillagePopulation.js', 'src/story/VillageChapterDirector.js', 'src/story/MainCampaignDirector.js', 'src/story/CinematicDirector.js', 'src/story/CinematicSequences.js', 'src/story/MonsterBrain.js', 'src/audio/VillageSoundscape.js', 'src/gameplay/InventorySystem.js', 'src/gameplay/InvestigationNotebook.js', 'src/gameplay/MissionSystem.js', 'src/gameplay/PlayerSaveTransform.js', 'src/gameplay/PlayerVitals.js', 'src/story/DevgaonMonster.js', 'src/story/HorrorEventDirector.js', 'tests/phase8-gameplay.test.js', 'tests/phase9-monster-ai.test.js', 'tests/phase10-campaign.test.js', 'tests/phase10-cinematics.test.js', 'PHASE4_VILLAGE_SLICE_REPORT.md', 'CHARACTER_SELECTION_REPORT.md', 'PHASE7_POPULATION_REPORT.md', 'PHASE8_GAMEPLAY_FOUNDATION_REPORT.md', 'PHASE9_MONSTER_AI_REPORT.md', 'PHASE10_MAIN_STORY_REPORT.md', 'src/story/Phase11Director.js', 'tests/phase11-sidequests.test.js', 'PHASE11_SIDEQUESTS_REPORT.md', 'tests/phase12-polish.test.js', 'PHASE12_AUDIO_VISUAL_PERFORMANCE_REPORT.md',
  'CONTROLS.md', 'WINDOWS_INSTALL.md', 'RELEASE_QA_MATRIX.md', 'RELEASE_NOTES.md', 'PHASE13_FINAL_QA_REPORT.md', 'scripts/release-preflight.js',
];
const missing = [];
for (const file of required) {
  try { await stat(path.join(root, file)); } catch { missing.push(file); }
}
if (missing.length) throw new Error(`Missing required project files: ${missing.join(', ')}`);

const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
if (packageJson.type !== 'module' || !packageJson.dependencies?.three || !packageJson.devDependencies?.vite) {
  throw new Error('package.json must declare ESM, Three.js and Vite.');
}

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(fullPath);
  }
  return files;
}
const jsFiles = [...await walk(path.join(root, 'src')), ...await walk(path.join(root, 'scripts')), ...await walk(path.join(root, 'tests')), path.join(root, 'vite.config.js')];
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Syntax check failed for ${path.relative(root, file)}\n${result.stderr || result.stdout}`);
}
const missingImports = [];
for (const file of jsFiles) {
  const source = await readFile(file, 'utf8');
  const patterns = [/\bfrom\s*['\"](\.[^'\"]+)['\"]/g, /\bimport\s*['\"](\.[^'\"]+)['\"]/g];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      const target = path.resolve(path.dirname(file), match[1]);
      try { await stat(target); } catch { missingImports.push(`${path.relative(root, file)} -> ${match[1]}`); }
    }
  }
}
if (missingImports.length) throw new Error(`Missing relative imports: ${missingImports.join(', ')}`);
const manifest = JSON.parse(await readFile(path.join(root, 'src/assets/asset-manifest.json'), 'utf8'));
if (!Array.isArray(manifest.assets) || manifest.version !== 1) throw new Error('Asset manifest schema invalid.');
const ids = manifest.assets.map((asset) => asset.assetId);
if (new Set(ids).size !== ids.length) throw new Error('Asset manifest contains duplicate asset IDs.');
console.log(`Project check passed: ${required.length} required files, ${jsFiles.length} JavaScript syntax checks, all relative imports resolved, ${manifest.assets.length} asset manifest records.`);
