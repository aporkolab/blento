// SELF-HOST (links.adamporkolab.com, 2026-12-11): apró SVG-építők a „ház” jelenethez.
// Minden rajz szövegként áll össze (SSR-ben is), és {@html}-lel kerül az oldalba.
export type Attrs = Record<string, string | number | undefined>;
export type Pt = [number, number];

const num = (v: number) => String(Math.round(v * 10) / 10);
/** egy tizedesre kerekített szám útvonal-adatokhoz */
export const n1 = num;
const val = (v: string | number) => (typeof v === 'number' ? num(v) : v);

export const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function attrs(a: Attrs) {
	let out = '';
	for (const [k, v] of Object.entries(a)) {
		if (v === undefined || v === '') continue;
		out += ` ${k}="${val(v)}"`;
	}
	return out;
}

export const el = (tag: string, a: Attrs, inner = '') => `<${tag}${attrs(a)}>${inner}</${tag}>`;
export const g = (inner: string, a: Attrs = {}) => el('g', a, inner);

export const rect = (x: number, y: number, w: number, h: number, fill: string, a: Attrs = {}) =>
	el('rect', { x, y, width: w, height: h, fill, ...a });

export const poly = (pts: Pt[], fill: string, a: Attrs = {}) =>
	el('polygon', { points: pts.map(([x, y]) => `${num(x)},${num(y)}`).join(' '), fill, ...a });

export const path = (d: string, fill: string, a: Attrs = {}) => el('path', { d, fill, ...a });

export const circ = (cx: number, cy: number, r: number, fill: string, a: Attrs = {}) =>
	el('circle', { cx, cy, r, fill, ...a });

export const ell = (cx: number, cy: number, rx: number, ry: number, fill: string, a: Attrs = {}) =>
	el('ellipse', { cx, cy, rx, ry, fill, ...a });

export const line = (
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	stroke: string,
	w: number,
	a: Attrs = {}
) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, ...a });

export const frame = (x: number, y: number, w: number, h: number, stroke: string, sw: number) =>
	el('rect', { x, y, width: w, height: h, fill: 'none', stroke, 'stroke-width': sw });

/** determinisztikus véletlen (mulberry32): a csillagok és a fák minden rendereléskor ugyanott állnak */
export function rng(seed: number) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export const pick = <T>(r: () => number, xs: T[]) => xs[Math.floor(r() * xs.length)];
export const uni = (r: () => number, a: number, b: number) => a + (b - a) * r();

export function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
	const u = 1 - t;
	return [
		u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
		u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1]
	];
}

/** érintőpont: a (cx,cy,r) körhöz a (px,py) pontból húzott érintő „felső” vagy „alsó” ága */
export function tangent(
	cx: number,
	cy: number,
	r: number,
	px: number,
	py: number,
	top: boolean
): Pt {
	const d = Math.hypot(px - cx, py - cy);
	const a = Math.atan2(py - cy, px - cx);
	const o = Math.acos(Math.min(1, r / d));
	const t = top ? a - o : a + o;
	return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
}
