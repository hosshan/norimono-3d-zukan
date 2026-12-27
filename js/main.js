import { Stage } from './stage.js';
import { GROUPS, VEHICLES, byId } from './data.js';
import * as sound from './sound.js';
import { Object3D } from 'three';

const $ = id => document.getElementById(id), KEY = 'norimono-zukan-found';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let found = {}; try { found = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const probe = new Object3D();
let id = VEHICLES[0].id, compare = false, open = -1, dots = [], tags = [], tick = 0;
const group = v => GROUPS.find(g => g[0] === v.group);
const seen = v => (Array.isArray(found[v]) ? found[v] : []);
const done = v => seen(v).length >= 4;

let stage;
try { stage = new Stage($('view'), { onFrame, onAct: buttons }); } catch (e) { console.error(e); $('wait').textContent = 'この きかいでは 3Dを ひょうじ できませんでした。'; throw e; }

// ── たな ──
for (const [g, label, color] of GROUPS) {
  const sec = el('section'); sec.style.setProperty('--c', color); sec.append(el('h2', '', label)); const row = el('div', 'row');
  for (const v of VEHICLES.filter(v => v.group === g)) { const b = el('button', 'card'); b.id = 'card-' + v.id; b.append(el('span', 'pic'), el('b', v.name.length > 8 ? 'long' : '', v.name)); b.onclick = () => pick(v.id); row.append(b); }
  sec.append(row); $('shelf').append(sec);
}
function marks() { for (const v of VEHICLES) { const c = $('card-' + v.id); c.setAttribute('aria-pressed', v.id === id); c.classList.toggle('done', done(v.id)); } }

function pick(next, first) {
  id = next;
  if (compare) stage.focus(id); else { stage.show(id); makeDots(); }
  info(); marks(); $('card-' + id).scrollIntoView({ block: 'nearest', inline: 'center', behavior: first ? 'auto' : 'smooth' });
  if (!first) history.replaceState(null, '', '#' + id);
}
function mode(on) {
  compare = on; closePart(); $('m-book').setAttribute('aria-pressed', !on); $('m-size').setAttribute('aria-pressed', on); document.body.classList.toggle('compare', on);
  if (on) { stage.openCompare(id); makeTags(); info(); } else pick(id);
}

// ── せつめい ──
function info() {
  const v = byId[id], [, label, color] = group(v); $('panel').style.setProperty('--c', color); $('kind').textContent = label; $('name').textContent = v.name; $('text').textContent = v.text; $('trivia').textContent = v.trivia;
  $('facts').replaceChildren(...v.facts.map(([k, n, u]) => { const d = el('div'); d.append(el('dt', '', k)); const x = el('dd'); x.append(el('strong', '', n), ' ' + u); d.append(x); return d; }));
  $('kids').textContent = Math.round(v.len / 1.1); $('kidsWay').textContent = v.tall ? 'たてに つんだ' : 'よこに ねころんだ';
  $('bars').replaceChildren(...[...VEHICLES].sort((a, b) => a.len - b.len).map(o => { const b = el('button'); b.setAttribute('aria-pressed', o.id === id); b.style.setProperty('--c', group(o)[2]); b.append(el('span', '', o.name)); const t = el('i'); t.style.width = Math.max(1.5, (o.len / 200) * 100) + '%'; const w = el('span', 'track'); w.append(t); b.append(w, el('em', '', o.len + 'm')); b.onclick = () => pick(o.id); return b; }));
  parts(); buttons();
}
function parts() {
  const s = seen(id); $('count').textContent = done(id) ? 'ぜんぶ みつけた!' : `あと ${4 - s.length}こ`;
  $('parts').replaceChildren(...stage.model(id).parts.map((p, i) => { const b = el('button', s.includes(i) ? 'got' : '', p.name); b.setAttribute('aria-pressed', i === open); b.onclick = () => part(i); return b; }));
}
function buttons() {
  const v = byId[id]; $('run').hidden = !v.pace; $('run').textContent = stage.run ? 'とめる' : v.group === 'sea' || v.group === 'sky' ? 'すすむ' : 'はしる'; $('act').textContent = v.act[stage.goal ? 1 : 0]; $('act').setAttribute('aria-pressed', !!stage.goal);
}

// ── ぶひんの しるし ──
function makeDots() { closePart(); tags = []; $('marks').replaceChildren(...(dots = stage.m.parts.map((p, i) => { const b = el('button', 'dot'); b.setAttribute('aria-label', p.name); b.onclick = () => part(i); return b; }))); }
function makeTags() { dots = []; $('marks').replaceChildren(...(tags = VEHICLES.map(v => { const b = el('button', 'tag', v.name); b.append(el('small', '', v.len + 'm')); b.onclick = () => pick(v.id); b.dataset.id = v.id; return b; }))); }
function part(i) {
  if (open === i) return closePart();
  open = i; const p = stage.m.parts[i]; $('bubName').textContent = p.name; $('bubText').textContent = p.text; $('bubble').hidden = false;
  const s = seen(id), was = done(id); if (!s.includes(i)) { found[id] = [...s, i]; try { localStorage.setItem(KEY, JSON.stringify(found)); } catch {} }
  !was && done(id) ? sound.fanfare() : sound.pop(); parts(); marks();
}
function closePart() { open = -1; $('bubble').hidden = true; if (!compare && stage.m) parts(); }
const put = (e, x, y) => (e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);

function onFrame() {
  tick++;
  dots.forEach((d, i) => {
    const o = stage.m.parts[i].o, p = stage.project(o); put(d, p.x, p.y);
    if ((tick + i * 3) % 12 === 0) d.classList.toggle('behind', stage.hidden(o));
    d.classList.toggle('found', seen(id).includes(i)); d.classList.toggle('on', i === open);
    if (i === open) { const b = $('bubble'), w = b.offsetWidth, h = b.offsetHeight, up = p.y - h - 26 > 8; put(b, Math.min(stage.w - w - 10, Math.max(10, p.x - w / 2)), Math.min(stage.h - h - 8, Math.max(8, up ? p.y - h - 26 : p.y + 26))); }
  });
  for (const t of tags) {
    const s = stage.spots[t.dataset.id], { k, x } = stage.at, me = t.dataset.id === id; probe.position.set((s.x - x) * k, s.h * k + 0.25, 0); probe.updateMatrixWorld(); const p = stage.project(probe);
    const wide = (s.l * k * stage.h) / (2 * Math.tan(Math.PI / 12) * p.far); t.hidden = !me && (wide < 74 || p.x < 50 || p.x > stage.w - 50); put(t, p.x, Math.max(44, p.y)); t.classList.toggle('on', me);
  }
}

// たて長の画面では、ボタンを押したら3Dが見える位置へもどす
$('panel').addEventListener('click', e => { if (e.target.closest('#act,#run,#parts button,#bars button') && $('stage').getBoundingClientRect().top < 0) $('stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
$('run').onclick = () => stage.setRun(!stage.run);
$('act').onclick = () => { const on = !stage.goal; stage.setAct(on); if (on) sound.play(id); };
$('snd').onclick = () => sound.play(id);
$('home').onclick = () => (compare ? stage.focus(id) : stage.home());
$('m-book').onclick = () => compare && mode(false); $('m-size').onclick = () => compare || mode(true);
$('bubClose').onclick = closePart; addEventListener('keydown', e => e.key === 'Escape' && closePart());
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h === 'size') compare || mode(true); else if (byId[h] && h !== id) pick(h); });

const h = location.hash.slice(1); pick(byId[h] ? h : id, true); if (h === 'size') mode(true);
$('wait').remove();
// 絵は1まいずつ、画面を止めないように用意する
for (const v of VEHICLES) { await new Promise(r => setTimeout(r, 30)); const im = new Image(); im.alt = ''; im.src = stage.thumb(v.id); $('card-' + v.id).firstChild.append(im); }
document.body.dataset.ready = 1;
