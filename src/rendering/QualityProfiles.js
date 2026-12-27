export const QUALITY_PROFILES = Object.freeze({
  low: Object.freeze({ pixelRatio: 0.85, shadowMapSize: 512, shadows: false, ssao: false, bloom: false, depthOfField: false, filmGrain: false, planarReflections: false, foliageDensity: 0.45, viewDistance: 58, terrainSegments: 48, rainCount: 260, puddles: 5, foliageWind: true, antialias: false }),
  medium: Object.freeze({ pixelRatio: 1, shadowMapSize: 1024, shadows: true, ssao: false, bloom: true, depthOfField: false, filmGrain: false, planarReflections: false, foliageDensity: 0.72, viewDistance: 82, terrainSegments: 64, rainCount: 520, puddles: 8, foliageWind: true, antialias: true }),
  high: Object.freeze({ pixelRatio: 1.35, shadowMapSize: 2048, shadows: true, ssao: true, bloom: true, depthOfField: false, filmGrain: true, planarReflections: true, foliageDensity: 1, viewDistance: 115, terrainSegments: 96, rainCount: 900, puddles: 11, foliageWind: true, antialias: true }),
  ultra: Object.freeze({ pixelRatio: 1.6, shadowMapSize: 4096, shadows: true, ssao: true, bloom: true, depthOfField: true, filmGrain: true, planarReflections: true, foliageDensity: 1.35, viewDistance: 150, terrainSegments: 128, rainCount: 1400, puddles: 15, foliageWind: true, antialias: true }),
});

export function resolveQualityProfile(name = 'medium') {
  const key = String(name).toLowerCase();
  return { name: QUALITY_PROFILES[key] ? key : 'medium', ...QUALITY_PROFILES[QUALITY_PROFILES[key] ? key : 'medium'] };
}

export function listQualityProfiles() { return Object.keys(QUALITY_PROFILES); }
