import { PMREMGenerator } from 'three';

/** Captures the loaded scene into a prefiltered environment map for PBR reflections. */
export function createSceneEnvironmentProbe(renderer, scene, logger) {
  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const target = pmrem.fromScene(scene, 0.04);
  const previous = scene.environment;
  scene.environment = target.texture;
  logger?.info('environment', 'PMREM scene reflection probe generated.');
  return {
    texture: target.texture,
    dispose() { scene.environment = previous ?? null; target.dispose(); pmrem.dispose(); },
  };
}
