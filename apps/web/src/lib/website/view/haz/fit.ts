// SELF-HOST (links.adamporkolab.com, 2026-12-11): a plakátcímek mérete. A betűszélességeket böngészőben
// mértük (em-ben); ebből a szerveren is kiszámolható, mekkora cím fér ki szótörés nélkül. Ha a vastag
// Alfa Slab One-nal túl kicsi lenne (hosszú szó, pl. „Bodysculptor”), a plakát keskeny betűre vált,
// ahogy egy igazi nyomdász is tenné.
const ALFA: Record<string, number> = {
	A: 0.81,
	B: 0.78,
	C: 0.72,
	D: 0.8,
	E: 0.71,
	F: 0.63,
	G: 0.78,
	H: 0.84,
	I: 0.42,
	J: 0.67,
	K: 0.84,
	L: 0.65,
	M: 1.14,
	N: 0.94,
	O: 0.79,
	P: 0.74,
	Q: 0.81,
	R: 0.8,
	S: 0.67,
	T: 0.78,
	U: 0.78,
	V: 0.79,
	W: 1.21,
	X: 0.8,
	Y: 0.78,
	Z: 0.69,
	'0': 0.73,
	'1': 0.52,
	'2': 0.65,
	'3': 0.62,
	'4': 0.69,
	'5': 0.65,
	'6': 0.69,
	'7': 0.65,
	'8': 0.7,
	'9': 0.69,
	'.': 0.24,
	',': 0.25,
	':': 0.24,
	';': 0.25,
	'!': 0.34,
	'?': 0.63,
	"'": 0.19,
	'’': 0.21,
	'&': 0.83,
	'+': 0.58,
	'-': 0.39,
	'–': 0.55,
	'#': 0.73,
	'(': 0.37,
	')': 0.37,
	'/': 0.42,
	' ': 0.3
};
const NARROW: Record<string, number> = {
	A: 0.48,
	B: 0.47,
	C: 0.49,
	D: 0.5,
	E: 0.41,
	F: 0.41,
	G: 0.49,
	H: 0.49,
	I: 0.23,
	J: 0.45,
	K: 0.5,
	L: 0.4,
	M: 0.75,
	N: 0.54,
	O: 0.5,
	P: 0.47,
	Q: 0.5,
	R: 0.48,
	S: 0.47,
	T: 0.42,
	U: 0.49,
	V: 0.49,
	W: 0.8,
	X: 0.47,
	Y: 0.47,
	Z: 0.42,
	'0': 0.51,
	'1': 0.27,
	'2': 0.49,
	'3': 0.5,
	'4': 0.51,
	'5': 0.52,
	'6': 0.5,
	'7': 0.49,
	'8': 0.5,
	'9': 0.5,
	'.': 0.25,
	',': 0.25,
	':': 0.25,
	';': 0.25,
	'!': 0.25,
	'?': 0.48,
	"'": 0.2,
	'’': 0.25,
	'&': 0.62,
	'+': 0.54,
	'-': 0.45,
	'–': 0.55,
	'#': 0.74,
	'(': 0.29,
	')': 0.29,
	'/': 0.41,
	' ': 0.22
};
/** ékezetes nagybetű = az alapbetű szélessége */
const base = (ch: string) => ch.normalize('NFD')[0];

type Face = { w: Record<string, number>; track: number; line: number; fallback: number };
const FACES: Record<'alfa' | 'narrow', Face> = {
	alfa: { w: ALFA, track: 0.01, line: 0.98, fallback: 0.8 },
	narrow: { w: NARROW, track: 0.02, line: 0.95, fallback: 0.5 }
};

function fit(words: string[], f: Face, inner: number, avail: number, max: number) {
	const em = (wd: string) =>
		[...wd].reduce((s, ch) => s + (f.w[ch] ?? f.w[base(ch)] ?? f.fallback) + f.track, 0);
	const sp = f.w[' '];
	let size = Math.min(max, inner / Math.max(...words.map(em), 0.01));
	for (; size > 7; size -= 0.5) {
		let lines = 1;
		let cur = 0;
		for (const wd of words) {
			const ww = em(wd) * size;
			if (cur && cur + sp * size + ww > inner) {
				lines++;
				cur = ww;
			} else cur += (cur ? sp * size : 0) + ww;
		}
		if (lines * size * f.line <= avail) break;
	}
	return Math.round(size * 10) / 10;
}

/** a kis betűs sorok (helyezés, hely, dátum) betűköze és sormagassága (Haz.svelte: .hz-post-s) */
export const SMALL = { track: 0.04, line: 1.12 };

/** hány sorba tördelődnek a kis betűs sorok a plakát belső szélességén */
function smallLineCount(small: string[], size: number, inner: number) {
	const f = FACES.narrow;
	const em = (wd: string) =>
		[...wd].reduce((s, ch) => s + (f.w[ch] ?? f.w[base(ch)] ?? f.fallback) + SMALL.track, 0);
	const sp = f.w[' '] * size;
	let n = 0;
	for (const line of small) {
		let cur = 0;
		n++;
		for (const wd of line.split(/\s+/).filter(Boolean)) {
			const ww = em(wd) * size;
			if (cur && cur + sp + ww > inner) {
				n++;
				cur = ww;
			} else cur += (cur ? sp : 0) + ww;
		}
	}
	return n;
}

/**
 * A plakátcím betűmérete (egységben) és betűje: a leghosszabb szó is kiférjen, és a sorok a kis betűs
 * sorok (hely, dátum; tördelve) fölött maradjanak. w×h a plakát, a belső margó 8/9/7 egység (Haz.svelte).
 */
export function fitTitle(title: string, w: number, h: number, small: string[], smallSize: number) {
	const words = title.split(/\s+/).filter(Boolean);
	const inner = w - 16 - 2;
	const avail = h - 16 - smallLineCount(small, smallSize, inner) * smallSize * SMALL.line - 8;
	const alfa = fit(words, FACES.alfa, inner, avail, w * 0.235);
	if (alfa >= 13) return { size: alfa, narrow: false };
	const narrow = fit(words, FACES.narrow, inner, avail, w * 0.3);
	return narrow >= alfa * 1.2 ? { size: narrow, narrow: true } : { size: alfa, narrow: false };
}
