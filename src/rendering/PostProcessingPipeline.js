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
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uAmount: { value: 0.035 }, uVignette: { value: 0.16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uAmount; uniform float uVignette; varying vec2 vUv;\nfloat hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7))+uTime*91.7)*43758.5453); }\nvoid main(){ vec4 color=texture2D(tDiffuse,vUv); vec3 graded=(color.rgb-0.5)*1.07+0.5; graded*=vec3(1.045,0.985,1.025); float luma=dot(graded,vec3(0.2126,0.7152,0.0722)); graded=mix(vec3(luma),graded,1.08); float grain=(hash(gl_FragCoord.xy)-0.5)*uAmount; float vignette=1.0-uVignette*smoothstep(0.32,0.78,distance(vUv,vec2(0.5))); color.rgb=graded*(1.0+grain)*vignette; gl_FragColor=color; }`,
};

export class PostProcessingPipeline {
  constructor(renderer, scene, camera, quality = 'medium', logger = null) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; this.logger = logger;
    this.profile = resolveQualityProfile(quality); this.enabled = this.profile.name !== 'low'; this.time = 0; this.passes = [];
    if (!this.enabled) return;
    this.composer = new EffectComposer(renderer);
    this.renderPass = new RenderPass(scene, camera); this.composer.addPass(this.renderPass);
    if (this.profile.ssao) {
      try { this.ssaoPass = new SSAOPass(scene, camera, Math.max(1, window.innerWidth), Math.max(1, window.innerHeight)); this.ssaoPass.kernelRadius = this.profile.name === 'ultra' ? 12 : 8; this.ssaoPass.minDistance = 0.003; this.ssaoPass.maxDistance = 0.16; this.composer.addPass(this.ssaoPass); this.passes.push('SSAO'); }
      catch (error) { this.logger?.warn('postfx', `SSAO unavailable: ${error.message}`); }
    }
    if (this.profile.bloom) { this.bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.72, 0.48, 0.84); this.composer.addPass(this.bloomPass); this.passes.push('Bloom'); }
    if (this.profile.depthOfField) {
      try { this.bokehPass = new BokehPass(scene, camera, { focus: 18, aperture: 0.000018, maxblur: 0.004 }); this.composer.addPass(this.bokehPass); this.passes.push('Depth of field'); }
      catch (error) { this.logger?.warn('postfx', `Depth of field unavailable: ${error.message}`); }
    }
    // OutputPass performs renderer tone mapping and color-space conversion for composer output.
    this.outputPass = new OutputPass(); this.composer.addPass(this.outputPass); this.passes.push('Tone mapping / output conversion');
    // Keep the creative grade/grain after output conversion to avoid applying it twice to HDR values.
    if (this.profile.filmGrain) { this.filmPass = new ShaderPass(FilmGrainShader); this.composer.addPass(this.filmPass); this.passes.push('Film grain / vignette'); }
    this.resize(window.innerWidth, window.innerHeight);
  }
  render(delta = 0) {
    if (!this.enabled || !this.composer) { this.renderer.render(this.scene, this.camera); return; }
    this.time += delta; if (this.filmPass) this.filmPass.uniforms.uTime.value = this.time;
    this.composer.render(delta);
  }
  resize(width, height) { this.composer?.setSize(width, height); this.bloomPass?.setSize(width, height); this.ssaoPass?.setSize(width, height); this.bokehPass?.setSize(width, height); }
  setQuality(name) { this.logger?.warn('postfx', `Quality profile change to ${name} requires renderer pipeline reconstruction.`); }
  diagnostics() { return { enabled: this.enabled, profile: this.profile.name, passes: [...this.passes], depthOfField: Boolean(this.bokehPass), toneMappingOutput: Boolean(this.outputPass) }; }
  dispose() { this.composer?.dispose?.(); }
}
