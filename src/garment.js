// A garment built from its photo: the flat picture is pushed out into a soft, padded shape.
import * as THREE from 'three';

const loader = new THREE.TextureLoader();
const cache = new Map();
export function tex(url) {
  if (!cache.has(url)) cache.set(url, new Promise((ok, no) => loader.load(url, t => {
    t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; ok(t);
  }, undefined, no)));
  return cache.get(url);
}
const vs = `
uniform sampler2D tDepth; uniform float uDeep, uSide; varying vec2 vUv; varying vec3 vN;
float h(vec2 u){ return texture2D(tDepth,u).r; }
void main(){
  vUv = uv; vec2 e = vec2(1./128.,0.);
  float z = h(uv);
  float dx = (h(uv+e.xy)-h(uv-e.xy))*uDeep*64., dy = (h(uv+e.yx)-h(uv-e.yx))*uDeep*64.;
  vN = normalize(normalMatrix*normalize(vec3(-dx*uSide,-dy,1.)*vec3(1.,1.,uSide)));
  vec3 p = position; p.z = uSide*(z*uDeep-.004); p.x *= uSide;
  gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fs = `
uniform sampler2D tMap; uniform float uAlpha, uShade, uSide; uniform vec3 uRim; varying vec2 vUv; varying vec3 vN;
void main(){
  vec4 c = texture2D(tMap,vUv); float edge = clamp((c.a-.5)/max(fwidth(c.a),.02)+.5,0.,1.); if(edge<.02) discard;
  vec3 n = normalize(vN);
  float k = .70+.38*max(0.,dot(n,normalize(vec3(-.25,.35,.9))));
  float rim = pow(1.-abs(n.z),3.);
  c.rgb = c.rgb*mix(1.,k,.9)*uShade + uRim*rim*.22*uShade;
  gl_FragColor = vec4(c.rgb, edge*uAlpha);
}`;
export class Garment {
  constructor(p, small, seg = 96) {
    this.p = p; this.obj = new THREE.Group(); this.mats = []; this.full = !!p.other;
    const s = small ? '-m' : '';
    const geo = new THREE.PlaneGeometry(1, 1, seg, seg);
    const deep = p.kind === 'cap' ? 0.2 : 0.085;
    const side = async (name, dir, shape = name) => {
      const [map, dep] = await Promise.all([tex(`img/g-${name}${s}.webp`), tex(`img/d-${shape}.png`)]);
      const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, side: this.full ? THREE.FrontSide : THREE.DoubleSide,
        uniforms: { tMap: { value: map }, tDepth: { value: dep }, uDeep: { value: deep }, uSide: { value: dir }, uAlpha: { value: this.alpha ?? 1 }, uShade: { value: 1 }, uRim: { value: new THREE.Vector3(...p.glow) } } });
      this.mats.push(m); this.obj.add(new THREE.Mesh(geo, m));
    };
    // hero = the side with the big artwork (the back, except on the tee); it is the side facing the viewer at angle 0
    this.ready = Promise.all(this.full ? [side(p.hero, 1, p.depth?.[0]), side(p.other, -1, p.depth?.[1])] : [side(p.hero, 1, p.depth?.[0])]);
  }
  set(alpha, shade) { this.alpha = alpha; for (const m of this.mats) { m.uniforms.uAlpha.value = alpha; m.uniforms.uShade.value = shade; } this.obj.visible = alpha > 0.004; }
  // give the graphics memory back; it fills again by itself if the piece is shown later
  rest() { this.obj.visible = false; for (const m of this.mats) m.uniforms.tMap.value.dispose(); }
}
