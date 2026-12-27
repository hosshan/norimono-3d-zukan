// 3Dモデルを組み立てるための部品。単位はメートル、前は +x、上は +y。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';

const cache = new Map();
export function mat(color, o = {}) {
  if (color.isMaterial) return color;
  const key = color + JSON.stringify(o);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0, ...o }));
  return cache.get(key);
}
export const GLASS = mat('#1d3547', { roughness: 0.08, metalness: 0.35 });
export const TYRE = mat('#23242a', { roughness: 0.9 });
export const STEEL = mat('#c9d0d6', { roughness: 0.28, metalness: 0.75 });
export const DARK = mat('#34373f', { roughness: 0.7 });
export const LAMP = mat('#fff6d8', { emissive: '#ffe9a8', emissiveIntensity: 0.7, roughness: 0.2 });
export const TAIL = mat('#d4202a', { emissive: '#a00010', emissiveIntensity: 0.5, roughness: 0.25 });

export function mesh(geo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}
/** 角を丸めた箱。l=ながさ(x) h=たかさ(y) w=はば(z) */
export function box(l, h, w, color, x, y, z, r = 0.05) {
  const rr = Math.min(r, l / 2.01, h / 2.01, w / 2.01);
  return mesh(new RoundedBoxGeometry(l, h, w, 3, rr), color, x, y, z);
}
/** 円柱。axis はのびる向き */
export function cyl(r, len, color, x, y, z, axis = 'y', r2 = r, seg = 32) {
  const g = new THREE.CylinderGeometry(r2, r, len, seg);
  if (axis === 'x') g.rotateZ(-Math.PI / 2);
  if (axis === 'z') g.rotateX(Math.PI / 2);
  return mesh(g, color, x, y, z);
}
export const ball = (r, color, x, y, z) => mesh(new THREE.SphereGeometry(r, 28, 18), color, x, y, z);

/** 横から見た形(xy)を、はば w に押し出す */
export function slab(pts, w, color, z = 0, bevel = 0.05) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(w - bevel * 2, 0.001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelOffset: -bevel, bevelSegments: 3, curveSegments: 16,
  });
  g.translate(0, 0, -Math.max(w - bevel * 2, 0.001) / 2);
  return mesh(g, color, 0, 0, z);
}
/** 2点をむすぶ棒 */
export function bar(ax, ay, bx, by, t, w, color, z = 0) {
  const m = box(Math.hypot(bx - ax, by - ay) + t * 0.6, t, w, color, (ax + bx) / 2, (ay + by) / 2, z, t * 0.25);
  m.rotation.z = Math.atan2(by - ay, bx - ax);
  return m;
}
/** タイヤの上の黒いくぼみ。上は半円、下は車体の底 bottom まで */
export function arch(x, y, r, bottom, z) {
  const pts = Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * Math.PI) * r, y + Math.sin((i / 24) * Math.PI) * r]);
  if (bottom < y) pts.push([x - r, bottom], [x + r, bottom]);
  return slab(pts, 0.03, '#17181b', z, 0);
}
export function group(...kids) {
  const g = new THREE.Group();
  if (kids.length) g.add(...kids);
  return g;
}
export const at = (o, x, y, z = 0) => (o.position.set(x, y, z), o);
export const both = (f, z) => group(f(z, 1), f(-z, -1));

export function wheel(r, w, rim = '#dfe3e6') {
  const g = group(cyl(r, w, TYRE, 0, 0, 0, 'z', r, 40));
  const face = both((z, s) => {
    const f = group(cyl(r * 0.62, 0.02, rim, 0, 0, z, 'z'), cyl(r * 0.2, 0.08, STEEL, 0, 0, z, 'z'));
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      f.add(cyl(r * 0.1, 0.03, DARK, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, z + s * 0.004, 'z', r * 0.1, 12));
    }
    return f;
  }, w / 2);
  g.add(face);
  return g;
}

/** 断面を前後につないだ形(新幹線・飛行機・船)。
 *  f(x) は {b:下, t:上, w:はば, n:角ばり具合, z:よこずれ} を返す。paint は展開図に描く関数。 */
export function loft(x0, x1, f, color, paint, { steps = 72, seg = 56, tex = [2048, 1024], mats = {} } = {}) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= steps; i++) {
    const u = (1 - Math.cos((Math.PI * i) / steps)) / 2; // 両はしを細かく
    const x = x0 + (x1 - x0) * u, s = f(x);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2 - Math.PI / 2, e = 2 / (s.n || 2);
      const c = Math.cos(a), q = Math.sin(a);
      pos.push(x, (s.b + s.t) / 2 + ((s.t - s.b) / 2) * Math.sign(q) * Math.abs(q) ** e,
        (s.w / 2) * Math.sign(c) * Math.abs(c) ** e);
      uv.push(u, j / seg);
    }
  }
  const row = seg + 1;
  for (let i = 0; i < steps; i++) for (let j = 0; j < seg; j++) {
    const a = i * row + j, b = a + row;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  for (const [i, flip] of [[0, false], [steps, true]]) { // ふた
    const c = pos.length / 3, s = f(i ? x1 : x0);
    pos.push(i ? x1 : x0, (s.b + s.t) / 2, 0); uv.push(i ? 1 : 0, 0.5);
    for (let j = 0; j < seg; j++) flip ? idx.push(c, i * row + j + 1, i * row + j) : idx.push(c, i * row + j, i * row + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  let m = mat(color, mats);
  if (paint) {
    const [W, H] = tex, cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const c = cv.getContext('2d');
    c.fillStyle = color; c.fillRect(0, 0, W, H);
    const U = x => (x - x0) / (x1 - x0);
    // 高さ y (0=下 1=上) を展開図のたて位置へ
    const V = (y, n) => (Math.asin(Math.sign(y * 2 - 1) * Math.abs(y * 2 - 1) ** (n / 2)) + Math.PI / 2) / (Math.PI * 2);
    /** 左右両側に四角を描く。x はメートル、y は 0..1 の高さ */
    const side = (xa, xb, ya, yb, col, r = 0, n = f((xa + xb) / 2).n || 2) => {
      c.fillStyle = col;
      const va = V(ya, n), vb = V(yb, n);
      for (const [p, q] of [[va, vb], [1 - vb, 1 - va]]) {
        c.beginPath(); c.roundRect(U(xa) * W, (1 - q) * H, (U(xb) - U(xa)) * W, (q - p) * H, r); c.fill();
      }
    };
    paint(side, c, U, V, W, H);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.32, ...mats });
  }
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
}

/** 看板などの文字の板 */
export function sign(text, l, h, fg, bg, x, y, z, ry = 0, em = 0) {
  const W = 512, H = Math.round((512 * h) / l), cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = cv.getContext('2d');
  if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${H * 0.74}px "Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Noto Sans CJK JP", sans-serif`;
  c.fillText(text, W / 2, H * 0.53, W * 0.92);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshStandardMaterial({
    map: t, transparent: !bg, roughness: 0.5, ...(em && { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: em }),
  }));
  m.position.set(x, y, z); m.rotation.y = ry;
  return m;
}

/** まんなかが明るく、外へ消えていく ひかり */
let glow;
function glowMap() {
  const cv = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffffff80'); g.addColorStop(1, '#ffffff00');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

/** ひかるランプ */
export function beacon(l, h, w, color, x, y, z) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.15 });
  const o = box(l, h, w, m, x, y, z, Math.min(h, w, l) * 0.35);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: (glow ??= glowMap()), color, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.setScalar(Math.max(h, w) * 2.4); halo.raycast = () => {};
  o.add(halo);
  o.lit = v => { m.emissiveIntensity = 0.15 + v * 2.2; halo.material.opacity = v * 0.8; };
  return o;
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
/** t が a..b を通る間に 0→1 */
export const phase = (t, a, b) => ease(clamp((t - a) / (b - a)));

/** もくもく。emit() で1つ出し、step() で動かす */
export class Puffs extends THREE.Group {
  constructor(n, color, opacity = 0.9) {
    super();
    this.i = 0;
    const g = new THREE.SphereGeometry(1, 14, 10);
    for (let k = 0; k < n; k++) {
      const p = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity }));
      p.visible = false; p.userData.o = opacity;
      this.add(p);
    }
  }
  emit(x, y, z, vx, vy, vz, size, life = 1.8) {
    const p = this.children[this.i++ % this.children.length];
    p.position.set(x, y, z);
    Object.assign(p.userData, { v: [vx, vy, vz], size, life, age: 0 });
    p.visible = true;
  }
  step(dt) {
    for (const p of this.children) {
      if (!p.visible) continue;
      const u = p.userData, a = (u.age += dt) / u.life;
      if (a >= 1) { p.visible = false; continue; }
      p.position.x += u.v[0] * dt; p.position.y += u.v[1] * dt; p.position.z += u.v[2] * dt;
      p.scale.setScalar(u.size * (0.35 + a * 1.1));
      p.material.opacity = u.o * (1 - a * a);
    }
  }
  clear() { for (const p of this.children) p.visible = false; }
}

/** のりもの1台ぶんの入れもの */
export class Model {
  constructor() { this.root = new THREE.Group(); this.wheels = []; this.parts = []; this.alt = 0; }
  add(...o) { this.root.add(...o); return o[0]; }
  /** 左右1組のタイヤ */
  axle(x, r, w, z, rim) {
    for (const s of [1, -1]) {
      const h = wheel(r, w, rim); h.position.set(x, r, s * z); h.userData.r = r;
      this.wheels.push(h); this.add(h);
    }
  }
  /** さわれる部品のしるし。parent を渡すと一緒に動く */
  part(name, text, x, y, z, parent = this.root) {
    const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o);
    this.parts.push({ name, text, o });
  }
  /** v: 進む速さ(m/s) act: しかけの進み 0..1 */
  tick(s) {
    for (const w of this.wheels) w.rotation.z -= (s.v * s.dt) / w.userData.r;
    this.update?.(s);
  }
}
