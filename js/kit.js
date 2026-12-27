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
export const lens = color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.15 });
export const beacon = (l, h, w, color, x, y, z) => glowing(box(l, h, w, lens(color), x, y, z, Math.min(h, w, l) * 0.35), Math.max(h, w), color);
/** lens() で作った形に ひかりを つける */
export function glowing(o, size, color, x = 0, y = 0, z = 0) {
  const m = o.material;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: (glow ??= glowMap()), color, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.setScalar(size * 2.4); halo.position.set(x, y, z); halo.raycast = () => {};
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

/** 折れ線 [[x,値],...] を、角だけ少し丸めて読む */
export function curve(pts, r = 0.05) {
  const lin = x => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return p + ((q - p) * (x - a)) / (b - a); }
    return pts[pts.length - 1][1];
  };
  return x => { let s = 0; for (let i = -4; i <= 4; i++) s += lin(x + (i * r) / 4); return s / 9; };
}

/** 乗用車のような、丸みのある車体。横・上から見た絵(単位はメートル)をそのまま貼る。
 *  top/bot/half(x): 屋根の高さ・底の高さ・はばの半分、lean: 上がどれだけ内側へ すぼむか
 *  side(g): 左右の面の絵(x,y)、over(g): 上の面の絵(x,z)、open: うしろを あけておく */
export function shell(x0, x1, { top, bot, half, rt = 0.12, rb = 0.06, lean = 0 }, color, { side, over, open } = {}) {
  const section = x => {
    const t = top(x), b = bot(x), H = t - b, p = Math.min(rt, H * 0.45), q = Math.min(rb, H * 0.45), hw = half(x), h = [];
    const put = (y, z) => h.push([y, z - (lean * Math.max(0, y - b)) / H]);
    put(b, 0);
    for (let i = 0; i <= 4; i++) { const a = (i / 4) * Math.PI / 2; put(b + q - Math.cos(a) * q, hw - q + Math.sin(a) * q); }
    for (let i = 1; i < 6; i++) put(b + q + ((H - p - q) * i) / 6, hw);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; put(t - p + Math.sin(a) * p, hw - p + Math.cos(a) * p); }
    h.push([t, 0]);
    return [...h, ...h.slice(0, -1).reverse().map(([y, z]) => [y, -z])];
  };
  const N = 110, L = x1 - x0, S = Math.min(300, 2048 / L), rows = Array.from({ length: N + 1 }, (_, i) => x0 + (L * (1 - Math.cos((Math.PI * i) / N))) / 2);
  const sec = rows.map(section), C = sec[0].length, mid = (C - 1) / 2, cut = mid - 5; // cut: 横の面と上の面の さかいめ
  const ymax = Math.max(...sec.flat().map(p => p[0])) + 0.02, zmax = Math.max(...sec.flat().map(p => p[1])) + 0.02;
  const W = Math.ceil(L * S), h1 = Math.ceil(ymax * S), h2 = Math.ceil(zmax * 2 * S), HH = h1 * 2 + h2;
  const cv = Object.assign(document.createElement('canvas'), { width: W, height: HH }), c = cv.getContext('2d');
  c.fillStyle = color; c.fillRect(0, 0, W, HH);
  const pen = (y0, y1, zero, dir, up = 1) => {
    const X = x => (dir > 0 ? x - x0 : x1 - x) * S, Y = y => zero - y * S * up;
    const path = p => { c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); };
    return {
      X, Y, clip: f => { c.save(); c.beginPath(); c.rect(0, y0, W, y1 - y0); c.clip(); f(); c.restore(); },
      poly(p, col, r = 0) { path(p); c.closePath(); c.fillStyle = c.strokeStyle = col; c.fill(); if (r) { c.lineJoin = 'round'; c.lineWidth = r * 2 * S; c.stroke(); } },
      rect(a, b, d, e, col, r = 0) { this.poly([[a + r, b + r], [d - r, b + r], [d - r, e - r], [a + r, e - r]], col, r); },
      line(p, col = '#8d9499', w = 0.012) { path(p); c.strokeStyle = col; c.lineWidth = w * S; c.lineJoin = 'round'; c.stroke(); },
      dot(x, y, r, col) { c.beginPath(); c.arc(X(x), Y(y), r * S, 0, 7); c.fillStyle = col; c.fill(); },
      text(t, x, y, h, col, rot = 0) { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${h * S}px "Hiragino Sans", "Noto Sans CJK JP", sans-serif`; c.save(); c.translate(X(x), Y(y)); c.rotate(rot); c.fillText(t, 0, 0); c.restore(); },
      /** タイヤの まわりの くぼみ */
      arch(x, y, r) { this.dot(x, y, r, '#17181b'); this.rect(x - r, 0, x + r, y, '#17181b'); },
    };
  };
  const R = pen(0, h1, h1, 1), T = pen(h1, h1 + h2, h1 + h2 / 2, 1, -1), Q = pen(h1 + h2, HH, HH, -1);
  if (side) { R.clip(() => side(R, 1)); Q.clip(() => side(Q, -1)); }
  if (over) T.clip(() => over(T));
  // 面のつながりは1まいの網で計算し、絵は3つの面に分けて貼る
  const base = new THREE.BufferGeometry(), P = [], I = [];
  sec.forEach((s, i) => s.forEach(([y, z]) => P.push(rows[i], y, z)));
  for (let i = 0; i < N; i++) for (let j = 0; j < C - 1; j++) { const a = i * C + j, b = a + C; I.push(a, b, a + 1, b, b + 1, a + 1); }
  base.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); base.setIndex(I); base.computeVertexNormals();
  const n0 = base.attributes.normal, pos = [], nor = [], uv = [], idx = [];
  const vert = (x, y, z, n, g, b) => { pos.push(x, y, z); nor.push(...n); uv.push(g.X(x) / W, 1 - g.Y(b) / HH); return pos.length / 3 - 1; };
  for (const [g, a, b, f] of [[R, 0, cut, (y) => y], [T, cut, C - 1 - cut, (y, z) => z], [Q, C - 1 - cut, C - 1, (y) => y]]) {
    const s0 = pos.length / 3, w = b - a + 1;
    for (let i = 0; i <= N; i++) for (let j = a; j <= b; j++) { const [y, z] = sec[i][j], k = i * C + j; vert(rows[i], y, z, [n0.getX(k), n0.getY(k), n0.getZ(k)], g, f(y, z)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < w - 1; j++) { const p = s0 + i * w + j, q = p + w; idx.push(p, q, p + 1, q, q + 1, p + 1); }
  }
  for (const [i, n] of [[0, -1], [N, 1]]) {
    if (open && !i) continue;
    const s = sec[i], x = rows[i], o = vert(x, (s[0][0] + s[mid][0]) / 2, 0, [n, 0, 0], R, (s[0][0] + s[mid][0]) / 2), f = s.map(([y, z]) => vert(x, y, z, [n, 0, 0], R, y));
    for (let j = 0; j < C - 1; j++) n > 0 ? idx.push(o, f[j + 1], f[j]) : idx.push(o, f[j], f[j + 1]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const o = mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.28, side: open ? THREE.DoubleSide : THREE.FrontSide }));
  /** x の所の断面にぴったり合う板(y0 より上)。原点は上のはし */
  o.panel = (x, y0, t, col) => {
    const s = section(x), y1 = top(x), p = s.filter(([y]) => y > y0).map(([y, z]) => [z, y - y1]), e = Math.max(...p.map(q => q[0]));
    const b = slab([[e, y0 - y1], ...p, [-e, y0 - y1]], t, col, 0, 0.01); b.rotation.y = Math.PI / 2; return b;
  };
  return o;
}

/** 左右の面に同じ文字を入れる */
export const sides = (text, l, h, fg, x, y, z, bg = null) => group(...[1, -1].map(s => sign(text, l, h, fg, bg, x, y, s * z, s > 0 ? 0 : Math.PI)));
/** ナンバープレート。dir=1 前 / -1 うしろ */
export const plate = (text, x, y, dir = 1, green) => { const [f, b] = green ? ['#fff', '#1d7a45'] : ['#1e6b3c', '#f7f7f2']; return group(box(0.03, 0.2, 0.4, b, x, y, 0, 0.01), sign(text, 0.37, 0.17, f, b, x + dir * 0.017, y, 0, (dir * Math.PI) / 2)); };

let slats;
/** 荷物室の 銀色のシャッター(s: どちらがわの面か) */
export function shutter(l, h, x, y, z, s) {
  if (!slats) {
    const cv = Object.assign(document.createElement('canvas'), { width: 8, height: 256 }), c = cv.getContext('2d');
    for (let i = 0; i < 14; i++) { const y0 = (i * 256) / 14, g = c.createLinearGradient(0, y0, 0, y0 + 256 / 14); g.addColorStop(0, '#8f989f'); g.addColorStop(0.18, '#e6eaed'); g.addColorStop(0.8, '#cdd3d8'); g.addColorStop(1, '#a4adb3'); c.fillStyle = g; c.fillRect(0, y0, 8, 20); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; slats = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.3 });
  }
  const p = new THREE.Mesh(new THREE.PlaneGeometry(l - 0.06, h - 0.06), slats); p.position.set(x, y, s * (z + 0.022)); if (s < 0) p.rotation.y = Math.PI; p.receiveShadow = true;
  return group(box(l, h, 0.04, '#aab2b8', x, y, s * z, 0.015), p, box(l * 0.5, 0.035, 0.03, DARK, x, y - h / 2 + 0.09, s * (z + 0.03), 0.01));
}

/** 日本のトラックに多い、エンジンの上に座る形の運転席。f は前面の位置 */
export function cabin(m, color, f, { l = 2, b = 0.5, h = 2.8, w = 2.45, doors = 1, bumper = '#e4e7ea', axle, r = 0.6, ay = 0.5, no, green, trim = STEEL }) {
  const back = f - l, belt = b + (h - b) * 0.44, wt = Math.min(h - 0.22, belt + 0.98), z = w / 2, k = (h - b) / 2.3;
  m.add(slab([[back, b], [f - 0.03, b], [f, b + 0.2], [f, belt], [f - 0.2, wt + 0.06], [f - 0.3 - (h - wt) * 0.45, h], [back, h]], w, color, 0, 0.12));
  // フロントガラスと その下の 黒い ワイパーまわり
  const at = y => f - (0.2 * (y - belt)) / (wt + 0.06 - belt);
  m.add(bar(at(belt + 0.1) + 0.005, belt + 0.1, at(wt - 0.03) + 0.005, wt - 0.03, 0.03, w - 0.34, GLASS), bar(at(belt + 0.03) + 0.004, belt + 0.03, at(belt + 0.09) + 0.004, belt + 0.09, 0.034, w - 0.34, DARK));
  for (const s of [1, -1]) { const p = box(0.02, 0.025, 0.72 * k, '#17181b', at(belt + 0.2) + 0.03, belt + 0.2, s * 0.4, 0.008); p.rotation.x = 0.16; m.add(p); }
  // 前面: 黒いグリル、バンパー、ライト
  m.add(box(0.05, 0.34 * k, w * 0.56, DARK, f + 0.005, belt - 0.3 * k, 0, 0.02), ...[0.09, -0.02, -0.13].map(d => box(0.03, 0.03, w * 0.52, trim, f + 0.03, belt - 0.3 * k + d * k, 0, 0.01)));
  m.add(box(0.2, 0.36 * k, w + 0.01, bumper, f - 0.03, b + 0.1, 0, 0.07), box(0.05, 0.1, w * 0.42, DARK, f + 0.06, b + 0.05, 0, 0.02));
  if (no) m.add(plate(no, f + 0.09, b + 0.13, 1, green));
  for (const s of [1, -1]) {
    m.add(box(0.06, 0.23 * k, 0.5 * k, '#22252b', f + 0.055, b + 0.13, s * (z - 0.34 * k), 0.03), box(0.05, 0.17 * k, 0.3 * k, LAMP, f + 0.075, b + 0.13, s * (z - 0.4 * k), 0.03), box(0.05, 0.17 * k, 0.1 * k, '#ff9a1f', f + 0.075, b + 0.13, s * (z - 0.17 * k), 0.02));
    const x1 = f - 1.22 * Math.min(1, k + 0.1), g = 0.012;
    m.add(slab([[x1, belt + 0.02], [f - 0.3, belt - 0.05], [f - 0.44, wt - 0.02], [x1, wt - 0.02]], 0.04, GLASS, s * z, 0.01));
    m.add(box(g, h - b - 0.35, 0.02, '#2c2a30', x1 - 0.1, (h + b) / 2, s * z, 0.004), box(0.17, 0.045, 0.05, DARK, x1 + 0.08, belt - 0.14, s * (z + 0.012), 0.012));
    if (doors > 1) { const x2 = back + 0.16; m.add(box(x1 - 0.22 - x2, wt - belt - 0.04, 0.04, GLASS, (x1 - 0.22 + x2) / 2, (belt + wt) / 2, s * z, 0.015), box(g, h - b - 0.35, 0.02, '#2c2a30', back + 0.06, (h + b) / 2, s * z, 0.004), box(0.17, 0.045, 0.05, DARK, x2 + 0.1, belt - 0.14, s * (z + 0.012), 0.012)); }
    if (axle != null) m.add(arch(axle, ay, r, b + 0.02, s * z));
    // ミラー: 上下2本の うでで ドアの前に つく
    m.add(box(0.09, 0.46 * k, 0.2, DARK, f - 0.3, belt + 0.55 * k, s * (z + 0.24), 0.035), ...[0.7, 0.4].map(d => box(0.035, 0.035, 0.28, DARK, f - 0.3, belt + d * k, s * (z + 0.08), 0.01)));
  }
}
