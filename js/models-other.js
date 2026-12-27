import * as THREE from 'three';
import { mat, GLASS, STEEL, DARK, LAMP, TAIL, box, cyl, ball, slab, bar, group, at, both, loft, sign, beacon, clamp, lerp, phase, Puffs, Model, curve } from './kit.js';


export function shinkansen() {
  const m = new Model(), W = '#f8f9fa', B = '#1c4fb8';
  // はな: 先は 分厚く丸い カモノハシ形。d は先端からの距離
  const roof = curve([[0, 1.36], [0.9, 1.6], [2.6, 2.0], [4.9, 2.5], [7.0, 3.32], [8.8, 3.63], [10.7, 3.7]], 0.9), wide = curve([[0, 2.35], [0.9, 2.62], [2.6, 2.98], [4.9, 3.24], [8, 3.36]], 0.9), square = curve([[0, 2.7], [3, 3.1], [9, 4.5]], 0.5);
  const f = x => { const d = 13.4 - x, q = Math.sqrt(1 - (1 - clamp(d / 1.1)) ** 2); return { b: lerp(0.78, 0.26, q), t: lerp(0.78, roof(d), q), w: 0.02 + (wide(d) - 0.02) * q ** 0.8, n: square(d) }; };
  const car = (x0, x1, lead) => loft(x0, x1, lead ? f : () => ({ b: 0.3, t: 3.7, w: 3.36, n: 4.5 }), W, (side, c, U, V, w, h) => {
    side(x0, x1, 0, 0.13, '#5b6470', 0, 4.5);
    side(x0, lead ? 12.2 : x1, 0.3, 0.38, B, 0, 4.5); side(x0, lead ? 9.4 : x1, 0.42, 0.445, B, 0, 4.5);
    const end = lead ? 0.2 : x1 - 2.4;
    for (let x = x0 + 2.4; x < end - 0.9; x += 1.55) side(x, x + 0.85, 0.53, 0.72, '#1d3040', 10, 4.5);
    for (const x of lead ? [x0 + 0.8, 1.0] : [x0 + 0.8, x1 - 1.7]) { side(x, x + 0.95, 0.15, 0.82, '#c9d1d8', 6, 4.5); side(x + 0.04, x + 0.91, 0.16, 0.81, W, 6, 4.5); side(x + 0.25, x + 0.7, 0.55, 0.75, '#1d3040', 6, 4.5); }
    if (lead) { // 運転席のまど
      c.fillStyle = '#14222e'; c.beginPath(); c.roundRect(U(5.9) * w, h * 0.385, (U(8.4) - U(5.9)) * w, h * 0.23, 60); c.fill();
      c.fillStyle = W; c.fillRect(U(5.9) * w, h * 0.497, (U(8.4) - U(5.9)) * w, h * 0.006);
      side(9.7, 11.1, 0.62, 0.8, '#5b6470', 40); side(9.8, 11.0, 0.64, 0.78, '#ffe9a0', 34); // ライト
      side(3.1, 3.9, 0.5, 0.7, '#1d3040', 14, 4.5);
    }
  }, { tex: [4096, 1024], steps: 96 });
  m.add(car(-13.1, 13.4, true), car(-38.6, -13.6, false));
  m.add(box(0.7, 3, 2.7, DARK, -13.35, 1.95, 0));
  for (const x of [5.2, -9.2, -17.5, -34.7]) { m.add(box(3.6, 0.35, 2.4, DARK, x, 0.5, 0)); for (const d of [-1.25, 1.25]) m.axle(x + d, 0.43, 0.13, 0.76, '#9aa3ab'); }
  m.add(box(2.2, 0.3, 1.8, '#dfe4e8', -26, 3.85, 0, 0.12));
  const pan = at(group(bar(0, 0, -0.9, 0.55, 0.06, 0.06, DARK), bar(-0.9, 0.55, 0.05, 1.1, 0.05, 0.05, DARK), box(0.12, 0.06, 1.9, DARK, 0.05, 1.13, 0)), -29, 3.75); m.add(pan);
  m.part('ながい はな', 'かぜを スイッと よけて、トンネルでも しずかに はしるための かたち。', 11.9, 1.75, 0.2);
  m.part('うんてんせき', 'うんてんしさんの まど。ずっと とおくまで みえるよ。', 7.2, 2.95, 0.5);
  m.part('ライト', 'まえを あかるく てらす。うしろに なると あかく ひかるよ。', 10.4, 1.55, 1.42);
  m.part('ちいさな まど', 'はやく はしっても へいきなように、まどは ちいさくて がんじょう。', -4, 2.45, 1.7);
  let sway = 0;
  m.update = ({ act, dt, v, time }) => { sway += dt; m.root.position.y = v > 1 ? Math.sin(time * 14) * 0.012 * (1 + act) : 0; m.root.rotation.x = v > 1 ? Math.sin(time * 1.7) * 0.004 : 0; };
  return m;
}

export function steam() {
  const m = new Model(), K = mat('#25272c', { roughness: 0.38, metalness: 0.3 }), R = '#b3201f', G = mat('#d8a53a', { metalness: 0.7, roughness: 0.3 });
  // ボイラー
  m.add(cyl(0.88, 8.0, K, 3.6, 2.6, 0, 'x'), cyl(0.94, 1.9, K, 7.5, 2.6, 0, 'x'), cyl(0.86, 0.12, '#3c3f46', 8.5, 2.6, 0, 'x'), ball(0.2, G, 8.58, 2.6, 0));
  for (const x of [0.6, 2.2, 3.8, 5.4]) m.add(cyl(0.895, 0.07, G, x, 2.6, 0, 'x'));
  m.add(cyl(0.3, 0.8, K, 7.6, 3.75, 0, 'y', 0.36), cyl(0.4, 0.1, G, 7.6, 4.12, 0));
  const dome = slab([[2.9, 3.2], [5.9, 3.2], [5.8, 3.75], [5.4, 3.9], [3.4, 3.9], [3.0, 3.75]], 0.8, K, 0, 0.15); m.add(dome);
  m.add(cyl(0.2, 0.32, STEEL, 8.35, 3.72, 0, 'x'), cyl(0.18, 0.04, LAMP, 8.53, 3.72, 0, 'x'));
  for (const s of [1, -1]) m.add(box(1.6, 1.62, 0.05, K, 7.55, 2.83, s * 1.25, 0.02), box(8.6, 0.09, 0.55, K, 4.1, 2.0, s * 1.18, 0.02), box(8.6, 0.05, 0.03, '#f2f2ee', 4.1, 2.0, s * 1.46, 0.005));
  // 運転室
  m.add(slab([[-2.3, 1.55], [-0.35, 1.55], [-0.35, 3.62], [-2.3, 3.62]], 2.75, K, 0, 0.04), slab([[-2.7, 3.6], [0, 3.6], [0, 3.72], [-2.7, 3.72]], 2.9, K, 0, 0.04));
  for (const s of [1, -1]) m.add(box(0.62, 0.7, 0.05, '#ffd98a', -0.95, 3.0, s * 1.37, 0.02), box(0.62, 0.7, 0.05, '#ffd98a', -1.75, 3.0, s * 1.37, 0.02), sign('D-3', 0.95, 0.3, '#f4e3b0', '#7c1c1a', -1.35, 2.2, s * 1.385, s > 0 ? 0 : Math.PI));
  m.add(sign('D-3', 0.95, 0.3, '#f4e3b0', '#7c1c1a', 8.6, 2.05, 0, Math.PI / 2));
  // 台わく・足まわり
  m.add(box(10.6, 0.5, 1.0, '#33363d', 3.2, 1.15, 0), box(0.22, 0.42, 2.7, R, 8.85, 1.1, 0));
  for (const s of [1, -1]) m.add(cyl(0.16, 0.42, STEEL, 9.05, 1.1, s * 0.85, 'x'), cyl(0.24, 0.05, STEEL, 9.27, 1.1, s * 0.85, 'x'), cyl(0.36, 1.35, K, 7.35, 1.05, s * 1.28, 'x'), cyl(0.28, 0.9, K, 7.35, 1.62, s * 1.22, 'x'));
  m.add(slab([[8.75, 0.15], [9.05, 0.15], [8.95, 1.0], [8.75, 1.0]], 2.0, K));
  m.add(box(0.3, 0.3, 0.2, K, 8.3, 3.5, 0, 0.03));
  // 小さい車輪を ささえる台車
  for (const x of [6.6, -1.2]) m.add(box(0.7, 0.55, 1.2, '#33363d', x, 0.72, 0));
  for (const x of [-4.9, -7.4]) { m.add(box(1.7, 0.5, 1.2, '#33363d', x, 0.7, 0)); for (const s of [1, -1]) m.add(box(2.1, 0.2, 0.1, '#33363d', x, 0.45, s * 0.98, 0.03), box(0.5, 0.55, 0.12, '#33363d', x, 0.72, s * 0.97, 0.03)); }
  const spoke = (x, r, s, rim) => {
    const g = at(group(new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.07, 10, 40), mat(rim)), cyl(0.17, 0.16, K, 0, 0, 0, 'z')), x, r, s * 0.8);
    g.children[0].castShadow = true;
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.add(bar(0, 0, Math.cos(a) * (r - 0.08), Math.sin(a) * (r - 0.08), 0.05, 0.05, K)); }
    g.userData.r = r; m.wheels.push(g); m.add(g); return g;
  };
  const DX = [0.6, 2.1, 3.6, 5.1], RR = 0.7, CR = 0.33;
  for (const s of [1, -1]) { DX.forEach(x => { const g = spoke(x, RR, s, '#e9ecee'); g.rotation.z = s > 0 ? 0 : Math.PI / 2; g.add(slab([[-0.6, -0.28], [-0.32, -0.55], [-0.1, -0.2], [-0.1, 0.2], [-0.32, 0.55], [-0.6, 0.28]], 0.09, K, 0, 0.02)); }); spoke(6.6, 0.43, s, '#e9ecee'); spoke(-1.2, 0.43, s, '#e9ecee'); }
  // 動輪をつなぐ棒(ロッド)
  const rods = [1, -1].map(s => { const side = box(4.75, 0.15, 0.07, STEEL, 0, 0, s * 1.0, 0.03), main = group(box(1, 0.13, 0.06, STEEL, 0.5, 0, 0, 0.02)), cross = box(0.4, 0.3, 0.16, STEEL, 0, 1.05, s * 1.28, 0.03), pist = cyl(0.05, 1.5, STEEL, 0, 1.05, s * 1.28, 'x'); m.add(side, main, cross, pist, box(1.6, 0.06, 0.12, '#555a63', 6.0, 1.3, s * 1.28, 0.01)); return { s, side, main, cross, pist }; });
  // 炭水車
  m.add(box(6.4, 1.7, 2.7, K, -6.1, 2.05, 0, 0.08), box(6.6, 0.3, 2.2, '#33363d', -6.1, 1.05, 0));
  for (const s of [1, -1]) m.add(box(3.4, 0.6, 0.08, K, -4.6, 3.15, s * 1.28, 0.02), box(6.3, 0.05, 0.03, '#f2f2ee', -6.1, 1.4, s * 1.36, 0.005));
  let sd = 3; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17 + rnd() * 0.16, 0), mat('#17181b', { flatShading: true, roughness: 0.5 })); const x = -6.1 + rnd() * 3; o.position.set(x, 2.95 + rnd() * 0.45, (rnd() - 0.5) * 2.2); o.castShadow = true; m.add(o); }
  for (const x of [-4.2, -5.6, -6.7, -8.1]) for (const s of [1, -1]) spoke(x, 0.43, s, '#e9ecee');
  const smoke = new Puffs(46, '#f3f1ec', 0.88); m.add(smoke);
  let acc = 0;
  m.part('えんとつ', 'せきたんを もやした けむりが 「シュッ シュッ ポッ ポッ」と でるよ。', 7.75, 4.0, 0.36);
  m.part('ボイラー', 'おゆを わかす おおきな やかん。じょうきの ちからで すすむよ。', 4.6, 3.0, 0.8);
  m.part('ロッド', 'タイヤを つなぐ ぼう。4つの しゃりんを いっしょに まわすよ。', 2.8, 0.85, 1.06);
  m.part('せきたん', 'くろい いしの ような ねんりょう。ここから すくって もやすよ。', -4.6, 3.45, 0.6);
  m.update = ({ dt, v, act }) => {
    for (const { s, side, main, cross, pist } of rods) {
      const a = m.wheels[0].rotation.z + (s > 0 ? 0 : Math.PI / 2), px = Math.cos(a) * CR, py = Math.sin(a) * CR;
      side.position.set((DX[0] + DX[3]) / 2 + px, RR + py, s * 1.0);
      const cx = DX[2] + px, cy = RR + py, L = 2.45, dy = 1.05 - cy, hx = cx + Math.sqrt(L * L - dy * dy);
      main.position.set(cx, cy, s * 1.12); main.scale.x = L; main.rotation.z = Math.atan2(dy, L); cross.position.x = hx; pist.position.x = hx + 0.75;
    }
    acc += dt * ((v > 0.5 ? 9 : 2.5) + act * 12);
    while (acc > 1) { acc--; smoke.emit(7.6, 4.2, 0, -v * 0.5 - 0.3, 2.2 + act * 3 + Math.random(), (Math.random() - 0.5) * 0.8, 0.6 + act * 0.7 + Math.random() * 0.3, 1.9); if (act > 0.3) smoke.emit(7.6, 0.7, Math.random() < 0.5 ? 1.5 : -1.5, 0.4 - v * 0.2, 0.3, (Math.random() - 0.5) * 5, 0.45, 1); }
    smoke.step(dt);
  };
  m.reset = () => smoke.clear();
  return m;
}

export function jet() {
  const m = new Model(), W = '#fbfcfd', B = '#1666c5', body = m.add(at(group(), 0, 0));
  const Y = 6.3, R = 3.25; // 胴体の中心の高さと半径
  const f = x => { const n = clamp((35 - x) / 9), t = clamp((x + 35) / 24), nk = Math.sin((n * Math.PI) / 2) ** 0.62, tk = 0.1 + 0.9 * Math.sin((t * Math.PI) / 2) ** 0.9; const top = Y - 0.7 + (R + 0.7) * Math.min(nk, 1), k = Math.min(nk, tk); return { t: lerp(Y + R, top, n < 1 ? 1 : 0) - (1 - tk) * 0.5, b: Y - 0.7 - (R - 0.7) * nk + (1 - tk) * (2 * R - 1), w: 2 * R * k, n: 2 }; };
  body.add(loft(-35, 35, f, W, (side, c, U, V, w, h) => {
    side(-35, 35, 0.0, 0.3, '#c8d1d9'); side(-35, 33.5, 0.42, 0.5, B); side(-35, 31, 0.36, 0.39, '#f2b01e');
    for (let x = -24; x < 28; x += 1.02) side(x, x + 0.5, 0.56, 0.645, '#20384a', 5);
    for (const x of [27.6, 14, 1, -12, -24.5]) { side(x, x + 1.15, 0.37, 0.72, '#9fb0bd', 4); side(x + 0.07, x + 1.08, 0.38, 0.715, W, 4); }
    c.fillStyle = B; c.fillRect(0, 0, U(-26) * w, h);
  }, { tex: [4096, 1024], steps: 96 }));
  // 2階のこぶ
  const g = x => { const n = clamp((32.6 - x) / 7), t = clamp((x - 5) / 12), k = Math.sin((n * Math.PI) / 2) ** 0.75, q = Math.sin((t * Math.PI) / 2); const s = Math.min(k, q); return { t: lerp(Y + 1.0, Y + 4.95, s), b: Y - 0.5, w: lerp(1.0, 5.3, s), n: 2.1 }; };
  body.add(loft(5, 32.6, g, W, (side, c, U, V, w, h) => { for (let x = 13; x < 26; x += 1.02) side(x, x + 0.5, 0.68, 0.77, '#20384a', 5); c.fillStyle = '#16252f'; c.beginPath(); c.roundRect(U(29.0) * w, h * 0.33, (U(30.9) - U(29.0)) * w, h * 0.34, 16); c.fill(); c.fillStyle = W; for (const y of [0.385, 0.44, 0.497, 0.555, 0.61]) c.fillRect(U(28.9) * w, h * y, 80, h * 0.007); }));
  // つばさ
  const wing = (pts, th, col) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), e = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: 0.18, bevelThickness: th * 0.45, bevelSegments: 3 }); e.rotateX(Math.PI / 2); const o = new THREE.Mesh(e, mat(col, { roughness: 0.35 })); o.castShadow = o.receiveShadow = true; return o; };
  const fans = [];
  for (const s of [1, -1]) {
    const wg = at(group(wing([[11, 0], [-5.5, 0], [-7.5, 10], [-15.5, 29.5], [-12, 29.5], [-10.5, 28]].map(([x, z]) => [x, z * s]), 0.55, '#dfe5ea')), 0, Y - 1.5, s * 2.2); wg.rotation.x = -s * 0.1; body.add(wg);
    const tip = slab([[-15.8, 0], [-12, 0], [-15, 2.1], [-16.4, 2.1]], 0.14, B, s * 29.6, 0.05); tip.position.y = -0.2; wg.add(tip);
    const ht = at(group(wing([[-27, 0], [-33, 0], [-36.2, 10], [-33.8, 10]].map(([x, z]) => [x, z * s]), 0.3, '#dfe5ea')), 0, Y + 0.9, s * 0.7); ht.rotation.x = -s * 0.12; body.add(ht);
    for (const [x, z] of [[4.2, 9.5], [-3.6, 18.6]]) {
      const e = at(group(), x, -2.5, s * z);
      const cowl = new THREE.Mesh(new THREE.LatheGeometry([[1.12, 2.4], [1.32, 2.5], [1.45, 2.1], [1.45, 0.4], [1.2, -1.2], [0.95, -1.8], [0.9, -1.6]].map(p => new THREE.Vector2(...p)), 40), mat(W, { side: THREE.DoubleSide, roughness: 0.3 })); cowl.rotation.z = -Math.PI / 2; cowl.castShadow = true;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.12, 10, 40), STEEL); ring.rotation.y = Math.PI / 2; ring.position.x = 2.42;
      const fan = at(group(ball(0.36, W, 0.15, 0, 0)), 1.9, 0); for (let i = 0; i < 18; i++) { const b = box(0.06, 1.12, 0.26, '#6f7a84', 0, 0.58, 0, 0.01); b.rotation.y = 0.5; const p = group(b); p.rotation.x = (i * Math.PI) / 9; fan.add(p); }
      fans.push(fan); e.add(cowl, ring, fan, cyl(0.7, 2.6, DARK, -1.6, 0, 0, 'x', 0.95), slab([[1.2, 1.3], [-2.4, 0.8], [-4.5, 2.2], [0.5, 2.6]], 0.35, W, 0, 0.1)); wg.add(e);
    }
  }
  body.add(slab([[-23.5, Y + 2.6], [-32.5, Y + 2.2], [-36.5, Y + 12.6], [-32.8, Y + 12.6]], 0.55, B, 0, 0.18));
  const mark = both((z, s) => { const o = cyl(1.5, 0.06, '#ffffff', -32.2, Y + 7.6, z, 'z'); return o; }, 0.29); body.add(mark);
  const mk2 = both((z, s) => cyl(0.95, 0.06, '#f2b01e', -32.2, Y + 7.6, z, 'z'), 0.32); body.add(mk2);
  // 足
  const gears = [];
  const leg = (x, z, len, n) => { const p = at(group(cyl(0.22, len, STEEL, 0, -len / 2, 0)), x, len + 0.62, z); for (let i = 0; i < n; i++) for (const s of [1, -1]) { const w = at(group(cyl(0.62, 0.42, '#23242a', 0, 0, 0, 'z'), cyl(0.3, 0.44, '#e5e8ea', 0, 0, 0, 'z')), (i - (n - 1) / 2) * 1.45, -len, s * 0.52); w.userData.r = 0.62; m.wheels.push(w); p.add(w); } if (n > 1) p.add(box(1.8, 0.2, 0.2, DARK, 0, -len, 0)); body.add(p); gears.push(p); };
  leg(26, 0, 3.0, 1); leg(-1.5, 1.9, 2.9, 2); leg(-1.5, -1.9, 2.9, 2); leg(1.6, 5.5, 3.9, 2); leg(1.6, -5.5, 3.9, 2);
  m.part('エンジン', 'くうきを すいこんで いきおいよく ふきだす。4つも あるよ。', 6.7, 3.6, 12.6, body);
  m.part('2かい', 'あたまの こぶは 2かいの おきゃくさんの へやと うんてんせき。', 24, Y + 4.6, 1.5, body);
  m.part('つばさ', 'かぜを うけて からだを うかせる。なかには ねんりょうも はいって いるよ。', -9, Y + 0.6, 22, body);
  m.part('しっぽの はね', 'まっすぐ とぶための はね。4かいだての ビルより たかい ところに あるよ。', -33.5, Y + 10.5, 0.4, body);
  m.update = ({ act: a, dt, v, time }) => {
    fans.forEach(o => (o.rotation.x += dt * (6 + v * 0.6 + a * 20)));
    m.alt = phase(a, 0.25, 1) * 130; body.position.y = a > 0.9 ? Math.sin(time * 0.9) * 0.5 : 0;
    body.rotation.z = (phase(a, 0.12, 0.35) - phase(a, 0.75, 1) * 0.65) * 0.2;
    body.position.y += Math.sin(Math.max(0, body.rotation.z)) * 3; // 機首を上げても 後ろのタイヤが沈まないように
    gears.forEach((p, i) => { p.rotation.z = phase(a, 0.45, 0.75) * 1.5; p.scale.setScalar(1 - phase(a, 0.65, 0.8) * 0.999); });
  };
  return m;
}

export function heli() {
  const m = new Model(), W = '#fbfbf8', R = '#e23a2e', body = m.add(group());
  const f = x => { const n = clamp((3.1 - x) / 2.5), t = clamp((x + 2.6) / 2.6), k = Math.sin((n * Math.PI) / 2) ** 0.6, q = 0.32 + 0.68 * Math.sin((t * Math.PI) / 2); const s = Math.min(k, q); return { b: 1.35 - 0.7 * k + (1 - q) * 1.15, t: 1.35 + 1.1 * Math.sin((n * Math.PI) / 2) ** 0.8 - (1 - q) * 0.25, w: 1.85 * s, n: 2.7 }; };
  body.add(loft(-2.6, 3.1, f, W, (side, c, U, V, w, h) => {
    side(-2.6, 3.1, 0, 0.2, R); side(-2.6, 0.9, 0.3, 0.36, R);
    c.fillStyle = '#17303f'; c.beginPath(); c.roundRect(U(1.55) * w, h * 0.2, (U(2.72) - U(1.55)) * w, h * 0.6, 70); c.fill(); c.fillStyle = W; c.fillRect(U(1.4) * w, h * 0.493, w * 0.24, h * 0.014);
    side(0.72, 1.42, 0.46, 0.86, '#17303f', 24); side(-0.62, 0.52, 0.5, 0.86, '#17303f', 24); side(0.6, 0.63, 0.15, 0.9, '#a5adb2'); side(-0.78, -0.75, 0.15, 0.9, '#a5adb2');
  }));
  body.add(loft(-7.1, -1.9, x => { const t = clamp((x + 7.1) / 5.2), r = lerp(0.15, 0.42, t); return { b: 2.0 - r, t: 2.0 + r, w: r * 1.7, n: 2.2 }; }, W, side => { side(-7.1, -1.9, 0.38, 0.62, R); }, { steps: 20 }));
  body.add(slab([[-1.7, 2.35], [0.75, 2.35], [0.5, 2.72], [-1.2, 2.8]], 1.05, R, 0, 0.12), slab([[-6.6, 2.0], [-7.15, 2.0], [-7.75, 3.4], [-7.25, 3.4]], 0.14, R, 0, 0.04), box(0.6, 0.06, 2.2, W, -6.1, 2.05, 0, 0.02));
  for (const s of [1, -1]) {
    body.add(box(0.5, 0.6, 0.05, R, -6.15, 2.1, s * 1.1, 0.02), cyl(0.05, 3.9, DARK, 0.25, 0.08, s * 1.05, 'x'), ball(0.05, DARK, 2.2, 0.08, s * 1.05), sign('ドクターヘリ', 0.95, 0.17, '#c62820', null, 0.12, 1.41, s * 0.94, s > 0 ? 0 : Math.PI));
    for (const x of [1.2, -0.8]) { const l = box(0.08, 0.88, 0.08, DARK, x, 0.45, s * 0.85, 0.02); l.rotation.x = -s * 0.42; body.add(l); }
  }
  const rotor = at(group(cyl(0.16, 0.2, DARK, 0, 0, 0)), -0.35, 3.08); body.add(cyl(0.08, 0.5, STEEL, -0.35, 2.9, 0), rotor);
  for (let i = 0; i < 4; i++) { const b = group(box(5.2, 0.035, 0.3, '#4b5058', 2.85, 0, 0, 0.01), box(0.45, 0.04, 0.3, '#f2c02e', 5.25, 0, 0, 0.01)); b.rotation.y = (i * Math.PI) / 2; b.rotation.z = -0.02; rotor.add(b); }
  const blurM = new THREE.MeshBasicMaterial({ color: '#4b5058', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }), disc = new THREE.Mesh(new THREE.CircleGeometry(5.45, 48), blurM); disc.rotation.x = Math.PI / 2; rotor.add(disc);
  const tail = at(group(), -7.45, 2.95, 0.16); for (let i = 0; i < 4; i++) { const b = group(box(0.13, 0.85, 0.03, '#4b5058', 0, 0.45, 0, 0.01)); b.rotation.z = (i * Math.PI) / 2; tail.add(b); } body.add(tail);
  const lamp = beacon(0.12, 0.12, 0.12, '#ff2218', -1.2, 2.88, 0); body.add(lamp);
  m.part('プロペラ', 'ぐるぐる まわって、からだを まっすぐ うえに もちあげるよ。', -0.35, 3.22, 0, body);
  m.part('しっぽの プロペラ', 'これが ないと からだが くるくる まわって しまうんだ。', -7.45, 3.0, 0.22, body);
  m.part('あし', 'タイヤの かわりの そり。ひろばや おくじょうにも おりられるよ。', 1.9, 0.14, 1.08, body);
  m.part('なかの ベッド', 'おいしゃさんが のって いて、そらの うえで てあてが できるよ。', -0.1, 1.9, 0.92, body);
  let sp = 0;
  m.update = ({ act: a, dt, v, time }) => {
    sp += ((v > 0.1 || a > 0.01 ? 1 : 0) - sp) * Math.min(1, dt * 1.5);
    rotor.rotation.y += dt * sp * 17; tail.rotation.z += dt * sp * 26; blurM.opacity = sp * 0.16; lamp.lit(sp * Math.max(0, Math.sin(time * 6)));
    m.alt = phase(a, 0.3, 1) * 14; body.position.y = a * Math.sin(time * 1.6) * 0.14; body.rotation.x = a * Math.sin(time * 1.1) * 0.025; body.rotation.z = -a * (v > 0.1 ? 0.09 : 0.02);
  };
  return m;
}

export function ship() {
  const m = new Model(), H = '#1d4e79', RED = '#b2372e', D = 9; // D = 水面から甲板まで
  const f = x => { const b = clamp((100 - x) / 34), s = clamp((x + 100) / 22), w = 32 * Math.min(Math.sin((b * Math.PI) / 2) ** 0.72, 0.72 + 0.28 * s); return { b: -10 + (1 - Math.min(1, b * 1.6)) ** 2 * 7 + (1 - s) ** 2 * 5, t: D + clamp((x - 78) / 22) * 4.5, w: Math.max(w, 0.6), n: 5.5 }; };
  m.add(loft(-100, 100, f, H, (side, c, U, V, w, h) => { side(-100, 100, 0, 0.55, RED); side(-100, 100, 0.55, 0.575, '#fff'); c.fillStyle = '#9d4a3c'; c.fillRect(0, h * 0.4, w, h * 0.2); c.fillStyle = H; c.fillRect(0, 0, 8, h); }));
  const bulb = ball(3, RED, 95, -5.5, 0); bulb.scale.set(2.2, 1, 0.9); m.add(bulb);
  for (const s of [1, -1]) m.add(sign('のりもの かいうん', 62, 7, '#fff', null, 6, 5.0, s * 16.08, s > 0 ? 0 : Math.PI));
  // 船橋
  const W = '#f6f7f5';
  m.add(box(13, 26, 27, W, -72, D + 13, 0, 0.6), box(10, 4.4, 33, W, -70.5, D + 28, 0, 0.5), box(0.8, 2, 31, GLASS, -65.6, D + 28.4, 0, 0.1), box(6, 1.2, 14, W, -72, D + 30.8, 0));
  for (let y = 0; y < 6; y++) for (let i = 0; i < 9; i++) m.add(box(0.3, 1.2, 1.2, GLASS, -65.5, D + 4 + y * 4, -11 + i * 2.75, 0.05));
  for (const s of [1, -1]) for (let y = 0; y < 6; y++) for (let i = 0; i < 4; i++) m.add(box(1.2, 1.2, 0.3, GLASS, -76.5 + i * 3, D + 4 + y * 4, s * 13.5, 0.05));
  m.add(cyl(0.4, 9, W, -72, D + 35, 0), box(0.5, 0.7, 7, STEEL, -72, D + 37, 0), box(9, 19, 11, H, -86, D + 9.5, 0, 0.8), box(9.2, 3.5, 11.2, '#f2b632', -86, D + 15, 0, 0.8), ...[-2.5, 0, 2.5].map(z => cyl(0.9, 3, DARK, -86, D + 20, z)));
  m.add(cyl(0.45, 13, W, 90, D + 9, 0), ...[1, -1].map(s => box(2.4, 3.4, 2.4, DARK, 85, 5, s * 10.9, 0.3)));
  for (const s of [1, -1]) { const lb = box(8, 2.4, 2.8, '#ff7a1a', -72, D + 9, s * 15.2, 1); m.add(lb); }
  // コンテナ
  const L = 12.2, CH = 2.6, CW = 2.44, cols = ['#d6443a', '#2c7fc0', '#e9a427', '#3a9a68', '#e8e6df', '#7a4e9c', '#e0702a'].map(c => new THREE.Color(c)), list = [];
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < 6; t++) for (let b = 0; b < 11; b++) { const x = -55 + b * 13.1, n = Math.min(12, Math.floor((f(x + 6).w - 4) / 2.6)); for (let r = 0; r < n; r++) if (t < 4 || rnd() > (t - 3) * 0.28) list.push([x, D + 1.6 + CH * (t + 0.5), (r - (n - 1) / 2) * 2.56, t]); }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(L, CH - 0.12, CW), mat('#ffffff', { roughness: 0.65 }), list.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  list.forEach((_, i) => im.setColorAt(i, cols[Math.floor(rnd() * cols.length)])); m.add(im);
  const M = new THREE.Matrix4(); let last = -1;
  const lay = a => { if (a === last) return; last = a; list.forEach(([x, y, z], i) => { const k = 1 - phase(a, (1 - i / list.length) * 0.8, (1 - i / list.length) * 0.8 + 0.2); const s = k < 0.02 ? 0.0001 : Math.min(1, k * 3); M.makeScale(s, s, s).setPosition(x, y + (1 - k) * 45, z); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
  lay(0);
  const smoke = new Puffs(16, '#e9ecee', 0.6); m.add(smoke); let acc = 0;
  m.part('コンテナ', 'おもちゃや たべものが はいった てつの はこ。トラックにも そのまま のるよ。', 25, D + 15.5, 15.4);
  m.part('そうじゅうしつ', 'せんちょうさんが ふねを うごかす へや。いちばん たかい ところに あるよ。', -65, D + 28.5, 8);
  m.part('えんとつ', 'おおきな エンジンの けむりが でる ところ。', -86, D + 19, 5.6);
  m.part('いかり', 'うみの そこに しずめて、ふねが ながされないように とめる おもり。', 86, 6, 10.9);
  m.update = ({ act, dt, v, time }) => { lay(act); m.root.position.y = Math.sin(time * 0.8) * 0.5; m.root.rotation.x = Math.sin(time * 0.6) * 0.006; acc += dt * (v > 0.5 ? 2.5 : 0.6); while (acc > 1) { acc--; smoke.emit(-86, D + 22, 0, -9, 5, 0, 4, 2.6); } smoke.step(dt); };
  m.reset = () => { smoke.clear(); lay(0); };
  return m;
}

export function rocket() {
  const m = new Model(), W = '#fafbfb', O = mat('#ee8a2c', { roughness: 0.75 }), body = m.add(at(group(), 0, 1.5));
  const nose = (r, h, col, y) => { const p = []; for (let i = 0; i <= 18; i++) { const t = i / 18; p.push(new THREE.Vector2(r * Math.sqrt(1 - t * t) + 0.001, h * t)); } const o = new THREE.Mesh(new THREE.LatheGeometry(p, 40), mat(col)); o.position.y = y; o.castShadow = o.receiveShadow = true; return o; };
  const upper = group(cyl(2, 10, O, 0, 33.5, 0), cyl(2.06, 8, W, 0, 42.2, 0), nose(2.06, 5.3, W, 46.2), cyl(2.08, 0.5, '#1666c5', 0, 38.4, 0), cyl(2.02, 1.2, '#30343c', 0, 28.2, 0), cyl(0.75, 1.8, DARK, 0, 27, 0, 'y', 0.4));
  const core = group(cyl(2, 24.5, O, 0, 15.2, 0), cyl(2.04, 3.2, W, 0, 1.9, 0), cyl(2.03, 1.1, '#30343c', 0, 27.6, 0), cyl(1.1, 2.2, DARK, 0, -0.4, 0, 'y', 0.55), cyl(2.03, 0.8, W, 0, 12.4, 0));
  for (const a of [0.55, 0.55 + Math.PI]) { const s = sign('NIPPON', 11, 1.7, '#22262c', null, 0, 20, 0); s.rotation.set(0, a, Math.PI / 2, 'YXZ'); s.position.set(Math.sin(a) * 2.06, 20, Math.cos(a) * 2.06); core.add(s); }
  body.add(core, upper);
  const srb = [1, -1].map(s => { const g = at(group(cyl(1.25, 12.6, W, 0, 7.5, 0), nose(1.25, 2.4, W, 13.8), cyl(1.27, 0.5, '#d8262c', 0, 12.8, 0), cyl(1.27, 0.5, '#d8262c', 0, 2.4, 0), cyl(0.95, 1.6, DARK, 0, 0.4, 0, 'y', 0.5), box(0.5, 0.3, 0.5, DARK, -s * 1.3, 11.5, 0), box(0.5, 0.3, 0.5, DARK, -s * 1.3, 3.4, 0)), s * 3.35, 0); body.add(g); return g; });
  const flameM = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.88, depthWrite: false });
  const flame = (r, h, x, p) => { const g = at(group(), x, -1.3); for (const [k, c] of [[1, '#ff7a1c'], [0.62, '#ffd257'], [0.34, '#ffffff']]) { const o = new THREE.Mesh(new THREE.ConeGeometry(r * k, h * k, 24, 1, true), flameM(c)); o.rotation.x = Math.PI; o.position.y = (-h * k) / 2; o.renderOrder = 3 - k; g.add(o); } p.add(g); return g; };
  const flames = [flame(1.3, 15, 0, core), flame(1.35, 17, 0, srb[0]), flame(1.35, 17, 0, srb[1])], f2 = flame(0.8, 8, 0, upper); f2.position.y = 26.3;
  const smoke = new Puffs(60, '#f2efe9', 0.92); m.add(smoke); let acc = 0;
  m.part('あたまの カバー', 'なかに じんこうえいせいが はいって いる。うちゅうに つくと パカッと はずれるよ。', 0.6, 43, 1.9, upper);
  m.part('ほじょロケット', 'さいしょの 2ふんくらい おてつだい。つかいおわると きりはなすよ。', 0.3, 8, 1.2, srb[0]);
  m.part('ねんりょうタンク', 'オレンジいろの なかは とっても つめたい ねんりょうで いっぱい。', 0.5, 17, 1.95, core);
  m.part('エンジン', 'ほのおを したに ふきだして、その はんどうで とびあがる。', 0.6, 0, 1.0, core);
  m.update = ({ act: a, dt, time }) => {
    const on = a > 0.03, sep = phase(a, 0.62, 0.8), s2 = phase(a, 0.84, 1);
    m.alt = phase(a, 0.12, 0.8) ** 1.6 * 420; m.space = phase(a, 0.3, 0.72);
    body.position.x = on && a < 0.6 ? Math.sin(time * 60) * 0.05 : 0;
    const fl = 0.9 + Math.sin(time * 47) * 0.08 + Math.sin(time * 31) * 0.06;
    flames.forEach((g, i) => { g.visible = on && (i ? sep < 0.01 : s2 < 0.01); g.scale.set(1, phase(a, 0.03, 0.12) * fl, 1); });
    f2.visible = s2 > 0.5; f2.scale.set(1, fl, 1);
    srb.forEach((g, i) => { const s = i ? -1 : 1; g.position.set(s * (3.35 + sep * 16), -sep * 34, 0); g.rotation.z = -s * sep * 0.9; });
    core.position.y = -s2 * 26; core.rotation.z = s2 * 0.12;
    if (on && a < 0.42) { acc += dt * 34; while (acc > 1) { acc--; const q = Math.random() * 6.3, k = 9 + Math.random() * 8; smoke.emit(Math.cos(q) * 2, 1 - m.alt * 0.55, Math.sin(q) * 2, Math.cos(q) * k, 1.5 - m.alt * 0.2, Math.sin(q) * k, 3.4 + Math.random() * 2, 1.7); } }
    smoke.step(dt);
  };
  m.reset = () => { smoke.clear(); m.space = 0; };
  return m;
}

/** くらべる用の こども(身長1.1m) */
export function child() {
  const g = group(cyl(0.13, 0.36, '#2f6fd0', 0, 0.56, 0, 'y', 0.1), ball(0.13, '#ffd9b8', 0, 0.88, 0), cyl(0.2, 0.02, '#ffd21f', 0.02, 0.95, 0), ball(0.125, '#ffd21f', 0, 0.97, 0));
  for (const s of [1, -1]) { g.add(cyl(0.045, 0.4, '#ffd9b8', 0, 0.2, s * 0.06), box(0.14, 0.06, 0.08, '#d8262c', 0.02, 0.03, s * 0.06, 0.02)); const a = cyl(0.032, 0.32, '#ffd9b8', 0, s > 0 ? 0.84 : 0.56, s * 0.19); a.rotation.x = s > 0 ? 0.55 : -0.35; g.add(a); }
  return g;
}
