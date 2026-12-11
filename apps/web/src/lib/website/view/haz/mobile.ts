// SELF-HOST (links.adamporkolab.com, 2026-12-11): a mobil jelenet, 390 egység széles.
// Két képkocka: A = a ház keskeny szelete (tetőreklám, négy emelet, kirakat, kapu),
// B = közeli kép a kapu mellől (hirdetőoszlop, emléktábla, kaputelefon). Az oldal B-nél,
// lent nyílik (az utcán állunk), és felfelé görgetve lehet végigmenni a házon.
import { g, poly, rect } from './svg';
import type { SceneOpts, TagPos } from './desktop';
import {
	C,
	candle,
	chalkboard,
	clouds,
	defs,
	devroom,
	diplomas,
	dormer,
	dormerWindow,
	eyes,
	gate,
	gorilla,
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
	windowBox,
	type Interior
} from './parts';

export const MW = 390;
/** az A képkocka utcaszintje és a B képkocka teteje */
const GROUND = 1530;
export const MB = 1602;
/** a B képkocka magassága (a kaputelefon csengőnként nő), a krétatábla helye és a teljes magasság */
export function mobileFrame(bells: number) {
	const BH = Math.max(640, 246 + 57 * bells);
	return { BH, MH: MB + BH + 52, chalkY: MB + BH - 112 };
}

/** a két ablaktengely és az emeletek (felülről lefelé) */
const L = 112;
const R = 278;
const W = 96;
const FLOORS = [
	{ top: 368, h: 130 },
	{ top: 568, h: 136 },
	{ top: 812, h: 140 },
	{ top: 1026, h: 146 }
];
const sill = (i: number) => FLOORS[i].top + FLOORS[i].h + 6;

/** a HTML-réteg helyei (ugyanebben az egységben) */
export const MOB = {
	tags: {
		proneko: { cx: 92, y: 300, max: 170, rot: -1 },
		ttt: { cx: 278, y: 300, max: 190, rot: 0.8 },
		wiki: { cx: 112, y: sill(0), max: 186, rot: 0.6 },
		dev: { cx: 104, y: sill(1), max: 180, rot: -0.6 },
		podcast: { cx: 284, y: sill(1), max: 186, rot: 0.8 },
		stories: { cx: 112, y: sill(2), max: 186, rot: -0.8 },
		prizes: { cx: 280, y: sill(2), max: 180, rot: 0.6 },
		reading: { cx: 104, y: sill(3), max: 186, rot: 0.6 },
		lemondrilla: { cx: 288, y: sill(3), max: 186, rot: 0 }
	} satisfies Record<string, TagPos>,
	shopSign: { x: 29, y: 1265, w: 200, h: 24 },
	books: { y: 1368, w: 56, h: 88, xs: [37, 101, 165] },
	// B képkocka
	posters: { x: 10, w: 96, h: 156, ys: [MB + 14, MB + 180, MB + 346] },
	chalk: { x: 14, w: 92, h: 112 },
	plaque: { x: 116, y: MB + 20, w: 236, h: 132 },
	photo: { x: 126, y: MB + 54, w: 48, h: 64 },
	plaqueText: { x: 178, y: MB + 26, w: 172, h: 120 },
	intercom: { x: 116, y: MB + 166, w: 236 }
};

export function mobileSvg(o: SceneOpts) {
	const S: string[] = [];
	const wet = o.weather === 'rain' || o.weather === 'snow';
	const overcast = wet || o.weather === 'cloudy' || o.weather === 'fog';

	/* ---------- A: a ház ---------- */
	S.push(
		stars(
			31,
			-200,
			600,
			8,
			300,
			overcast ? 16 : 46,
			(x, y) => Math.hypot(x - 64, y - 52) < 40 || (x > 30 && x < 360 && y > 120 && y < 200)
		)
	);
	S.push(moon(64, 52, 24, o.moonK, o.waxing));
	if (overcast)
		S.push(
			clouds(
				[
					[28, 66, 20],
					[64, 56, 24],
					[104, 64, 18],
					[262, 46, 18],
					[300, 36, 22],
					[338, 44, 18]
				],
				[
					[8, 64, 124, 22],
					[244, 40, 124, 20]
				]
			)
		);
	// Mecsek, a tévétorony a jobb szélen, a tetőreklám mellett
	S.push(
		g(
			hill(
				[
					[
						[-200, 300],
						[-60, 268],
						[80, 256],
						[190, 262]
					],
					[
						[190, 262],
						[280, 268],
						[330, 236],
						[374, 232]
					],
					[
						[374, 232],
						[420, 228],
						[480, 256],
						[600, 284]
					]
				],
				GROUND,
				5,
				374
			),
			{ filter: 'url(#hzm-ds)' }
		)
	);
	S.push(
		g(neighbours(41, -260, 22, GROUND, 980, 1140) + neighbours(42, 368, 700, GROUND, 960, 1120), {
			filter: 'url(#hzm-ds)'
		})
	);

	const B: string[] = [];
	B.push(rect(20, 300, 350, GROUND - 300, C.facade));
	B.push(
		roof(
			[
				[24, 302],
				[58, 190],
				[332, 190],
				[366, 302]
			],
			'hzm-roof'
		)
	);
	B.push(signTruss(36, 354, 128, 180, [62, 150, 240, 328]));
	B.push(signText(195, 173, 46, 3, o.sign));
	B.push(dormer(128, 226, 62, 70) + dormer(262, 226, 62, 70));
	B.push(
		dormerWindow(107, 236, 42, 52, C.gold, telescope()) +
			dormerWindow(241, 236, 42, 52, '#B9813B', candle())
	);
	B.push(rect(20, 300, 350, 12, C.relief2) + rect(26, 312, 338, 8, C.relief));
	let dent = '';
	for (let x = 30; x < 362; x += 16) dent += rect(x, 320, 7, 7, C.relief2);
	B.push(dent);
	// övpárkányok az emeletek között (a cetlik alatt)
	for (const y of [530, 776, 990])
		B.push(rect(20, y, 350, 14, C.relief) + rect(20, y, 350, 3, C.relief2));

	const win = (c: number, i: number, glass: string, inner: Interior) => {
		const f = FLOORS[i];
		return windowBox(c, f.top, W, f.h, glass, {
			transom: Math.round(f.h * 0.28),
			interior: place(inner, c - W / 2, f.top, W, f.h)
		});
	};
	B.push(win(L, 0, C.cool, wiki()) + win(R, 0, C.glass, eyes()));
	B.push(win(L, 1, C.devGlass, devroom()) + win(R, 1, C.amber, radio()));
	B.push(win(L, 2, C.warm, study()) + win(R, 2, C.warm, diplomas()));
	B.push(win(L, 3, C.warm2, reader()) + win(R, 3, C.warm, gorilla()));

	// földszint: kirakat, pillér (kis emléktábla + kaputelefon), kapu
	B.push(rect(20, 1234, 350, 16, C.relief2) + rect(20, 1250, 350, GROUND - 1250, C.ground));
	let rust = '';
	for (let y = 1274; y < GROUND; y += 24) rust += rect(20, y, 350, 2, '#0B0D20');
	B.push(rust);
	B.push(shopWindow(26, 1262, 206, 226, [98.5, 159.5]));
	B.push(
		plaqueFrame(236, 1318, 26, 34, 249, 1330, 6, 7.5) +
			rect(240, 1341, 18, 1.6, '#8C8677') +
			rect(242, 1345, 14, 1.6, '#8C8677')
	);
	B.push(intercomSmall(243, 1372, 12, 32));
	B.push(gate(315, 1300, 74, GROUND));
	B.push(houseNumber(301, 1262, 28, 22, '47'));
	S.push(g(B.join(''), { filter: 'url(#hzm-ds)' }));

	S.push(sidewalk(-200, 600, GROUND, 40, 12));
	S.push(
		poly(
			[
				[334, GROUND],
				[352, GROUND],
				[378, GROUND + 40],
				[318, GROUND + 40]
			],
			C.gateLight,
			{ opacity: 0.3 }
		)
	);
	S.push(g(lamp(12, 1262, GROUND + 40, 220), { filter: 'url(#hzm-ds)' }));

	/* ---------- rés ---------- */
	S.push(rect(-200, GROUND + 60, 800, MB - GROUND - 60, C.fg));

	/* ---------- B: közeli kép a kapu mellől ---------- */
	const { BH, MH, chalkY } = mobileFrame(o.bells);
	let cb = rect(-200, MB, 800, BH, C.ground);
	for (let y = MB + 20; y < MB + BH; y += 34) cb += rect(-200, y, 800, 2.5, '#0B0D20');
	// a kapu: kőkeret, meleg fény, a résnyire nyitott szárny
	cb += rect(358, MB, 16, BH, C.relief) + rect(358, MB, 4, BH, C.relief2);
	cb += rect(374, MB, 250, BH, C.gateLight);
	cb += poly(
		[
			[398, MB + 6],
			[458, MB + 26],
			[458, MB + BH - 22],
			[398, MB + BH - 4]
		],
		'#20160F'
	);
	// hirdetőoszlop (a teteje kilóg a képből)
	cb +=
		rect(4, MB, 108, BH - 12, C.column) +
		rect(94, MB, 18, BH - 12, '#24443A') +
		rect(4, MB, 12, BH - 12, '#142419');
	cb += rect(-2, MB + BH - 16, 120, 16, '#22402F');
	// emléktábla, rajta a portré ovális kerete
	const P = MOB.plaque;
	const ph = MOB.photo;
	cb += plaqueFrame(
		P.x,
		P.y,
		P.w,
		P.h,
		ph.x + ph.w / 2,
		ph.y + ph.h / 2,
		ph.w / 2 + 2,
		ph.h / 2 + 2
	);
	S.push(g(cb, { filter: 'url(#hzm-ds)' }));
	S.push(sidewalk(-200, 600, MB + BH, 30, 14));
	S.push(
		poly(
			[
				[374, MB + BH],
				[400, MB + BH],
				[440, MB + BH + 30],
				[356, MB + BH + 30]
			],
			C.gateLight,
			{ opacity: 0.28 }
		)
	);
	S.push(g(chalkboard(MOB.chalk.x, chalkY, MOB.chalk.w, MOB.chalk.h), { filter: 'url(#hzm-ds)' }));

	// csapadék (az eső külön réteg: mobileRain)
	if (o.weather === 'snow') S.push(snowFlakes(19, -200, 600, MH, 36));
	if (o.weather === 'fog') S.push(rect(-200, 300, 800, GROUND - 300, '#9AA3C8', { opacity: 0.1 }));

	return (
		`<svg class="hz-svg" viewBox="0 0 ${MW} ${MH}" aria-hidden="true" focusable="false">` +
		defs('hzm-ds') +
		S.join('') +
		'</svg>'
	);
}

/** eső: külön réteg a cetlik és plakátok fölött */
export function mobileRain(o: SceneOpts) {
	if (o.weather !== 'rain') return '';
	const { MH } = mobileFrame(o.bells);
	return (
		`<svg class="hz-svg hz-rainlayer" viewBox="0 0 ${MW} ${MH}" aria-hidden="true" focusable="false">` +
		rainStreaks(15, -200, 600, MH, 22, 0.34, 1, '#C9D3EA') +
		'</svg>'
	);
}
