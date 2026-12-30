// The scroll film: portrait > eye > ring of clothes > the pieces > the rail > the rooftop.
import * as THREE from 'three';
import { ANIMALS, SETS, CLIPS } from './data.js';
import { Garment, tex } from './garment.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const span = (p, a, b) => clamp((p - a) / (b - a));
export const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Where each part of the film sits, 0..1 along the scroll.
export const AT = { zoom: 0, ring: 0.27, through: 0.42, pieces: 0.50, last: 0.76, rail: 0.795, roof: 0.895 };
// TV: how many pixels across for [the clothes, the background at rest (0 = same as the clothes), the background while moving], step by step for slower TVs
const SLOW = [[1920, 0, 960], [1920, 1280, 800], [1600, 960, 640], [1280, 800, 640]];
const N = SETS[0].length, STEP = Math.PI * 2 / N, RAD = 1.55;

const frag = `
precision highp float;
uniform vec2 uRes,uMouse; uniform float uTime,uBase,uShiftY,uMix,uLogS,uFocus,uReveal,uSpeed,uDark,uGlowA,uRail,uRailZ,uRoof,uRoofZ,uFade;
uniform vec3 uEyeA,uEyeB,uGlow; uniform sampler2D tA,tAm,tAe,tB,tBm,tRing,tRail,tRoof;
const float W=1.77778;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(vec2(i,1.)),hash(vec2(i+1.,1.)),f);}
vec2 U(vec2 i){return vec2(i.x/W,1.-i.y);}
vec3 portrait(sampler2D t,sampler2D m,vec2 img,float px){
  vec2 u=U(img); float a=texture2D(m,clamp(u,.001,.999)).r;
  vec2 par=uMouse*.012*px; vec2 v=u+par*mix(-.7,1.,a);
  vec3 c=texture2D(t,clamp(v,.002,.998)).rgb; a=texture2D(m,clamp(v,.002,.998)).r;
  float d=length((img-vec2(W*.5,.45))*vec2(.8,1.));
  c+=uGlow*(1.-a)*px*(.42*exp(-d*d*3.2)); 
  c*=1.-.97*smoothstep(.72,.985,img.y)*px;
  return c;
}
vec3 scene(vec2 s){
  float S=exp(uLogS);
  vec2 E=vec2(uEyeA.x*W,uEyeA.y); float Re=uEyeA.z;
  vec2 q0=(E-vec2(W*.5,.5+uShiftY))/uBase;
  vec2 img=E+(s-q0*(1.-uFocus))*S;
  float px=clamp(S/uBase,0.,1.);
  vec3 c=portrait(tA,tAm,img,px);
  if(uMix>0.){
    vec2 Eb=vec2(uEyeB.x*W,uEyeB.y); vec2 q1=(Eb-vec2(W*.5,.5+uShiftY))/uBase;
    vec2 ib=Eb+(s-q1*(1.-uFocus))*S; float r=length(s-q1);
    float e=uMix*2.2; float m=1.-smoothstep(e-.16,e,r+.05*noise(atan(s.y-q1.y,s.x-q1.x)*14.));
    c=mix(c,portrait(tB,tBm,ib,px),m); c+=uGlow*exp(-pow((r-e+.08)*11.,2.))*.7*(1.-uMix);
  }
  vec2 d=(img-E)/Re; float r=length(d);
  // close-up of the eye, laid exactly over the eye in the portrait
  float ma=smoothstep(26.,9.,S/Re);
  if(ma>0.){
    vec2 e=d*vec2(.1425,.2533); vec2 u=vec2(.5+e.x,.5-e.y);
    vec2 b=abs(e)*2.; float edge=1.-smoothstep(.55,1.,max(b.x,b.y));
    vec3 k=texture2D(tAe,clamp(u,.001,.999)).rgb; c=mix(c,k,ma*max(edge,smoothstep(4.3,3.8,S/Re*max(1.,uRes.x/uRes.y/W))));
  }
  // the iris turns into the ring
  if(uReveal>0.){
    float an=atan(d.y,d.x); float fib=noise(an*26.+40.)*.6+noise(an*70.+90.)*.4;
    float m=1.-smoothstep(uReveal*1.75-.34,uReveal*1.75-.22,r+fib*.24);
    float tw=(1.-uReveal)*(1.-uReveal)*1.4; mat2 R=mat2(cos(tw),-sin(tw),sin(tw),cos(tw));
    vec2 g=R*d*.262; vec3 k=texture2D(tRing,clamp(vec2(.5+g.x,.502-g.y*W),.001,.999)).rgb*1.12;
    float line=smoothstep(uReveal*1.75-.42,uReveal*1.75-.28,r+fib*.24)*m;
    c=mix(c,k+vec3(1.,.62,.25)*line*.55*(1.-uReveal),m*(1.-.0*r));
    c*=1.-uReveal*.86*smoothstep(1.02,1.5,r);
  }
  return c;
}
vec2 cover(vec2 s,vec2 focus,float z){float b=min(1.,W/(uRes.x/uRes.y));return focus+s*b/z;}
void main(){
  vec2 s=vec2(gl_FragCoord.x-.5*uRes.x,.5*uRes.y-gl_FragCoord.y)/uRes.y;
  vec3 c=vec3(0.);
  if(uDark<.995){
    float k=min(uSpeed,1.)*.14;
    if(k<.004) c=scene(s);
    else { float j=hash(gl_FragCoord.xy+uTime); for(int i=0;i<TAPS;i++){float f=(float(i)+j)/float(TAPS);c+=scene(s*(1.-k*f));} c/=float(TAPS); }
    c*=1.-uDark;
  }
  // the space behind the pieces
  if(uGlowA>0.){
    float r=length(s*vec2(.75,1.)-vec2(0.,-.04));
    vec3 b=uGlow*(.62*exp(-r*r*4.5)+.05); b+=uGlow*.16*exp(-pow((s.y-.36)*7.,2.))*exp(-s.x*s.x*2.);
    c+=b*uGlowA;
  }
  if(uRail>0.){
    vec2 i=cover(s,vec2(W*.5,mix(.5,.50,uRailZ)),1.+uRailZ*.14); vec3 k=texture2D(tRail,clamp(U(i),.001,.999)).rgb;
    float r=length((i-vec2(W*.5,.5))*vec2(1.,.9)); float m=1.-smoothstep(uRail*1.5-.45,uRail*1.5,r);
    c=mix(c,k,m);
  }
  if(uRoof>0.){
    vec2 i=cover(s,vec2(W*.497,mix(.54,.5,uRoofZ)),mix(1.03,1.,uRoofZ)); i+=uMouse*.006;
    vec3 k=texture2D(tRoof,clamp(U(i),.001,.999)).rgb;
    float r=length((s)*vec2(1.,.9)); float m=1.-smoothstep(uRoof*1.7-.5,uRoof*1.7,r);
    c=mix(c,k,m);
  }
  float v=length(s/vec2(max(1.,uRes.x/uRes.y),1.)); c*=1.-.35*smoothstep(.45,1.05,v);
  c+=(hash(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.028;
  gl_FragColor=vec4(c*uFade,1.);
}`;

export class Film {
  constructor(canvas, { small, still }) {
    const tv = this.tv = document.documentElement.classList.contains('tv');
    this.small = small; this.still = still; this.s = tv ? '-t' : small ? '-m' : ''; // -t: Full HD, made for a TV
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
    this.maxDpr = small ? 2 : 1.75; this.minDpr = small ? 1.5 : 1;
    // A TV has a big picture and a small processor. The clothes are always drawn in Full HD. The background behind them, the
    // costly part, is drawn small and stretched while it rushes by, and also at rest on a TV that is too slow (see SLOW).
    if (tv) { const o = { depthBuffer: false, generateMipmaps: false }; this.fast = new THREE.WebGLRenderTarget(2, 2, o); this.calm = new THREE.WebGLRenderTarget(2, 2, o); this.level = 0; }
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
    const U = {}; for (const k of ['tA', 'tAm', 'tAe', 'tB', 'tBm', 'tRing', 'tRail', 'tRoof']) U[k] = { value: blank };
    for (const k of ['uTime', 'uShiftY', 'uMix', 'uLogS', 'uFocus', 'uReveal', 'uSpeed', 'uDark', 'uGlowA', 'uRail', 'uRailZ', 'uRoof', 'uRoofZ']) U[k] = { value: 0 };
    U.uBase = { value: 1 }; U.uFade = { value: 1 }; U.uRes = { value: new THREE.Vector2(1, 1) }; U.uMouse = { value: new THREE.Vector2() };
    U.uEyeA = { value: new THREE.Vector3() }; U.uEyeB = { value: new THREE.Vector3() }; U.uGlow = { value: new THREE.Vector3() };
    this.u = U;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ defines: { TAPS: small ? 5 : 9 }, uniforms: U, fragmentShader: frag, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false }));
    this.bg = new THREE.Scene(); this.bg.add(this.quad); this.quad.frustumCulled = false;
    this.cam0 = new THREE.Camera();
    if (tv) { this.copy = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.cu = { t: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,u);}', depthTest: false, depthWrite: false })); m.frustumCulled = false; this.copy.add(m); }
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 30);
    this.ring = new THREE.Group(); this.scene.add(this.ring); this.pieces = [];
    this.sets = []; this.on = 0; this.animal = 0; this.p = 0; this.lastLog = null; this.spin = 0; this.mouse = [0, 0]; this.glow = [...ANIMALS[0].glow]; this.front = -1;
  }
  async portrait(i) {
    const a = ANIMALS[i], s = this.s;
    const [t, m, e] = await Promise.all([tex(`img/${a.id}${s}.webp`), tex(`img/${a.id}-matte.webp`), tex(`img/${a.id}-eye${s}.webp`)]);
    return { t, m, e, a };
  }
  async start() { const x = await this.portrait(0); this.setA(x); }
  setA(x) { const u = this.u; u.tA.value = x.t; u.tAm.value = x.m; u.tAe.value = x.e; u.uEyeA.value.set(...x.a.eye); }
  // everything behind one eye: its ring, its rail, its rooftop and its pieces
  load(i) {
    if (this.sets[i]) return this.sets[i].ready;
    const s = this.s, k = i ? `-${ANIMALS[i].id}` : '', x = this.sets[i] = { pieces: SETS[i].map(p => { const g = new Garment(p, this.small, this.small ? 48 : 72); g.obj.visible = false; this.ring.add(g.obj); return g; }) };
    x.ready = Promise.all([tex(`img/ring${k}${s}.webp`), tex(`img/rail${k}${s}.webp`), tex(`img/rooftop${k}${s}.webp`), ...x.pieces.map(g => g.ready)]).then(t => { x.pics = t.slice(0, 3); });
    return x.ready;
  }
  async wear(i) {
    this.want = i; await this.load(i); if (this.want !== i) return;
    const old = this.sets[this.on], x = this.sets[i], u = this.u;
    if (old !== x) { old.pieces.forEach(g => { g.obj.visible = false; if (this.small) g.rest(); }); if (this.small) old.pics?.forEach(t => t.dispose()); }
    [u.tRing.value, u.tRail.value, u.tRoof.value] = x.pics; this.on = i; this.pieces = x.pieces;
  }
  async rest() {
    await this.wear(this.animal);
    await Promise.all([1, 2, 3].map(i => this.portrait(i)));
    if (!this.small) for (const i of [1, 2, 3]) await this.load(i);
    this.all = true;
  }
  async choose(i) {
    if (i === this.animal && !this.moving) return;
    this.animal = i; this.wear(i).catch(() => {}); const n = this.token = (this.token || 0) + 1;
    const x = await this.portrait(i); if (n !== this.token) return;
    if (this.moving) this.setA(this.moving);
    this.u.tB.value = x.t; this.u.tBm.value = x.m; this.u.uEyeB.value.set(...x.a.eye); this.moving = x; this.mt = 0;
    if (this.still) { this.setA(x); this.moving = null; }
  }
  size(w, h) {
    this.w = w; this.h = h; this.r.setPixelRatio(this.tv ? window.tvRatio(SLOW[this.level][0]) : Math.min(devicePixelRatio || 1, this.maxDpr)); this.r.setSize(w, h, false);
    this.r.getDrawingBufferSize(this.full ||= new THREE.Vector2()); this.u.uRes.value.copy(this.full); 
    if (this.tv) { const [, a, b] = SLOW[this.level]; if (a) this.calm.setSize(a, Math.round(a * h / w)); this.fast.setSize(b, Math.round(b * h / w)); } this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const asp = w / h; this.tall = asp < 0.8;
    this.base = this.tall ? 1.3 : 1.14; this.wide = Math.max(1, asp / 1.77778); this.u.uBase.value = this.base; this.u.uShiftY.value = this.tall ? 0.10 : 0.15;
  }
  // screen position of the eye, used by the hint on the page
  eyeOnScreen() {
    const e = ANIMALS[this.animal].eye; const y = (e[1] - (0.5 + this.u.uShiftY.value)) / this.base, x = (e[0] - 0.5) * 1.77778 / this.base;
    return [this.w / 2 + x * this.h, this.h / 2 + y * this.h];
  }
  frame(p, dt, time) {
    // A slow machine gets a slightly smaller picture, never a blocky one. Loading does not count, and neither does
    // a phone in low power mode, which is held at 30 frames a second however little there is to draw.
    if (this.all) { this.slow = (this.slow || 0) * 0.97 + (dt > 0.042 ? 0.03 : 0); if (this.slow > 0.6 && this.tv) { if (this.level < SLOW.length - 1) { this.level++; this.slow = 0; this.size(this.w, this.h); } }
      else if (this.slow > 0.6 && this.maxDpr > this.minDpr) { this.maxDpr = Math.max(this.minDpr, Math.min(this.maxDpr, devicePixelRatio) - 0.25); this.slow = 0; this.size(this.w, this.h); } }
    const u = this.u; this.p = p;
    if (this.moving) { this.mt = p > 0.03 ? 1 : Math.min(1, this.mt + dt / 1.15); u.uMix.value = smooth(this.mt); if (this.mt >= 1) { this.setA(this.moving); this.moving = null; u.uMix.value = 0; } }
    const Re = u.uEyeA.value.z, L0 = Math.log(this.base);
    const L1 = Math.log(Re * 3.3 * (this.tall ? 1.15 : 1) / this.wide), L2 = Math.log(Re * 2.5 / (this.tall ? 0.5 : 1)), L3 = Math.log(Re * 0.17);
    const z1 = span(p, 0.012, AT.ring), z2 = span(p, AT.ring, AT.through), z3 = span(p, AT.through, AT.pieces);
    const e1 = z1 < 1 ? Math.pow(z1, 1.25) * (2.25 - 1.25 * z1) : 1;
    let logS = lerp(L0, L1, clamp(e1)); logS = lerp(logS, L2, smooth(z2)); logS = lerp(logS, L3, z3 * z3);
    u.uFocus.value = smooth(span(p, 0.0, 0.13)); u.uLogS.value = logS;
    const sp = this.lastLog === null ? 0 : Math.abs(logS - this.lastLog) / Math.max(dt, 0.008); this.lastLog = logS;
    u.uSpeed.value = this.still ? 0 : lerp(u.uSpeed.value, clamp(sp * 0.35), 0.3); if (u.uSpeed.value < 0.02) u.uSpeed.value = 0;
    u.uReveal.value = smooth(span(p, AT.ring + 0.005, AT.ring + 0.10));
    u.uDark.value = smooth(span(p, AT.through + 0.045, AT.pieces));
    u.uTime.value = this.still ? 1 : time % 60;
    this.mx = lerp(this.mx || 0, this.mouse[0], 0.06); this.my = lerp(this.my || 0, this.mouse[1], 0.06); u.uMouse.value.set(this.mx, this.my);
    // rail and rooftop
    u.uRail.value = smooth(span(p, AT.rail, AT.rail + 0.055)); u.uRailZ.value = smooth(span(p, AT.rail, AT.roof + 0.03));
    u.uRoof.value = smooth(span(p, AT.roof, AT.roof + 0.045)); u.uRoofZ.value = smooth(span(p, AT.roof + 0.01, 1));
    // pieces
    const inn = span(p, AT.through + 0.015, AT.pieces + 0.005), turn = span(p, AT.pieces + 0.012, AT.last);
    u.uGlowA.value = smooth(span(p, AT.pieces - 0.03, AT.pieces + 0.01)) * (1 - smooth(span(p, AT.rail, AT.rail + 0.05)));
    const t = turn * N, k = Math.floor(t), f = t - k, ease = k + smooth(smooth(clamp((f - 0.28) / 0.72))) ;
    this.turn = ease + this.spin; const front = this.frontNow = ((Math.round(this.turn) % N) + N) % N;
    const target = p < AT.through ? ANIMALS[this.animal].glow : SETS[this.on][front].glow;
    for (let i = 0; i < 3; i++) this.glow[i] = lerp(this.glow[i], target[i], this.still ? 1 : 0.07); u.uGlow.value.set(...this.glow);
    this.r.clear();
    const t2 = !this.tv ? null : u.uSpeed.value > 0 ? this.fast : SLOW[this.level][1] ? this.calm : null;
    if (t2) {
      u.uRes.value.set(t2.width, t2.height); this.r.setRenderTarget(t2); this.r.render(this.bg, this.cam0); this.r.setRenderTarget(null);
      u.uRes.value.copy(this.full); this.cu.t.value = t2.texture; this.r.render(this.copy, this.cam0);
    } else this.r.render(this.bg, this.cam0);
    if (inn > 0 && p < AT.rail + 0.06 && this.pieces.length) this.drawPieces(inn, p, time);
    if (CLIPS.length) this.clips(p);
  }
  drawPieces(inn, p, time) {
    const lock = smooth(span(p, AT.last, AT.rail)), out = span(p, AT.rail + 0.03, AT.rail + 0.055);
    const dist = 4.2, vh = 2 * dist * Math.tan(Math.PI / 12); // height of the view at the front piece
    this.cam.position.set(0, 0, dist); this.cam.lookAt(0, 0, 0);
    const vw = vh * this.w / this.h, fit = this.tall ? Math.min(0.80, vw / vh * 1.5) : 0.80;
    const grow = Math.pow(inn, 2.6);
    // size and place the first jacket exactly over the one in the rail picture
    const cov = 1 / Math.min(1, 1.77778 / (this.w / this.h));
    const railScale = 0.645 * vh * cov, railY = -0.012 * vh * cov;
    for (let i = 0; i < N; i++) {
      const g = this.pieces[i]; let a = i - this.turn; a = ((a % N) + N + N / 2) % N - N / 2; const an = a * STEP;
      const near = clamp(1 - Math.abs(a)), hero = i === 0 ? lock : 0;
      const rx = this.tall ? 0.62 : 1.06;
      let x = Math.sin(an) * RAD * rx, z = (Math.cos(an) - 1) * RAD * 1.25, y = this.tall ? 0.10 : 0.03;
      let s = vh * fit * (0.74 + 0.26 * smooth(near)) * (g.p.kind === 'cap' ? 0.86 : 1);
      s *= grow; x *= grow;
      const sway = this.still ? 0 : Math.sin(time * 0.7 + i) * 0.05;
      let ry = -an * 0.55 + (sway + this.mx * 0.28) * near;
      if (g.full && this.flip) ry += this.flip * Math.PI * smooth(near);
      s = lerp(s, railScale, hero); y = lerp(y * vh, railY, hero); x = lerp(x, 0, hero); z = lerp(z, 0, hero); ry *= 1 - hero;
      g.obj.position.set(x, y, z); g.obj.scale.setScalar(Math.max(s, 1e-4)); g.obj.rotation.set(-this.my * 0.10 * near * (1 - hero), ry, 0);
      const back = (Math.cos(an) + 1) / 2;
      const alpha = (i === 0 ? 1 - out : 1 - smooth(span(p, AT.last, AT.last + 0.025))) * clamp(inn * 4) * clamp(back * 2.4 - 0.15);
      g.set(alpha, lerp(0.22 + 0.86 * Math.pow(back, 2.2), 1, hero)); g.obj.renderOrder = Math.round(z * 100) + 1000;
      g.obj.children.forEach(m => { m.renderOrder = g.obj.renderOrder; });
    }
    this.r.clearDepth(); this.r.render(this.scene, this.cam);
  }
  clips(p) {
    for (const c of CLIPS) {
      if (!c.el) { if (p < c.from - 0.05) continue; c.el = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: c.src }); c.el.className = 'clip'; this.r.domElement.after(c.el); }
      const on = p >= c.from && p <= c.to && c.el.readyState > 1; c.el.classList.toggle('on', on);
      if (on && c.el.duration && !c.el.seeking) c.el.currentTime = span(p, c.from, c.to) * (c.el.duration - 0.05);
    }
  }
}
