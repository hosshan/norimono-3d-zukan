// 3Dの舞台: 描画・カメラ・ずかん表示と おおきさくらべ表示の切りかえ
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { clamp, lerp, ease, phase } from './kit.js';
import { child } from './models-other.js';
import { VEHICLES, byId } from './data.js';
import { World, SKY } from './world.js';

const FOV = 30, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = new THREE.Vector3(), NIGHT = new THREE.Color('#1b2f78');

/** 見えている部分だけの大きさ */
function bounds(o, b = new THREE.Box3()) {
  if (!o.visible) return b;
  if (o.isMesh && !o.userData.fx) { const g = o.isInstancedMesh ? o : o.geometry; if (!g.boundingBox) g.computeBoundingBox(); b.union(g.boundingBox.clone().applyMatrix4(o.matrixWorld)); }
  for (const c of o.children) bounds(c, b);
  return b;
}

export class Stage {
  constructor(el, { onFrame, onAct }) {
    this.el = el; this.onFrame = onFrame; this.onAct = onAct;
    this.gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.toneMapping = THREE.NeutralToneMapping; this.gl.toneMappingExposure = 1.05;
    el.append(this.gl.domElement);
    const env = new THREE.PMREMGenerator(this.gl).fromScene(new RoomEnvironment(), 0.04).texture;
    const lit = () => {
      const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.42;
      const sun = new THREE.DirectionalLight('#fff4de', 2.5); sun.position.set(7, 17, 11); sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0004;
      s.add(sun, new THREE.HemisphereLight('#e8f5ff', '#c9b98f', 1.0)); return s;
    };
    this.scene = lit(); this.studio = lit(); this.scene.fog = new THREE.Fog('#fff', 40, 110);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 900);
    this.ctl = new OrbitControls(this.cam, this.gl.domElement);
    Object.assign(this.ctl, { enablePan: false, enableDamping: true, dampingFactor: 0.08, maxPolarAngle: 1.53, minPolarAngle: 0.25, rotateSpeed: 0.8 });
    this.ctl.addEventListener('start', () => (this.fly = null));
    this.holder = new THREE.Group(); this.line = new THREE.Group(); this.scene.add(this.holder, this.line); this.line.visible = false;
    const st = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { V.randomDirection().multiplyScalar(300); st.set([V.x, V.y, V.z], i * 3); }
    this.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(st, 3)), new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); this.scene.add(this.stars);
    this.models = {}; this.run = false; this.goal = 0; this.act = 0; this.pace = 0; this.time = 0; this.k = 1;
    new ResizeObserver(() => this.resize()).observe(el); this.resize();
    this.gl.setAnimationLoop(t => this.frame(t));
  }
  model(id) { return (this.models[id] ??= byId[id].build()); }
  resize() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.gl.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.shot) this.look(this.shot, true);
  }
  /** カメラを向ける。zoom=1 で のりものが ちょうど収まる */
  look(shot, now) {
    this.shot = shot;
    const { az = 54, el = 12, zoom = 1, x = 0, y = 1, tall } = shot, t = Math.tan((FOV * Math.PI) / 360), W = tall ? 6.5 : 11.6, H = tall ? 12 : 7.2;
    const d = (Math.max(W / 2 / (t * this.cam.aspect), H / 2 / t) + 1.5) * zoom, a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, target = new THREE.Vector3(x, y, 0);
    const pos = new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)).multiplyScalar(d).add(target);
    this.ctl.minDistance = d * 0.28 / zoom; this.ctl.maxDistance = Math.max(d * 1.7, 30);
    if (now || still) { this.fly = null; this.cam.position.copy(pos); this.ctl.target.copy(target); this.ctl.update(); }
    else { const o = this.cam.position.clone().sub(this.ctl.target), n = pos.clone().sub(target); this.fly = { t: 0, a: new THREE.Spherical().setFromVector3(o), b: new THREE.Spherical().setFromVector3(n), p: this.ctl.target.clone(), q: target }; const f = this.fly; while (f.b.theta - f.a.theta > Math.PI) f.b.theta -= 2 * Math.PI; while (f.a.theta - f.b.theta > Math.PI) f.b.theta += 2 * Math.PI; }
  }
  home(now) { const v = this.v; this.look({ tall: v.tall, y: v.cy * this.k, el: v.tall ? 5 : 12, az: this.turn(v.tall ? 62 : 54) }, now); }
  /** flip の のりものは 左がわ(バスの とびらなど)を見せるため 画面の左へ走る */
  get dir() { return this.v.flip ? -1 : 1; }
  turn(az = 54) { return this.dir < 0 ? 180 - az : az; }
  sky(kind) { const [a, b] = SKY[kind]; this.el.style.setProperty('--sky', a); this.el.style.setProperty('--haze', b); this.scene.fog.color.set((this.haze = b)); }

  show(id) {
    if (this.v) { this.model(this.v.id).reset?.(); }
    this.compare = false; this.line.visible = false; this.holder.visible = true;
    const v = (this.v = byId[id]), m = (this.m = this.model(id));
    this.k = 10 / v.size; this.act = this.goal = 0; this.run = v.pace > 0 && !still; this.pace = 0; m.reset?.();
    this.holder.clear(); this.holder.add(m.root); m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); this.holder.scale.setScalar(this.k); this.holder.position.set(-(v.cx || 0) * this.k * this.dir, 0, 0); this.holder.rotation.y = v.flip ? Math.PI : 0;
    this.world?.dispose(); this.world = new World(v.world, this.k, this.dir); this.scene.add(this.world.root); this.sky(v.world); this.home(true);
  }
  setAct(on) {
    const v = this.v; this.goal = on ? 1 : 0;
    if (on && v.stops) this.run = false; if (on && v.runs) this.run = true;
    if (!on && v.snap) { this.act = 0; this.m.reset?.(); }
    if (v.actCam) on ? this.look({ ...v.actCam, az: this.turn(v.actCam.az), y: v.actCam.y * this.k, x: (v.actCam.x || 0) * this.k * this.dir }) : this.home();
    this.onAct();
  }
  setRun(on) { this.run = on; if (on && this.v.stops && this.goal) this.setAct(false); if (!on && this.v.runs && this.goal) this.setAct(false); this.onAct(); }

  /** 本当の大きさのまま、小さい順にならべる */
  openCompare(id) {
    this.models[this.v.id].reset?.(); this.compare = true; this.holder.visible = false; this.line.visible = true; this.act = this.goal = 0; this.run = false; this.pace = 0;
    this.world?.dispose(); this.world = new World('compare', 1); this.scene.add(this.world.root); this.sky('compare');
    this.line.clear(); this.spots = {}; let x = 0;
    for (const v of [...VEHICLES].sort((a, b) => a.len - b.len)) {
      const m = this.model(v.id); m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); m.tick({ act: 0, v: 0, dt: 0, time: 0 }); m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0);
      const g = new THREE.Group(); g.add(m.root); this.line.add(g); g.position.set(0, 0, 0); this.line.scale.setScalar(1); this.line.position.set(0, 0, 0); this.line.updateMatrixWorld(true);
      const b = bounds(m.root), l = b.max.x - b.min.x, h = b.max.y - b.min.y; x += Math.max(2.4, l * 0.1);
      g.position.set(x - b.min.x, -b.min.y, 0); this.spots[v.id] = { x: x + l / 2, front: x + l, l, h, size: Math.max(l * 1.1 + 2.6, h * 1.5) }; x += l;
    }
    const pts = []; for (let i = -100; i <= x + 200; i += 10) pts.push(i, 0.01, -60, i, 0.01, 60); for (let z = -60; z <= 60; z += 10) pts.push(-100, 0.01, z, x + 200, 0.01, z);
    this.line.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.LineBasicMaterial({ color: '#dfb64a', transparent: true, opacity: 0.8 })));
    this.kid = child(); this.line.add(this.kid);
    this.focus(id, true);
  }
  focus(id, now) {
    this.v = byId[id]; const s = this.spots[id], k = 9.4 / s.size; this.k = k;
    this.kid.position.set(s.front + 0.9, 0, 0.4);
    const to = { k, x: s.x + 0.9 - s.l * 0.05 }; this.slide = now || still || !this.at ? null : { t: 0, a: this.at, b: to }; if (!this.slide) this.at = to; this.place();
    this.look({ az: 80, el: 9, zoom: 1.12, y: Math.min(s.h * k * 0.5, 3.6) }, now);
  }
  place() { this.line.scale.setScalar(this.at.k); this.line.position.x = -this.at.x * this.at.k; }

  /** 棚の小さな絵 */
  thumb(id) {
    const m = this.model(id), v = byId[id], home = m.root.parent, k = 10 / v.size, W = 280, H = 196, g = new THREE.Group(), p = m.root.position.clone();
    if (id !== this.v?.id) m.tick({ act: 0, v: 0, dt: 0, time: 0 });
    m.root.position.set(0, 0, 0); g.add(m.root); g.scale.setScalar(k); g.position.set(-(v.cx || 0) * k * (v.flip ? -1 : 1), 0, 0); g.rotation.y = v.flip ? Math.PI : 0; this.studio.add(g);
    const c = new THREE.PerspectiveCamera(24, W / H, 0.1, 200), d = v.tall ? 27 : id === 'shinkansen' ? 15 : 17.5, y = v.cy * k;
    c.position.set(d * 0.62 * (v.flip ? -1 : 1), y + d * 0.17, d * 0.77); c.lookAt(0, y, 0);
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
    // 画面のすみに描いて写し取る(同じコマの中で本番を描き直すので ちらつかない)
    const r = this.gl.getPixelRatio(), w = Math.min(W * 1.5, this.w * r) / r, h = (w * H) / W;
    this.gl.setViewport(0, 0, w, h); this.gl.setScissor(0, 0, w, h); this.gl.setScissorTest(true); this.gl.clear(); this.gl.render(this.studio, c);
    cv.getContext('2d').drawImage(this.gl.domElement, 0, this.gl.domElement.height - h * r, w * r, h * r, 0, 0, W, H);
    this.gl.setScissorTest(false); this.gl.setViewport(0, 0, this.w, this.h);
    this.studio.remove(g); m.root.position.copy(p); if (home) home.add(m.root); else g.remove(m.root);
    this.gl.render(this.scene, this.cam);
    return cv.toDataURL();
  }

  /** 3Dの点が画面のどこに来るか */
  project(o) { o.getWorldPosition(V); const far = V.distanceTo(this.cam.position); V.project(this.cam); return { x: ((V.x + 1) / 2) * this.w, y: ((1 - V.y) / 2) * this.h, far, ok: V.z < 1 }; }
  hidden(o) {
    o.getWorldPosition(V); const d = V.clone().sub(this.cam.position), L = d.length(); this.ray ??= new THREE.Raycaster(); this.ray.set(this.cam.position, d.normalize()); this.ray.far = L - 0.35;
    return this.ray.intersectObject(this.m.root, true).some(h => { let p = h.object; if (p.material.transparent) return false; for (; p; p = p.parent) if (!p.visible) return false; return true; });
  }

  frame(now) {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000); this.last = now; if (!this.v) return; this.time += dt;
    const v = this.v;
    if (!this.compare) {
      const step = dt / v.actTime; this.act = this.act < this.goal ? Math.min(this.goal, this.act + step) : Math.max(this.goal, this.act - step);
      const want = (this.run ? v.pace * (1 + (v.boost || (v.runs ? 1.2 : 0)) * this.act) : 0) + (v.flyPace || 0) * phase(this.act, 0.6, 1);
      this.pace += (want - this.pace) * Math.min(1, dt * 2.2); if (this.pace < 0.01) this.pace = 0;
      this.m.tick({ dt, time: this.time, act: this.act, v: this.pace / this.k });
      this.world.go = this.goal; this.world.tick(this.pace * dt * this.dir, this.m, this.k, dt);
    } else if (this.slide) { const s = this.slide; s.t = Math.min(1, s.t + dt / 1.3); const e = ease(s.t), k = Math.exp(lerp(Math.log(s.a.k), Math.log(s.b.k), e)); const f = Math.abs(1 / s.b.k - 1 / s.a.k) < 1e-6 ? e : (1 / k - 1 / s.a.k) / (1 / s.b.k - 1 / s.a.k); this.at = { k, x: lerp(s.a.x, s.b.x, f) }; this.place(); if (s.t >= 1) this.slide = null; }
    const sp = this.compare ? 0 : this.m.space || 0; this.stars.material.opacity = clamp(sp * 1.6 - 0.6); this.stars.visible = sp > 0.3; if (sp !== this.sp) this.scene.fog.color.set(this.haze).lerp(NIGHT, sp), this.el.style.setProperty('--space', (this.sp = sp));
    if (this.fly) { const f = this.fly; f.t = Math.min(1, f.t + dt / 1.6); const e = ease(f.t); this.ctl.target.lerpVectors(f.p, f.q, e); this.cam.position.setFromSpherical(new THREE.Spherical(lerp(f.a.radius, f.b.radius, e), lerp(f.a.phi, f.b.phi, e), lerp(f.a.theta, f.b.theta, e))).add(this.ctl.target); if (f.t >= 1) this.fly = null; }
    this.ctl.update();
    const d = this.cam.position.distanceTo(this.ctl.target); this.scene.fog.near = Math.max(30, d * 1.6); this.scene.fog.far = Math.max(95, d * 3.6);
    // 空のグラデーションの終わりを 地平線に合わせる
    this.cam.getWorldDirection(V); const hz = 50 * (1 + Math.tan(Math.asin(clamp(V.y, -0.99, 0.99))) / Math.tan((FOV * Math.PI) / 360)); this.el.style.setProperty('--hz', clamp(hz, 0, 130).toFixed(1) + '%');
    this.gl.render(this.scene, this.cam); this.onFrame(dt);
  }
}
