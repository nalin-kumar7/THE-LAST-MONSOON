/** Logical asset manifest. Add only assets with source and rights metadata. */
export const ASSET_CATALOG = Object.freeze({
  'environment.test-ground': { type: 'procedural', source: 'src/world/TestWorld.js', license: 'original-project-code', status: 'prototype' },
  'character.player-placeholder': { type: 'procedural', source: 'src/world/TestWorld.js', license: 'original-project-code', status: 'placeholder' },
});

export function validateAssetCatalog(catalog = ASSET_CATALOG) {
  const errors = [];
  for (const [id, item] of Object.entries(catalog)) {
    if (!id.trim()) errors.push('Asset ID must not be empty.');
    for (const field of ['type', 'source', 'license', 'status']) if (!item[field]) errors.push(`${id}: missing ${field}.`);
  }
  return { valid: errors.length === 0, errors, count: Object.keys(catalog).length };
}
