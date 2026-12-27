// バスと はたらく くるま。大きさと形は 日本で使われている車の代表的な寸法に合わせている。
import * as THREE from 'three';
import { mat, GLASS, STEEL, DARK, LAMP, TAIL, TYRE, box, cyl, ball, slab, bar, arch, group, at, sign, sides, plate, shutter, cabin, mesh, clamp, lerp, phase, Model } from './kit.js';

// 大型の ノンステップ路線バス: 長さ11 はば2.49 高さ3.05。とびらは 歩道がわ(左 = -z)
export function bus() {
  const m = new Model(), C = '#f7f5ec', G = '#17865a', O = '#f2a51e', D = -1, DR = [[4.62, 0.98], [-0.45, 1.1]], LED = '#ff9d2e';
  m.add(box(10.7, 0.24, 2.4, DARK, 0, 0.42, 0, 0.05), box(10.98, 0.2, 2.49, C, 0, 2.88, 0, 0.09), box(10.7, 0.05, 2.3, '#8b9aa0', 0, 0.46, 0));
  m.add(box(2.6, 0.2, 1.8, '#e6e8e6', 1.6, 3.04, 0, 0.09), box(1.7, 0.16, 1.5, '#e6e8e6', -3.6, 3.03, 0, 0.07)); // やねの エアコン
  // かべを分けて作り、とびらの所をあける
  const wall = (x0, x1, s) => {
    const l = x1 - x0, x = (x0 + x1) / 2, z = s * 1.2;
    m.add(box(l, 0.92, 0.08, C, x, 0.82, z, 0.01), box(l, 0.3, 0.084, G, x, 0.98, z, 0.004), box(l, 0.07, 0.084, O, x, 1.19, z, 0.004), box(l, 1.32, 0.06, GLASS, x, 1.93, z, 0.004), box(l, 0.26, 0.08, C, x, 2.7, z, 0.01));
    for (let i = 1, n = Math.max(1, Math.round(l / 1.45)); i < n; i++) { const p = x0 + (l * i) / n; m.add(box(0.05, 1.3, 0.07, '#15191d', p, 1.93, z, 0.004)); }
    if (l > 1) m.add(box(l - 0.1, 0.025, 0.07, '#4a5a63', x, 2.24, z, 0.004)); // 上だけ ひらく まど
  };
  for (const [x, l] of DR) m.add(box(l + 0.02, 0.26, 0.08, C, x, 2.7, D * 1.2, 0.01));
  const [f, c] = DR; wall(-5.45, 5.42, -D); wall(f[0] + f[1] / 2, 5.42, D); wall(c[0] + c[1] / 2, f[0] - f[1] / 2, D); wall(-5.45, c[0] - c[1] / 2, D);
  for (const x of [5.42, -5.42]) for (const s of [1, -1]) m.add(box(0.14, 2.3, 0.14, C, x, 1.6, s * 1.172, 0.05));
  // まえ: 大きな フロントガラス、行き先、ライト
  m.add(box(0.1, 0.92, 2.36, C, 5.45, 0.8, 0, 0.05), box(0.105, 0.3, 2.3, G, 5.452, 0.98, 0, 0.03), box(0.105, 0.07, 2.3, O, 5.452, 1.19, 0, 0.02), box(0.08, 1.24, 2.28, GLASS, 5.46, 1.86, 0, 0.03), box(0.1, 0.44, 2.3, '#17191d', 5.45, 2.64, 0, 0.04), box(0.13, 0.26, 2.42, C, 5.45, 0.45, 0, 0.06));
  m.add(sign('12 どうぶつえん', 1.7, 0.3, LED, '#121316', 5.505, 2.64, 0, Math.PI / 2, 0.9), plate('・5 11', 5.525, 0.46, 1, true));
  for (const z of [0.5, -0.45]) { const w = box(0.02, 0.03, 0.85, '#101114', 5.51, 1.33, z, 0.008); w.rotation.x = 0.12; m.add(w); }
  // うしろ
  m.add(box(0.1, 1.42, 2.36, C, -5.45, 1.05, 0, 0.05), box(0.105, 0.3, 2.3, G, -5.452, 0.98, 0, 0.03), box(0.105, 0.07, 2.3, O, -5.452, 1.19, 0, 0.02), box(0.08, 0.72, 1.9, GLASS, -5.46, 2.1, 0, 0.03), box(0.1, 1.1, 2.3, C, -5.43, 2.2, 0, 0.04), box(0.04, 0.4, 1.3, '#3a3f45', -5.5, 0.68, 0, 0.02), ...[0.1, 0, -0.1].map(d => box(0.03, 0.03, 1.2, '#6a7178', -5.52, 0.68 + d, 0, 0.006)), sign('12', 0.5, 0.24, LED, '#121316', -5.485, 2.6, D * 0.6, -Math.PI / 2, 0.9), plate('・5 11', -5.52, 1.42, -1, true));
  for (const s of [1, -1]) {
    m.add(box(0.06, 0.2, 0.44, '#22252b', 5.5, 0.72, s * 0.9, 0.04), box(0.05, 0.15, 0.28, LAMP, 5.515, 0.72, s * 0.84, 0.03), box(0.05, 0.15, 0.1, '#ff9a1f', 5.515, 0.72, s * 1.05, 0.02));
    m.add(box(0.06, 0.2, 0.18, TAIL, -5.5, 1.06, s * 1.02, 0.02), box(0.06, 0.16, 0.18, '#ff9a1f', -5.5, 1.3, s * 1.02, 0.02), box(0.06, 0.18, 0.18, TAIL, -5.5, 0.82, s * 1.02, 0.02));
    m.add(box(0.12, 0.42, 0.2, DARK, 5.66, 2.1, s * 1.27, 0.05), box(0.3, 0.05, 0.05, DARK, 5.55, 2.42, s * 1.2, 0.02), box(0.05, 0.16, 0.05, DARK, 5.67, 2.36, s * 1.23, 0.02));
    for (const x of [2.85, -3.1]) m.add(arch(x, 0.48, 0.58, 0.3, s * 1.236));
  }
  m.add(sign('12 どうぶつえん', 1.3, 0.24, LED, '#121316', 0.9, 2.42, D * 1.236, Math.PI, 0.9), sides('のりものバス', 1.5, 0.24, '#fff', -1.7, 0.98, 1.246));
  // 車いす・ベビーカーの しるし
  m.add(box(0.26, 0.26, 0.02, '#1c66c4', 0.42, 0.72, D * 1.24, 0.01), sign('♿', 0.22, 0.22, '#fff', null, 0.42, 0.72, D * 1.253, Math.PI));
  for (let i = 0; i < 6; i++) for (const s of [1, -1]) { const x = 2.4 - i * 1.25; if (s === D && Math.abs(x - c[0]) < 1.1) continue; m.add(box(0.46, 0.12, 0.85, '#2f7f9e', x, 0.95, s * 0.68, 0.04), box(0.12, 0.7, 0.85, '#2f7f9e', x - 0.22, 1.3, s * 0.68, 0.05), box(0.3, 0.42, 0.7, '#6b767d', x, 0.68, s * 0.68, 0.02)); }
  for (const x of [3.9, 0.3, -1.2]) m.add(cyl(0.022, 2.1, O, x, 1.6, D * 0.55));
  m.axle(2.85, 0.47, 0.28, 1.135); m.axle(-3.1, 0.47, 0.28, 1.135);
  // まえは 2まいに おれる とびら、まんなかは よこに すべる とびら
  const leaf = l => group(box(l, 2.08, 0.045, '#23272c', 0, 0, 0, 0.015), box(l - 0.12, 1.92, 0.05, GLASS, 0, 0, 0, 0.012));
  const fold = [0, 1].map(i => { const d = leaf(f[1] / 2 - 0.01); d.children.forEach(o => (o.position.x = f[1] / 4)); m.add(d); return d; });
  const slide = m.add(at(leaf(c[1]), c[0], 1.5, D * 1.205)); slide.add(box(0.04, 0.7, 0.08, O, 0.42, -0.1, 0, 0.015));
  m.part('いきさきの かんばん', 'バスが どこへ いくか、ひかる もじで おしえて くれるよ。', 5.54, 2.66, -0.2);
  m.part('とびら', '「プシュー」と ひらく。のりおりは ほどうの ある ひだりがわ。', 0, 0.2, -0.08, slide);
  m.part('おおきな まど', 'うんてんしゅさんが まわりを よく みられるように、まどが おおきい。', 5.52, 1.9, -0.6);
  m.part('ひくい ゆか', 'ゆかが ひくいから、ベビーカーや くるまいすでも のりやすいよ。', 1.6, 0.5, -1.27);
  m.update = ({ act }) => {
    const p = phase(act, 0, 0.6) * 1.45, w = f[1] / 2, x0 = f[0] - w, z = D * 1.205;
    fold[0].position.set(x0, 1.5, z); fold[0].rotation.y = -D * -p; // 折れ戸は 車内がわへ
    fold[1].position.set(x0 + Math.cos(p) * w, 1.5, z - D * Math.sin(p) * w); fold[1].rotation.y = -p;
    slide.position.z = z + D * phase(act, 0.2, 0.4) * 0.09; slide.position.x = c[0] - phase(act, 0.35, 1) * (c[1] - 0.04);
  };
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
  up.add(box(3.6, 0.2, 2.6, DARK, -0.6, 0.08, 0), box(1.9, 1.05, 2.6, Y, -1.45, 0.68, 0, 0.14), box(0.6, 1.2, 2.68, '#3a3d45', -2.42, 0.68, 0, 0.16), box(1.4, 0.7, 0.9, Y, 0.35, 0.5, 0.85, 0.1), cyl(0.07, 0.5, DARK, -1.2, 1.4, 0.6), box(0.9, 0.5, 0.03, DARK, -1.4, 0.72, 1.3, 0.01), ...[-0.15, -0.05, 0.05, 0.15].map(d => box(0.84, 0.03, 0.03, '#6b717b', -1.4, 0.72 + d, 1.32, 0.008)), ...[0.2, 0.95].map(x => cyl(0.02, 0.5, STEEL, x, 1.08, 1.2)), box(0.8, 0.04, 0.04, STEEL, 0.575, 1.33, 1.2, 0.015));
  up.add(sign('はたらくぞ', 1.1, 0.28, '#3a3d45', null, -1.35, 0.72, -1.305, Math.PI), sign('20', 0.8, 0.5, '#f6b20e', null, -2.725, 0.75, 0, -Math.PI / 2));
  up.add(slab([[-0.45, 0.15], [1.05, 0.15], [1.15, 0.9], [0.85, 1.95], [-0.45, 1.95]], 0.95, Y, -0.8, 0.06), slab([[0.02, 0.45], [0.98, 0.45], [1.02, 0.9], [0.76, 1.75], [0.02, 1.75]], 0.98, GLASS, -0.8, 0.03), box(1.35, 0.07, 1.0, Y, 0.2, 1.97, -0.8, 0.03));
  up.add(bar(1.121, 1.0, 0.893, 1.8, 0.035, 0.76, GLASS, -0.8), bar(1.072, 0.32, 1.137, 0.8, 0.035, 0.76, GLASS, -0.8));
  // ブーム・アーム・バケット
  const boom = at(group(slab([[-0.2, -0.2], [0.2, -0.22], [2.6, 1.75], [5.1, 1.3], [5.25, 1.5], [5.1, 1.68], [2.4, 2.35], [-0.15, 0.22]], 0.42, Y, 0, 0.04), cyl(0.12, 0.6, STEEL, 0, 0, 0, 'z'), box(0.34, 0.3, 0.2, Y, 2.62, 2.26, 0, 0.04)), 0.6, 0.55, 0.1);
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
  const pistons = [[up, 1.15, 0.25, boom, 2.3, 1.75, 0.42], [up, 1.15, 0.25, boom, 2.3, 1.75, -0.22], [boom, 2.6, 2.4, arm, -0.65, 0.32, 0], [arm, 0.35, 0.42, pin, 0, 0, 0], [arm, 2.2, 0.08, pin, 0, 0, 0, 1], [bucket, -0.05, 0.36, pin, 0, 0, 0, 1]].map(([pa, ax, ay, pb, bx, by, z, link]) => {
    const g = link ? group(cyl(0.06, 1, '#565b64', 0, 0, 0, 'x')) : group(cyl(0.09, 1, '#3a3d45', 0, 0, 0, 'x'), cyl(0.05, 1, STEEL, 0, 0, 0, 'x')); g.traverse(o => { if (o.geometry) o.geometry.translate(0.5, 0, 0); }); pa.add(g); g.position.set(ax, ay, z);
    return { g, pa, pb, link, b: new THREE.Vector3(bx, by, 0), v: new THREE.Vector3() };
  });
  // [ブーム, アーム, バケット, 旋回, 土] の姿勢
  const REST = [0.16, -1.55, -0.9, 0, 0];
  const K = [REST, [-0.3, -0.75, 0.45, 0, 0], [-0.4, -1.55, -0.75, 0, 0.9], [0.12, -1.75, -1.5, 0, 1], [0.16, -1.3, -1.6, -0.9, 1], [0.2, -1.0, 0.2, -0.9, 0], REST];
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
  m.part('バケット', 'つちを すくう おおきな スプーン。さきに ギザギザの つめが あるよ。', 0.6, 0.1, -0.35, bucket);
  m.part('アーム', 'にんげんの うでと おなじ。ひじの ように まがるよ。', 1.3, 0.2, -0.2, arm);
  m.part('キャタピラ', 'でこぼこや どろの うえでも しずまずに すすめる「くつ」。', 1.2, 0.75, -1.42);
  m.part('うんてんせき', '2ほんの レバーで アームを うごかすよ。', 0.6, 1.3, -1.31, up);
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
  const m = new Model(), B = '#1f62c4';
  cabin(m, B, 3.82, { l: 2.02, b: 0.55, h: 2.85, w: 2.45, axle: 2.6, r: 0.62, ay: 0.52, no: '10-10', green: true });
  m.add(sides('のりもの建設', 0.78, 0.16, '#fff', 3.24, 1.4, 1.231));
  for (const s of [1, -1]) m.add(...[0.62, 0.84].map(y => box(1.05, 0.07, 0.05, '#d6dbdf', -0.02, y, s * 1.17, 0.015)), ...[-0.4, 0.35].flatMap(x => [box(0.05, 0.36, 0.05, DARK, x, 0.75, s * 1.13, 0.01), box(0.05, 0.05, 0.7, DARK, x, 0.88, s * 0.8, 0.01)]), ...[1.4, 0.2, -2].map(x => box(0.07, 0.06, 0.04, '#ff9a1f', x, 1.0, s * 1.2, 0.01)));
  for (const s of [1, -1]) m.add(box(7.0, 0.28, 0.16, DARK, 0.1, 0.9, s * 0.42, 0.02), box(0.85, 0.5, 0.45, STEEL, 1.15, 0.72, s * 0.95, 0.08), box(0.05, 0.14, 0.4, TAIL, -3.72, 0.8, s * 0.85, 0.02));
  m.add(box(0.1, 0.16, 2.3, DARK, -3.68, 0.8, 0));
  m.add(plate('10-10', -3.76, 0.62, -1, true), box(0.05, 0.12, 0.3, DARK, -3.7, 0.7, 0, 0.01));
  m.axle(2.6, 0.5, 0.3, 1.105); m.axle(-1.2, 0.5, 0.52, 0.94); m.axle(-2.5, 0.5, 0.52, 0.94);
  const bed = m.add(at(group(), -3.3, 1.12)), Y = '#e9edf0', L = 5.0;
  bed.add(box(L, 0.14, 2.44, Y, L / 2 - 0.35, 0.05, 0, 0.02), box(0.12, 1.86, 2.44, Y, L - 0.4, 0.93, 0, 0.03), box(1.0, 0.1, 2.44, Y, L + 0.04, 1.82, 0, 0.03));
  for (const s of [1, -1]) { bed.add(box(L, 0.95, 0.09, Y, L / 2 - 0.35, 0.52, s * 1.19, 0.02), box(L, 0.12, 0.14, B, L / 2 - 0.35, 1.0, s * 1.2, 0.03)); for (let i = 0; i < 6; i++) bed.add(box(0.1, 0.9, 0.08, '#cfd6db', -0.2 + i * 0.94, 0.5, s * 1.25, 0.02)); }
  bed.add(sides('のりもの 営 1010', 2.2, 0.34, '#1c2733', L / 2 - 0.35, 0.55, 1.296, '#eef1f3'));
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
  m.part('たくさんの タイヤ', 'おもい にもつを ささえるため、うしろは 2れつも あるよ。', -1.2, 0.55, 1.24);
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

/** 2t級の ごみ収集車: 長さ5.4 はば1.87 高さ2.4 */
export function garbage() {
  const m = new Model(), B = '#f4f6f5', G = '#3aa66a', F = 2.62;
  cabin(m, B, F, { l: 1.6, b: 0.42, h: 2.08, w: 1.82, axle: 1.62, r: 0.45, ay: 0.36, bumper: '#dfe3e6', no: '53-00' });
  m.add(sides('のりもの市', 0.58, 0.15, '#2a7d4f', F - 0.5, 1.0, 0.916), box(4.4, 0.2, 0.7, DARK, 0.2, 0.56, 0));
  // ごみを ためる はこ
  m.add(slab([[-1.35, 0.72], [0.92, 0.72], [0.92, 2.2], [0.78, 2.36], [-1.35, 2.36]], 1.8, B, 0, 0.09), box(2.2, 0.26, 1.815, G, -0.22, 0.98, 0, 0.01));
  for (const s of [1, -1]) m.add(...[0.6, -0.95].map(x => box(0.07, 1.4, 0.05, '#dce1e2', x, 1.55, s * 0.9, 0.015)), arch(-1.0, 0.36, 0.45, 0.56, s * 0.85), box(1.0, 0.24, 0.05, '#c9ced3', 0.25, 0.5, s * 0.82, 0.015));
  m.add(sides('ごみを へらそう', 1.35, 0.26, '#2a7d4f', -0.18, 1.72, 0.906));
  // うしろの なげいれ口
  const E = -2.68;
  for (const s of [1, -1]) m.add(slab([[-1.38, 2.36], [-1.85, 2.36], [-2.5, 1.95], [E, 1.05], [E, 0.55], [-2.45, 0.42], [-1.38, 0.55]], 0.09, G, s * 0.84, 0.02), box(0.06, 0.34, 0.14, TAIL, E - 0.02, 0.78, s * 0.8, 0.02), box(0.05, 0.12, 0.14, '#ff9a1f', E - 0.02, 1.0, s * 0.8, 0.02), cyl(0.035, 0.9, STEEL, -1.55, 1.9, s * 0.92));
  m.add(bar(-1.4, 2.32, -1.85, 2.32, 0.07, 1.62, G), bar(-1.85, 2.32, -2.42, 1.96, 0.07, 1.62, G), box(0.08, 0.5, 1.62, G, E + 0.05, 0.75, 0, 0.02), bar(-2.62, 0.52, -1.42, 0.56, 0.07, 1.62, '#5e666c'), box(0.06, 1.75, 1.62, '#2b2f34', -1.44, 1.45, 0, 0.01), box(0.12, 0.14, 1.7, DARK, E, 0.4, 0, 0.03), plate('53-00', E - 0.07, 0.42, -1));
  m.add(sign('きをつけてね', 1.0, 0.2, '#fff', null, E + 0.005, 0.84, 0, -Math.PI / 2));
  const press = m.add(at(group(cyl(0.07, 1.6, STEEL, 0, 0, 0, 'z'), box(0.09, 0.62, 1.56, '#8b949b', 0, -0.33, 0, 0.02), box(0.2, 0.07, 1.56, '#8b949b', -0.06, -0.63, 0, 0.02)), -1.98, 1.28));
  m.axle(1.62, 0.35, 0.2, 0.84); m.axle(-1.0, 0.35, 0.36, 0.71);
  const bags = ['#dfeaf0', '#8ec9e6', '#f0f0ea', '#a9d8b8'].map((c, i) => { const M = mat(c, { roughness: 0.6 }), b = group(ball(0.24, M, 0, 0, 0), new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 10), M)); b.children[0].scale.set(1, 0.92, 1); b.children[1].position.y = 0.26; b.children[1].rotation.x = Math.PI; b.userData.z = [-0.4, 0.35, -0.05, 0.5][i]; m.add(b); return b; });
  let t = 0;
  m.part('なげいれぐち', 'ここに ごみぶくろを ポイッと いれるよ。', E, 1.15, 0.5);
  m.part('まわる いた', 'ごみを ぎゅーっと おしつぶして、おくへ はこぶ。ちかづくと あぶないよ。', -0.05, -0.35, 0.3, press);
  m.part('ごみの はこ', 'つぶすから、みための なんばいもの ごみが はいるよ。', -0.2, 2.05, 0.92);
  m.part('うんてんせき', 'あさ はやくから まちを まわって、みちを きれいに するよ。', 2.0, 1.55, 0.94);
  m.update = ({ act: a, dt }) => {
    t = a < 0.01 ? 0 : t + dt; press.rotation.z = -t * 1.9 * a;
    bags.forEach((b, i) => {
      const u = ((t * 0.42 + i / 4) % 1), k = clamp(u / 0.5), e = clamp((u - 0.5) / 0.4);
      b.position.set(lerp(-3.9, -2.2, k) + e * 0.45, 0.26 + k * 0.62 + Math.sin(k * Math.PI) * 1.05, b.userData.z);
      b.rotation.z = -k * 3; b.scale.setScalar(Math.max(0.001, a * clamp(u / 0.06) * (1 - e))); b.visible = a > 0.01;
    });
  };
  return m;
}

/** 大型の ミキサー車: 長さ7.9 はば2.49 高さ3.7 */
export function mixer() {
  const m = new Model(), B = '#f3f5f6', G = '#1f8f6a', F = 3.9;
  cabin(m, G, F, { l: 2.0, b: 0.55, h: 2.8, w: 2.45, axle: 2.7, r: 0.62, ay: 0.52, no: '46-49', green: true });
  m.add(sides('のりもの生コン', 0.82, 0.15, '#fff', F - 0.6, 1.39, 1.231));
  for (const s of [1, -1]) m.add(box(7.0, 0.3, 0.16, DARK, 0.2, 0.92, s * 0.42, 0.02), ...[0.6, 0.82].map(y => box(1.3, 0.07, 0.05, '#d6dbdf', 0.1, y, s * 1.17, 0.015)), ...[-0.4, 0.6].flatMap(x => [box(0.05, 0.36, 0.05, DARK, x, 0.74, s * 1.13, 0.01), box(0.05, 0.05, 0.7, DARK, x, 0.88, s * 0.8, 0.01)]), box(1.9, 0.05, 0.6, '#c9ced3', -2.05, 1.09, s * 0.93, 0.02), box(0.05, 0.14, 0.4, TAIL, -3.9, 0.84, s * 0.85, 0.02));
  m.add(box(0.12, 0.18, 2.3, DARK, -3.84, 0.84, 0, 0.02), box(0.6, 0.1, 0.9, DARK, -3.55, 0.88, 0, 0.02), plate('46-49', -3.92, 0.6, -1, true), box(0.05, 0.2, 0.3, DARK, -3.86, 0.7, 0, 0.01));
  m.axle(2.7, 0.5, 0.3, 1.105); m.axle(-1.4, 0.5, 0.52, 0.94); m.axle(-2.7, 0.5, 0.52, 0.94);
  // ドラム: うしろが 高くなるように かたむけて のせる
  const prof = [[0, 0], [0.55, 0.02], [0.72, 0.12], [1.12, 1.15], [1.16, 1.4], [1.16, 2.3], [1.1, 2.55], [0.62, 4.3], [0.6, 4.5], [0.5, 4.52], [0.46, 4.2]];
  const cv = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), c = cv.getContext('2d'); c.fillStyle = B; c.fillRect(0, 0, 512, 512); c.strokeStyle = G; c.lineWidth = 40;
  for (let k = -3; k < 6; k++) { c.beginPath(); c.moveTo(-20, k * 170 - 7); c.lineTo(532, k * 170 + 177); c.stroke(); }
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const drum = mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(...p)), 56), new THREE.MeshStandardMaterial({ map, roughness: 0.35, side: THREE.DoubleSide }));
  const ring = mesh(new THREE.TorusGeometry(0.78, 0.06, 10, 56), STEEL, 0, 3.72, 0); ring.rotation.x = Math.PI / 2; drum.add(ring);
  const tilt = m.add(at(group(drum), 1.55, 1.95)); tilt.rotation.z = Math.PI / 2 - 0.26; // 軸を うしろ上へ
  m.add(box(0.5, 1.1, 1.1, DARK, 1.6, 1.55, 0, 0.05), cyl(0.3, 0.3, '#565b64', 1.52, 1.95, 0, 'x'), cyl(0.22, 0.9, '#7fb7d6', 1.5, 1.35, 0.85, 'x'), cyl(0.22, 0.9, '#7fb7d6', 1.5, 1.35, -0.85, 'x'));
  // うしろの 台・じょうご・シュート
  for (const s of [1, -1]) m.add(bar(-2.75, 1.05, -2.15, 2.15, 0.11, 0.1, B, s * 0.72), bar(-3.6, 1.0, -3.25, 3.0, 0.1, 0.09, B, s * 0.62), cyl(0.13, 0.16, STEEL, -2.15, 2.12, s * 0.62, 'z'), box(0.05, 1.9, 0.04, STEEL, -3.78, 1.9, s * 0.2 + 0.86, 0.01));
  for (let i = 0; i < 6; i++) m.add(box(0.04, 0.04, 0.4, STEEL, -3.78, 1.1 + i * 0.32, 0.86, 0.01));
  m.add(box(0.08, 0.1, 1.3, B, -3.26, 2.95, 0, 0.02), box(0.5, 0.06, 0.75, '#c9ced3', -3.55, 2.82, 0.8, 0.02));
  const hop = mesh(new THREE.CylinderGeometry(0.62, 0.26, 0.6, 4, 1, true), new THREE.MeshStandardMaterial({ color: B, roughness: 0.4, side: THREE.DoubleSide }), -3.2, 3.42, 0); hop.rotation.y = Math.PI / 4; m.add(hop);
  const guide = slab([[-3.42, 2.05], [-3.02, 2.35], [-3.02, 2.75], [-3.5, 2.75]], 0.6, B, 0, 0.03); m.add(guide);
  const trough = l => group(box(l, 0.05, 0.44, '#cfd6da', l / 2, 0, 0, 0.015), ...[1, -1].map(s => box(l, 0.2, 0.05, G, l / 2, 0.08, s * 0.22, 0.015)));
  const chute = m.add(at(trough(1.35), -3.42, 2.0)), ext = at(trough(1.2), 0.1, 0.03); chute.add(ext);
  const CON = mat('#9ba0a3', { roughness: 0.75 }), flow = box(1, 0.09, 0.34, CON, 0, 0.07, 0, 0.03); flow.geometry.translate(0.5, 0, 0); chute.add(flow);
  const fall = m.add(cyl(0.12, 1, CON, 0, 0, 0, 'y', 0.15, 14)), pile = m.add(mesh(new THREE.SphereGeometry(1, 28, 10, 0, 7, 0, Math.PI / 2), CON));
  let spin = 0;
  m.part('ドラム', 'ぐるぐる まわって、なかの なまコンクリートが かたまらないように するよ。', -0.4, 2.6, 1.12);
  m.part('シュート', 'すべりだい みたいに、コンクリートを ながすよ。', 0.9, 0.2, 0.26, chute);
  m.part('じょうご', 'こうじょうで、ここから コンクリートを いれて もらうよ。', -3.2, 3.6, 0.42);
  m.part('みずの タンク', 'しごとの あと、この みずで ドラムを あらうよ。', 1.5, 1.4, 1.08);
  m.update = ({ act: a, dt, v }) => {
    spin += dt * (0.7 + a * 1.6); drum.rotation.y = spin;
    const p = phase(a, 0, 0.35), e = phase(a, 0.2, 0.5) * 1.12, th = lerp(-1.42, -0.42, p); chute.rotation.set(0, Math.PI, th); ext.position.x = 0.1 + e;
    const f = clamp((a - 0.5) / 0.18), L = (0.1 + e + 1.2) * f, tip = 0.1 + e + 1.2, tx = -3.42 - Math.cos(th) * tip, ty = 2.0 + Math.sin(th) * tip, q = clamp((a - 0.68) / 0.32);
    flow.visible = f > 0; flow.scale.x = Math.max(0.01, L); fall.visible = pile.visible = q > 0; fall.position.set(tx - 0.04, ty / 2, 0); fall.scale.y = Math.max(0.01, ty); pile.position.set(tx - 0.1, 0, 0); pile.scale.set(0.2 + q * 0.75, 0.05 + q * 0.38, 0.2 + q * 0.7);
  };
  return m;
}
