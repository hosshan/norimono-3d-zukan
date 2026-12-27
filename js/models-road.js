import * as THREE from 'three';
import { mat, GLASS, STEEL, DARK, LAMP, TAIL, TYRE, box, cyl, ball, slab, bar, arch, group, at, both, sign, beacon, clamp, lerp, phase, Model } from './kit.js';

/** トラックの運転席。x は前面の位置 */
function cab(m, color, x, { l = 2, b = 0.55, h = 2.9, w = 2.45 }) {
  const f = x, r = x - l;
  m.add(slab([[r, b], [f, b], [f, 1.55], [f - 0.22, h - 0.12], [f - 0.4, h], [r, h]], w, color, 0, 0.09));
  const wind = box(0.05, h - 1.75, w - 0.3, GLASS, f - 0.09, (1.55 + h) / 2, 0, 0.02);
  wind.rotation.z = Math.atan2(0.22, h - 1.67); m.add(wind);
  for (const s of [1, -1]) {
    const z = s * (w / 2);
    m.add(slab([[f - 1.3, 1.6], [f - 0.32, 1.6], [f - 0.5, h - 0.25], [f - 1.3, h - 0.25]], 0.04, GLASS, z, 0.01));
    m.add(box(0.025, h - b - 0.5, 0.02, DARK, f - 1.42, (h + b) / 2, z, 0.005), box(0.16, 0.04, 0.05, DARK, f - 1.2, 1.42, z + s * 0.02, 0.01));
    m.add(box(0.06, 0.24, 0.42, LAMP, f, b + 0.32, s * (w / 2 - 0.36), 0.03), box(0.07, 0.24, 0.12, '#ff9a1f', f - 0.01, b + 0.32, s * (w / 2 - 0.08), 0.02));
    m.add(box(0.08, 0.44, 0.2, DARK, f - 0.26, 2.2, z + s * 0.24, 0.03), box(0.05, 0.05, 0.3, DARK, f - 0.26, 2.38, z + s * 0.12, 0.015));
  }
  m.add(box(0.12, 0.3, w, '#e8ebee', f + 0.03, b - 0.02, 0, 0.05), box(0.04, 0.3, 1.1, DARK, f + 0.01, 1.15, 0, 0.02));
  for (const s of [1, -1]) m.add(bar(f - 0.02, 1.62, f - 0.08, 1.85, 0.03, 0.7, DARK, s * 0.4));
}

export function fire() {
  const m = new Model(), R = '#dd1f26';
  cab(m, R, 5.5, { l: 2.5, h: 2.75, w: 2.5 });
  m.add(box(8.6, 0.35, 1.1, DARK, 0.2, 0.85, 0), box(7.9, 0.85, 2.48, R, -1.05, 1.42, 0, 0.06));
  m.add(box(7.96, 0.1, 2.52, '#f7f7f4', -1.05, 1.12, 0, 0.02), box(5.4, 0.06, 2.4, '#b9c0c6', -1.6, 1.88, 0, 0.02));
  for (const s of [1, -1]) {
    for (let i = 0; i < 4; i++) m.add(box(1.05, 0.52, 0.04, '#cfd5da', 1.9 - i * 1.18, 1.5, s * 1.245, 0.02), ...[0.12, 0, -0.12].map(d => box(0.95, 0.03, 0.05, '#98a1a8', 1.9 - i * 1.18, 1.5 + d, s * 1.25, 0.01)));
    m.add(sign('しょうぼう', 2.0, 0.46, '#fff', null, -3.65, 1.5, s * 1.252, s > 0 ? 0 : Math.PI));
    m.add(box(0.08, 0.16, 0.36, TAIL, -5.01, 1.36, s * 0.98, 0.02));
  }
  for (const s of [1, -1]) m.add(arch(4.0, 0.54, 0.62, 0.56, s * 1.25));
  m.axle(4.0, 0.52, 0.32, 1.11); m.axle(-1.9, 0.52, 0.5, 0.98); m.axle(-3.15, 0.52, 0.5, 0.98);
  const lights = [1, -1].map(s => m.add(beacon(0.35, 0.2, 0.75, '#ff2a1e', 4.55, 2.86, s * 0.62)));
  m.add(box(0.3, 0.14, 0.4, STEEL, 4.55, 2.82, 0));
  // 足(アウトリガー)
  const legs = [];
  for (const x of [2.75, -4.45]) for (const s of [1, -1]) {
    const beam = box(0.24, 0.2, 1.3, '#f4c21b', x, 0.78, s * 0.6, 0.02), foot = group(cyl(0.08, 0.7, STEEL, 0, 0, 0), cyl(0.26, 0.07, DARK, 0, -0.36, 0));
    m.add(beam, foot); legs.push({ beam, foot, s, x });
  }
  // はしご: 4段、根元を中心に回って のびる
  const turn = m.add(at(group(cyl(0.95, 0.24, '#d8dde1', 0, 0.1, 0), box(1.1, 1.15, 0.2, R, 0, 0.75, 0.62), box(1.1, 1.15, 0.2, R, 0, 0.75, -0.62), box(0.8, 1, 0.5, R, -0.2, 0.7, 1.05), box(0.5, 0.45, 0.42, GLASS, -0.02, 1.0, 1.08)), -3.3, 1.9));
  const boom = at(group(), 0, 1.12); turn.add(boom);
  const L = 8.1, secs = [], inner = []; // inner: しまっている間は かくす骨組み
  let parent = boom;
  for (let i = 0; i < 4; i++) {
    const w = 0.98 - i * 0.17, g = group(), web = group(), c = i % 2 ? '#dfe4e8' : '#f3f5f6', y = i * 0.03; g.add(web); if (i) inner.push(web);
    for (const s of [1, -1]) {
      g.add(box(L, 0.09, 0.06, c, L / 2 - 0.4, y, s * w / 2, 0.01), box(L, 0.06, 0.05, c, L / 2 - 0.4, y + 0.34, s * w / 2, 0.01));
      for (let k = 0; k < 9; k++) web.add(bar(-0.3 + k * 0.88, y, 0.14 + k * 0.88, y + 0.34, 0.035, 0.035, c, s * w / 2), bar(0.14 + k * 0.88, y + 0.34, 0.58 + k * 0.88, y, 0.035, 0.035, c, s * w / 2));
    }
    for (let k = 0; k < 20; k++) web.add(cyl(0.025, w, '#aab3ba', -0.2 + k * 0.4, y, 0, 'z', 0.025, 8));
    parent.add(g); secs.push(g); parent = g;
  }
  const basket = at(group(box(0.95, 0.08, 1.15, '#c5ccd2', 0.4, -0.05, 0), ...[[0.4, 0.5, 0.56, 0.95, 0.06], [0.4, 0.5, -0.56, 0.95, 0.06], [0.86, 0.5, 0, 0.06, 1.15], [0.4, 0.25, 0.56, 0.95, 0.06], [0.4, 0.25, -0.56, 0.95, 0.06], [0.86, 0.25, 0, 0.06, 1.15]].map(([x, y, z, l, w]) => box(l, 0.06, w, '#f4c21b', x, y, z, 0.02)), box(0.06, 0.55, 1.12, R, 0.88, 0.24, 0), box(0.06, 0.06, 1.15, '#f4c21b', -0.05, 0.5, 0, 0.02), ...[[-0.05, 0.56], [-0.05, -0.56], [0.86, 0.56], [0.86, -0.56]].map(([x, z]) => box(0.06, 0.6, 0.06, '#f4c21b', x, 0.23, z, 0.02))), L - 0.3, 0.12);
  parent.add(basket);
  m.part('はしご', 'たかい ビルまで のびて、にげおくれた ひとを たすけるよ。', 4, 0.4, 0.5, boom);
  m.part('バスケット', 'しょうぼうしさんが のる かご。ここから みずも だせるよ。', 0.9, 0.4, 0.3, basket);
  m.part('あし', 'はしごを のばすとき、くるまが たおれないように ふんばる あし。', 2.75, 0.85, 1.28);
  m.part('あかい ランプ', '「きんきゅうです、みちを あけてください」の あいず。', 4.7, 2.98, 0.62);
  m.update = ({ act: a, time }) => {
    const p = phase(a, 0, 0.25);
    for (const { beam, foot, s, x } of legs) { beam.position.z = s * (0.6 + p * 1.05); foot.position.set(x, 0.74 - p * 0.34, s * (1.12 + p * 1.05)); }
    boom.rotation.z = phase(a, 0.2, 0.6) * 1.2;
    turn.rotation.y = phase(a, 0.3, 0.75) * 0.55;
    const e = phase(a, 0.5, 1) * 7;
    secs.forEach((g, i) => { if (i) g.position.x = e; }); inner.forEach(g => (g.visible = e > 0.05));
    basket.rotation.z = -boom.rotation.z;
    lights.forEach((l, i) => l.lit(a > 0.01 ? Math.max(0, Math.sin(time * 9 + i * Math.PI)) : 0));
  };
  return m;
}

export function police() {
  const m = new Model(), W = '#f7f8f8', K = '#1c1d22';
  m.add(slab([[-2.4, 0.32], [2.35, 0.32], [2.45, 0.5], [2.44, 0.68], [-2.44, 0.72], [-2.46, 0.5]], 1.8, K, 0, 0.06));
  m.add(slab([[-2.45, 0.68], [2.44, 0.66], [2.36, 0.8], [1.2, 0.98], [-1.7, 1.02], [-2.4, 0.98]], 1.79, W, 0, 0.06));
  // 屋根は白いかたまりにして、ガラスを上から はる
  m.add(slab([[-1.9, 0.92], [1.3, 0.92], [0.42, 1.48], [-1.15, 1.48]], 1.58, W, 0, 0.05));
  m.add(bar(1.12, 1.045, 0.5, 1.44, 0.035, 1.34, GLASS), bar(-1.72, 1.055, -1.22, 1.43, 0.035, 1.3, GLASS));
  for (const s of [1, -1]) {
    m.add(slab([[-0.28, 1.05], [0.95, 1.05], [0.42, 1.4], [-0.28, 1.4]], 0.04, GLASS, s * 0.785, 0.01), slab([[-1.54, 1.05], [-0.4, 1.05], [-0.4, 1.4], [-1.08, 1.4]], 0.04, GLASS, s * 0.785, 0.01));
    m.add(box(0.012, 0.55, 0.02, '#777', 1.0, 0.7, s * 0.9, 0.004), box(0.012, 0.6, 0.02, '#777', -0.35, 0.7, s * 0.9, 0.004), box(0.012, 0.16, 0.02, '#777', -1.45, 0.88, s * 0.9, 0.004));
    for (const x of [0.05, -1.15]) m.add(box(0.2, 0.035, 0.04, STEEL, x, 0.83, s * 0.905, 0.01));
    m.add(sign('けいさつ', 0.95, 0.2, '#fff', null, 0.3, 0.52, s * 0.908, s > 0 ? 0 : Math.PI));
    m.add(box(0.16, 0.14, 0.46, LAMP, 2.36, 0.72, s * 0.62, 0.05), box(0.1, 0.15, 0.42, TAIL, -2.42, 0.82, s * 0.64, 0.04));
    m.add(box(0.12, 0.13, 0.2, W, 0.95, 1.03, s * 0.98, 0.04));
    for (const x of [1.45, -1.42]) m.add(arch(x, 0.36, 0.42, 0.34, s * 0.9));
  }
  m.add(box(0.06, 0.13, 0.7, DARK, 2.43, 0.64, 0, 0.03), box(0.04, 0.12, 0.34, '#fff', 2.47, 0.45, 0, 0.01));
  const star = m.add(cyl(0.07, 0.04, mat('#f2b91d', { metalness: 0.6, roughness: 0.3 }), 2.46, 0.68, 0, 'x'));
  m.axle(1.45, 0.34, 0.22, 0.81); m.axle(-1.42, 0.34, 0.22, 0.81);
  m.add(box(0.28, 0.06, 1.3, DARK, -0.35, 1.51, 0, 0.02));
  const lights = [1, -1].map(s => m.add(beacon(0.3, 0.17, 0.62, '#ff2218', -0.35, 1.6, s * 0.34)));
  m.part('あかい ランプ', 'サイレンと いっしょに ひかる。とおくからでも よく みえるよ。', -0.35, 1.7, 0.34);
  m.part('しろと くろ', 'にほんの パトカーは しろと くろ。ひとめで わかる いろだよ。', -0.7, 0.62, 0.91);
  m.part('まえの マーク', 'けいさつの しるし。きんいろに ひかって いるよ。', 2.5, 0.7, 0);
  m.part('タイヤ', 'はやく はしっても すべらないように、しっかり みちを つかむよ。', 1.45, 0.4, 0.93);
  m.update = ({ act, time }) => lights.forEach((l, i) => l.lit(act * (Math.sin(time * 12 + i * Math.PI) > 0 ? 1 : 0.05)));
  return m;
}

export function ambulance() {
  const m = new Model(), W = '#fbfbf9', R = '#e3242b';
  // 後ろは あいていて、中が見える
  m.add(slab([[-2.75, 0.42], [2.7, 0.42], [2.75, 0.95], [2.45, 1.25], [1.7, 1.38], [0.4, 1.38], [0.35, 1.0], [-2.75, 1.0]], 1.88, W, 0, 0.07));
  m.add(slab([[0.3, 1.0], [1.98, 1.2], [1.12, 2.2], [0.72, 2.5], [0.3, 2.5]], 1.88, W, 0, 0.06));
  for (const s of [1, -1]) m.add(box(3.16, 1.6, 0.08, W, -1.18, 1.65, s * 0.9, 0.03));
  m.add(slab([[-2.76, 2.34], [0.42, 2.34], [0.42, 2.5], [-2.76, 2.5]], 1.88, W, 0, 0.05), box(0.06, 1.4, 1.75, '#dfe6e8', 0.28, 1.7, 0), box(3.0, 0.05, 1.7, '#9fb4bd', -1.22, 1.02, 0));
  m.add(bar(1.84, 1.363, 1.19, 2.119, 0.035, 1.6, GLASS));
  for (const s of [1, -1]) {
    const z = s * 0.945;
    m.add(slab([[0.62, 1.42], [1.66, 1.42], [1.06, 2.12], [0.62, 2.12]], 0.04, GLASS, s * 0.935, 0.01), box(1.05, 0.55, 0.04, GLASS, -0.45, 1.78, z, 0.02), box(1.0, 0.55, 0.04, GLASS, -1.95, 1.78, z, 0.02));
    m.add(slab([[-2.72, 1.05], [2.58, 1.05], [2.42, 1.21], [-2.72, 1.21]], 0.03, R, s * 0.94, 0), box(0.014, 1.5, 0.03, '#a9b0b4', 0.35, 1.4, z, 0.004), box(0.014, 1.5, 0.03, '#a9b0b4', -1.2, 1.4, z, 0.004), box(0.2, 0.05, 0.05, DARK, 0.18, 1.33, z, 0.01));
    m.add(sign('きゅうきゅう', 1.3, 0.24, R, null, -0.42, 0.8, s * 0.952, s > 0 ? 0 : Math.PI));
    m.add(box(0.2, 0.24, 0.34, LAMP, 2.6, 0.98, s * 0.7, 0.06), box(0.12, 0.26, 0.18, W, 1.66, 1.56, s * 1.09, 0.04), box(0.05, 0.05, 0.16, DARK, 1.66, 1.47, s * 0.99, 0.015), box(0.06, 0.5, 0.12, TAIL, -2.76, 1.25, s * 0.86, 0.02));
    for (const x of [1.75, -1.75]) m.add(arch(x, 0.38, 0.44, 0.44, s * 0.94));
  }
  m.add(box(0.05, 0.16, 0.9, DARK, 2.75, 0.82, 0, 0.02), box(0.1, 0.18, 1.86, '#d8dcdf', 2.74, 0.5, 0, 0.04), box(0.04, 0.12, 0.36, '#fff', 2.8, 0.5, 0, 0.01));
  m.axle(1.75, 0.35, 0.24, 0.84); m.axle(-1.75, 0.35, 0.24, 0.84);
  const lights = [1, -1].map(s => m.add(beacon(0.4, 0.18, 0.72, '#ff2218', 0.42, 2.57, s * 0.42)));
  lights.push(...[1, -1].map(s => m.add(beacon(0.1, 0.14, 0.3, '#ff2218', -2.74, 2.42, s * 0.62))));
  // うしろの とびら(上にひらく)と ストレッチャー
  const hatch = at(group(box(0.07, 1.4, 1.72, W, 0, -0.7, 0, 0.03), box(0.05, 0.55, 1.4, GLASS, -0.03, -0.42, 0, 0.02), box(0.02, 0.16, 1.7, R, -0.04, -1.2, 0, 0.005)), -2.74, 2.33); m.add(hatch);
  const bed = m.add(at(group(box(1.85, 0.1, 0.56, '#f18a2a', 0, 0.5, 0, 0.04), box(0.36, 0.09, 0.44, '#fff', 0.68, 0.59, 0, 0.04), box(1.1, 0.07, 0.58, '#7cc4de', -0.3, 0.58, 0, 0.03)), -1.5, 0.75));
  const legs = [-0.7, 0.7].map(x => { const g = at(group(...[1, -1].flatMap(s => [cyl(0.025, 1, STEEL, 0, -0.5, s * 0.22), cyl(0.09, 0.05, TYRE, 0, -1, s * 0.22, 'z')])), x, 0.48); bed.add(g); return g; });
  m.part('ストレッチャー', 'けがを した ひとを ねかせたまま はこべる、タイヤつきの ベッド。', 0.2, 0.64, 0.2, bed);
  m.part('あかい ランプ', 'まえにも うしろにも ついて いて、どこからでも みえるよ。', 0.5, 2.68, 0.42);
  m.part('あかい せん', 'しろい くるまに あかい せん。きゅうきゅうしゃの めじるし。', 0.9, 1.13, 0.97);
  m.part('うしろの とびら', 'おおきく うえに ひらいて、ベッドごと のせられるよ。', -0.06, -0.9, 0.3, hatch);
  m.update = ({ act: a, time }) => {
    hatch.rotation.z = -phase(a, 0, 0.45) * 1.65;
    const p = phase(a, 0.4, 1); bed.position.set(lerp(-1.5, -4.2, p), lerp(0.75, 0.62, p), 0);
    legs.forEach(l => { l.scale.y = lerp(0.18, 1, phase(p, 0.5, 1)); });
    lights.forEach((l, i) => l.lit(a > 0.01 ? Math.max(0, Math.sin(time * 9 + (i % 2) * Math.PI)) : 0));
  };
  return m;
}

export function bus() {
  const m = new Model(), C = '#f5f0df', G = '#168a5b', DR = [[4.15, 1.0], [-0.3, 1.15]];
  // かべを分けて作り、とびらの所をあける(ドアは +z がわ)
  m.add(box(10.9, 0.3, 2.46, DARK, 0, 0.42, 0, 0.05), box(10.95, 0.18, 2.5, C, 0, 2.95, 0, 0.08), box(9.8, 0.14, 2.1, '#e4decb', -0.3, 3.07, 0, 0.06), box(10.7, 0.05, 2.3, '#8b9aa0', 0, 0.6, 0));
  const wall = (x0, x1, s) => { const l = x1 - x0, x = (x0 + x1) / 2; m.add(box(l, 0.95, 0.08, G, x, 0.95, s * 1.21, 0.02), box(l, 0.22, 0.082, '#f2b632', x, 1.42, s * 1.21, 0.01), box(l, 1.2, 0.05, GLASS, x, 2.1, s * 1.205, 0.01), box(l, 0.24, 0.08, C, x, 2.78, s * 1.21, 0.02)); for (let i = 0, n = Math.max(1, Math.round(l / 1.45)); i <= n; i++) m.add(box(0.09, 1.3, 0.09, C, x0 + 0.045 + (l - 0.09) * i / n, 2.1, s * 1.21, 0.01)); };
  for (const [x, l] of DR) m.add(box(l + 0.02, 0.3, 0.08, C, x, 2.77, 1.21, 0.01));
  for (const x of [5.41, -5.43]) for (const s of [1, -1]) m.add(box(0.13, 1.4, 0.13, C, x, 2.1, s * 1.185, 0.02));
  wall(-5.45, 5.4, -1); wall(4.65, 5.4, 1); wall(0.28, 3.65, 1); wall(-5.45, -0.88, 1);
  m.add(box(0.1, 1.05, 2.46, G, 5.43, 0.98, 0, 0.04), box(0.08, 1.3, 2.26, GLASS, 5.43, 2.12, 0, 0.04), box(0.13, 0.42, 2.44, C, 5.42, 2.78, 0, 0.04), box(0.1, 0.2, 2.47, '#f2b632', 5.435, 1.42, 0, 0.03), box(0.1, 1.05, 2.46, G, -5.45, 0.98, 0, 0.04), box(0.08, 1.12, 2.26, GLASS, -5.45, 2.03, 0, 0.02), box(0.12, 0.42, 2.46, C, -5.44, 2.78, 0, 0.04));
  m.add(sign('12 どうぶつえん', 1.75, 0.3, '#ffb52b', '#15171b', 5.492, 2.78, 0, Math.PI / 2, 0.8), sign('12 どうぶつえん', 1.5, 0.26, '#ffb52b', '#15171b', 1.1, 2.55, 1.265, 0, 0.8));
  for (const s of [1, -1]) {
    m.add(box(0.07, 0.24, 0.42, LAMP, 5.48, 0.82, s * 0.92, 0.04), box(0.07, 0.45, 0.16, TAIL, -5.5, 1.0, s * 1.05, 0.03), box(0.1, 0.4, 0.2, DARK, 5.43, 2.2, s * 1.43, 0.04), box(0.05, 0.05, 0.26, DARK, 5.43, 2.36, s * 1.33, 0.015));
    for (const x of [2.75, -2.7]) m.add(arch(x, 0.5, 0.58, 0.3, s * 1.245));
  }
  for (let i = 0; i < 6; i++) for (const s of [1, -1]) { if (s > 0 && (i === 2 || i === 3)) continue; m.add(box(0.5, 0.12, 0.85, '#d95f4c', 2.6 - i * 1.3, 1.05, s * 0.68, 0.04), box(0.12, 0.7, 0.85, '#d95f4c', 2.38 - i * 1.3, 1.4, s * 0.68, 0.05)); }
  m.axle(2.75, 0.48, 0.28, 1.14); m.axle(-2.7, 0.48, 0.28, 1.14);
  const doors = DR.map(([x, l]) => { const d = at(group(box(l, 2.0, 0.05, C, 0, 0, 0, 0.02), box(l - 0.24, 1.65, 0.06, GLASS, 0, 0.05, 0, 0.02), box(0.05, 0.6, 0.09, '#f2b632', l / 2 - 0.16, -0.1, 0.02)), x, 1.62, 1.21); d.userData = { x, l }; m.add(d); return d; });
  m.part('いきさきの かんばん', 'バスが どこへ いくか かいて あるよ。のるまえに たしかめよう。', 5.52, 2.8, 0.2);
  m.part('とびら', '「プシュー」と ひらく。まえと まんなかに あるよ。', 0, 0.2, 0.06, doors[1]);
  m.part('おおきな まど', 'うんてんしゅさんが まわりを よく みられるように、まどが おおきい。', 5.46, 2.1, -0.5);
  m.part('ひくい ゆか', 'ゆかが ひくいから、ベビーカーや くるまいすでも のりやすいよ。', 1.6, 0.62, 1.27);
  m.update = ({ act }) => doors.forEach((d, i) => { d.position.z = 1.21 + phase(act, i * 0.15, 0.3 + i * 0.15) * 0.11; d.position.x = d.userData.x - phase(act, 0.25 + i * 0.15, 0.8 + i * 0.15) * (d.userData.l - 0.05) * (i ? 1 : 1); });
  return m;
}

export function digger() {
  const m = new Model(), Y = '#f6b20e';
  // キャタピラ
  const N = 34, half = 1.5, r = 0.44, per = 4 * half + 2 * Math.PI * r, pads = [];
  for (const s of [1, -1]) {
    m.add(box(3.1, 0.5, 0.4, DARK, 0, 0.46, s * 1.1, 0.1));
    for (const x of [-1.5, 1.5]) m.add(cyl(0.33, 0.5, '#565b64', x, 0.46, s * 1.1, 'z'));
    for (let i = 0; i < 5; i++) m.add(cyl(0.13, 0.52, '#6d737d', -1 + i * 0.5, 0.18, s * 1.1, 'z'));
    for (let i = 0; i < N; i++) { const p = box(0.247, 0.07, 0.62, '#2a2c32', 0, 0, s * 1.1, 0.01); m.add(p); pads.push({ p, o: i / N }); }
  }
  let run = 0;
  const place = () => { for (const { p, o } of pads) { let d = (((o + run / per) % 1) + 1) % 1 * per, x, y, a; if (d < 2 * half) { x = -half + d; y = r; a = 0; } else if ((d -= 2 * half) < Math.PI * r) { a = -d / r; x = half - Math.sin(a) * r; y = Math.cos(a) * r; } else if ((d -= Math.PI * r) < 2 * half) { x = half - d; y = -r; a = Math.PI; } else { d -= 2 * half; a = Math.PI - d / r; x = -half - Math.sin(a) * r; y = Math.cos(a) * r; } p.position.x = x; p.position.y = y + 0.49; p.rotation.z = a; } };
  m.add(box(1.4, 0.4, 1.8, DARK, 0, 0.6, 0), cyl(0.65, 0.25, '#565b64', 0, 0.95, 0));
  const up = m.add(at(group(), 0, 1.08));
  up.add(box(3.6, 0.2, 2.6, DARK, -0.6, 0.08, 0), box(1.9, 1.05, 2.6, Y, -1.45, 0.68, 0, 0.14), box(0.6, 1.2, 2.68, '#3a3d45', -2.42, 0.68, 0, 0.16), box(1.4, 0.7, 0.9, Y, 0.35, 0.5, -0.85, 0.1), cyl(0.07, 0.5, DARK, -1.2, 1.4, -0.6));
  up.add(sign('はたらくぞ', 1.1, 0.28, '#3a3d45', null, -1.35, 0.72, 1.305));
  up.add(slab([[-0.45, 0.15], [1.05, 0.15], [1.15, 0.9], [0.85, 1.95], [-0.45, 1.95]], 0.95, Y, 0.8, 0.06), slab([[0.02, 0.45], [0.98, 0.45], [1.02, 0.9], [0.76, 1.75], [0.02, 1.75]], 0.98, GLASS, 0.8, 0.03), box(1.35, 0.07, 1.0, Y, 0.2, 1.97, 0.8, 0.03));
  up.add(bar(1.121, 1.0, 0.893, 1.8, 0.035, 0.76, GLASS, 0.8), bar(1.072, 0.32, 1.137, 0.8, 0.035, 0.76, GLASS, 0.8));
  // ブーム・アーム・バケット
  const boom = at(group(slab([[-0.2, -0.2], [0.2, -0.22], [2.6, 1.75], [5.1, 1.3], [5.25, 1.5], [5.1, 1.68], [2.4, 2.35], [-0.15, 0.22]], 0.42, Y, 0, 0.04), cyl(0.12, 0.6, STEEL, 0, 0, 0, 'z'), box(0.34, 0.3, 0.2, Y, 2.62, 2.26, 0, 0.04)), 0.6, 0.55, -0.1);
  up.add(boom);
  const arm = at(group(slab([[-0.75, 0.15], [-0.6, 0.42], [0.2, 0.3], [2.75, 0.1], [2.75, -0.12], [0.1, -0.25]], 0.34, Y, 0, 0.04), cyl(0.1, 0.5, STEEL, 0, 0, 0, 'z')), 5.1, 1.5);
  boom.add(arm);
  const bucket = at(group(bar(-0.02, 0, -0.05, 0.38, 0.1, 0.3, '#4a4e57'), bar(-0.05, 0.38, 0.4, 0.18, 0.1, 0.3, '#4a4e57'), bar(-0.1, 0.1, 0.42, 0.18, 0.09, 0.95, '#4a4e57'), bar(0.42, 0.18, 0.92, -0.12, 0.09, 0.95, '#4a4e57'), bar(0.92, -0.12, 1.08, -0.66, 0.09, 0.95, '#4a4e57')), 2.65, 0);
  for (const s of [1, -1]) bucket.add(slab([[-0.12, 0.12], [0.42, 0.2], [0.94, -0.1], [1.1, -0.68], [0.2, -0.5], [-0.08, -0.1]], 0.05, '#5b606a', s * 0.47, 0.01));
  for (let i = 0; i < 5; i++) bucket.add(box(0.1, 0.24, 0.09, STEEL, 1.1, -0.76, -0.4 + i * 0.2, 0.02));
  const dirt = at(ball(0.42, mat('#8a5a34', { roughness: 1 }), 0, 0, 0), 0.5, -0.38); dirt.scale.set(1, 0.7, 1); bucket.add(dirt);
  arm.add(bucket);
  // 油圧シリンダー。両はしを毎コマむすび直す
  const pin = new THREE.Object3D(); arm.add(pin); // バケットを引く リンクの つなぎ目
  const pistons = [[up, 1.15, 0.25, boom, 2.3, 1.75, 0.22], [up, 1.15, 0.25, boom, 2.3, 1.75, -0.42], [boom, 2.6, 2.4, arm, -0.65, 0.32, 0], [arm, 0.35, 0.42, pin, 0, 0, 0], [arm, 2.2, 0.08, pin, 0, 0, 0, 1], [bucket, -0.05, 0.36, pin, 0, 0, 0, 1]].map(([pa, ax, ay, pb, bx, by, z, link]) => {
    const g = link ? group(cyl(0.06, 1, '#565b64', 0, 0, 0, 'x')) : group(cyl(0.09, 1, '#3a3d45', 0, 0, 0, 'x'), cyl(0.05, 1, STEEL, 0, 0, 0, 'x')); g.traverse(o => { if (o.geometry) o.geometry.translate(0.5, 0, 0); }); pa.add(g); g.position.set(ax, ay, z);
    return { g, pa, pb, link, b: new THREE.Vector3(bx, by, 0), v: new THREE.Vector3() };
  });
  // [ブーム, アーム, バケット, 旋回, 土] の姿勢
  const REST = [0.16, -1.55, -0.9, 0, 0];
  const K = [REST, [-0.3, -0.75, 0.45, 0, 0], [-0.4, -1.55, -0.75, 0, 0.9], [0.12, -1.75, -1.5, 0, 1], [0.16, -1.3, -1.6, 0.9, 1], [0.2, -1.0, 0.2, 0.9, 0], REST];
  // バケットの外形。いちばん低い点が地面より下に行くときは、そのぶんブームを上げる
  const RIM = [[1.13, -0.9], [1.03, -0.92], [1.12, -0.66], [0.97, -0.09], [0.44, 0.24], [0.2, -0.52], [-0.12, 0.15], [-0.07, 0.46], [-0.1, -0.1]];
  const spin = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const above = (boomA, armA, buckA) => {
    for (let n = 0; n < 6; n++) {
      const [ex, ey] = spin(5.1, 1.5, boomA), [tx, ty] = spin(2.65, 0, boomA + armA); // ひじ と 手首
      let low = Infinity, reach = 1;
      for (const [x, y] of RIM) { const [px, py] = spin(x, y, boomA + armA + buckA), h = 1.63 + ey + ty + py; if (h < low) { low = h; reach = ex + tx + px; } }
      if (low >= 0.03) break;
      boomA += (0.035 - low) / Math.max(1, reach);
    }
    return boomA;
  };
  let t = 0;
  m.part('バケット', 'つちを すくう おおきな スプーン。さきに ギザギザの つめが あるよ。', 0.6, 0.1, 0.35, bucket);
  m.part('アーム', 'にんげんの うでと おなじ。ひじの ように まがるよ。', 1.3, 0.2, 0.2, arm);
  m.part('キャタピラ', 'でこぼこや どろの うえでも しずまずに すすめる「くつ」。', 1.2, 0.75, 1.42);
  m.part('うんてんせき', '2ほんの レバーで アームを うごかすよ。', 0.95, 1.3, 1.25, up);
  m.update = ({ act, dt, v }) => {
    run += v * dt; place();
    t = act < 0.02 ? 0 : (t + dt * 0.72) % 6;
    const i = Math.floor(t), f = phase(t - i, 0.05, 0.95), p = K[i].map((a, j) => lerp(K[0][j], lerp(a, K[i + 1][j], f), act));
    boom.rotation.z = above(p[0], p[1], p[2]); arm.rotation.z = p[1]; bucket.rotation.z = p[2]; up.rotation.y = p[3]; pin.position.set(2.2 - p[2] * 0.14, 0.44, 0);
    dirt.visible = p[4] > 0.05; dirt.scale.set(p[4], p[4] * 0.7, p[4]);
    m.root.updateWorldMatrix(true, true);
    for (const c of pistons) { c.v.copy(c.b); c.pb.localToWorld(c.v); c.pa.worldToLocal(c.v); const dx = c.v.x - c.g.position.x, dy = c.v.y - c.g.position.y, L = Math.hypot(dx, dy); c.g.rotation.z = Math.atan2(dy, dx); c.g.children[0].scale.x = c.link ? L : Math.min(L * 0.6, 1.4); if (!c.link) c.g.children[1].scale.x = L; }
  };
  return m;
}

export function dump() {
  const m = new Model(), B = '#1f6fd1';
  cab(m, B, 3.85, { l: 2.05, h: 2.8, w: 2.45 });
  for (const s of [1, -1]) m.add(box(7.0, 0.28, 0.16, DARK, 0.1, 0.9, s * 0.42, 0.02), box(1.1, 0.5, 0.45, '#c9ced3', 0.75, 0.72, s * 0.95, 0.08), box(0.05, 0.14, 0.4, TAIL, -3.72, 0.8, s * 0.85, 0.02));
  m.add(box(0.1, 0.16, 2.3, DARK, -3.68, 0.8, 0));
  for (const s of [1, -1]) m.add(arch(2.75, 0.54, 0.62, 0.56, s * 1.225));
  m.axle(2.75, 0.5, 0.3, 1.1); m.axle(-1.2, 0.5, 0.52, 0.94); m.axle(-2.45, 0.5, 0.52, 0.94);
  const bed = m.add(at(group(), -3.3, 1.12)), Y = '#e9edf0', L = 5.0;
  bed.add(box(L, 0.14, 2.44, Y, L / 2 - 0.35, 0.05, 0, 0.02), box(0.12, 1.86, 2.44, Y, L - 0.4, 0.93, 0, 0.03), box(1.0, 0.1, 2.44, Y, L + 0.04, 1.82, 0, 0.03));
  for (const s of [1, -1]) { bed.add(box(L, 0.95, 0.09, Y, L / 2 - 0.35, 0.52, s * 1.19, 0.02), box(L, 0.12, 0.14, B, L / 2 - 0.35, 1.0, s * 1.2, 0.03)); for (let i = 0; i < 6; i++) bed.add(box(0.1, 0.9, 0.08, '#cfd6db', -0.2 + i * 0.94, 0.5, s * 1.25, 0.02)); }
  const gate = at(group(box(0.08, 0.92, 2.28, Y, 0, -0.46, 0, 0.02)), -0.36, 0.99); bed.add(gate);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rocks = [], cols = ['#8d6a4a', '#a07a55', '#7a5a3e'];
  for (let i = 0; i < 90; i++) {
    const r = 0.17 + rnd() * 0.2, o = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat(cols[i % 3], { roughness: 1, flatShading: true }));
    const x = 0.08 + rnd() * 4.05, h = 0.62 + 0.42 * Math.sin((x / 4.3) * Math.PI);
    o.userData = { x, y: 0.12 + r * 0.85 + rnd() * h * 0.85, z: (rnd() - 0.5) * 2 * (1.12 - r), d: rnd() * 0.16, px: -1.1 - rnd() * 1.8, pz: (rnd() - 0.5) * 2.6, r: rnd() * 6 };
    o.userData.py = r + Math.max(0, 0.95 - Math.hypot(o.userData.px + 1.9, o.userData.pz) * 0.65) * rnd();
    o.castShadow = o.receiveShadow = true; o.rotation.set(rnd() * 6, rnd() * 6, 0); rocks.push(o); m.add(o);
  }
  const jack = m.add(group(cyl(0.14, 1, STEEL, 0, 0.5, 0))); jack.position.set(-0.4, 0.95, 0);
  const v = new THREE.Vector3();
  m.part('にだい', 'つちや いしを やまもり のせて、ザーッと いっきに おろすよ。', 2.2, 0.75, 1.26, bed);
  m.part('もちあげる ぼう', 'あぶらの ちからで のびて、おもい にだいを もちあげる。', 0, 0.6, 0.15, jack);
  m.part('たくさんの タイヤ', 'おもい にもつを ささえるため、うしろは 2れつも あるよ。', -1.2, 0.55, 1.22);
  m.part('うんてんせき', 'たかい ところに あるから、とおくまで みえるよ。', 3.4, 2.1, 1.26);
  m.update = ({ act: a }) => {
    const tilt = phase(a, 0, 0.75) * 0.88; bed.rotation.z = tilt; gate.rotation.z = -phase(a, 0.25, 0.6) * (0.5 + tilt);
    v.set(3.3, 0, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), tilt).add(bed.position).sub(jack.position);
    jack.rotation.z = -Math.atan2(v.x, v.y); jack.scale.y = Math.max(0.05, v.length()); jack.visible = tilt > 0.02;
    for (const o of rocks) {
      const u = o.userData, s = clamp((a - 0.42 - (u.x / 4.3) * 0.28 - u.d) / 0.16), k = Math.min(1, s * 1.6), f = clamp(s * 1.6 - 0.6);
      const x = lerp(u.x, -0.6, k), y = lerp(u.y, 0.25, k), c = Math.cos(tilt), q = Math.sin(tilt);
      o.position.set(lerp(-3.3 + x * c - y * q, -3.3 + u.px, f), lerp(1.12 + x * q + y * c, u.py, f * f), lerp(u.z, u.pz, f));
      o.rotation.z = u.r + s * 5;
    }
  };
  return m;
}
