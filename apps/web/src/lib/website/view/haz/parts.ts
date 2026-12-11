// SELF-HOST (links.adamporkolab.com, 2026-12-11): a ház építőelemei (papírkivágás-stílus).
// A koordináták a hívó rajzának egységeiben vannak; a belsők (bútorok) saját dobozban készülnek,
// és a place() teszi őket az ablakba, alulra igazítva, arányosan kicsinyítve.
import {
	circ,
	ell,
	el,
	frame,
	g,
	line,
	n1,
	path,
	poly,
	rect,
	rng,
	uni,
	pick,
	bez,
	type Pt
} from './svg';

export const C = {
	sky: '#232852',
	star: '#EFE6C9',
	moon: '#EEE4C6',
	moonDark: '#2C3162',
	hill: '#1A1E3F',
	neigh: '#14172F',
	neighWin: '#2A2E4C',
	facade: '#101328',
	relief: '#1B1F3B',
	relief2: '#232848',
	ground: '#121530',
	roof: '#0C0E1E',
	glass: '#0A0B17',
	frame: '#0C0E1F',
	warm: '#F2C46D',
	warm2: '#EDB25A',
	amber: '#E8A64A',
	cool: '#C9D5DF',
	devGlass: '#33507F',
	gold: '#D8B35C',
	sil: '#3A291B',
	paper: '#EFE6CE',
	fg: '#07080F',
	wood: '#2A1D15',
	wood2: '#3A2A1E',
	gateLight: '#F0BC63',
	lampLight: '#F7DA8E',
	walk: '#1B1D2E',
	walkSeam: '#14162A',
	curb: '#2A2E45',
	road: '#0D0E17',
	cloud: '#2E3358',
	column: '#1D3328'
};

const s = C.sil;

/* ---------- belsők: saját dobozban (w×h), a place() illeszti az ablakba ---------- */
export type Interior = { w: number; h: number; svg: string };

export function place(i: Interior, x0: number, y0: number, w: number, h: number) {
	const k = Math.min(w / i.w, h / i.h);
	const dx = x0 + (w - i.w * k) / 2;
	const dy = y0 + h - i.h * k;
	return g(i.svg, {
		transform: `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) scale(${k.toFixed(3)})`
	});
}

export const study = (): Interior => ({
	w: 110,
	h: 176,
	svg:
		rect(8, 128, 94, 6, s) +
		rect(12, 134, 4, 42, s) +
		rect(94, 134, 4, 42, s) +
		poly(
			[
				[26, 128],
				[78, 128],
				[72, 110],
				[32, 110]
			],
			s
		) +
		rect(24, 102, 56, 9, s, { rx: 4 }) +
		rect(38, 74, 28, 30, C.paper) +
		ell(94, 127, 8, 2.6, s) +
		el('polyline', { points: '94,126 86,96 100,80', fill: 'none', stroke: s, 'stroke-width': 3 }) +
		poly(
			[
				[92, 72],
				[110, 80],
				[104, 92],
				[88, 83]
			],
			s
		) +
		rect(6, 56, 22, 3, s) +
		rect(8, 40, 4, 16, s) +
		rect(13, 44, 4, 12, s) +
		rect(18, 38, 5, 18, s)
});

export const reader = (): Interior => ({
	w: 110,
	h: 176,
	svg:
		rect(90, 60, 3, 116, s) +
		ell(91.5, 175, 10, 3, s) +
		poly(
			[
				[79, 64],
				[105, 64],
				[98, 44],
				[86, 44]
			],
			s
		) +
		rect(12, 92, 18, 84, s, { rx: 6 }) +
		rect(12, 136, 64, 22, s, { rx: 5 }) +
		circ(44, 98, 11, s) +
		poly(
			[
				[32, 110],
				[56, 110],
				[62, 140],
				[30, 140]
			],
			s
		) +
		poly(
			[
				[54, 138],
				[82, 142],
				[84, 176],
				[76, 176],
				[74, 152],
				[54, 152]
			],
			s
		) +
		poly(
			[
				[54, 102],
				[70, 96],
				[72, 116],
				[56, 122]
			],
			s
		)
});

export function diplomas(): Interior {
	let o = '';
	for (const [fx, fy, fw, fh] of [
		[10, 34, 30, 38],
		[64, 28, 34, 44]
	]) {
		o += rect(fx, fy, fw, fh, s) + rect(fx + 4, fy + 4, fw - 8, fh - 8, '#F7EBCB');
		o += circ(fx + fw / 2, fy + fh - 12, 3.4, '#C49A3A');
		o +=
			rect(fx + 8, fy + 10, fw - 16, 2, '#B9A98A') + rect(fx + 8, fy + 15, fw - 16, 2, '#B9A98A');
	}
	o += rect(8, 138, 94, 38, s);
	o +=
		path('M68 112 h18 l-3 14 q-6 6 -12 0 z', s) + rect(75, 126, 4, 8, s) + rect(70, 133, 14, 5, s);
	o += path('M68 114 q-7 1 -5 8 q2 4 6 3', 'none', { stroke: s, 'stroke-width': 2 });
	o += path('M86 114 q7 1 5 8 q-2 4 -6 3', 'none', { stroke: s, 'stroke-width': 2 });
	return { w: 110, h: 176, svg: o };
}

export function radio(): Interior {
	let o = rect(12, 150, 86, 6, s) + rect(18, 156, 4, 20, s) + rect(88, 156, 4, 20, s);
	o += rect(16, 100, 78, 50, s, { rx: 7 });
	o += rect(22, 107, 32, 37, '#5C4431', { rx: 2 });
	for (let k = 0; k < 7; k++) o += rect(24 + k * 4, 109, 1.6, 33, '#33251A');
	o += rect(59, 108, 30, 15, '#F8DB98', { rx: 1.5 });
	for (let k = 0; k < 5; k++) o += rect(62 + k * 5, 111, 0.9, 4, '#9C7A44');
	o += line(71, 109, 71, 122, '#B5302A', 1.4);
	o +=
		circ(66, 136, 4.6, '#5C4431') + circ(82, 136, 4.6, '#5C4431') + circ(74, 103.5, 2.2, '#8FD18A');
	o += path('M30 100 L44 70', 'none', { stroke: s, 'stroke-width': 1.6 });
	return { w: 110, h: 176, svg: o };
}

export function wiki(): Interior {
	const r = rng(7);
	let o = '';
	for (let i = 0; i < 4; i++) {
		const sy = 58 + i * 24;
		o += rect(4, sy, 36, 3, '#3B4652');
		let bx = 6;
		while (bx < 36) {
			const bw = pick(r, [3, 4, 5]);
			const bh = pick(r, [12, 15, 18]);
			o += rect(bx, sy - bh, bw, bh, '#3B4652');
			bx += bw + 1;
		}
	}
	o += rect(54, 12, 40, 26, '#EEF2F4', { stroke: '#3B4652', 'stroke-width': 2 });
	o += path('M58 30 q8 -12 16 -4 t16 -8', 'none', { stroke: '#8A6A3A', 'stroke-width': 1.4 });
	o +=
		circ(76, 116, 13, '#3B4652') +
		rect(75, 129, 2, 10, '#3B4652') +
		rect(68, 138, 16, 3, '#3B4652');
	return { w: 100, h: 150, svg: o };
}

export function devroom(): Interior {
	const d = '#0E1730';
	let o = rect(26, 66, 50, 34, '#B7D0F2');
	[30, 18, 24, 12, 26].forEach((w, k) => (o += rect(31, 72 + k * 5, w, 2, '#3B5B8F')));
	o += rect(47, 100, 8, 9, d) + rect(38, 108, 26, 3, d) + rect(6, 111, 88, 5, d);
	o += path('M30 150 C30 128 38 120 50 119 C62 120 70 128 70 150 Z', d);
	o += circ(50, 108, 10.5, d);
	o += path('M38 108 A12 12 0 0 1 62 108', 'none', { stroke: d, 'stroke-width': 3 });
	o += rect(35, 104, 5, 9, d, { rx: 2 }) + rect(60, 104, 5, 9, d, { rx: 2 });
	o +=
		rect(80, 103, 7, 8, d) +
		path('M87 105 q4 0 4 3 q0 3 -4 3', 'none', { stroke: d, 'stroke-width': 1.4 });
	return { w: 100, h: 150, svg: o };
}

/** a gorilla az erkélyajtóban, kezében a Lemondrilla (papír) */
export function gorilla(): Interior {
	let o = path('M8 186 C8 142 20 112 55 106 C90 112 102 142 102 186 Z', s);
	o += path('M34 82 C34 60 44 46 55 38 C66 46 76 60 76 82 Z', s);
	o += circ(32, 72, 4.5, s) + circ(78, 72, 4.5, s);
	let paper = rect(18, 68, 74, 56, C.paper) + rect(24, 74, 62, 8, s);
	paper += el(
		'text',
		{
			x: 55,
			y: 80.6,
			'text-anchor': 'middle',
			'font-family': "'Bodoni Moda', serif",
			'font-weight': 700,
			'font-size': 6.4,
			fill: C.paper,
			'letter-spacing': 0.6
		},
		'LEMONDRILLA'
	);
	for (let k = 0; k < 5; k++) paper += rect(24, 88 + k * 6, 28, 2.4, '#8B7F6A');
	paper += rect(58, 88, 28, 26, '#C9BFA6');
	o += g(paper, { transform: 'rotate(-3 55 96)' });
	for (let k = 0; k < 4; k++)
		o +=
			rect(11, 74 + k * 8, 12, 6.5, s, { rx: 3.2 }) + rect(87, 78 + k * 8, 12, 6.5, s, { rx: 3.2 });
	return { w: 110, h: 186, svg: o };
}

export const telescope = (): Interior => ({
	w: 52,
	h: 62,
	svg:
		poly(
			[
				[12, 34],
				[19, 40],
				[42, 10],
				[35, 4]
			],
			'#2A2012'
		) +
		line(26, 34, 14, 62, '#2A2012', 2.4) +
		line(26, 34, 38, 62, '#2A2012', 2.4) +
		line(26, 34, 26, 62, '#2A2012', 2.4)
});

export const candle = (): Interior => ({
	w: 52,
	h: 62,
	svg:
		rect(24, 38, 5, 18, C.paper) +
		ell(26.5, 32.5, 2.6, 4.4, '#FFE19A', { class: 'hz-flame' }) +
		rect(18, 55, 17, 4, '#2A2012')
});

export const eyes = (): Interior => ({
	w: 100,
	h: 150,
	svg:
		ell(43, 92, 2.6, 1.7, '#F4E9B8', { class: 'hz-eye' }) +
		ell(57, 92, 2.6, 1.7, '#F4E9B8', { class: 'hz-eye' })
});

export const curtains = (): Interior => ({
	w: 100,
	h: 150,
	svg:
		path('M0 0 h20 q-6 70 4 150 h-24 z', '#151933') +
		path('M100 0 h-20 q6 70 -4 150 h24 z', '#151933')
});

/* ---------- homlokzat ---------- */

export type WinOpts = { transom?: number; interior?: string; shutter?: number; pad?: number };

/** ablak kőkerettel, szemöldökpárkánnyal, könyöklővel, T-osztással */
export function windowBox(
	c: number,
	top: number,
	w: number,
	h: number,
	glass: string,
	o: WinOpts = {}
) {
	const pad = o.pad ?? 10;
	const tr = o.transom ?? Math.round(h * 0.27);
	const x0 = c - w / 2;
	let out = rect(x0 - pad, top - pad, w + 2 * pad, h + 2 * pad, C.relief);
	out += rect(x0 - pad - 6, top - pad - 10, w + 2 * pad + 12, 10, C.relief2);
	out += rect(x0 - pad - 2, top + h, w + 2 * pad + 4, 9, C.relief2);
	out += rect(x0, top, w, h, glass);
	if (o.interior) out += o.interior;
	if (o.shutter) {
		const sh = h * o.shutter;
		out += rect(x0, top, w, sh, C.relief2);
		for (let k = 5; k < sh; k += 6) out += rect(x0, top + k, w, 1.4, C.relief);
	}
	out += frame(x0, top, w, h, C.frame, 5);
	out += rect(x0, top + tr, w, 5, C.frame) + rect(c - 2.5, top + tr, 5, h - tr, C.frame);
	return out;
}

/** erkélyajtó a gorillával (a „Lemondrilla”) */
export function balconyDoor(c: number, top: number, w: number, h: number) {
	const x0 = c - w / 2;
	let o =
		rect(x0 - 10, top - 10, w + 20, h + 10, C.relief) +
		rect(x0 - 16, top - 20, w + 32, 10, C.relief2);
	o += rect(x0, top, w, h, C.warm) + place(gorilla(), x0, top, w, h);
	o += frame(x0, top, w, h, C.frame, 5);
	const tr = Math.round(h * 0.25);
	o += rect(x0, top + tr, w, 5, C.frame) + rect(c - 2.5, top + tr, 5, h - tr, C.frame);
	return o;
}

/** erkély: konzolok, lap, kovácsoltvas korlát, citromfa a bal sarokban */
export function balcony(c: number, slabY: number, w: number) {
	const x0 = c - w / 2;
	let o = '';
	for (const cx of [x0 + 15, c, x0 + w - 15])
		o += path(
			`M${cx - 11} ${slabY + 10} H${cx + 11} L${cx + 6} ${slabY + 22} Q${cx} ${slabY + 44} ${cx - 6} ${slabY + 22} Z`,
			C.relief2
		);
	o += rect(x0, slabY, w, 10, C.relief2);
	const top = slabY - 44;
	let rail = rect(x0 + 4, top, w - 8, 5, C.fg) + rect(x0 + 4, slabY - 6, w - 8, 4, C.fg);
	for (let x = x0 + 8; x < x0 + w - 4; x += 12) {
		rail += rect(x, top + 5, 2.4, 33, C.fg);
		if (x + 12 < x0 + w - 4)
			rail += circ(x + 7.2, top + 21, 3.8, 'none', { stroke: C.fg, 'stroke-width': 1.6 });
	}
	const tx = x0 + 34;
	let tree =
		poly(
			[
				[tx - 14, slabY - 26],
				[tx + 14, slabY - 26],
				[tx + 11, slabY],
				[tx - 11, slabY]
			],
			C.fg
		) + rect(tx - 1.5, slabY - 62, 3, 36, C.fg);
	for (const [dx, dy, r] of [
		[0, -70, 20],
		[-14, -60, 14],
		[16, -58, 14],
		[2, -86, 13],
		[12, -76, 12]
	])
		tree += circ(tx + dx, slabY + dy, r, '#0C1D16');
	for (const [dx, dy] of [
		[-7, -74],
		[11, -64],
		[2, -52],
		[-16, -58],
		[18, -74],
		[6, -88],
		[-8, -86]
	])
		tree += ell(tx + dx, slabY + dy, 4.6, 3.6, '#F2C230');
	return o + tree + rail;
}

/** tető Zsolnay-mintás cseréppel (a sötétben alig látszik) */
export function roof(pts: Pt[], id: string) {
	const ys = pts.map((p) => p[1]);
	const xs = pts.map((p) => p[0]);
	const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
	const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
	// két színű rombuszok, színenként egyetlen útvonalban (kisebb DOM)
	const d = ['', ''];
	let j = 0;
	for (let yy = y0; yy < y1 + 13; yy += 13, j++) {
		const off = j % 2 ? 13 : 0;
		for (let xx = x0 - 8 + off; xx < x1 + 26; xx += 26) {
			const k = (Math.floor(xx / 26) + j) % 2;
			d[k] += `M${n1(xx)} ${n1(yy - 6.5)}l13 6.5l-13 6.5l-13 -6.5z`;
		}
	}
	return (
		el('clipPath', { id }, poly(pts, '#000')) +
		poly(pts, C.roof) +
		g(path(d[0], '#221D10') + path(d[1], '#122129'), { 'clip-path': `url(#${id})`, opacity: 0.55 })
	);
}

export function chimney(cx: number, top: number, bottom: number) {
	let o = rect(cx - 14, top, 28, bottom - top, C.roof) + rect(cx - 18, top - 5, 36, 7, C.roof);
	const m = top - 4;
	o += line(cx, m, cx, m - 76, C.roof, 2.6);
	[44, 37, 30, 23].forEach(
		(wd, k) => (o += line(cx - wd / 2, m - 70 + k * 8, cx + wd / 2, m - 70 + k * 8, C.roof, 2))
	);
	return o;
}

/** tetőreklám-állvány (a betűket a hívó teszi rá, mert nyelvenként más a név) */
export function signTruss(x0: number, x1: number, yTop: number, yBot: number, legs: number[]) {
	let o = rect(x0, yBot, x1 - x0, 6, C.roof) + rect(x0, yTop, x1 - x0, 4, C.roof);
	const zz: string[] = [];
	let i = 0;
	for (let x = x0 + 4; x < x1; x += 22, i++) zz.push(`${x},${i % 2 ? yBot : yTop + 4}`);
	o += el('polyline', { points: zz.join(' '), fill: 'none', stroke: C.roof, 'stroke-width': 2 });
	for (const x of legs) o += rect(x - 2, yBot + 4, 4, 10, C.roof);
	return o;
}

export function signText(x: number, y: number, size: number, spacing: number, text: string) {
	return el(
		'text',
		{
			x,
			y,
			'text-anchor': 'middle',
			class: 'hz-neon',
			'font-size': size,
			'letter-spacing': spacing
		},
		text
	);
}

export function dormer(c: number, top: number, w: number, h: number) {
	return (
		rect(c - w / 2, top, w, h, C.facade) +
		poly(
			[
				[c - w / 2 - 8, top + 2],
				[c, top - 28],
				[c + w / 2 + 8, top + 2]
			],
			C.facade
		) +
		rect(c - w / 2 - 4, top - 2, w + 8, 5, C.relief2)
	);
}

export function dormerWindow(
	x: number,
	y: number,
	w: number,
	h: number,
	glass: string,
	inner: Interior
) {
	return (
		rect(x, y, w, h, glass) +
		place(inner, x, y, w, h) +
		frame(x, y, w, h, C.frame, 4) +
		rect(x, y + Math.round(h * 0.29), w, 4, C.frame)
	);
}

/** boltíves kapu, legyezős felülvilágítóval, a jobb szárny résnyire nyitva */
export function gate(cx: number, top: number, w: number, bottom: number) {
	const r = w / 2;
	const springY = top + r;
	const ro = r + 12;
	let o = path(
		`M${cx - ro} ${bottom} V${springY} A${ro} ${ro} 0 0 1 ${cx + ro} ${springY} V${bottom} Z`,
		C.relief
	);
	o += path(
		`M${cx - r} ${bottom} V${springY} A${r} ${r} 0 0 1 ${cx + r} ${springY} V${bottom} Z`,
		C.gateLight
	);
	for (let a = 15; a < 180; a += 15) {
		const rad = (a * Math.PI) / 180;
		o += line(cx, springY, cx + r * Math.cos(rad), springY - r * Math.sin(rad), C.facade, 2.4);
	}
	o += circ(cx, springY, r * 0.375, 'none', { stroke: C.facade, 'stroke-width': 2.4 });
	o += rect(cx - r - 2, springY - 3, w + 4, 6, C.facade);
	const dTop = springY + 3;
	const dh = bottom - dTop;
	o += rect(cx - r, dTop, r, dh, C.wood);
	o +=
		rect(cx - r + 8, dTop + 11, r - 16, dh * 0.38, C.wood2) +
		rect(cx - r + 8, dTop + dh * 0.53, r - 16, dh * 0.4, C.wood2);
	const ow = r * 0.58;
	o += poly(
		[
			[cx, dTop],
			[cx + ow, dTop + 5],
			[cx + ow, bottom - 5],
			[cx, bottom]
		],
		'#20160F'
	);
	o += poly(
		[
			[cx + 7, dTop + 13],
			[cx + ow - 7, dTop + 16],
			[cx + ow - 7, dTop + dh * 0.48],
			[cx + 7, dTop + dh * 0.47]
		],
		C.wood
	);
	o += poly(
		[
			[cx + 7, dTop + dh * 0.53],
			[cx + ow - 7, dTop + dh * 0.54],
			[cx + ow - 7, bottom - 10],
			[cx + 7, bottom - 8]
		],
		C.wood
	);
	o += poly(
		[
			[cx - 8, top - 12],
			[cx + 8, top - 12],
			[cx + 12, top + 12],
			[cx - 12, top + 12]
		],
		C.relief2
	);
	return o;
}

/** kirakat: üvegcégér-sáv + keret + meleg belső + polc (a borítók HTML-ben jönnek rá) */
export function shopWindow(x: number, y: number, w: number, h: number, mullions: number[]) {
	let o = rect(x, y, w, 30, '#0A0A0E') + frame(x + 3, y + 3, w - 6, 24, '#B8954A', 1);
	const wy = y + 32;
	const wh = h - 32;
	o += rect(x, wy, w, wh, C.relief2) + rect(x + 8, wy + 8, w - 16, wh - 16, '#F3D9A3');
	o +=
		rect(x + 8, wy + wh - 32, w - 16, 24, '#7A5636') +
		rect(x + 8, wy + wh - 32, w - 16, 3, '#9C7448');
	for (const mx of mullions) o += rect(mx - 3, wy + 8, 6, wh - 40, C.relief2);
	return o;
}

export function plaqueFrame(
	x: number,
	y: number,
	w: number,
	h: number,
	ovalCx: number,
	ovalCy: number,
	rx: number,
	ry: number
) {
	return (
		rect(x, y, w, h, '#AFA999') +
		frame(x + 3, y + 3, w - 6, h - 6, '#8C8677', 3) +
		rect(x + 6, y + 6, w - 12, 2, '#CEC9BB') +
		ell(ovalCx, ovalCy, rx, ry, '#B08D4A')
	);
}

export function houseNumber(x: number, y: number, w: number, h: number, n: string) {
	return (
		rect(x, y, w, h, '#1E4C9A', { rx: 3 }) +
		el('rect', {
			x: x + 2.5,
			y: y + 2.5,
			width: w - 5,
			height: h - 5,
			rx: 2,
			fill: 'none',
			stroke: '#F4F1E8',
			'stroke-width': 1.3
		}) +
		el(
			'text',
			{
				x: x + w / 2,
				y: y + h * 0.74,
				'text-anchor': 'middle',
				class: 'hz-num',
				'font-size': h * 0.62,
				fill: '#F4F1E8'
			},
			n
		)
	);
}

export function intercomSmall(x: number, y: number, w: number, h: number) {
	let o = rect(x, y, w, h, '#8E949A', { rx: 2 });
	const n = 5;
	for (let k = 0; k < n; k++)
		o += circ(x + w / 2, y + 8 + k * ((h - 14) / (n - 1)), 1.6, '#D6DADE');
	return o;
}

export function lamp(x: number, headY: number, base: number, coneW: number) {
	let o = poly(
		[
			[x - 8, headY + 48],
			[x + 8, headY + 48],
			[x + coneW / 2, base],
			[x - coneW / 2, base]
		],
		C.lampLight,
		{ opacity: 0.08 }
	);
	o +=
		rect(x - 3, headY + 18, 6, base - headY - 16, C.fg) +
		rect(x - 9, base - 10, 18, 12, C.fg) +
		rect(x - 6, headY + 66, 12, 6, C.fg);
	o += poly(
		[
			[x - 15, headY + 18],
			[x, headY],
			[x + 15, headY + 18]
		],
		C.fg
	);
	o += poly(
		[
			[x - 12, headY + 18],
			[x + 12, headY + 18],
			[x + 8, headY + 48],
			[x - 8, headY + 48]
		],
		C.lampLight
	);
	o += rect(x - 10, headY + 48, 20, 5, C.fg) + rect(x - 1, headY - 10, 2, 10, C.fg);
	return o;
}

/** hirdetőoszlop (a plakátok HTML-ben) */
export function column(x: number, w: number, top: number, base: number) {
	const cx = x + w / 2;
	let o = path(`M${x - 4} ${top + 4} Q${cx} ${top - 44} ${x + w + 4} ${top + 4} Z`, '#173025');
	o +=
		rect(x - 8, top, w + 16, 8, '#22402F') +
		rect(cx - 2, top - 54, 4, 14, '#173025') +
		circ(cx, top - 56, 4, '#173025');
	o +=
		rect(x, top + 8, w, base - top - 8, C.column) +
		rect(x + w - 18, top + 8, 18, base - top - 8, '#24443A');
	o +=
		rect(x, top + 8, 12, base - top - 8, '#142419') + rect(x - 6, base - 6, w + 12, 16, '#22402F');
	return o;
}

/** krétás tábla (A-tábla) a járdán: „NOW” / „MOST” */
export function chalkboard(x: number, y: number, w: number, h: number) {
	let o =
		line(x + 6, y + h, x + w / 2 - 4, y + 2, C.wood2, 3) +
		line(x + w - 6, y + h, x + w / 2 + 4, y + 2, C.wood2, 3);
	o +=
		rect(x, y + 4, w, h - 14, '#3A2A1E', { rx: 2 }) + rect(x + 4, y + 8, w - 8, h - 22, '#1F2A24');
	return o;
}

export function sidewalk(x0: number, x1: number, y: number, walkH: number, roadH: number) {
	let o = rect(x0, y, x1 - x0, walkH, C.walk);
	for (let x = x0 + 30; x < x1; x += 64) o += rect(x, y, 2, walkH, C.walkSeam);
	o += rect(x0, y + walkH, x1 - x0, 8, C.curb) + rect(x0, y + walkH + 8, x1 - x0, roadH, C.road);
	return o;
}

/* ---------- ég, domb, időjárás ---------- */

export function stars(
	seed: number,
	x0: number,
	x1: number,
	y0: number,
	y1: number,
	n: number,
	avoid: (x: number, y: number) => boolean
) {
	const r = rng(seed);
	let o = '';
	let i = 0;
	let guard = 0;
	while (i < n && guard++ < n * 20) {
		const x = uni(r, x0, x1);
		const y = uni(r, y0, y1);
		if (avoid(x, y)) continue;
		const rad = pick(r, [0.7, 0.9, 1.1, 1.3, 1.6]);
		const op = pick(r, [0.45, 0.6, 0.75, 0.9]);
		o += circ(x, y, rad, C.star, { opacity: op, class: i % 9 === 0 ? 'hz-tw' : undefined });
		i++;
	}
	return o;
}

/** hold a valódi fázisában: k = megvilágított hányad, waxing = nő (jobb oldala világos) */
export function moon(cx: number, cy: number, R: number, k: number, waxing: boolean) {
	const kk = k < 0.5 ? Math.max(k, 0.09) : k;
	const rx = R * Math.abs(1 - 2 * kk);
	const right = waxing;
	const outer = right ? 1 : 0;
	const term = kk < 0.5 ? (right ? 0 : 1) : right ? 1 : 0;
	const d = `M${cx} ${cy - R} A${R} ${R} 0 0 ${outer} ${cx} ${cy + R} A${rx.toFixed(1)} ${R} 0 0 ${term} ${cx} ${cy - R} Z`;
	return circ(cx, cy, R, C.moonDark) + path(d, C.moon);
}

/** Mecsek-sziluett: bezier-szakaszok + fák a gerincen; a tévétorony a csúcson */
export function hill(
	segs: [Pt, Pt, Pt, Pt][],
	bottom: number,
	seed: number,
	towerX: number | null
) {
	const r = rng(seed);
	const first = segs[0][0];
	const last = segs[segs.length - 1][3];
	let d = `M${first[0]} ${first[1]} `;
	for (const sg of segs)
		d += `C${sg[1][0]} ${sg[1][1]} ${sg[2][0]} ${sg[2][1]} ${sg[3][0]} ${sg[3][1]} `;
	d += `L${last[0]} ${bottom} L${first[0]} ${bottom} Z`;
	let trees = '';
	let towerBase = 0;
	for (const sg of segs) {
		const n = Math.max(1, Math.floor(Math.abs(sg[3][0] - sg[0][0]) / 9));
		for (let i = 0; i < n; i++) {
			const [x, y] = bez(...sg, i / n);
			if (towerX !== null && Math.abs(x - towerX) < 15) {
				towerBase = y;
				continue;
			}
			trees += circ(x, y + 2, pick(r, [4.5, 5.5, 6.5, 7.5]), C.hill);
		}
	}
	let tower = '';
	if (towerX !== null && towerBase) {
		const t = towerX;
		const b = towerBase + 8;
		tower =
			poly(
				[
					[t - 6, b],
					[t + 6, b],
					[t + 3, b - 94],
					[t - 3, b - 94]
				],
				C.hill
			) +
			poly(
				[
					[t - 11, b - 94],
					[t + 11, b - 94],
					[t + 8, b - 108],
					[t - 8, b - 108]
				],
				C.hill
			) +
			rect(t - 10, b - 118, 20, 10, C.hill) +
			rect(t - 3, b - 146, 6, 28, C.hill) +
			rect(t - 1.2, b - 210, 2.4, 64, C.hill) +
			circ(t, b - 212, 2.8, '#FF5A45', { class: 'hz-blink' });
	}
	return path(d, C.hill) + trees + tower;
}

/** szomszéd házak sziluettje, néhány halvány ablakkal */
export function neighbours(
	seed: number,
	x0: number,
	x1: number,
	ground: number,
	minH: number,
	maxH: number
) {
	const r = rng(seed);
	let o = '';
	let x = x0;
	while (x < x1) {
		const w = Math.round(uni(r, 120, 220));
		const top = ground - Math.round(uni(r, minH, maxH));
		o += rect(x, top, w, ground - top, C.neigh);
		if (r() < 0.6) o += rect(x + uni(r, 10, w - 40), top - 26, 18, 26, C.neigh);
		for (let wy = top + 30; wy < ground - 60; wy += 64)
			for (let wx = x + 18; wx < x + w - 30; wx += 46) {
				const lit = r() < 0.12;
				o += rect(wx, wy, 20, 30, lit ? '#6B5A3A' : C.neighWin, { opacity: lit ? 0.75 : 0.55 });
			}
		x += w + Math.round(uni(r, 0, 8));
	}
	return o;
}

export function clouds(list: [number, number, number][], bars: [number, number, number, number][]) {
	let o = '';
	for (const [cx, cy, r] of list) o += circ(cx, cy, r, C.cloud);
	for (const [x, y, w, h] of bars) o += rect(x, y, w, h, C.cloud, { rx: h / 2 });
	return g(o, { opacity: 0.96 });
}

/** esőcsíkok csempézve: a (tx,ty) lépésű eltolás varratmentes ciklust ad (CSS: .hz-rain); egy útvonal */
export function rainStreaks(
	seed: number,
	x0: number,
	x1: number,
	h: number,
	n: number,
	op: number,
	width: number,
	col: string
) {
	const r = rng(seed);
	const TY = 120;
	const TX = -30;
	const base: [number, number, number][] = [];
	for (let i = 0; i < n; i++)
		base.push([uni(r, x0 - 200, x1 + 400), uni(r, 0, TY), uni(r, 14, 26)]);
	let d = '';
	for (let row = -1; row < Math.ceil(h / TY) + 2; row++)
		for (const [x, y, ln] of base)
			d += `M${n1(x + row * TX)} ${n1(y + row * TY)}l${n1(-ln * 0.25)} ${n1(ln)}`;
	return g(path(d, 'none', { stroke: col, 'stroke-width': width, opacity: op }), {
		class: 'hz-rain'
	});
}

/** hópelyhek csempézve (CSS: .hz-snow, lassabb, függőleges); egy útvonal */
export function snowFlakes(seed: number, x0: number, x1: number, h: number, n: number) {
	const r = rng(seed);
	const TY = 160;
	const base: [number, number, number][] = [];
	for (let i = 0; i < n; i++)
		base.push([uni(r, x0, x1), uni(r, 0, TY), pick(r, [1.2, 1.6, 2, 2.4])]);
	let d = '';
	for (let row = -1; row < Math.ceil(h / TY) + 2; row++)
		for (const [x, y, rad] of base) {
			const cx = x + Math.sin(row * 1.7 + x) * 6;
			const cy = y + row * TY;
			d += `M${n1(cx - rad)} ${n1(cy)}a${rad} ${rad} 0 1 0 ${n1(2 * rad)} 0a${rad} ${rad} 0 1 0 ${n1(-2 * rad)} 0z`;
		}
	return g(path(d, '#F4F1E8', { opacity: 0.8 }), { class: 'hz-snow' });
}

/** papírkivágás-él (enyhe hullámzás) + vetett árnyék */
export function defs(id: string) {
	return el(
		'defs',
		{},
		el(
			'filter',
			{ id, x: '-10%', y: '-10%', width: '120%', height: '125%' },
			el('feTurbulence', {
				type: 'fractalNoise',
				baseFrequency: 0.045,
				numOctaves: 2,
				seed: 4,
				result: 'n'
			}) +
				el('feDisplacementMap', {
					in: 'SourceGraphic',
					in2: 'n',
					scale: 2.6,
					xChannelSelector: 'R',
					yChannelSelector: 'G',
					result: 'cut'
				}) +
				el('feDropShadow', {
					in: 'cut',
					dx: 0,
					dy: 5,
					stdDeviation: 5,
					'flood-color': '#000',
					'flood-opacity': 0.5
				})
		)
	);
}
