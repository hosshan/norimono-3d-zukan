// のりものの まわりの景色。1台がいつも同じ大きさに見えるよう、k(1mが画面の何単位か)に合わせて作る。
import * as THREE from 'three';
import { mat, box, cyl, ball, group, at, clamp } from './kit.js';

export const SKY = { // 上, 下(地平線・かすみの色), 地面
  city: ['#4fb4ee', '#d6effa', '#a9cf82'], site: ['#58b7ea', '#f6e6c4', '#d3a667'], rail: ['#3fa3ea', '#d4eefa', '#93c96a'],
  oldrail: ['#69b6dc', '#f7e9cf', '#a3c465'], runway: ['#3c9fe8', '#d3ecfa', '#94c471'], heliport: ['#3c9fe8', '#d3ecfa', '#94c471'],
  pad: ['#2f86d8', '#cfe8f7', '#9cc07a'], sea: ['#45aeea', '#d2eef6', '#2186b8'], compare: ['#ffd75a', '#fff3cc', '#fbe6a4'],
};
const flat = (l, w, color, y = 0, x = 0, z = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, w), mat(color, { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m; };

/** 地面にそった長い帯。角丸にすると細長い三角形が ちらつくので ただの箱にする */
const strip = (h, w, color, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(600, h, w), mat(color, { roughness: 1 })); m.position.set(0, y, z); m.receiveShadow = true; return m; };

export function cloud(r, op = 0.95) {
  const g = group(), M = mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.35, fog: false, transparent: op < 1, opacity: op });
  for (const [x, y, s] of [[0, 0, 1], [1.1, -0.15, 0.72], [-1.15, -0.2, 0.66], [0.5, 0.4, 0.7], [-1.9, -0.35, 0.42], [1.95, -0.35, 0.45]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * s, 16, 12), M); b.position.set(x * r, y * r, 0); b.scale.y = 0.75; g.add(b); }
  return g;
}
const tree = (h, pine) => {
  const g = group(cyl(h * 0.05, h * 0.35, '#8a6242', 0, h * 0.17, 0, 'y', h * 0.04, 8));
  if (pine) for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (0.28 - i * 0.06), h * 0.42, 10), mat('#3f8a55', { roughness: 1 })); c.position.y = h * (0.42 + i * 0.22); c.castShadow = true; g.add(c); }
  else for (const [x, y, z, r] of [[0, 0.62, 0, 0.27], [0.17, 0.5, 0.08, 0.19], [-0.17, 0.52, -0.05, 0.2]]) { const b = ball(h * r, mat('#5aa84a', { roughness: 1 }), x * h, y * h, z * h); g.add(b); }
  return g;
};
let winTex;
function building(l, h, w, color) {
  if (!winTex) { const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#9cc3d8'; x.beginPath(); x.roundRect(14, 14, 36, 34, 4); x.fill(); winTex = new THREE.CanvasTexture(c); winTex.colorSpace = THREE.SRGBColorSpace; winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping; }
  const side = (u, v) => { const t = winTex.clone(); t.repeat.set(Math.round(u), Math.round(v)); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color, roughness: 0.9 }); };
  const a = side(l / 1.3, h / 1.3), b = side(w / 1.3, h / 1.3), top = mat(color, { roughness: 1 }), m = new THREE.Mesh(new THREE.BoxGeometry(l, h, w), [b, b, top, top, a, a]);
  m.position.y = h / 2; m.castShadow = m.receiveShadow = true; m.userData.own = [a, b];
  return m;
}

export class World {
  constructor(kind, k, dir = 1) {
    let sd = 5; const rnd = (a = 0, b = 1) => a + (b - a) * ((sd = (sd * 16807) % 2147483647) / 2147483647);
    this.kind = kind; this.root = new THREE.Group(); this.land = new THREE.Group(); this.air = new THREE.Group(); this.root.add(this.land, this.air);
    this.moving = []; this.steps = [];
    const L = this.land, [, , ground] = SKY[kind], rail = kind === 'rail' || kind === 'oldrail';
    const gy = rail ? -0.42 * k : 0;
    L.add(flat(600, 600, ground, gy - 0.02));
    const roll = (o, x, y, z, span = 90, f = 1) => { o.position.set(x, y, z); (f === 1 ? L : this.air).add(o); this.moving.push({ o, span, f }); };
    /** 同じものを等間隔にならべて流す */
    const row = (geo, color, gap, y, z, span = 120) => { const n = Math.ceil(span / gap), im = new THREE.InstancedMesh(geo, mat(color, { roughness: 1 }), n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeTranslation((i - n / 2) * gap, y, z)); im.receiveShadow = true; im.frustumCulled = false; L.add(im); this.steps.push({ o: im, gap }); };
    const th = clamp(6.5 * k, 0.7, 5);
    const trees = (n, z0, z1, pine) => { for (let i = 0; i < n; i++) roll(tree(th * rnd(0.75, 1.25), pine && rnd() < 0.6), -45 + ((i + rnd(0, 0.7)) * 90) / n, gy, -rnd(z0, z1)); };
    if (kind !== 'compare') for (let i = 0; i < 7; i++) roll(cloud(rnd(1.4, 2.6)), -60 + i * 18, rnd(9, 19), -rnd(34, 52), 126, 0.12);

    if (kind === 'city') {
      const w = 8.5 * k, z = 2.4 * k * dir; // 左がわ通行
      L.add(flat(600, w, '#7f868e', 0, 0, z), strip(0.12, 2.2 * k, '#dcdad2', 0.02, z - w / 2 - 1.1 * k), strip(0.12, 2.2 * k, '#dcdad2', 0.02, z + w / 2 + 1.1 * k), flat(600, 0.14 * k, '#fff', 0.006, 0, z + w / 2 - 0.35 * k), flat(600, 0.14 * k, '#fff', 0.006, 0, z - w / 2 + 0.35 * k));
      row(new THREE.BoxGeometry(2.4 * k, 0.012, 0.16 * k), '#ffffff', 5 * k, 0.004, z);
      const cols = ['#f3c9a8', '#f7e3a6', '#c9dff0', '#f1b9b2', '#d4e6c6', '#f4efe2'];
      for (let i = 0; i < 15; i++) { const l = rnd(4, 6.4), h = rnd(4, 12); roll(building(l, h, 5, cols[i % 6]), -52 + i * 7, 0, z - w / 2 - 2.2 * k - 6 - rnd(0, 2), 105); }
      const st = Math.min(th, 3.4); for (let i = 0; i < 11; i++) roll(tree(st * rnd(0.85, 1.1)), -44 + i * 8, 0, z - w / 2 - 1.2 * k, 88);
    }
    if (kind === 'site') {
      L.add(flat(600, 9 * k, '#c08f55', 0.004, 0, 0));
      for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(rnd(2.4, 4.6), rnd(1.6, 3.4), 9), mat(['#b47f4a', '#c9995f', '#a87343'][i % 3], { roughness: 1, flatShading: true })); c.castShadow = c.receiveShadow = true; roll(c, -45 + i * 10, 1, -rnd(11, 22)); }
      for (let i = 0; i < 14; i++) { const s = 0.8 * k; const c = group(at(new THREE.Mesh(new THREE.ConeGeometry(s * 0.24, s, 14), mat('#f2641f')), 0, s / 2), cyl(s * 0.15, s * 0.16, '#fff', 0, s * 0.5, 0, 'y', s * 0.11), box(s * 0.62, s * 0.07, s * 0.62, '#f2641f', 0, s * 0.03, 0, 0.01)); c.children[0].castShadow = true; roll(c, -45 + i * 6.4, 0, -4.6 * k); }
      trees(9, 24, 34);
    }
    if (rail) {
      const g = kind === 'rail' ? 0.76 : 0.8;
      const bed = (z) => { L.add(strip(0.3 * k, 3.4 * k, kind === 'rail' ? '#b9b5ac' : '#a08c74', -0.36 * k, z)); for (const s of [1, -1]) L.add(strip(0.15 * k, 0.08 * k, '#8d959c', -0.075 * k, z + s * g * k)); row(new THREE.BoxGeometry(0.26 * k, 0.1 * k, 2.6 * k), kind === 'rail' ? '#dedbd3' : '#6b4b33', 0.62 * k, -0.18 * k, z, 100); };
      bed(0); if (kind === 'rail') bed(-4.6 * k);
      if (kind === 'rail') for (let i = 0; i < 5; i++) { const h = 7.6 * k; roll(group(box(0.28 * k, h, 0.28 * k, '#c3c9ce', 0, h / 2, 0, 0.02), box(0.14 * k, 0.14 * k, 8 * k, '#c3c9ce', 0, h * 0.88, 3.4 * k, 0.01)), -44 + i * 18, gy, -7.4 * k); }
      trees(26, 7, 26, true);
      for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(rnd(9, 15), rnd(6, 11), 7), mat('#7fb27c', { roughness: 1 })); roll(m, -70 + i * 26, 2.4, -rnd(44, 56), 156, 0.3); }
    }
    if (kind === 'runway' || kind === 'heliport') {
      if (kind === 'runway') { L.add(flat(600, 60 * k, '#7c838b', 0), flat(600, 1.2 * k, '#fff', 0.006, 0, 27 * k), flat(600, 1.2 * k, '#fff', 0.006, 0, -27 * k)); row(new THREE.BoxGeometry(22 * k, 0.01, 1.1 * k), '#ffffff', 42 * k, 0.004, 0); }
      else { const c = cyl(8.4 * k, 0.06, '#8b929a', 0, 0, 0, 'y', 8.4 * k, 64), r = new THREE.Mesh(new THREE.RingGeometry(6.6 * k, 7.1 * k, 64), mat('#ffd21f', { roughness: 1 })); r.rotation.x = -Math.PI / 2; r.position.y = 0.036; r.receiveShadow = true; const pad = group(c, r, box(0.8 * k, 0.012, 5 * k, '#fff', -1.6 * k, 0.034, 0, 0.001), box(0.8 * k, 0.012, 5 * k, '#fff', 1.6 * k, 0.034, 0, 0.001), box(3 * k, 0.012, 0.8 * k, '#fff', 0, 0.034, 0, 0.001)); pad.position.x = 0; roll(pad, 0, 0, 0, 100); const h = group(building(13, 5.5, 5, '#f4efe2'), box(1.7, 0.5, 0.1, '#e23a2e', 0, 4.6, 2.55, 0.02), box(0.5, 1.7, 0.1, '#e23a2e', 0, 4.6, 2.55, 0.02)); roll(h, -4, 0, -17, 100); }
      trees(20, kind === 'runway' ? 8 : 15, 34, true);
      if (kind === 'runway') roll(group(cyl(0.55, 4.2, '#f4f4ef', 0, 2.1, 0), cyl(0.8, 0.9, '#2f5468', 0, 4.6, 0, 'y', 1.05), cyl(1.1, 0.15, '#e23a2e', 0, 5.1, 0)), 8, 0, -12), roll(building(17, 2.2, 3, '#e6edf1'), -4, 0, -13);
      for (let i = 0; i < 7; i++) roll(cloud(rnd(0.7, 1.3), 0.9), -45 + i * 13, rnd(12, 22), i % 3 === 0 ? 7 : -rnd(8, 18), 90, 0.999);
    }
    if (kind === 'sea') {
      const foam = new THREE.BoxGeometry(2.4, 0.02, 0.07); for (let i = 0; i < 70; i++) { const o = new THREE.Mesh(foam, mat(i % 3 ? '#4fb0d6' : '#e9f8fc', { roughness: 1 })); o.scale.x = rnd(0.4, 1.3); roll(o, rnd(-45, 45), 0, i % 2 ? -rnd(1.6, 36) : rnd(1.4, 14)); }
      const wake = mat('#e9f8fc', { roughness: 1 }); for (const s of [1, -1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.02, 0.12), wake); o.position.set(2.7, 0.005, s * 1.15); o.rotation.y = s * 0.12; this.root.add(o); }
      const o = new THREE.Mesh(new THREE.BoxGeometry(7, 0.02, 0.9), wake); o.position.set(-8.4, 0.005, 0); this.root.add(o); this.wake = this.root.children.slice(-3);
      const isl = group(at(new THREE.Mesh(new THREE.ConeGeometry(9, 4.5, 9), mat('#6bb07c', { roughness: 1 })), 0, 1.6), at(new THREE.Mesh(new THREE.ConeGeometry(6, 3, 8), mat('#7fbd85', { roughness: 1 })), 8, 1)); roll(isl, 18, 0, -50, 150, 0.2);
    }
    if (kind === 'pad') {
      const c = '#cfd3d4'; L.add(flat(26, 26, '#c4c8c8', 0.004), box(4.2, 0.22, 3.4, c, 0, 0.1, 0, 0.05));
      const T = '#d9483b', h = 62 * k, x = -7.5 * k * 1.25; for (const a of [1, -1]) for (const b of [1, -1]) L.add(box(0.12, h, 0.12, T, x + a * 0.45, h / 2, -0.2 + b * 0.45, 0.01));
      for (let y = 0; y < h; y += 0.85) { for (const [dx, dz, l, w] of [[0, 0.45, 1, 0.07], [0, -0.45, 1, 0.07], [0.45, 0, 0.07, 1], [-0.45, 0, 0.07, 1]]) L.add(box(l, 0.07, w, Math.round(y / 0.85) % 2 ? '#f6f4ee' : T, x + dx, y + 0.1, -0.2 + dz, 0.01)); const b = box(0.05, 1.2, 0.05, T, x, y + 0.5, 0.25, 0.01); b.rotation.z = 0.8; L.add(b); }
      this.arms = [0.42, 0.72].map(f => { const p = at(group(box(1.0, 0.13, 0.2, '#f6f4ee', 0.5, 0, 0, 0.02)), x + 0.4, h * f, -0.2); L.add(p); return p; });
      for (const s of [-1, 1]) L.add(cyl(0.07, h * 1.1, '#e9ecee', s * 9, h * 0.55, -7, 'y', 0.03));
      L.add(flat(600, 200, '#2b8fc4', 0.01, 0, -124)); L.add(at(building(9, 5, 5, '#eef2f4'), 15, 2.5, -13)); trees(12, 11, 21);
    }
  }
  tick(d, model, k, dt) {
    for (const m of this.moving) { const p = m.o.position; p.x -= d * m.f; if (p.x < -m.span / 2) p.x += m.span; else if (p.x > m.span / 2) p.x -= m.span; }
    for (const s of this.steps) s.o.position.x = (((s.o.position.x - d) % s.gap) - s.gap) % s.gap;
    const drop = (model?.alt || 0) * k;
    this.land.position.y = -drop; this.air.position.y = -drop * 0.55;
    const sp = model?.space || 0; this.air.visible = sp < 0.75; this.land.visible = sp < 0.75;
    if (this.arms) this.arms.forEach(a => (a.rotation.y += ((drop > 0.01 || this.go ? 1.5 : 0) - a.rotation.y) * Math.min(1, dt * 3)));
    if (this.wake) for (const w of this.wake) w.scale.x += ((d > 0.0005 ? 1 : 0.001) - w.scale.x) * Math.min(1, dt * 2);
  }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); o.userData.own?.forEach(m => { m.map.dispose(); m.dispose(); }); }); }
}
