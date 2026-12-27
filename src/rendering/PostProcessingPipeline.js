import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { resolveQualityProfile } from './QualityProfiles.js';

const FilmGrainShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAmount: { value: 0.022 }, uVignette: { value: 0.12 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uAmount; uniform float uVignette; varying vec2 vUv;\nfloat hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uTime*91.7)*43758.5453); }\nvoid main(){ vec4 color=texture2D(tDiffuse,vUv); vec3 graded=(color.rgb-0.5)*1.045+0.5; graded*=vec3(1.025,0.995,1.015); float luma=dot(graded,vec3(0.2126,0.7152,0.0722)); graded=mix(vec3(luma),graded,1.055); float grain=(hash(gl_FragCoord.xy)-0.5)*uAmount; float vignette=1.0-uVignette*smoothstep(0.32,0.78,distance(vUv,vec2(0.5))); color.rgb=graded*(1.0+grain)*vignette; gl_FragColor=color; }`,
};

export class PostProcessingPipeline {
  constructor(renderer, scene, camera, quality = 'medium', logger = null) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; this.logger = logger;
    this.time = 0; this.width = Math.max(1, globalThis.window?.innerWidth ?? 1); this.height = Math.max(1, globalThis.window?.innerHeight ?? 1);
    this.configure(quality);
  }

  releaseComposer() {
    if (!this.composer) return;
    for (const pass of this.composer.passes ?? []) { try { pass.dispose?.(); } catch (error) { this.logger?.warn('postfx', `Post-processing pass cleanup failed: ${error.message}`); } }
    this.composer.dispose?.();
  }

  configure(quality = 'medium') {
    this.releaseComposer();
    this.composer = null; this.renderPass = null; this.ssaoPass = null; this.bloomPass = null; this.bokehPass = null; this.outputPass = null; this.filmPass = null;
    this.passes = []; this.profile = resolveQualityProfile(quality); this.enabled = this.profile.name !== 'low';
    if (!this.enabled) return this.diagnostics();
    try {
      this.composer = new EffectComposer(this.renderer);
      this.renderPass = new RenderPass(this.scene, this.camera); this.composer.addPass(this.renderPass);
      if (this.profile.ssao) {
        try { this.ssaoPass = new SSAOPass(this.scene, this.camera, this.width, this.height); this.ssaoPass.kernelRadius = this.profile.name === 'ultra' ? 10 : 7; this.ssaoPass.minDistance = 0.003; this.ssaoPass.maxDistance = 0.16; this.composer.addPass(this.ssaoPass); this.passes.push('SSAO'); }
        catch (error) { this.logger?.warn('postfx', `SSAO unavailable: ${error.message}`); }
      }
      if (this.profile.bloom) { this.bloomPass = new UnrealBloomPass(new THREE.Vector2(this.width, this.height), 0.58, 0.42, 0.86); this.composer.addPass(this.bloomPass); this.passes.push('Bloom'); }
      if (this.profile.depthOfField) {
        try { this.bokehPass = new BokehPass(this.scene, this.camera, { focus: 18, aperture: 0.000012, maxblur: 0.003 }); this.composer.addPass(this.bokehPass); this.passes.push('Depth of field'); }
        catch (error) { this.logger?.warn('postfx', `Depth of field unavailable: ${error.message}`); }
      }
      this.outputPass = new OutputPass(); this.composer.addPass(this.outputPass); this.passes.push('Tone mapping / output conversion');
      if (this.profile.filmGrain) { this.filmPass = new ShaderPass(FilmGrainShader); this.composer.addPass(this.filmPass); this.passes.push('Subtle grade / grain / vignette'); }
      this.resize(this.width, this.height);
      this.logger?.info('postfx', `Rendering profile applied: ${this.profile.name}.`, { passes: [...this.passes] });
    } catch (error) {
      this.logger?.warn('postfx', `Post-processing could not be configured; direct renderer fallback is active: ${error.message}`);
      this.releaseComposer(); this.composer = null; this.enabled = false; this.passes = [];
    }
    return this.diagnostics();
  }

  render(delta = 0) {
    if (!this.enabled || !this.composer) { this.renderer.render(this.scene, this.camera); return; }
    this.time += delta; if (this.filmPass) this.filmPass.uniforms.uTime.value = this.time;
    this.composer.render(delta);
  }

  resize(width, height) {
    this.width = Math.max(1, Number(width) || 1); this.height = Math.max(1, Number(height) || 1);
    this.composer?.setSize(this.width, this.height); this.bloomPass?.setSize(this.width, this.height); this.ssaoPass?.setSize(this.width, this.height); this.bokehPass?.setSize(this.width, this.height);
  }

  setQuality(name) { return this.configure(name); }
  diagnostics() { return { enabled: this.enabled, profile: this.profile?.name ?? 'low', passes: [...(this.passes ?? [])], depthOfField: Boolean(this.bokehPass), toneMappingOutput: Boolean(this.outputPass) }; }
  dispose() { this.releaseComposer(); this.composer = null; this.enabled = false; this.passes = []; }
}
