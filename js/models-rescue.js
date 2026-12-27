// 消防・救急・警察の車。大きさと形は 日本で使われている車の代表的な寸法に合わせている。
import * as THREE from 'three';
import { mat, GLASS, STEEL, DARK, LAMP, TAIL, TYRE, mesh, box, cyl, ball, slab, bar, arch, group, at, sign, sides, plate, shutter, shell, curve, cabin, lens, glowing, beacon, clamp, lerp, phase, Model } from './kit.js';

const R = '#d8161f', SILVER = '#d3d9de', PALE = '#eef1f3', NAME = 'のりもの消防署';
const GOLD = mat('#e9b32a', { metalness: 0.6, roughness: 0.3 });
const blink = (a, time, i, sp = 9) => (a > 0.01 ? Math.max(0, Math.sin(time * sp + (i % 2) * Math.PI)) : 0);
/** 2点の間に のび縮みする 油圧シリンダー(同じ親の中) */
function piston(r) {
  const g = group(cyl(r, 1, '#4a4f58', 0, 0, 0, 'x'), cyl(r * 0.6, 1, STEEL, 0, 0, 0, 'x')); g.children.forEach(o => o.geometry.translate(0.5, 0, 0));
  g.link = (ax, ay, bx, by, z, tube) => { const L = Math.hypot(bx - ax, by - ay); g.position.set(ax, ay, z); g.rotation.z = Math.atan2(by - ay, bx - ax); g.children[0].scale.x = Math.min(tube, L); g.children[1].scale.x = L; };
  return g;
}
/** はしご1段ぶん。side: 横の骨組み */
function ladder(L, w, h, color, web) {
  const g = group(), n = Math.round(L / 0.82), d = L / n;
  for (const s of [1, -1]) {
    g.add(box(L, 0.1, 0.07, color, L / 2, 0, s * w / 2, 0.015), box(L, 0.06, 0.05, color, L / 2, h, s * w / 2, 0.012));
    for (const x of [0.025, L - 0.025]) g.add(box(0.05, h, 0.05, color, x, h / 2, s * w / 2, 0.01));
    for (let k = 0; k < n; k++) web.add(bar(k * d + 0.05, 0.02, (k + 0.5) * d, h - 0.01, 0.035, 0.035, color, s * w / 2), bar((k + 0.5) * d, h - 0.01, (k + 1) * d - 0.05, 0.02, 0.035, 0.035, color, s * w / 2));
  }
  for (let x = 0.2; x < L; x += 0.38) web.add(cyl(0.022, w, '#b4bcc3', x, 0, 0, 'z', 0.022, 8));
  g.add(web); return g;
}

// 30メートル級 はしご車: 長さ10.3 はば2.49 高さ3.3
export function fire() {
  const m = new Model(), F = 4.55;
  cabin(m, R, F, { l: 2.55, b: 0.5, h: 2.38, w: 2.46, doors: 2, bumper: PALE, axle: 3.25, r: 0.62, ay: 0.52, no: '・1 19' });
  m.add(cyl(0.11, 0.05, GOLD, F + 0.05, 1.24, 0, 'x'), box(9.2, 0.3, 0.95, DARK, -0.3, 0.72, 0));
  m.add(box(7.05, 0.72, 2.44, R, -1.6, 1.12, 0, 0.05), box(7.0, 0.05, 2.3, '#c3c9ce', -1.6, 1.49, 0, 0.01), box(7.07, 0.07, 2.462, '#f4f4f0', -1.6, 0.87, 0, 0.01));
  for (const s of [1, -1]) {
    for (const [x, l] of [[0.65, 1.1], [-0.55, 1.1]]) m.add(shutter(l, 0.5, x, 1.2, 1.215, s));
    m.add(shutter(0.75, 0.5, -3.35, 1.2, 1.215, s), arch(-2.2, 0.52, 0.62, 0.78, s * 1.222), box(0.07, 0.22, 0.34, TAIL, -5.13, 1.12, s * 1.0, 0.02), box(0.07, 0.12, 0.34, '#ff9a1f', -5.13, 1.31, s * 1.0, 0.02));
    m.add(box(6.95, 0.04, 0.04, STEEL, -1.6, 1.68, s * 1.17, 0.012), ...[1.8, 0.1, -1.6, -3.3, -5.0].map(x => box(0.035, 0.2, 0.035, STEEL, x, 1.59, s * 1.17, 0.01)));
  }
  m.add(sides(NAME, 0.82, 0.15, '#fff', F - 0.6, 1.19, 1.236), sides('はしご', 0.5, 0.2, '#fff', -4.72, 1.22, 1.226));
  m.add(box(0.08, 0.22, 2.44, '#f4f4f0', -5.12, 0.72, 0, 0.02), plate('・1 19', -5.17, 0.72, -1));
  m.axle(3.25, 0.5, 0.3, 1.11); m.axle(-2.2, 0.5, 0.54, 0.99);
  const lights = [1, -1].map(s => m.add(beacon(0.34, 0.2, 0.52, '#ff1d14', 3.75, 2.47, s * 0.86)));
  lights.push(...[1, -1].map(s => m.add(beacon(0.06, 0.1, 0.2, '#ff1d14', F + 0.03, 1.24, s * 0.5))));
  // 車体を ささえる 4本の足
  const legs = [];
  for (const x of [1.55, -4.15]) for (const s of [1, -1]) {
    const beam = group(box(0.26, 0.24, 1.2, SILVER, x, 0.98, s * 0.6, 0.02), box(0.32, 0.6, 0.1, PALE, x, 1.02, s * 1.2, 0.02), box(0.33, 0.12, 0.105, R, x, 0.86, s * 1.2, 0.02)), foot = group(cyl(0.075, 0.62, STEEL, 0, 0.1, 0), cyl(0.2, 0.06, DARK, 0, -0.24, 0));
    m.add(beam, foot); legs.push({ beam, foot, s, x });
  }
  // まわる台・操作席・はしご(5段)
  const turn = m.add(at(group(cyl(0.88, 0.2, SILVER, 0, 0.1, 0, 'y', 0.88, 48), cyl(0.7, 0.14, '#9aa3aa', 0, 0.26, 0)), -3.2, 1.51));
  for (const s of [1, -1]) turn.add(slab([[-0.85, 0.96], [-0.7, 0.25], [0.65, 0.25], [0.35, 0.62], [-0.4, 1.18], [-0.75, 1.2]], 0.12, R, s * 0.66, 0.02));
  turn.add(cyl(0.09, 1.5, STEEL, -0.62, 1.02, 0, 'z'), box(0.5, 0.12, 0.42, DARK, -0.05, 0.52, 0.98, 0.04), box(0.1, 0.5, 0.42, DARK, -0.3, 0.78, 0.98, 0.04), box(0.2, 0.55, 0.4, SILVER, 0.42, 0.62, 0.98, 0.04), box(0.6, 0.08, 0.5, SILVER, 0.05, 0.3, 0.95, 0.02));
  const boom = at(group(), -0.62, 1.02); turn.add(boom);
  const L = 8.0, secs = [], inner = []; let parent = boom;
  for (let i = 0; i < 5; i++) {
    const web = group(), g = at(ladder(L - i * 0.06, 1.04 - i * 0.15, 0.42 - i * 0.045, i % 2 ? '#dde2e6' : '#f5f7f8', web), i ? 0.03 : -0.25, i ? 0.025 : 0.06);
    if (i) inner.push(web); parent.add(g); secs.push(g); parent = g;
  }
  const rams = [1, -1].map(s => { const p = piston(0.1); turn.add(p); return { p, s }; });
  // バスケット。しまうと 運転席の前に くる
  const basket = at(group(box(0.95, 0.07, 1.5, SILVER, 0.55, -0.02, 0, 0.02)), L - 0.24, 0);
  for (const y of [0.36, 0.72]) basket.add(box(0.05, 0.045, 1.5, STEEL, 1.0, y, 0, 0.015), box(0.05, 0.045, 1.5, STEEL, 0.1, y, 0, 0.015), ...[1, -1].map(s => box(0.95, 0.045, 0.05, STEEL, 0.55, y, s * 0.73, 0.015)));
  for (const x of [0.1, 1.0]) for (const z of [-0.73, 0.73]) basket.add(box(0.05, 0.74, 0.05, STEEL, x, 0.36, z, 0.015));
  basket.add(box(0.03, 0.4, 1.4, R, 1.01, 0.2, 0, 0.01), sign('はしご', 0.7, 0.24, '#fff', null, 1.028, 0.2, 0, Math.PI / 2), ...[1, -1].map(s => box(0.84, 0.3, 0.03, R, 0.55, 0.17, s * 0.735, 0.01)), cyl(0.07, 0.12, DARK, 0.85, 0.78, 0.35), cyl(0.05, 0.36, STEEL, 0.98, 0.86, 0.35, 'x', 0.035));
  parent.add(basket);
  m.part('はしご', '5だんに かさなって いて、30メートルまで のびるよ。', 3.6, 0.45, 0.56, boom);
  m.part('バスケット', 'しょうぼうしさんが のる かご。ここから みずも だせるよ。', 1.0, 0.6, 0.5, basket);
  m.part('あし', 'はしごを のばすとき、くるまが たおれないように ふんばる あし。', 1.55, 1.05, 1.3);
  m.part('そうさせき', 'ここに すわって、はしごを うごかすよ。', 0.05, 0.75, 1.2, turn);
  m.update = ({ act: a, time }) => {
    const p = phase(a, 0, 0.25), q = phase(a, 0.2, 0.6) * 1.2, e = phase(a, 0.5, 1) * 5.5;
    for (const { beam, foot, s, x } of legs) { beam.position.z = s * p * 0.95; foot.position.set(x, 0.72 - p * 0.45, s * (1.2 + p * 0.95)); }
    boom.rotation.z = q; turn.rotation.y = phase(a, 0.3, 0.75) * 0.55;
    const c = Math.cos(q), z = Math.sin(q); for (const { p: r, s } of rams) r.link(0.5, 0.42, -0.62 + 1.9 * c, 1.02 + 1.9 * z, s * 0.42, 0.95);
    secs.forEach((g, i) => { if (i) g.position.x = 0.03 + e; }); inner.forEach(g => (g.visible = e > 0.05));
    basket.rotation.z = -q; lights.forEach((l, i) => l.lit(blink(a, time, i)));
  };
  return m;
}

// ポンプ車(CD-I型くらい): 長さ6.6 はば2.29 高さ2.8
export function pump() {
  const m = new Model(), F = 3.3, Z = 1.14;
  cabin(m, R, F, { l: 2.75, b: 0.45, h: 2.5, w: 2.28, doors: 2, bumper: PALE, axle: 2.12, r: 0.53, ay: 0.44, no: '・1 19' });
  m.add(cyl(0.1, 0.05, GOLD, F + 0.05, 1.27, 0, 'x'), box(6.2, 0.26, 0.85, DARK, 0, 0.62, 0));
  // ポンプの操作パネル
  m.add(box(0.95, 1.55, 2.2, '#aeb6bc', 0.02, 1.3, 0, 0.03), box(0.99, 0.12, 2.26, R, 0.02, 2.1, 0, 0.03));
  for (const s of [1, -1]) {
    const z = s * 1.1;
    m.add(box(0.85, 0.48, 0.03, '#5a626a', 0.02, 1.78, z, 0.01));
    for (const x of [-0.24, 0.02, 0.28]) m.add(cyl(0.105, 0.05, STEEL, x, 1.83, z + s * 0.01, 'z'), cyl(0.085, 0.056, '#fff', x, 1.83, z + s * 0.01, 'z'), box(0.012, 0.07, 0.01, R, x, 1.85, z + s * 0.04, 0.002));
    for (const x of [-0.27, -0.09, 0.09, 0.27]) m.add(cyl(0.035, 0.06, x > 0 ? '#e8b51e' : R, x + 0.02, 1.63, z + s * 0.02, 'z'));
    // 水の出口と すいこみ口
    for (const x of [-0.26, 0.3]) m.add(cyl(0.085, 0.2, STEEL, x, 0.78, z + s * 0.02, 'z'), cyl(0.1, 0.05, R, x, 0.78, z + s * 0.12, 'z'));
    // ぐるぐるまきの すいこみホース
    for (const [q, d] of [[0.3, 0.05], [0.18, 0.05]]) { const t = mesh(new THREE.TorusGeometry(q, 0.06, 12, 40), TYRE, 0.02, 1.22, z + s * d); m.add(t); }
    // 荷物室
    for (const x of [-1.0, -2.45]) m.add(shutter(1.3, 0.95, x, 1.55, Z - 0.015, s));
    m.add(arch(-1.62, 0.44, 0.53, 0.72, s * Z), box(0.06, 0.2, 0.26, TAIL, -3.29, 1.0, s * 0.96, 0.02), box(0.06, 0.11, 0.26, '#ff9a1f', -3.29, 1.17, s * 0.96, 0.02));
  }
  m.add(box(2.85, 1.42, 2.26, R, -1.85, 1.42, 0, 0.05), box(2.87, 0.06, 2.272, '#f4f4f0', -1.85, 0.93, 0, 0.01), box(2.75, 0.05, 2.1, '#c3c9ce', -1.85, 2.15, 0, 0.01));
  for (const s of [1, -1]) m.add(box(2.7, 0.045, 0.045, STEEL, -1.85, 2.32, s * 1.08, 0.015), ...[-0.55, -1.85, -3.15].map(x => box(0.04, 0.2, 0.04, STEEL, x, 2.23, s * 1.08, 0.01)));
  // うしろ: ステップと とびら
  m.add(box(0.03, 1.0, 1.3, SILVER, -3.285, 1.5, 0, 0.01), box(0.05, 0.05, 0.5, DARK, -3.31, 1.12, 0, 0.01), box(0.22, 0.16, 2.2, PALE, -3.2, 0.58, 0, 0.03), plate('・1 19', -3.33, 0.6, -1));
  // 三連はしご(やねの みぎがわ)
  for (const y of [2.36, 2.48]) for (const z of [0.4, 0.78]) m.add(box(3.5, 0.07, 0.05, SILVER, -1.62, y, z, 0.01));
  for (let i = 0; i < 9; i++) m.add(cyl(0.02, 0.38, STEEL, -3.2 + i * 0.39, 2.42, 0.59, 'z', 0.02, 8));
  for (const x of [-0.6, -2.7]) m.add(box(0.08, 0.2, 0.6, DARK, x, 2.24, 0.59, 0.02));
  m.add(sides(NAME, 0.8, 0.15, '#fff', F - 0.6, 1.2, 1.146));
  m.axle(2.12, 0.42, 0.26, 1.04); m.axle(-1.62, 0.42, 0.46, 0.94);
  const lights = [1, -1].map(s => m.add(beacon(0.36, 0.2, 0.72, '#ff1d14', 2.35, 2.63, s * 0.5)));
  m.add(box(0.36, 0.2, 0.28, PALE, 2.35, 2.62, 0, 0.04), box(0.42, 0.05, 1.74, DARK, 2.35, 2.52, 0, 0.02));
  lights.push(...[1, -1].map(s => m.add(beacon(0.06, 0.1, 0.18, '#ff1d14', F + 0.03, 1.27, s * 0.46))), ...[1, -1].map(s => m.add(beacon(0.16, 0.18, 0.16, '#ff1d14', -3.12, 2.24, s * 0.85))));
  // 放水銃と 水
  const gun = m.add(at(group(cyl(0.14, 0.2, DARK, 0, 0.04, 0), cyl(0.09, 0.24, STEEL, 0, 0.2, 0)), -0.1, 2.2, -0.3)), pipe = at(group(cyl(0.065, 0.75, R, 0.34, 0, 0, 'x', 0.05), cyl(0.06, 0.16, STEEL, 0.76, 0, 0, 'x', 0.075), ball(0.1, STEEL, 0, 0, 0)), 0, 0.36); gun.add(pipe);
  const N = 260, water = m.add(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat('#c4e8fa', { roughness: 0.15, emissive: '#7cc4ec', emissiveIntensity: 0.35 }), N)), M = new THREE.Matrix4(); water.frustumCulled = false; water.castShadow = true;
  m.part('ポンプ', 'みずを すいあげて、いきおいよく おくりだす きかい。メーターで みはるよ。', 0.02, 1.83, 1.16);
  m.part('すいこみホース', 'ぼうかすいそうや かわの みずを すう、ふとくて かたい ホース。', -0.28, 1.22, 1.24);
  m.part('ほうすいじゅう', 'とおくまで みずを とばす、おおきな みずでっぽう。', 0.5, 0.05, 0.08, pipe);
  m.part('はしご', '3つに かさなって いて、ひとが もって たてかけるよ。', -2.6, 2.5, 0.8);
  m.update = ({ act: a, time }) => {
    const up = phase(a, 0, 0.35) * 0.72, on = clamp((a - 0.35) / 0.65); pipe.rotation.z = up; lights.forEach((l, i) => l.lit(blink(a, time, i)));
    water.visible = on > 0; if (!water.visible) return;
    const V = 11.5, vx = V * Math.cos(up), vy = V * Math.sin(up), x0 = -0.1 + 0.84 * Math.cos(up), y0 = 2.56 + 0.84 * Math.sin(up), T = (vy + Math.sqrt(vy * vy + 2 * 9.8 * y0)) / 9.8;
    for (let i = 0; i < N; i++) {
      const f = (i / N + time * 0.55) % 1, t = f * T, j = Math.sin(i * 12.9898) * 43758.5453, w = (j - Math.floor(j) - 0.5) * f, u = Math.cos(i * 7.7) * f, r = f < on ? 0.05 + f * 0.09 * (0.6 + Math.abs(w)) : 0.0001;
      M.makeScale(r * 1.5, r, r).setPosition(x0 + vx * t + u * 0.5, Math.max(0.05, y0 + vy * t - 4.9 * t * t + w * 0.5), -0.3 + w * 1.5); water.setMatrixAt(i, M);
    }
    water.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// 救助工作車: 長さ7.8 はば2.37 高さ3.3
export function rescue() {
  const m = new Model(), F = 3.8, Z = 1.18;
  cabin(m, R, F, { l: 2.85, b: 0.52, h: 2.75, w: 2.36, doors: 2, bumper: PALE, axle: 2.55, r: 0.6, ay: 0.5, no: '・1 19' });
  m.add(cyl(0.11, 0.05, GOLD, F + 0.05, 1.4, 0, 'x'), box(7.2, 0.3, 0.95, DARK, -0.1, 0.72, 0));
  // 前の ウインチ
  m.add(box(0.2, 0.24, 0.7, '#4a4f58', F + 0.12, 0.42, 0, 0.03), cyl(0.07, 0.5, STEEL, F + 0.2, 0.42, 0, 'z'), box(0.08, 0.12, 0.08, '#f4c21b', F + 0.26, 0.42, 0, 0.02));
  m.add(box(3.75, 2.0, 2.34, R, -1.0, 1.8, 0, 0.06), box(3.77, 0.14, 2.352, '#f4f4f0', -1.0, 0.98, 0, 0.01), box(3.6, 0.05, 2.15, '#c3c9ce', -1.0, 2.81, 0, 0.01), box(1.0, 0.36, 2.34, R, -3.35, 1.0, 0, 0.04), box(0.98, 0.04, 2.2, '#c3c9ce', -3.35, 1.19, 0, 0.01));
  for (const s of [1, -1]) {
    for (const x of [0.22, -1.0, -2.22]) m.add(shutter(1.12, 1.15, x, 1.68, Z - 0.012, s));
    m.add(arch(-1.95, 0.5, 0.6, 0.83, s * (Z - 0.002)), box(0.06, 0.2, 0.3, TAIL, -3.86, 1.0, s * 0.98, 0.02));
  }
  m.add(sides('RESCUE', 1.7, 0.36, '#fff', -1.0, 2.5, 1.176), sides(NAME, 0.84, 0.15, '#fff', F - 0.6, 1.34, 1.186), box(0.14, 0.2, 2.34, '#f4f4f0', -3.78, 0.74, 0, 0.03), plate('・1 19', -3.87, 0.74, -1));
  m.axle(2.55, 0.48, 0.28, 1.07); m.axle(-1.95, 0.48, 0.52, 0.95);
  const lights = [1, -1].map(s => m.add(beacon(0.36, 0.2, 0.75, '#ff1d14', 2.85, 2.89, s * 0.52)));
  m.add(box(0.36, 0.2, 0.28, PALE, 2.85, 2.88, 0, 0.04), box(0.42, 0.05, 1.8, DARK, 2.85, 2.78, 0, 0.02));
  lights.push(...[1, -1].map(s => m.add(beacon(0.06, 0.1, 0.18, '#ff1d14', F + 0.03, 1.4, s * 0.48))));
  // のびる ライト
  const mast = m.add(at(group(cyl(0.16, 0.12, DARK, 0, 0, 0)), 0.35, 2.88, 0.55)), poles = [0.07, 0.05].map(r => { const p = cyl(r, 1, STEEL, 0, 0, 0); p.geometry.translate(0, 0.5, 0); mast.add(p); return p; });
  const glow = new THREE.MeshStandardMaterial({ color: '#fdfbe9', emissive: '#fff1b8', emissiveIntensity: 0.1, roughness: 0.2 }), head = group(box(0.1, 0.12, 1.1, DARK, 0, 0, 0, 0.02)); mast.add(head);
  for (const y of [0.17, -0.17]) for (const z of [-0.36, 0, 0.36]) head.add(box(0.12, 0.28, 0.32, DARK, 0, y, z, 0.03), box(0.03, 0.22, 0.26, glow, 0.062, y, z, 0.02));
  // うしろの クレーン
  const crane = m.add(at(group(cyl(0.32, 0.18, DARK, 0, 0.08, 0), box(0.4, 1.75, 0.44, PALE, 0, 0.98, 0, 0.06)), -3.3, 1.2)), arm = at(group(box(2.7, 0.26, 0.26, PALE, 1.15, 0.06, 0, 0.03), sign('2.9t', 0.5, 0.2, '#333', null, 1.4, 0.06, 0.132)), 0, 1.86); crane.add(arm);
  const tubes = [0.2, 0.15].map((w, i) => { const g = group(box(2.5, w, w, i ? SILVER : '#f4c21b', 1.22, 0.06, 0, 0.02)); arm.add(g); return g; }), tip = group(box(0.2, 0.3, 0.2, DARK, 0, 0, 0, 0.03)); tubes[1].add(at(tip, 2.45, 0.03));
  const rope = cyl(0.015, 1, '#30333a', 0, 0, 0, 'y', 0.015, 8); rope.geometry.translate(0, -0.5, 0); const hook = group(box(0.14, 0.2, 0.12, '#f4c21b', 0, -0.08, 0, 0.03), at(mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 20, 4.4), STEEL), 0, -0.25)), drop = group(rope, hook); tubes[1].add(at(drop, 2.45, -0.1));
  const ram = piston(0.075); crane.add(ram);
  m.part('クレーン', 'おもい くるまや がれきを もちあげて、ひとを たすけるよ。', 1.2, 0.1, 0.16, arm);
  m.part('ライト', 'くらい よるの げんばを、ひるまのように あかるく するよ。', 0.08, 0.1, 0.3, head);
  m.part('どうぐべや', 'てつを きる カッターや ジャッキなど、たくさんの どうぐが はいって いる。', -1.0, 1.7, 1.24);
  m.part('ウインチ', 'ワイヤーを まきとって、うごけない くるまを ひっぱるよ。', F + 0.26, 0.45, 0.25);
  m.update = ({ act: a, time }) => {
    const h = phase(a, 0, 0.35), up = phase(a, 0.2, 0.55) * 0.75, sw = phase(a, 0.4, 0.8) * 2.5, e = phase(a, 0.6, 1);
    poles[0].scale.y = 0.05 + h * 0.75; poles[1].scale.y = 0.08 + h * 1.4; head.position.y = 0.1 + h * 1.6; head.rotation.z = (1 - h) * Math.PI / 2; glow.emissiveIntensity = 0.1 + phase(a, 0.3, 0.4) * 1.8;
    arm.rotation.z = up; crane.rotation.y = sw; ram.link(0.2, 0.75, 1.0 * Math.cos(up), 1.8 + 1.0 * Math.sin(up), 0, 0.6);
    tubes[0].position.x = 0.1 + e * 1.5; tubes[1].position.x = 0.15 + e * 3; drop.rotation.z = -up; drop.visible = a > 0.3; rope.scale.y = 0.05 + e * 1.8; hook.position.y = -rope.scale.y;
    lights.forEach((l, i) => l.lit(blink(a, time, i)));
  };
  return m;
}

// 高規格救急車: 長さ5.65 はば1.9 高さ2.5
export function ambulance() {
  const m = new Model(), W = '#fafaf8', B = '#e0202a', win = '#22343f', X = 2.8;
  const body = m.add(shell(-X, X, {
    top: curve([[-X, 2.33], [-2.6, 2.4], [0.75, 2.42], [1.2, 2.3], [1.5, 2.06], [2.3, 1.27], [2.62, 1.12], [2.76, 0.94], [X, 0.8]], 0.09), bot: curve([[-X, 0.3], [2.4, 0.3], [X, 0.36]]),
    half: curve([[-X, 0.92], [-2.6, 0.945], [2.0, 0.945], [2.45, 0.9], [2.7, 0.8], [X, 0.68]], 0.1), rt: 0.17, lean: 0.07,
  }, W, {
    open: true,
    side: (g, s) => {
      g.poly([[1.98, 1.3], [1.42, 1.88], [1.02, 1.92], [1.02, 1.26]], win, 0.03); g.line([[1.72, 1.27], [1.72, 1.6]], W, 0.035);
      for (const [a, b] of [[-0.42, 0.72], [-2.5, -0.72]]) g.rect(a, 1.3, b, 1.92, win, 0.05);
      g.rect(-X, 1.0, 2.6, 1.16, B); // 赤い帯
      for (const x of [0.88, -0.57]) g.line([[x, 0.42], [x, 2.08]]); g.line([[2.12, 1.24], [2.12, 0.86]]); g.line([[-0.57, 1.22], [-2.7, 1.22]], '#b9bfc3', 0.018);
      g.rect(0.98, 0.9, 1.2, 0.95, '#4b5258', 0.01); if (s < 0) g.rect(0.55, 0.9, 0.77, 0.95, '#4b5258', 0.01);
      g.text('のりもの消防署', 0.17, 0.77, 0.155, '#20262b'); g.text('救急', -2.32, 0.76, 0.26, B);
      g.rect(-X, 0.28, X, 0.4, '#d9dcde'); for (const x of [1.86, -1.3]) g.arch(x, 0.35, 0.42);
    },
    over: g => { g.poly([[2.24, 0.74], [1.52, 0.68], [1.52, -0.68], [2.24, -0.74]], win, 0.04); g.poly([[2.36, 0.7], [2.29, 0.76], [2.29, -0.76], [2.36, -0.7]], '#2b2e34'); },
  }));
  // まえ: グリル・ライト・バンパー
  m.add(box(0.06, 0.2, 0.86, DARK, 2.79, 0.8, 0, 0.03), box(0.04, 0.035, 0.84, STEEL, 2.82, 0.84, 0, 0.012), box(0.04, 0.035, 0.84, STEEL, 2.82, 0.76, 0, 0.012), box(0.16, 0.28, 1.6, W, 2.76, 0.5, 0, 0.07), box(0.04, 0.1, 0.9, DARK, 2.835, 0.43, 0, 0.03), plate('・1 19', 2.85, 0.56, 1));
  for (const s of [1, -1]) {
    const l = box(0.2, 0.22, 0.36, LAMP, 2.67, 0.84, s * 0.6, 0.08); l.rotation.y = s * 0.4; m.add(l, cyl(0.055, 0.05, LAMP, 2.83, 0.46, s * 0.6, 'x'));
    m.add(box(0.13, 0.26, 0.17, W, 1.98, 1.42, s * 1.08, 0.05), box(0.06, 0.06, 0.2, DARK, 1.98, 1.33, s * 0.97, 0.02), box(0.06, 0.52, 0.12, TAIL, -2.8, 1.45, s * 0.85, 0.02));
  }
  m.add(box(0.03, 0.34, 1.76, W, -2.79, 0.62, 0, 0.01), box(0.18, 0.24, 1.84, '#e3e6e8', -2.8, 0.42, 0, 0.05), plate('・1 19', -2.9, 0.44, -1), box(3.4, 0.05, 1.76, '#9fb0b8', -1.1, 0.66, 0, 0.01), box(0.05, 1.6, 1.76, '#dfe6e8', 0.62, 1.44, 0, 0.01), box(1.6, 0.35, 0.4, '#8ab6c9', -0.4, 0.86, -0.66, 0.05), box(1.9, 0.4, 0.22, '#e9eef0', -0.6, 1.95, 0.7, 0.03));
  for (const s of [1, -1]) m.add(box(3.36, 1.5, 0.03, '#f1f4f4', -1.1, 1.43, s * 0.845, 0.01)); // 車内の かべ
  m.axle(1.86, 0.35, 0.22, 0.83); m.axle(-1.3, 0.35, 0.22, 0.83);
  // 屋根の前と うしろの 赤色灯
  const head = [[1.36, 2.2], [1.12, 2.35], [0.72, 2.42], [0.72, 2.56], [1.08, 2.56], [1.4, 2.32]];
  const lights = [1, -1].map(s => m.add(glowing(slab(head, 0.66, lens('#ff1d14'), s * 0.46, 0.03), 0.7, '#ff1d14', 1.1, 2.45, 0))); m.add(slab(head, 0.26, W, 0, 0.03));
  for (const s of [1, -1]) lights.push(m.add(beacon(0.12, 0.13, 0.4, '#ff1d14', -2.62, 2.42, s * 0.6)), m.add(beacon(0.36, 0.09, 0.06, '#ff1d14', -1.5, 2.2, s * 0.89)));
  // うしろの とびら(上にひらく)と ストレッチャー
  const hatch = at(group(body.panel(-X, 0.78, 0.05, W), box(0.03, 0.62, 1.36, GLASS, -0.03, -0.72, 0, 0.02), box(0.02, 0.16, 1.8, B, -0.03, -1.25, 0, 0.004), sign('救急', 0.5, 0.2, B, null, -0.031, -1.45, 0.5, -Math.PI / 2), box(0.04, 0.05, 0.3, DARK, -0.04, -1.45, 0, 0.01)), -X - 0.01, 2.33); m.add(hatch);
  const bed = m.add(at(group(box(1.85, 0.1, 0.56, '#f18a2a', 0, 0.5, 0, 0.04), box(0.36, 0.09, 0.44, '#fff', 0.68, 0.59, 0, 0.04), box(1.1, 0.07, 0.58, '#7cc4de', -0.3, 0.58, 0, 0.03)), -1.6, 0.4));
  const legs = [-0.7, 0.7].map(x => { const g = at(group(...[1, -1].flatMap(s => [cyl(0.025, 1, STEEL, 0, -0.5, s * 0.22), cyl(0.09, 0.05, TYRE, 0, -1, s * 0.22, 'z')])), x, 0.48); bed.add(g); return g; });
  m.part('ストレッチャー', 'けがを した ひとを ねかせたまま はこべる、タイヤつきの ベッド。', 0.2, 0.64, 0.2, bed);
  m.part('あかい ランプ', 'まえにも うしろにも よこにも ついて いて、どこからでも みえるよ。', 1.1, 2.6, 0.42);
  m.part('あかい せん', 'しろい くるまに あかい せん。きゅうきゅうしゃの めじるし。', 0.3, 1.08, 0.96);
  m.part('うしろの とびら', 'おおきく うえに ひらいて、ベッドごと のせられるよ。', -0.06, -0.72, 0.3, hatch);
  m.update = ({ act: a, time }) => {
    hatch.rotation.z = -phase(a, 0, 0.45) * 1.65;
    const p = phase(a, 0.4, 1); bed.position.set(lerp(-1.6, -4.3, p), lerp(0.4, 0.62, p), 0);
    legs.forEach(l => { l.scale.y = lerp(0.2, 1, phase(p, 0.5, 1)); });
    lights.forEach((l, i) => l.lit(blink(a, time, i)));
  };
  return m;
}

// 白黒の セダン型パトカー: 長さ4.9 はば1.8 高さ1.46(ランプをのぞく)
export function police() {
  const m = new Model(), W = '#f6f7f7', K = '#17181c', win = '#1b2a35', X = 2.45;
  m.add(shell(-X, X, {
    top: curve([[-X, 0.8], [-2.39, 0.98], [-1.75, 1.03], [1.05, 0.99], [1.7, 0.92], [2.2, 0.82], [2.36, 0.72], [X, 0.55]], 0.08), bot: curve([[-X, 0.32], [-2.1, 0.2], [2.1, 0.2], [X, 0.26]]),
    half: curve([[-X, 0.72], [-2.3, 0.83], [-1.7, 0.895], [1.6, 0.895], [2.1, 0.84], [2.35, 0.72], [X, 0.58]], 0.12), rt: 0.13, lean: 0.05,
  }, W, {
    side: g => {
      g.rect(-X, 0, X, 0.68, K); g.line([[-2.2, 0.8], [1.9, 0.8]], '#d5d9db', 0.014);
      for (const p of [[[0.92, 0.95], [0.98, 0.7], [0.9, 0.3]], [[-0.16, 1.0], [-0.16, 0.3]], [[-1.12, 1.0], [-1.0, 0.72], [-0.98, 0.42]]]) g.line(p, '#767d83');
      for (const x of [0.02, -0.92]) g.rect(x, 0.83, x + 0.2, 0.87, '#c4cace', 0.012);
      g.text('のりもの警察', 0.38, 0.53, 0.15, '#fff'); for (const x of [1.5, -1.35]) g.arch(x, 0.33, 0.39);
      g.rect(-X, 0.76, -2.2, 0.92, '#c3141f', 0.02);
    },
    over: g => { g.poly([[2.3, 1], [2.6, 1], [2.6, -1], [2.3, -1]], K); g.line([[1.15, 0.72], [2.25, 0.6]], '#c9cdd0'); g.line([[1.15, -0.72], [2.25, -0.6]], '#c9cdd0'); g.line([[-1.92, 0.76], [-1.92, -0.76]], '#c9cdd0'); },
  }), shell(-1.92, 1.18, {
    top: curve([[-1.92, 1.0], [-1.18, 1.37], [-0.7, 1.45], [0.05, 1.46], [0.35, 1.4], [1.18, 0.96]], 0.14), bot: () => 0.9, half: curve([[-1.92, 0.7], [-1.2, 0.79], [0.5, 0.8], [1.18, 0.74]], 0.1), rt: 0.12, lean: 0.17,
  }, W, {
    side: g => { g.poly([[0.72, 1.06], [0.3, 1.31], [-0.12, 1.36], [-0.12, 1.06]], win, 0.02); g.poly([[-0.24, 1.06], [-0.24, 1.36], [-0.72, 1.35], [-1.3, 1.1], [-1.3, 1.06]], win, 0.02); g.line([[-1.02, 1.06], [-1.02, 1.24]], W, 0.03); },
    over: g => { g.poly([[1.08, 0.62], [0.42, 0.55], [0.42, -0.55], [1.08, -0.62]], win, 0.03); g.poly([[-1.8, 0.56], [-1.22, 0.52], [-1.22, -0.52], [-1.8, -0.56]], win, 0.03); g.text('の・1', -0.86, 0, 0.3, '#30343a', Math.PI / 2); },
  }));
  // まえ: おおきな グリルと 金のマーク、グリルの中の 赤いランプ
  m.add(box(0.06, 0.24, 0.72, '#26292f', 2.43, 0.56, 0, 0.05), ...[0.07, 0, -0.07].map(d => box(0.03, 0.02, 0.64, STEEL, 2.47, 0.56 + d, 0, 0.006)), cyl(0.065, 0.04, GOLD, 2.49, 0.6, 0, 'x'), plate('・1 10', 2.485, 0.36, 1), plate('・1 10', -2.47, 0.6, -1));
  for (const s of [1, -1]) {
    const l = box(0.3, 0.12, 0.42, LAMP, 2.2, 0.7, s * 0.57, 0.05); l.rotation.y = s * 0.5; l.rotation.z = -0.2; m.add(l);
    const t = box(0.1, 0.15, 0.4, TAIL, -2.38, 0.85, s * 0.52, 0.03); t.rotation.y = s * -0.3; m.add(t);
    m.add(box(0.14, 0.13, 0.19, W, 0.82, 1.06, s * 0.98, 0.05), box(0.06, 0.05, 0.16, DARK, 0.82, 1.01, s * 0.86, 0.015), box(0.5, 0.02, 0.22, DARK, 0, 0.19, s * 0.6, 0.005));
  }
  m.add(cyl(0.008, 0.6, DARK, -1.75, 1.3, 0.45, 'y', 0.005, 8));
  m.axle(1.5, 0.33, 0.2, 0.8); m.axle(-1.35, 0.33, 0.2, 0.8);
  // もちあがる 赤色灯
  const bar2 = m.add(group(box(0.3, 0.05, 1.12, PALE, 0, 0.02, 0, 0.02), box(0.22, 0.15, 0.2, PALE, 0.02, 0.1, 0, 0.03))), lights = [1, -1].map(s => { const b = beacon(0.24, 0.15, 0.48, '#ff1d14', -0.03, 0.12, s * 0.34); b.rotation.y = s * 0.16; bar2.add(b); return b; });
  m.add(box(0.36, 0.05, 0.8, '#26292f', -0.28, 1.47, 0, 0.02)); const post = [1, -1].map(s => { const c = cyl(0.03, 1, STEEL, -0.28, 1.47, s * 0.25); c.geometry.translate(0, 0.5, 0); m.add(c); return c; });
  const grill = [1, -1].map(s => m.add(beacon(0.05, 0.07, 0.13, '#ff1d14', 2.47, 0.56, s * 0.25)));
  m.part('あかい ランプ', 'ぐいーんと もちあがって、とおくの くるまからも よく みえるよ。', 0.05, 0.22, 0.34, bar2);
  m.part('しろと くろ', 'にほんの パトカーは しろと くろ。ひとめで わかる いろだよ。', -0.7, 0.62, 0.91);
  m.part('まえの マーク', 'けいさつの しるし。きんいろに ひかって いるよ。', 2.52, 0.62, 0);
  m.part('やねの もじ', 'そらの ヘリコプターから みて、どの パトカーか わかるんだ。', -0.85, 1.48, 0);
  m.update = ({ act: a, time }) => { const h = phase(a, 0, 1) * 0.34; bar2.position.set(-0.28, 1.5 + h, 0); post.forEach(p => (p.scale.y = 0.03 + h)); [...lights, ...grill].forEach((l, i) => l.lit(a * (Math.sin(time * 12 + i * Math.PI) > 0 ? 1 : 0.05))); };
  return m;
}
