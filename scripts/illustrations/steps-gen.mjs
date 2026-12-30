// Generates the six symbols of the journey on /donate/ (Maria, 30 December 2026: "actual contextual icons of each of the things we
// are talking about", in "our current illustration style"): the family of symbols-a and spots2, one line weight, ancient objects.
//   step-gate     courses open to all: a marble gate, its doors open
//   step-theatre  new cycles and guest lectures: a theatre
//   step-tablet   interactive learning: a wax tablet, being written on
//   step-circle   community: people around one flame
//   step-owls     the younger generations: an owl and its owlet
//   step-book     books: an open book, an olive sprig growing from it
//   node scripts/illustrations/steps-gen.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { PAPER, TAU, P, arc, band, circle, dot, ellipse, line, path, poly, spline, svg } from './symbols-a-lib.mjs';
import { leaf } from './spots2-lib.mjs';

const dir = new URL('../../src/assets/illustrations/', import.meta.url);
const W = 320;
const H = 300;
const CX = W / 2;
const flip = (pts) => pts.map(([x, y]) => [W - x, y]);
const both = (draw) => draw((p) => p) + draw((p) => [W - p[0], p[1]]);
const rect = (x0, y0, x1, y1, fill = PAPER) => path(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true), fill);
const polar = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
// the small four-pointed star of the set
const star = (x, y, r) => {
  const q = r * 0.14;
  return path(`M${P(x, y - r)}Q${P(x + q, y - q)} ${P(x + r, y)}Q${P(x + q, y + q)} ${P(x, y + r)}Q${P(x - q, y + q)} ${P(x - r, y)}Q${P(x - q, y - q)} ${P(x, y - r)}Z`, PAPER);
};

function gate() {
  const o = [rect(34, 278, 286, 290), rect(48, 266, 272, 278)];
  // what stands behind the doors: a stair, and the sun
  for (let i = 0; i < 6; i++) {
    const y = 254 - i * 11 + i * i * 0.55;
    o.push(line([118 + i * 5, y], [202 - i * 5, y]));
    if (i) o.push(line([118 + i * 5, y], [118 + i * 5, 254 - (i - 1) * 11 + (i - 1) ** 2 * 0.55]), line([202 - i * 5, y], [202 - i * 5, 254 - (i - 1) * 11 + (i - 1) ** 2 * 0.55]));
  }
  o.push(dot(CX, 142, 3.4), circle(CX, 142, 12));
  for (let i = 0; i < 16; i++) o.push(line(polar(CX, 142, 18, (i / 16) * TAU), polar(CX, 142, i % 2 ? 26 : 34, (i / 16) * TAU)));
  o.push(both((m) => {
    const q = (pts) => path(poly(pts.map(m), true), PAPER);
    const d = [q([[90, 74], [116, 90], [116, 254], [90, 266]])];
    for (const [t, b] of [[0.06, 0.3], [0.36, 0.64], [0.7, 0.94]]) {
      const y = (x, k) => { const a = 74 + ((x - 90) / 26) * 16; const z = 266 - ((x - 90) / 26) * 12; return a + (z - a) * k; };
      d.push(path(poly([[96, y(96, t)], [111, y(111, t)], [111, y(111, b)], [96, y(96, b)]].map(m), true)));
    }
    // the jamb, with its rosettes
    d.push(q([[70, 74], [90, 74], [90, 266], [70, 266]]));
    for (let i = 0; i < 9; i++) { const [x, y] = m([80, 86 + i * 21]); d.push(circle(x, y, 5.4), dot(x, y, 1.6)); }
    return d.join('');
  }));
  o.push(rect(62, 56, 258, 74), rect(50, 38, 270, 48), rect(56, 48, 264, 56));
  for (let i = 0; i < 9; i++) o.push(circle(80 + i * 20, 65, 4.6));
  o.push(path(`M${P(50, 38)}C${P(90, 34)} ${P(130, 24)} ${P(160, 12)}C${P(190, 24)} ${P(230, 34)} ${P(270, 38)}Z`, PAPER));
  o.push(leafPair(CX, 34, 40), circle(CX, 28, 4.4));
  return o.join('');
}
function leafPair(x, y, len) {
  return [0, 1].map((k) => { const l = leaf(x + (k ? -8 : 8), y - 3, k ? Math.PI - 0.1 : 0.1, len, 4.6); return path(l.outline, PAPER) + path(l.rib); }).join('');
}

function theatre() {
  const o = [];
  const cy = 178;
  const a0 = Math.PI - 0.24;
  const a1 = TAU + 0.24;
  const rows = [56, 68, 80, 92, 110, 122, 134, 146];
  const stairs = [0, 1, 2, 3, 4].map((i) => a0 + 0.16 + ((a1 - a0 - 0.32) * i) / 4);
  const half = 5;
  rows.forEach((r) => {
    let from = a0;
    for (const s of [...stairs, null]) {
      const g = Math.asin(half / r);
      const to = s === null ? a1 : s - g;
      if (to - from > 0.03) o.push(path(arc(CX, cy, r, from, to)));
      if (s !== null) from = s + g;
    }
  });
  for (const s of stairs) {
    for (const [r0, r1] of [[56, 92], [110, 146]]) {
      for (const k of [-1, 1]) o.push(line(polar(CX, cy, r0, s + k * Math.asin(half / r0)), polar(CX, cy, r1, s + k * Math.asin(half / r1))));
      for (let r = r0; r <= r1; r += 6) o.push(line(polar(CX, cy, r, s - Math.asin(half / r)), polar(CX, cy, r, s + Math.asin(half / r))));
    }
  }
  o.push(path(arc(CX, cy, 101, a0, a1)));
  o.push(circle(CX, cy, 42), circle(CX, cy, 36), star(CX, cy, 20));
  // the stage building
  o.push(rect(70, 280, 250, 290), rect(78, 272, 242, 280), rect(78, 232, 242, 240));
  for (let i = 0; i < 9; i++) {
    const x = 88 + i * 18;
    o.push(rect(x - 6, 240, x + 6, 244), line([x - 4, 244], [x - 4.6, 272]), line([x + 4, 244], [x + 4.6, 272]), line([x, 247], [x, 269]));
  }
  return o.join('');
}

function tablet() {
  const o = [];
  for (const y of [96, 150, 204]) o.push(ellipse(CX, y, 11, 5, 0));
  for (const x of [22, 166]) {
    o.push(path(`M${P(x + 6, 58)}H${x + 126}Q${P(x + 132, 58)} ${P(x + 132, 64)}V236Q${P(x + 132, 242)} ${P(x + 126, 242)}H${x + 6}Q${P(x, 242)} ${P(x, 236)}V64Q${P(x, 58)} ${P(x + 6, 58)}Z`, PAPER));
    o.push(rect(x + 13, 71, x + 119, 229, 'none'));
    for (const [px, py] of [[x + 6.5, 64.5], [x + 125.5, 64.5], [x + 6.5, 235.5], [x + 125.5, 235.5]]) o.push(dot(px, py, 1.7));
  }
  // α β γ, and lines of writing
  o.push(path('M48 116L59 86L70 116M52 106H66'), path('M80 116V86H89Q97 86 97 93Q97 100 89 100H80M89 100Q99 100 99 108Q99 116 89 116H80'), path('M110 116V86H127'));
  [134, 150, 166, 182, 198, 214].forEach((y, i) => {
    let d = `M48 ${y}`;
    const end = [128, 124, 128, 118, 128, 96][i];
    for (let x = 48; x < end - 8; x += 13 + ((x * 7 + i * 5) % 9)) { const w = Math.min(9 + ((x * 3 + i) % 8), end - x); d += `M${x} ${y}h${w}`; }
    o.push(path(d.replace(/^M48 \d+M/, 'M')));
  });
  // a figure being worked out
  const c = [232, 142];
  const t = [0, 1, 2].map((i) => polar(...c, 42, -Math.PI / 2 + (i * TAU) / 3));
  o.push(circle(...c, 42), path(poly(t, true)), line(c, t[0]), line(c, t[1]), line(c, t[2]), dot(...c, 3));
  o.push(path('M192 206H238M192 217H222'));
  // the stylus
  const a = [251, 176];
  const b = [306, 282];
  const u = [(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])];
  const at = (s, v) => [a[0] + u[0] * s - u[1] * v, a[1] + u[1] * s + u[0] * v];
  o.push(path(poly([a, at(22, 4.2), at(98, 4.2), at(104, 8.5), at(119, 8.5), at(119, -8.5), at(104, -8.5), at(98, -4.2), at(22, -4.2)], true), PAPER));
  o.push(line(at(22, 4.2), at(22, -4.2)), line(at(30, 4.2), at(30, -4.2)), line(at(36, 4.2), at(36, -4.2)), line(at(98, 4.2), at(98, -4.2)), line(at(104, 8.5), at(104, -8.5)));
  return o.join('');
}

function people() {
  // the site's own symbol of community (icon-community.svg), in the finer line of this set
  const o = [];
  const cy = 150;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * TAU;
    const at = (r, v) => { const p = polar(CX, cy, r, a); return [p[0] - Math.sin(a) * v, p[1] + Math.cos(a) * v]; };
    const shoulders = (w, r, foot) => path(spline([at(foot, -w), at(r - 9, -w * 0.98), at(r - 2, -w * 0.62), at(r, 0), at(r - 2, w * 0.62), at(r - 9, w * 0.98), at(foot, w)]));
    o.push(shoulders(29, 95, 62), shoulders(20, 86, 64), circle(...at(115, 0), 15.5, PAPER), circle(...at(115, 0), 9));
    o.push(star(...polar(CX, cy, 122, a + TAU / 12), 8));
  }
  // the hearth
  o.push(circle(CX, cy, 43, PAPER), circle(CX, cy, 36));
  for (let i = 0; i < 24; i++) o.push(line(polar(CX, cy, 36, (i / 24) * TAU), polar(CX, cy, 43, (i / 24) * TAU)));
  o.push(`<path d="M160 124C163 136 178 143 177 158C176 169 169 175 160 175C151 175 144 169 143 158C142.500 149 149 146 151 138C154 141 155 144 155.500 147C159 141 161 133 160 124Z" fill="var(--gold, #d9a43a)" data-gold/>`.replaceAll('.500', '.5'));
  o.push(`<path d="M160 151C162 157 168 160 167 167C166.500 172 164 175 160 175C156 175 153 172 153 167C153 162 159 158 160 151Z" fill="#fbf7ec"/>`.replaceAll('.500', '.5'));
  return o.join('');
}

function owls() {
  const o = [];
  const src = readFileSync(new URL('hero-a-owl.svg', dir), 'utf8').match(/<(?:path|circle|ellipse)[^>]*\/>/g).map((s) => s.replaceAll('var(--cut, #f2e9d3)', PAPER));
  const body = src.findIndex((s) => s.includes('M214 32C'));
  const k = 0.96;
  const big = (parts) => `<g transform="translate(${118 - 214 * k} ${222 - 202 * k}) scale(${k})" stroke-width="${2.5 / k}">${parts.join('')}</g>`;
  o.push(big(src.slice(0, 2)));
  // the branch, with olive leaves
  const b = band([[12, 238], [80, 236], [160, 229], [240, 217], [308, 196]], (t) => 9 - t * 5);
  for (const [x, y, a, l] of [[44, 234, -2.45, 38], [66, 241, 0.75, 38], [178, 231, 0.7, 38], [262, 210, -1.1, 36], [276, 211, 0.5, 36], [292, 202, -0.75, 34]]) {
    const f = leaf(x, y, a, l, 8);
    o.push(path(f.outline, PAPER), path(f.rib));
  }
  for (const [x, y] of [[92, 254], [240, 236]]) o.push(path(`M${P(x - 1, y - 18)}q3 6 1 9`), ellipse(x, y + 1, 7, 9.5, 0, PAPER));
  o.push(path(b.d, PAPER));
  o.push(big(src.slice(body)));
  // the owlet: all eyes and down
  const x = 218;
  o.push(path(`M${P(x, 128)}C${P(x + 27, 128)} ${P(x + 38, 147)} ${P(x + 37, 173)}C${P(x + 36, 199)} ${P(x + 20, 214)} ${P(x, 219)}C${P(x - 20, 214)} ${P(x - 36, 199)} ${P(x - 37, 173)}C${P(x - 38, 147)} ${P(x - 27, 128)} ${P(x, 128)}Z`, PAPER));
  o.push(path(`M${x - 9} 130L${x - 6} 119L${x} 127L${x + 6} 118L${x + 9} 130`));
  for (const s of [-1, 1]) {
    o.push(circle(x + s * 15.5, 157, 13.5), `<circle cx="${x + s * 14}" cy="157" r="6" fill="currentColor"/>`);
    o.push(path(`M${P(x + s * 36.5, 180)}C${P(x + s * 27, 186)} ${P(x + s * 23, 198)} ${P(x + s * 17, 211)}`), path(`M${x + s * 11} 216v7M${x + s * 6} 217v7`));
  }
  o.push(`<path d="M${x - 5} 164Q${x} 159 ${x + 5} 164Q${x + 2.5} 173 ${x} 177Q${x - 2.5} 173 ${x - 5} 164Z" fill="currentColor"/>`);
  o.push(path(`M${x - 18} 184q6 9 12 0q6 9 12 0q6 9 12 0`), path(`M${x - 12} 196q6 9 12 0q6 9 12 0`));
  o.push(star(272, 92, 12), star(222, 62, 8), star(34, 96, 8), star(286, 148, 6));
  return o.join('').replaceAll('fill="currentColor"/>', 'fill="currentColor" data-nodraw=""/>');
}

function book() {
  const o = [];
  // the sprig
  const stem = [[160, 186], [157, 150], [163, 108], [159, 66], [161, 34]];
  const leaves = [[158, 164, 1], [159, 146, -1], [161, 126, 1], [162, 108, -1], [161, 88, 1], [160, 70, -1], [160, 52, 1]];
  for (const [x, y, s] of leaves) {
    const l = leaf(x, y, s > 0 ? -0.55 : Math.PI + 0.55, 46 - (164 - y) * 0.1, 8.5);
    o.push(path(l.outline, PAPER), path(l.rib));
  }
  const top = leaf(161, 36, -Math.PI / 2 + 0.05, 30, 6.5);
  o.push(path(top.outline, PAPER), path(top.rib), path(spline(stem)));
  for (const [x, y, s] of [[158, 152, 1], [162, 114, 1], [161, 96, -1]]) o.push(path(`M${P(x, y)}q${s * 7} 1 ${s * 10} 8`), ellipse(x + s * 11, y + 16, 5.6, 8, s * -12, PAPER));
  // cover, leaves of paper, open pages
  const edge = (y) => `C${P(130, y - 20)} ${P(78, y - 24)} ${P(28, y - 8)}`;
  o.push(both((m) => {
    const s = m([0, 0])[0] ? -1 : 1;
    const X = (x) => (s > 0 ? x : W - x);
    const page = (y0, y1) => `M${P(X(160), y0)}C${P(X(130), y0 - 20)} ${P(X(78), y0 - 24)} ${P(X(28), y0 - 8)}V${y1 - 8}C${P(X(78), y1 - 24)} ${P(X(130), y1 - 20)} ${P(X(160), y1)}Z`;
    const d = [path(`M${P(X(28), 188)}H${X(18)}V286C${P(X(76), 270)} ${P(X(132), 274)} ${P(X(160), 292)}`)];
    d.push(path(page(196, 284), PAPER));
    for (const k of [4.5, 9]) d.push(path(`M${P(X(28), 276 - k)}C${P(X(78), 260 - k)} ${P(X(130), 264 - k)} ${P(X(160), 284 - k)}`));
    for (let i = 0; i < 5; i++) {
      const y = 204 + i * 12;
      const x0 = s < 0 && i === 4 ? 84 : 42;
      const Y = (x) => { const t = (160 - x) / 132; return y - 3 * (1 - t) ** 2 * t * 20 - 3 * (1 - t) * t * t * 24 - t ** 3 * 8; };
      d.push(path(spline([146, 120, 94, 68, x0].filter((x) => x >= x0).map((x) => [X(x), Y(x)]))));
    }
    return d.join('');
  }));
  return o.join('');
}

for (const [name, draw] of Object.entries({ gate, theatre, tablet, circle: people, owls, book })) writeFileSync(new URL(`step-${name}.svg`, dir), svg(W, H, 2.5, draw()));
