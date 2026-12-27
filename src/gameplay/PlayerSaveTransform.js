/** Validate a saved player position against the current world and resolve a safe ground height. */
export function resolveSavedPlayerTransform(savedPlayer, sampleGroundHeight, {
  horizontalBounds = 1240,
  minimumY = -50,
  maximumY = 250,
} = {}) {
  if (!savedPlayer || typeof sampleGroundHeight !== 'function') return null;
  const { x, y, z, rotationY = 0 } = savedPlayer;
  if (![x, y, z, rotationY].every(Number.isFinite)) return null;
  if (Math.abs(x) > horizontalBounds || Math.abs(z) > horizontalBounds || y < minimumY || y > maximumY) return null;
  let groundY;
  try { groundY = sampleGroundHeight(x, z); } catch { return null; }
  if (!Number.isFinite(groundY)) return null;
  return { x, y: Math.max(groundY, y), z, rotationY };
}
