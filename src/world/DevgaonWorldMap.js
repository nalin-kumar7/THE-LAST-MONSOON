/** Canonical, data-driven layout for the 2.5 km Devgaon world. Coordinates are metres. */
export const DEVGAON_WORLD = Object.freeze({
  id: 'devgaon-mainland',
  displayName: 'Devgaon and the Lower Monsoon Basin',
  width: 2500,
  depth: 2500,
  halfExtent: 1250,
  cellSize: 128,
  terrainTileSize: 256,
  terrainStreamRadius: 2,
  regions: Object.freeze([
    { id: 'village-centre', number: 1, name: 'Main Village Centre', shortName: 'Village Centre', biome: 'settlement', x: 0, z: -18, radius: 120, audioZone: 'village', description: 'The old laterite high street, market lanes, homes and panchayat square.' },
    { id: 'residential-outskirts', number: 2, name: 'Residential Outskirts', shortName: 'Outskirts', biome: 'settlement', x: -330, z: -70, radius: 145, audioZone: 'residential', description: 'Scattered courtyards, wells, clinics, school lanes and low-density homes.' },
    { id: 'rice-fields', number: 3, name: 'Agricultural and Rice Fields', shortName: 'Rice Fields', biome: 'farmland', x: -180, z: 430, radius: 180, audioZone: 'fields', description: 'Bunded paddy plots, irrigation channels, pump sheds and tractor tracks.' },
    { id: 'forbidden-forest', number: 4, name: 'Forbidden Forest', shortName: 'Forbidden Forest', biome: 'forest', x: 420, z: 180, radius: 190, audioZone: 'forest', description: 'Dense banyan, neem and bamboo cover, animal paths and a forbidden shrine trail.' },
    { id: 'ancient-temple', number: 5, name: 'Ancient Temple Complex', shortName: 'Temple Complex', biome: 'temple', x: 720, z: -330, radius: 170, audioZone: 'temple', description: 'An old stone mandapa, stepped tank, shrine court and concealed descent.' },
    { id: 'riverside-cremation', number: 6, name: 'Riverside and Cremation Ground', shortName: 'Riverside', biome: 'river', x: 220, z: -820, radius: 175, audioZone: 'river', description: 'The monsoon river, stone ghats, small crossing and a quiet cremation ground.' },
    { id: 'ancestral-mansion', number: 7, name: 'Abandoned Ancestral Mansion', shortName: 'Old Mansion', biome: 'ruins', x: -580, z: -380, radius: 155, audioZone: 'ruins', description: 'A decaying courtyard mansion, servants’ wing, sealed rooms and overgrown orchard.' },
    { id: 'underground-temples', number: 8, name: 'Underground Temple Network', shortName: 'Underground', biome: 'underground', x: 870, z: -760, radius: 155, audioZone: 'underground', description: 'A subterranean stone passage network connected to an ancient surface entrance.', layer: 'underground' },
    { id: 'hills-pathways', number: 9, name: 'Hills and Hidden Pathways', shortName: 'Hills', biome: 'hills', x: -930, z: 250, radius: 190, audioZone: 'hills', description: 'Laterite ridges, rocky ledges, foot trails and concealed overlooks.' },
    { id: 'flooded-outskirts', number: 10, name: 'Flooded Outskirts and Abandoned Settlement', shortName: 'Flooded Settlement', biome: 'wetlands', x: -700, z: 900, radius: 185, audioZone: 'wetlands', description: 'An abandoned hamlet, flooded lanes, collapsed fences and raised plank paths.' },
  ]),
  routes: Object.freeze([
    { id: 'hub-outskirts', from: 'village-centre', to: 'residential-outskirts', width: 7, points: [[0, -18], [-90, -20], [-185, -42], [-330, -70]] },
    { id: 'outskirts-mansion', from: 'residential-outskirts', to: 'ancestral-mansion', width: 5, points: [[-330, -70], [-370, -160], [-480, -260], [-580, -380]] },
    { id: 'hub-fields', from: 'village-centre', to: 'rice-fields', width: 6, points: [[0, -18], [30, 100], [-45, 240], [-180, 430]] },
    { id: 'fields-forest', from: 'rice-fields', to: 'forbidden-forest', width: 4.5, points: [[-180, 430], [10, 420], [190, 330], [420, 180]] },
    { id: 'hub-forest', from: 'village-centre', to: 'forbidden-forest', width: 7, points: [[0, -18], [150, 20], [285, 95], [420, 180]] },
    { id: 'forest-temple', from: 'forbidden-forest', to: 'ancient-temple', width: 6, points: [[420, 180], [520, 70], [630, -115], [720, -330]] },
    { id: 'temple-river', from: 'ancient-temple', to: 'riverside-cremation', width: 5, points: [[720, -330], [600, -470], [420, -620], [300, -740], [220, -820], [220, -860]] },
    { id: 'mansion-hills', from: 'ancestral-mansion', to: 'hills-pathways', width: 4, points: [[-580, -380], [-720, -220], [-840, 30], [-930, 250]] },
    { id: 'hills-fields', from: 'hills-pathways', to: 'rice-fields', width: 4, points: [[-930, 250], [-720, 350], [-470, 420], [-180, 430]] },
    { id: 'fields-flooded', from: 'rice-fields', to: 'flooded-outskirts', width: 4.5, points: [[-180, 430], [-320, 590], [-520, 735], [-700, 900]] },
    { id: 'river-underground', from: 'riverside-cremation', to: 'underground-temples', width: 3, points: [[220, -860], [360, -872], [560, -850], [730, -805], [870, -760]] },
    { id: 'temple-underground', from: 'ancient-temple', to: 'underground-temples', width: 3, points: [[720, -330], [820, -470], [870, -620], [870, -760]], kind: 'pilgrim-path' },
  ]),
});

export function getDevgaonRegion(id) {
  return DEVGAON_WORLD.regions.find((region) => region.id === id) ?? null;
}

export function getDevgaonRegionAt(x, z, { includeUnderground = false } = {}) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const candidates = DEVGAON_WORLD.regions.filter((region) => (includeUnderground || region.layer !== 'underground'));
  let best = null; let score = Infinity;
  for (const region of candidates) {
    const distance = Math.hypot(x - region.x, z - region.z);
    const normalized = distance / region.radius;
    if (normalized <= 1 && normalized < score) { best = region; score = normalized; }
  }
  return best;
}

export function isInsideDevgaonBounds(x, z, margin = 0) {
  const limit = DEVGAON_WORLD.halfExtent - margin;
  return Number.isFinite(x) && Number.isFinite(z) && Math.abs(x) <= limit && Math.abs(z) <= limit;
}

/** Smooth, deterministic basin elevation; continuous across tile and region boundaries. */
export function sampleDevgaonElevation(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('Terrain coordinates must be finite numbers.');
  const broad = Math.sin(x * 0.00175 + 0.4) * 5.4 + Math.cos(z * 0.00145 - 0.8) * 4.2;
  const ridge = Math.sin((x + z * 0.58) * 0.0032) * 2.2;
  const local = Math.sin(x * 0.014 + Math.cos(z * 0.008)) * 0.52 + Math.cos(z * 0.017) * 0.34;
  const centralBlend = Math.max(0, 1 - Math.hypot(x, z) / 180);
  return (broad + ridge + local) * (1 - centralBlend) + (Math.sin(x * 0.095) * 0.035 + Math.cos(z * 0.073) * 0.045 + Math.sin((x + z) * 0.041) * 0.025) * centralBlend;
}

export function getDevgaonWorldSnapshot(x = 0, z = 0, layer = 'surface') {
  const region = layer === 'underground' ? getDevgaonRegion('underground-temples') : getDevgaonRegionAt(x, z);
  return {
    worldId: DEVGAON_WORLD.id,
    bounds: { minX: -DEVGAON_WORLD.halfExtent, maxX: DEVGAON_WORLD.halfExtent, minZ: -DEVGAON_WORLD.halfExtent, maxZ: DEVGAON_WORLD.halfExtent },
    width: DEVGAON_WORLD.width, depth: DEVGAON_WORLD.depth,
    regionId: region?.id ?? null, regionName: region?.name ?? 'Open countryside',
    layer, position: { x, z },
  };
}
