import { LoadingManager } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { TextureLoader } from 'three';

export class AssetManager {
  constructor({ logger, onProgress = () => {} } = {}) {
    this.logger = logger;
    this.loadingManager = new LoadingManager();
    this.loadingManager.onProgress = (url, loaded, total) => onProgress({ url, loaded, total, ratio: total ? loaded / total : 0 });
    this.loadingManager.onError = (url) => logger?.warn('assets', `Failed to load asset: ${url}`);
    this.gltfLoader = new GLTFLoader(this.loadingManager);
    this.textureLoader = new TextureLoader(this.loadingManager);
    this.cache = new Map();
  }
  async loadGLTF(url) {
    if (this.cache.has(url)) return this.cache.get(url);
    const promise = this.gltfLoader.loadAsync(url).catch((error) => { this.cache.delete(url); this.logger?.error('assets', error); throw error; });
    this.cache.set(url, promise);
    return promise;
  }
  async loadTexture(url) {
    if (this.cache.has(url)) return this.cache.get(url);
    const promise = this.textureLoader.loadAsync(url).catch((error) => { this.cache.delete(url); this.logger?.error('assets', error); throw error; });
    this.cache.set(url, promise);
    return promise;
  }
  clear() { this.cache.clear(); }
  diagnostics() { return { cachedAssets: this.cache.size, pendingOrLoaded: this.loadingManager.itemsLoaded, totalRequested: this.loadingManager.itemsTotal }; }
}
