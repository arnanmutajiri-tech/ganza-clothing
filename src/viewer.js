// The product view: one garment you can turn all the way round.
import * as THREE from 'three';
import { Garment } from './garment.js';
export class Viewer {
  constructor(canvas, still, small) {
    this.c = canvas; this.still = still; this.small = small && !window.tvRatio; // one piece at a time: a TV shows the big photo
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, .1, 20); this.cam.position.z = 3; this.items = new Map(); this.a = 0; this.v = 0; this.x = 0; this.grow = 0;
    const sh = document.createElement('canvas'); sh.width = sh.height = 128; const g = sh.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, .16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); this.shadow.position.set(0, -.56, -.2); this.scene.add(this.shadow);
    let id = null, lx = 0;
    canvas.addEventListener('pointerdown', e => { id = e.pointerId; lx = e.clientX; canvas.setPointerCapture(id); this.held = true; this.goal = null; this.touched?.(); });
    canvas.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = (e.clientX - lx) / canvas.clientWidth * 5.2; lx = e.clientX; this.a += d; this.v = d * 60; });
    const up = e => { if (e.pointerId === id) { id = null; this.held = false; } }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); this.goal = (this.goal ?? this.a) + k * Math.PI / 6; this.touched?.(); } });
  }
  // turned = keep the angle it has now, so a new colour appears on the same side
  async show(p, turned) {
    const key = p.key || p.id; if (!this.items.has(key)) { const g = new Garment(p, this.small, 128); this.items.set(key, g); this.scene.add(g.obj); g.obj.visible = false; }
    const g = this.items.get(key); this.want = key; await g.ready; if (this.want !== key) return;
    if (this.cur && this.cur !== g) this.cur.rest();
    if (this.cur !== g && !(turned && this.cur)) { this.grow = 0; this.a = this.still ? 0 : -1.1; this.goal = 0; this.v = 0; }
    this.cur = g; g.set(1, 1);
  }
  frame(dt, t) {
    const c = this.c, w = c.clientWidth, h = c.clientHeight; if (!w || !this.cur) return;
    if (w !== this.w || h !== this.h) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(window.tvRatio?.(1920) || devicePixelRatio || 1, 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    const lim = this.cur.full ? Infinity : .85;
    if (!this.held) {
      if (this.goal != null) { this.a += (this.goal - this.a) * (1 - Math.exp(-dt * 5)); if (Math.abs(this.goal - this.a) < .002) this.goal = null; }
      else { this.a += this.v * dt; this.v *= Math.exp(-dt * 2.6); if (Math.abs(this.a) > lim) { this.v = 0; this.a += (Math.sign(this.a) * lim - this.a) * (1 - Math.exp(-dt * 8)); } }
    } else this.v *= .8;
    this.grow += (1 - this.grow) * (1 - Math.exp(-dt * 5)); const sway = this.still || this.held ? 0 : Math.sin(t * .8) * .035;
    const vh = 2 * 3 * Math.tan(Math.PI * 13 / 180), s = Math.min(vh * .93, vh * w / h * 1.08) * (.86 + .14 * this.grow), a = Math.abs(this.a) > lim ? Math.sign(this.a) * (lim + (1 - Math.exp(-(Math.abs(this.a) - lim))) * .3) : this.a;
    const o = this.cur.obj; o.scale.setScalar(s); o.rotation.set(.02, a + sway, 0); o.position.y = .02 + (this.still ? 0 : Math.sin(t * 1.1) * .008);
    this.shadow.scale.set(s * (.45 + .4 * Math.abs(Math.cos(a))), s, 1); this.shadow.position.y = -s * .485;
    this.r.render(this.scene, this.cam);
  }
}
