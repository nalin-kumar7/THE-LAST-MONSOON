import * as THREE from 'three';

/** Deterministic tiled PBR maps. These are fallbacks until authored material sets are supplied. */
export function createProceduralPBRMaps({ size = 128, seed = 0x51a7, baseColor = [82, 76, 67], roughness = 0.88, metalness = 0.04 } = {}) {
  const count = size * size;
  const noise = new Float32Array(count);
  let state = seed >>> 0;
  const random = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  for (let i = 0; i < count; i += 1) noise[i] = random();
  const pixelMap = (write) => {
    const data = new Uint8Array(count * 4);
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
      const index = y * size + x; const offset = index * 4;
      write(data, offset, x, y, index, noise, size);
      data[offset + 3] = 255;
    }
    const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  };
  const albedoMap = pixelMap((data, o, x, y, i, n) => {
    const grain = (n[i] - 0.5) * 30 + Math.sin(x * 0.19) * 3 + Math.cos(y * 0.13) * 2;
    data[o] = clampByte(baseColor[0] + grain); data[o + 1] = clampByte(baseColor[1] + grain * 0.9); data[o + 2] = clampByte(baseColor[2] + grain * 0.75);
  });
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = pixelMap((data, o, _x, _y, i, n) => { const value = clampByte((roughness + (n[i] - 0.5) * 0.18) * 255); data[o] = data[o + 1] = data[o + 2] = value; });
  const metalnessMap = pixelMap((data, o, _x, _y, i, n) => { const value = clampByte((metalness + (n[i] - 0.5) * 0.035) * 255); data[o] = data[o + 1] = data[o + 2] = value; });
  const aoMap = pixelMap((data, o, _x, _y, i, n) => { const value = clampByte((0.74 + n[i] * 0.24) * 255); data[o] = data[o + 1] = data[o + 2] = value; });
  const detailMap = pixelMap((data, o, x, y, i, n) => { const value = clampByte(108 + n[i] * 125 + Math.sin(x * 0.65 + y * 0.41) * 12); data[o] = data[o + 1] = data[o + 2] = value; });
  const normalMap = pixelMap((data, o, x, y, i, n, dimension) => {
    const left = n[y * dimension + ((x - 1 + dimension) % dimension)];
    const right = n[y * dimension + ((x + 1) % dimension)];
    const up = n[((y - 1 + dimension) % dimension) * dimension + x];
    const down = n[((y + 1) % dimension) * dimension + x];
    data[o] = clampByte(128 + (left - right) * 90); data[o + 1] = clampByte(128 + (up - down) * 90); data[o + 2] = 250;
  });
  return { map: albedoMap, normalMap, roughnessMap, metalnessMap, aoMap, detailMap };
}

export function cloneUVToUV2(geometry) {
  const uv = geometry.getAttribute('uv');
  if (uv && !geometry.getAttribute('uv2')) geometry.setAttribute('uv2', uv.clone());
  return geometry;
}
function clampByte(value) { return Math.max(0, Math.min(255, Math.round(value))); }
