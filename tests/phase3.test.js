import test from 'node:test';
import assert from 'node:assert/strict';
import { QUALITY_PROFILES, resolveQualityProfile, listQualityProfiles } from '../src/rendering/QualityProfiles.js';

test('all four graphics profiles are available and ordered by cost', () => {
  assert.deepEqual(listQualityProfiles(), ['low', 'medium', 'high', 'ultra']);
  assert.equal(QUALITY_PROFILES.low.shadows, false);
  assert.equal(QUALITY_PROFILES.medium.shadows, true);
  assert.equal(QUALITY_PROFILES.high.ssao, true);
  assert.equal(QUALITY_PROFILES.ultra.shadowMapSize, 4096);
  assert.ok(QUALITY_PROFILES.low.rainCount < QUALITY_PROFILES.medium.rainCount);
  assert.ok(QUALITY_PROFILES.medium.rainCount < QUALITY_PROFILES.high.rainCount);
  assert.ok(QUALITY_PROFILES.high.rainCount < QUALITY_PROFILES.ultra.rainCount);
});

test('quality resolver normalizes supported names and falls back safely', () => {
  assert.equal(resolveQualityProfile('ULTRA').name, 'ultra');
  assert.equal(resolveQualityProfile('high').name, 'high');
  assert.equal(resolveQualityProfile('cinematic').name, 'medium');
  assert.equal(resolveQualityProfile().name, 'medium');
});

test('high and ultra enable selective planar reflections and cinematic post FX', () => {
  for (const name of ['high', 'ultra']) {
    const profile = resolveQualityProfile(name);
    assert.equal(profile.planarReflections, true);
    assert.equal(profile.bloom, true);
    assert.equal(profile.filmGrain, true);
    assert.equal(profile.foliageWind, true);
  }
  assert.equal(resolveQualityProfile('low').planarReflections, false);
});
