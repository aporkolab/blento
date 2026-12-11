// SELF-HOST (links.adamporkolab.com, 2026-12-11): az asztali jelenet, 1440×1080 egységben.
// A széleken túl (széles kijelzőn) a domb, a szomszéd házak és az utca folytatódik.
import { g, poly, rect, el } from './svg';
import {
	C,
	balcony,
	balconyDoor,
	candle,
	chalkboard,
	chimney,
	clouds,
	column,
	curtains,
	defs,
	devroom,
	diplomas,
	dormer,
	dormerWindow,
	eyes,
	gate,
	hill,
	houseNumber,
	intercomSmall,
	lamp,
	moon,
	neighbours,
	place,
	plaqueFrame,
	radio,
	rainStreaks,
	reader,
	roof,
	shopWindow,
	sidewalk,
	signText,
	signTruss,
	snowFlakes,
	stars,
	study,
	telescope,
	wiki,
	windowBox
} from './parts';

export type Weather = 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog';
export type SceneOpts = {
	sign: string;
	weather: Weather;
	moonK: number;
	waxing: boolean;
	/** a csengők száma: a mobil közeli kép magassága ettől függ */
	bells: number;
};

export const DW = 1440;
export const DH = 1080;

/** Egy cetli helye: a tengelyére (cx) középre igazodik, olyan széles, mint a szövege (legfeljebb max);
 *  egy emelet cetlijei egy vonalban (y), alig billentve. */
export type TagPos = { cx: number; y: number; max: number; rot: number };

/** a HTML-réteg helyei (ugyanebben az egységben) */
export const DESK = {
	/** a kaputelefon közelije: jobb oldalt, alja a járdánál; a magassága a csengők számától függ */
	inset: { x: 1088, bottom: 1016, w: 332 },
	plaque: { x: 726, y: 782, w: 330, h: 156 },
	photo: { x: 734, y: 816, w: 68, h: 88 },
	plaqueText: { x: 810, y: 788, w: 240, h: 144 },
	shop: { x: 140, y: 782, w: 332, h: 194 },
	shopSign: { x: 143, y: 785, w: 326, h: 24 },
	books: { y: 841, w: 64, h: 102, xs: [179, 271, 363] },
	column: { x: 12, w: 124, top: 630, base: 1036 },
	posters: { x: 20, w: 104, h: 120, ys: [646, 774, 902] },
	chalk: { x: 688, y: 938, w: 88, h: 110 },
	tags: {
		proneko: { cx: 330, y: 298, max: 220, rot: -1 },
		ttt: { cx: 850, y: 298, max: 300, rot: 0.8 },
		wiki: { cx: 398, y: 494, max: 200, rot: 0.6 },
		dev: { cx: 782, y: 494, max: 300, rot: -0.6 },
		stories: { cx: 212, y: 720, max: 200, rot: -0.8 },
		reading: { cx: 398, y: 720, max: 200, rot: 0.6 },
		// a zászló a korlát szélességében (a magyar alcím ott két sorba törik)
		lemondrilla: { cx: 590, y: 708, max: 176, rot: 0 },
		prizes: { cx: 782, y: 720, max: 200, rot: -0.6 },
		podcast: { cx: 974, y: 720, max: 200, rot: 0.8 }
	} satisfies Record<string, TagPos>
};

/** a közeli kép magassága: keret + kaputelefon + csengőnként egy sor */
export const insetH = (bells: number) => Math.max(520, 160 + 61 * bells);

export function desktopSvg(o: SceneOpts) {
	const S: string[] = [];
	const wet = o.weather === 'rain' || o.weather === 'snow';
	const overcast = wet || o.weather === 'cloudy' || o.weather === 'fog';

	// ég: csillagok (borúban kevesebb), hold
	const MX = 1366;
	const MY = 86;
	S.push(
		stars(
			11,
			-800,
			2240,
			10,
			340,
			overcast ? 40 : 110,
			(x, y) => Math.hypot(x - MX, y - MY) < 58 || (x > 230 && x < 950 && y > 85 && y < 175)
		)
	);
	S.push(moon(MX, MY, 38, o.moonK, o.waxing));
	if (overcast)
		S.push(
			clouds(
				[
					[1290, 96, 34],
					[1330, 80, 40],
					[1378, 92, 36],
					[1420, 84, 30],
					[1250, 110, 24],
					[1200, 60, 22],
					[1160, 66, 28],
					[1120, 58, 20],
					[420, 52, 26],
					[460, 40, 32],
					[505, 50, 26],
					[380, 60, 18],
					[-120, 90, 30],
					[-80, 76, 36],
					[1620, 70, 34],
					[1670, 60, 28]
				],
				[
					[1180, 96, 300, 36],
					[1100, 60, 110, 30],
					[370, 52, 170, 26],
					[-160, 92, 140, 28],
					[1590, 72, 150, 26]
				]
			)
		);

	// Mecsek + tévétorony (a széleken túl is folytatódik)
	S.push(
		g(
			hill(
				[
					[
						[-800, 430],
						[-600, 470],
						[-300, 490],
						[0, 470]
					],
					[
						[0, 470],
						[160, 440],
						[300, 420],
						[470, 438]
					],
					[
						[470, 438],
						[640, 456],
						[760, 412],
						[900, 402]
					],
					[
						[900, 402],
						[1040, 392],
						[1150, 330],
						[1252, 324]
					],
					[
						[1252, 324],
						[1340, 318],
						[1400, 352],
						[1440, 366]
					],
					[
						[1440, 366],
						[1640, 420],
						[1900, 400],
						[2240, 440]
					]
				],
				DH,
				3,
				1251
			),
			{ filter: 'url(#hzd-ds)' }
		)
	);

	// szomszédok: a színpadon a régi tömbök, azon túl generált házsor
	S.push(
		g(
			neighbours(21, -800, -10, 1000, 420, 560) +
				neighbours(22, 1450, 2240, 1000, 430, 600) +
				rect(1060, 452, 400, 628, C.neigh) +
				rect(1300, 418, 26, 40, C.neigh) +
				rect(-10, 500, 130, 580, C.neigh) +
				rect(40, 470, 22, 34, C.neigh),
			{ filter: 'url(#hzd-ds)' }
		)
	);

	// a ház
	const B: string[] = [];
	B.push(rect(110, 300, 960, 700, C.facade));
	B.push(
		roof(
			[
				[118, 302],
				[196, 176],
				[984, 176],
				[1062, 302]
			],
			'hzd-roof'
		)
	);
	B.push(chimney(180, 150, 220) + chimney(1000, 140, 230));
	B.push(signTruss(236, 944, 92, 166, [262, 420, 590, 760, 918]));
	B.push(signText(590, 161, 82, 6, o.sign));
	B.push(dormer(330, 214, 92, 88) + dormer(850, 214, 92, 88));
	B.push(
		dormerWindow(304, 228, 52, 62, C.gold, telescope()) +
			dormerWindow(824, 228, 52, 62, '#B9813B', candle())
	);
	// főpárkány, fogsor
	B.push(rect(110, 300, 960, 12, C.relief2) + rect(118, 312, 944, 8, C.relief));
	let dent = '';
	for (let x = 124; x < 1062; x += 16) dent += rect(x, 320, 7, 7, C.relief2);
	B.push(dent);
	// övpárkány
	B.push(rect(110, 520, 960, 16, C.relief) + rect(110, 520, 960, 3, C.relief2));

	// 2. emelet
	const t2 = 356;
	B.push(windowBox(206, t2, 100, 150, C.glass, { shutter: 0.74, transom: 42 }));
	B.push(
		windowBox(398, t2, 100, 150, C.cool, {
			transom: 42,
			interior: place(wiki(), 348, t2, 100, 150)
		})
	);
	B.push(
		windowBox(590, t2, 100, 150, C.glass, {
			transom: 42,
			interior: place(eyes(), 540, t2, 100, 150)
		})
	);
	B.push(
		windowBox(782, t2, 100, 150, C.devGlass, {
			transom: 42,
			interior: place(devroom(), 732, t2, 100, 150)
		})
	);
	B.push(
		windowBox(974, t2, 100, 150, C.glass, {
			transom: 42,
			interior: place(curtains(), 924, t2, 100, 150)
		})
	);
	// 1. emelet (főemelet)
	const t1 = 562;
	B.push(
		windowBox(206, t1, 110, 176, C.warm, {
			transom: 46,
			interior: place(study(), 151, t1, 110, 176)
		})
	);
	B.push(
		windowBox(398, t1, 110, 176, C.warm2, {
			transom: 46,
			interior: place(reader(), 343, t1, 110, 176)
		})
	);
	B.push(
		windowBox(782, t1, 110, 176, C.warm, {
			transom: 46,
			interior: place(diplomas(), 727, t1, 110, 176)
		})
	);
	B.push(
		windowBox(974, t1, 110, 176, C.amber, {
			transom: 46,
			interior: place(radio(), 919, t1, 110, 176)
		})
	);
	B.push(balconyDoor(590, t1, 110, 186));

	// földszint
	B.push(rect(110, 760, 960, 16, C.relief2) + rect(110, 776, 960, 224, C.ground));
	let rust = '';
	for (let y = 800; y < 1000; y += 24) rust += rect(110, y, 960, 2, '#0B0D20');
	B.push(rust);
	B.push(gate(590, 786, 160, 1000));
	B.push(shopWindow(140, 782, 332, 194, [261, 353]));
	const P = DESK.plaque;
	const ph = DESK.photo;
	B.push(
		plaqueFrame(P.x, P.y, P.w, P.h, ph.x + ph.w / 2, ph.y + ph.h / 2, ph.w / 2 + 2, ph.h / 2 + 2)
	);
	B.push(houseNumber(688, 800, 30, 24, '47'));
	B.push(intercomSmall(690, 872, 16, 40));
	B.push(balcony(590, 748, 180));
	S.push(g(B.join(''), { filter: 'url(#hzd-ds)' }));

	// járda, utca, a kapuból kiszűrődő fény
	let walk = sidewalk(-800, 2240, 1000, 44, 28);
	walk += poly(
		[
			[636, 1000],
			[670, 1000],
			[716, 1044],
			[600, 1044]
		],
		C.gateLight,
		{ opacity: 0.3 }
	);
	if (o.weather === 'rain') walk += wetReflections();
	S.push(walk);

	S.push(g(lamp(486, 694, 1046, 300), { filter: 'url(#hzd-ds)' }));
	S.push(g(column(12, 124, 630, 1036), { filter: 'url(#hzd-ds)' }));
	const ck = DESK.chalk;
	S.push(g(chalkboard(ck.x, ck.y, ck.w, ck.h), { filter: 'url(#hzd-ds)' }));

	if (o.weather === 'snow') S.push(snowFlakes(9, -800, 2240, DH, 90));
	if (o.weather === 'fog') S.push(rect(-800, 380, 3040, 700, '#9AA3C8', { opacity: 0.12 }));

	return (
		`<svg class="hz-svg" viewBox="0 0 ${DW} ${DH}" aria-hidden="true" focusable="false">` +
		defs('hzd-ds') +
		S.join('') +
		'</svg>'
	);
}

/** eső: külön réteg a cetlik és plakátok fölött (a koncepcióban is így volt), a lámpa fényében sárgán */
export function desktopRain(o: SceneOpts) {
	if (o.weather !== 'rain') return '';
	return (
		`<svg class="hz-svg hz-rainlayer" viewBox="0 0 ${DW} ${DH}" aria-hidden="true" focusable="false">` +
		rainStreaks(5, -800, 2240, DH, 48, 0.36, 1, '#C9D3EA') +
		el(
			'clipPath',
			{ id: 'hzd-cone' },
			poly(
				[
					[478, 742],
					[494, 742],
					[636, 1044],
					[336, 1044]
				],
				'#000'
			)
		) +
		g(rainStreaks(5, -800, 2240, DH, 48, 0.85, 1.3, '#FFE7A8'), { 'clip-path': 'url(#hzd-cone)' }) +
		'</svg>'
	);
}

/** nedves járda: a kapu, a kirakat és a lámpa fénye csíkokban tükröződik */
function wetReflections() {
	let o = '';
	const spans: [number, number, string, number][] = [
		[510, 670, C.gateLight, 0.34],
		[148, 464, '#F3D9A3', 0.22],
		[478, 494, C.lampLight, 0.4]
	];
	let k = 0;
	for (const [x0, x1, col, op] of spans)
		for (let yy = 1003; yy < 1078; yy += 5) {
			if (yy >= 1044 && yy < 1052) continue;
			k++;
			const jit = ((k * 37) % 13) - 6;
			const frac = 0.55 + ((k * 53) % 45) / 100;
			o += rect(x0 + jit + (yy - 1000) * 0.05, yy, (x1 - x0) * frac, 2.2, col, {
				opacity: (op * (1 - (yy - 1000) / 95)).toFixed(2)
			});
		}
	return o;
}
