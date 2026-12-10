// @ts-nocheck
/* SELF-HOST: a Pécs-látkép rajzolója, változtatás nélkül átvéve az adamporkolab.com pkd-ink
   témájából (assets/js/gk-sierra-map.js, ugyanaz a szerző). Csak az angol szövegek kellenek. */
const t = (hu, en) => en;
/* ---------- places and their landmarks ---------- */
// key: [x (0..1 in the skyline), landmark HU, landmark EN, line HU, line EN]
var MARKS = {
	poems: [
		0.12,
		'Barbakán',
		'The Barbican',
		'A Barbakán, a régi városfal kerek bástyája. Rövid sorok, vastag falak.',
		'The Barbican, a round bastion of the old city wall. Short lines, thick walls.'
	],
	stories: [
		0.26,
		'Klimo Könyvtár',
		'Klimo Library',
		'A Klimo Könyvtár, az ország egyik első nyilvános könyvtára. Itt őrzöm a kéziratokat. Jó, nem itt.',
		"The Klimo Library, one of the first public libraries in the country. That's where I keep the manuscripts. All right, not really."
	],
	about: [
		0.33,
		'Egy mecseki utca',
		'A street on the Mecsek slope',
		'Egy utca a Mecsek oldalában. A pontos címet a narrátor sem tudja. Jobb is így.',
		'A street on the side of the Mecsek. Not even the narrator knows the exact address. Better that way.'
	],
	essays: [
		0.355,
		'Nádor kávéház',
		'Nádor café',
		'A Nádor kávéház a Széchenyi téren. Itt születnek az esszék: egy kávé, három vélemény.',
		'The Nádor café on Széchenyi Square. One coffee, three opinions, and a notebook that takes them all down.'
	],
	cookies: [
		0.41,
		'Városháza',
		'Town hall',
		'A Városháza. Ide kerül minden apró betű, amit senki sem olvas el.',
		'The town hall. Every bit of fine print nobody reads ends up here.'
	],
	home: [
		0.53,
		'Széchenyi tér, a dzsámi',
		'Széchenyi Square, the mosque',
		'A dzsámi a Széchenyi téren. Kereszt a félholdon: Pécs egyetlen csúcsdísszel lezárta a vitát.',
		'The mosque on Széchenyi Square. A cross on the crescent: Pécs settled the argument with one finial.'
	],
	now: [
		0.62,
		'Király utca',
		'Király Street',
		'A Király utca. Itt mindig történik valami. Az íróasztalon is.',
		'Király Street. Something is always happening here. On the desk too.'
	],
	contact: [
		0.67,
		'Főposta',
		'Main post office',
		'A Főposta, Zsolnay-tetővel. Az itt hagyott levelek választ kapnak.',
		'The main post office, under its Zsolnay roof. Letters left here get answers.'
	],
	books: [
		0.72,
		'Tudásközpont',
		'Knowledge Centre',
		'A Tudásközpont. Annyi könyv, hogy egy élet kevés hozzá. Kettő talán elég.',
		"The Knowledge Centre. So many books that one life isn't enough. Two might do."
	],
	proneko: [
		0.78,
		'A misinai tévétorony',
		'The TV tower on Misina',
		'A misinai tévétorony. Innen indul a PRONEKO. Legalábbis innen látszik a legjobban.',
		"The TV tower on Misina hill. PRONEKO launches from here. Or at least that's where it's best seen from."
	],
	awards: [
		0.88,
		'Zsolnay Negyed',
		'Zsolnay Quarter',
		'A Zsolnay Negyed. Kerámia, eozin, meg néhány díj, ami nem a gyárban készült.',
		"The Zsolnay Quarter. Ceramics, eosin glaze and a few awards that weren't made at the factory."
	],
	blog: [
		0.95,
		'Újságos a pályaudvarnál',
		'Newsstand by the station',
		'Újságos a pályaudvarnál. A blog friss számai. Jókor jöttél.',
		'A newsstand by the station. Fresh issues of the blog. Good timing.'
	]
};
var LINES = {
	cathedral: t(
		'A székesegyház. Négy torony, hátha az egyik elfárad.',
		'The cathedral. Four towers, in case one gets tired.'
	),
	sky: t(
		'Az ég Pécs fölött. Csillagok és egy kis vörös a látóhatáron. A szokásos.',
		'The sky over Pécs. Stars and a little red on the horizon. The usual.'
	),
	mecsek: t(
		'A Mecsek. Éjjel valami mozog odafent. Valószínűleg turista.',
		'The Mecsek hills. Something moves up there at night. Probably a hiker.'
	),
	town: t(
		'Pécs, a Mecsek lábánál. Négy torony, egy dzsámi és egy vörös lámpa a tévétornyon.',
		'Pécs at the foot of the Mecsek. Four towers, a mosque and a red lamp on the TV tower.'
	)
};
function moonLine(p) {
	if (p < 0.035 || p > 0.965)
		return t(
			'Újhold. Ma éjjel csak a tévétorony lámpája világít.',
			"New moon. Tonight only the TV tower's lamp is lit."
		);
	if (Math.abs(p - 0.5) < 0.035)
		return t(
			'Telihold. Ma éjjel jobb, ha bent olvasol.',
			'Full moon. Best to read indoors tonight.'
		);
	return p < 0.5
		? t(
				'A hold. Ma éppen nő. Mint a kéziratok kupaca.',
				'The moon. Waxing tonight. Like the pile of manuscripts.'
			)
		: t(
				'A hold. Ma éppen fogy. A kéziratok szerencsére nem.',
				"The moon. Waning tonight. The manuscripts, luckily, aren't."
			);
}
function lineOf(key, info) {
	if (MARKS[key]) return t(MARKS[key][3], MARKS[key][4]);
	if (key === 'moon') return moonLine(info ? info.moon.phase : moonPhase());
	return LINES[key] || '';
}
// phase 0..1 of the synodic month: 0 new, .25 first quarter, .5 full, .75 last quarter
function moonPhase() {
	var p = ((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1;
	return p < 0 ? p + 1 : p;
}

/* ==========================================================================
           RENDERER: GK.skyline(canvas, {W, H, light})
           Sky, stars and moon, the Mecsek ridge with the TV tower on Misina, the town's roofs
           from a seeded hash, then the landmarks. Two drawings per landmark: W >= 300 (the
           desktop band) and narrower (phones, the map).
           ========================================================================== */
var BAYER = [
	[0, 8, 2, 10],
	[12, 4, 14, 6],
	[3, 11, 1, 9],
	[15, 7, 13, 5]
];
// a real integer hash: the same town on every page and at every load, no diagonal rows
function hash(a, b) {
	var n = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul((b | 0) + 0x165667b1, 0x85ebca6b);
	n ^= n >>> 15;
	n = Math.imul(n, 0x2c1b3c6d);
	n ^= n >>> 12;
	n = Math.imul(n, 0x297a2d39);
	n ^= n >>> 15;
	return (n >>> 0) / 4294967296;
}
var NIGHT = {
	sky: [
		[0, [17, 13, 26]],
		[0.45, [38, 20, 50]],
		[0.8, [98, 16, 30]],
		[1, [140, 18, 26]]
	],
	ridge: '#1c1724',
	hill: '#130f19',
	ink: '#08070b',
	win: '#3a3248',
	tile: '#1a1521',
	tower: '#3a3248',
	pod: '#5a4f6b',
	stars: ['#eaeaea', '#9c96a8', '#5a4f6b'],
	moon: '#eaeaea',
	moonDim: '#9c96a8',
	moonDark: '#1b1624'
};
var DAY = {
	sky: [
		[0, [230, 230, 233]],
		[0.5, [214, 212, 221]],
		[1, [186, 180, 197]]
	],
	ridge: '#a3a1ae',
	hill: '#8c8a98',
	ink: '#4a4656',
	win: '#8c8a98',
	tile: '#5f5b6b',
	tower: '#7c7a88',
	pod: '#c9c9cf',
	stars: null,
	moon: '#ffffff',
	moonDim: '#a3a1ae',
	moonDark: null
};
function grad(stops, v) {
	for (var i = 1; i < stops.length; i++) {
		if (v <= stops[i][0]) {
			var a = stops[i - 1],
				b = stops[i],
				f = (v - a[0]) / (b[0] - a[0] || 1);
			return [
				a[1][0] + (b[1][0] - a[1][0]) * f,
				a[1][1] + (b[1][1] - a[1][1]) * f,
				a[1][2] + (b[1][2] - a[1][2]) * f
			];
		}
	}
	return stops[stops.length - 1][1].slice();
}
// ridge height above the ground: gentle swells, a hill for the street at .33, Misina at .78
function ridgeH(u) {
	return (
		17 +
		2.2 * Math.sin(u * 9.1 + 0.6) +
		1.2 * Math.sin(u * 23.7 + 2.1) +
		12 * Math.exp(-Math.pow((u - 0.78) / 0.11, 2)) +
		7 * Math.exp(-Math.pow((u - 0.315) / 0.075, 2)) +
		3 * Math.exp(-Math.pow((u - 0.03) / 0.06, 2))
	);
}

/* ---------- the landmarks: fn(paint, centre x, ground row, big) -> {x0, x1, top} ---------- */
// paint.ink / win / tile / hill / far fill rectangles; the dry painter only measures.
var LM = {
	// a squat crenellated drum with loopholes; the old town wall runs on to the west
	poems: function (c, x, g, b) {
		var w = b ? 13 : 9,
			hh = b ? 12 : 9,
			l = x - (w >> 1),
			top = g - hh + 1,
			ww = b ? 7 : 4,
			wh = b ? 6 : 4,
			i;
		c.ink(l, top + 1, w, hh - 1);
		for (i = 1; i < w - 1; i += 2) c.ink(l + i, top, 1, 1);
		c.ink(l - 1, g - (b ? 2 : 1), w + 2, b ? 3 : 2);
		c.ink(l - ww, g - wh + 1, ww, wh);
		for (i = 0; i < ww; i += 2) c.ink(l - ww + i, g - wh, 1, 1);
		c.win(l + 2, top + (b ? 4 : 3), 1, 2);
		c.win(l + w - 3, top + (b ? 4 : 3), 1, 2);
		if (b) c.win(l + (w >> 1), top + 6, 1, 2);
		return { x0: l - ww, x1: l + w, top: top };
	},
	// four slender towers in two pairs, the nave between them, the apostles on the roof
	cathedral: function (c, x, g, b) {
		var tw = b ? 5 : 3,
			offs = b ? [0, 6, 20, 26] : [0, 4, 11, 15],
			w = offs[3] + tw,
			l = x - (w >> 1);
		var th = b ? 34 : 25,
			top = g - th + 1,
			nave = b ? 13 : 9,
			roof = b ? 4 : 2,
			i;
		// nave and roof, behind the towers
		c.ink(l + tw, g - nave + 1, w - 2 * tw, nave);
		for (i = 0; i < roof; i++) c.ink(l + tw + i + 1, g - nave - i, w - 2 * tw - 2 * (i + 1), 1);
		// the apostles: a row of figures along the ridge between the inner towers
		if (b) for (i = offs[1] + tw + 1; i < offs[2] - 1; i += 2) c.ink(l + i, g - nave - roof, 1, 1);
		offs.forEach(function (o) {
			var tx = l + o,
				mid = tx + (tw >> 1);
			if (b) {
				c.ink(mid, top, 1, 3);
				c.ink(mid - 1, top + 1, 3, 1); // cross
				c.ink(mid - 1, top + 3, 3, 1); // pyramid roof
				c.ink(tx, top + 4, tw, th - 4); // tower
				c.ink(tx - 1, top + 11, tw + 2, 1); // cornice
				c.win(tx + 1, top + 6, 1, 2);
				c.win(tx + 3, top + 6, 1, 2); // paired belfry arches
			} else {
				c.ink(mid, top, 1, 2);
				c.ink(tx, top + 2, tw, th - 2);
				c.win(mid, top + 4, 1, 2);
			}
		});
		// tall nave windows
		for (i = offs[1] + tw + 1; i < offs[2] - 1; i += 2) c.win(l + i, g - nave + 3, 1, b ? 3 : 2);
		return { x0: l - (b ? 1 : 0), x1: l + w + (b ? 1 : 0), top: top };
	},
	// a baroque block under a mansard roof, two rows of windows, an urn on the attic
	stories: function (c, x, g, b) {
		var w = b ? 11 : 7,
			l = x - (w >> 1),
			wall = b ? 11 : 7,
			i;
		c.ink(l, g - wall + 1, w, wall);
		c.ink(l + 1, g - wall, w - 2, 1);
		if (b) {
			c.ink(l + 2, g - wall - 1, w - 4, 1);
			c.ink(l + 4, g - wall - 2, 3, 1);
			c.ink(l + 5, g - wall - 3, 1, 1);
		} else {
			c.ink(l + 3, g - wall - 1, 1, 1);
		}
		for (i = 1; i < w - 1; i += 2) {
			c.win(l + i, g - wall + (b ? 3 : 2), 1, b ? 2 : 1);
			if (b) c.win(l + i, g - wall + 7, 1, 2);
		}
		return { x0: l, x1: l + w, top: g - wall - (b ? 3 : 1) };
	},
	// the Nádor: a corner hotel block, a cornice, tall windows, the café's striped awning
	essays: function (c, x, g, b) {
		var w = b ? 11 : 7,
			l = x - (w >> 1),
			wall = b ? 14 : 10,
			i,
			y;
		c.ink(l, g - wall + 1, w, wall);
		c.ink(l - 1, g - wall + 1, w + 2, 1);
		c.ink(l + 1, g - wall, w - 2, 1);
		for (y = g - wall + 3; y < g - (b ? 5 : 3); y += b ? 4 : 3) {
			for (i = 1; i < w - 1; i += 2) c.win(l + i, y, 1, b ? 2 : 1);
		}
		// the awning over the café's windows: the slate tiles every other column
		for (i = -1; i < w + 1; i++)
			if (i & 1) c.tile(l + i, g - (b ? 3 : 2), 1, 1);
			else c.ink(l + i, g - (b ? 3 : 2), 1, 1);
		c.win(l + 1, g - (b ? 1 : 0), w - 2, 1);
		return { x0: l - 1, x1: l + w + 1, top: g - wall };
	},
	// the town hall's clock tower over its block: clock face, cupola, spire
	cookies: function (c, x, g, b) {
		var w = b ? 15 : 9,
			l = x - (w >> 1),
			wall = b ? 12 : 8,
			tw = b ? 5 : 3,
			tl = x - (tw >> 1);
		var tt = g - (b ? 27 : 19),
			i;
		c.ink(l, g - wall + 1, w, wall);
		c.ink(l - 1, g - wall + 1, w + 2, 1);
		c.ink(tl, tt, tw, g - tt);
		if (b) {
			c.ink(tl + 1, tt - 1, 3, 1);
			c.ink(tl + 2, tt - 4, 1, 3); // cupola, spire
			c.ink(tl - 1, tt + 9, tw + 2, 1); // gallery
			c.win(tl + 1, tt + 3, 3, 3);
			c.ink(tl + 2, tt + 4, 1, 1); // the clock and its hands
			for (i = 2; i < w - 2; i += 2)
				if (i < (w >> 1) - 2 || i > (w >> 1) + 2) {
					c.win(l + i, g - wall + 3, 1, 2);
					c.win(l + i, g - wall + 7, 1, 2);
				}
			return { x0: l - 1, x1: l + w + 1, top: tt - 4 };
		}
		c.ink(tl + 1, tt - 2, 1, 2);
		c.win(tl + 1, tt + 2, 1, 1);
		for (i = 1; i < w - 1; i += 2)
			if (i < (w >> 1) - 1 || i > (w >> 1) + 1) c.win(l + i, g - wall + 3, 1, 1);
		return { x0: l - 1, x1: l + w + 1, top: tt - 2 };
	},
	// Gazi Kasim's mosque: square hall, drum, dome, the cross on the crescent
	home: function (c, x, g, b) {
		var w = b ? 21 : 13,
			l = x - (w >> 1),
			wall = b ? 11 : 7,
			r = b ? 7 : 4,
			base = g - wall - (b ? 2 : 1),
			i,
			dx;
		c.ink(l, g - wall + 1, w, wall);
		c.ink(x - r - 1, base + 1, 2 * r + 3, b ? 2 : 1); // drum
		for (dx = -r; dx <= r; dx++) {
			var hgt = Math.round(Math.sqrt(r * r - dx * dx) * (b ? 0.9 : 0.85));
			if (hgt > 0) c.ink(x + dx, base - hgt + 1, 1, hgt);
		}
		var ft = base - Math.round(r * (b ? 0.9 : 0.85)); // top of the dome
		c.ink(x, ft - 1, 1, b ? 2 : 1); // finial mast
		var cy = ft - (b ? 2 : 1); // crescent, horns up
		c.ink(x - 1, cy, 3, 1);
		c.ink(x - 2, cy - 1, 1, 1);
		c.ink(x + 2, cy - 1, 1, 1);
		c.ink(x, cy - 4, 1, 3);
		c.ink(x - 1, cy - 3, 3, 1); // the cross above it
		for (i = 2; i < w - 2; i += b ? 4 : 3) c.win(l + i, g - wall + (b ? 4 : 3), 1, b ? 2 : 1);
		if (b) for (dx = -r + 1; dx <= r - 1; dx += 3) c.win(x + dx, base + 1, 1, 1);
		return { x0: l, x1: l + w, top: cy - 4 };
	},
	// Király Street: a run of ornate fronts, a small dome, a statue on the theatre's gable
	now: function (c, x, g, b) {
		var w = b ? 16 : 9,
			l = x - (w >> 1),
			top;
		if (b) {
			c.ink(l, g - 11, 5, 12);
			c.ink(l + 1, g - 13, 3, 2);
			c.ink(l + 2, g - 15, 1, 2); // domed corner
			c.ink(l + 5, g - 13, 6, 14);
			c.ink(l + 6, g - 14, 4, 1);
			c.ink(l + 7, g - 15, 2, 1);
			c.ink(l + 8, g - 17, 1, 2); // gable + statue
			c.ink(l + 11, g - 10, 5, 11);
			c.ink(l + 12, g - 11, 3, 1);
			c.ink(l + 12, g - 13, 1, 2);
			c.ink(l + 15, g - 12, 1, 2); // mansard, chimneys
			[
				[1, 7],
				[3, 7],
				[6, 9],
				[8, 9],
				[6, 5],
				[8, 5],
				[12, 6],
				[14, 6],
				[1, 3],
				[13, 3]
			].forEach(function (p) {
				c.win(l + p[0], g - p[1], 1, 2);
			});
			top = g - 17;
		} else {
			c.ink(l, g - 7, 3, 8);
			c.ink(l + 1, g - 9, 1, 2);
			c.ink(l + 3, g - 9, 3, 10);
			c.ink(l + 4, g - 11, 1, 2);
			c.ink(l + 6, g - 6, 3, 7);
			c.ink(l + 7, g - 7, 1, 1);
			c.win(l + 1, g - 4, 1, 1);
			c.win(l + 4, g - 6, 1, 1);
			c.win(l + 7, g - 3, 1, 1);
			top = g - 11;
		}
		return { x0: l, x1: l + w, top: top };
	},
	// the main post office: a steep stepped roof of glazed tiles
	contact: function (c, x, g, b) {
		var w = b ? 13 : 7,
			l = x - (w >> 1),
			wall = b ? 9 : 6,
			steps = b ? [13, 13, 11, 11, 9, 9, 7, 5, 3] : [7, 7, 5, 5, 3],
			i,
			j;
		c.ink(l, g - wall + 1, w, wall);
		for (i = 0; i < steps.length; i++) {
			var sw = steps[i],
				sx = x - (sw >> 1),
				y = g - wall - i;
			c.ink(sx, y, sw, 1);
			for (j = sx + ((i + sx) & 1); j < sx + sw; j += 2)
				if (j > sx && j < sx + sw - 1) c.tile(j, y, 1, 1);
		}
		c.ink(x, g - wall - steps.length, 1, b ? 2 : 1); // finial
		for (i = 1; i < w - 1; i += 2) c.win(l + i, g - wall + (b ? 3 : 2), 1, b ? 2 : 1);
		return { x0: l, x1: l + w, top: g - wall - steps.length - (b ? 1 : 0) };
	},
	// the Knowledge Centre: a flat modern block with ribbon windows
	books: function (c, x, g, b) {
		var w = b ? 14 : 8,
			l = x - (w >> 1),
			hh = b ? 13 : 9,
			i,
			y;
		c.ink(l, g - hh + 1, w, hh);
		c.ink(l - 1, g - hh + 1, w + 2, 1);
		for (y = g - hh + 3; y < g - 1; y += 3) {
			c.win(l + 1, y, w - 2, 1);
			for (i = l + 3; i < l + w - 1; i += 3) c.ink(i, y, 1, 1);
		}
		return { x0: l - 1, x1: l + w + 1, top: g - hh + 1 };
	},
	// the Zsolnay factory: saw-tooth sheds and its brick chimneys
	awards: function (c, x, g, b) {
		var w = b ? 19 : 11,
			l = x - (w >> 1),
			shed = b ? 6 : 4,
			tooth = b ? 4 : 3,
			i,
			j;
		c.ink(l, g - shed + 1, w, shed);
		for (i = 0; i + tooth <= w; i += tooth)
			for (j = 0; j < tooth - 1; j++) c.ink(l + i + j, g - shed - j, 1, j + 1);
		var ch = b
			? [
					[3, 24, 2],
					[12, 19, 2],
					[16, 14, 1]
				]
			: [
					[2, 18, 2],
					[8, 13, 1]
				];
		ch.forEach(function (k) {
			c.ink(l + k[0], g - k[1] + 1, k[2], k[1]);
			if (k[2] > 1) c.ink(l + k[0] - 1, g - k[1] + 1, k[2] + 2, 1); // the chimney's collar
		});
		for (i = l + 1; i < l + w - 1; i += b ? 3 : 2) c.win(i, g - (b ? 3 : 2), 1, 1);
		return { x0: l - 1, x1: l + w, top: g - ch[0][1] + 1 };
	},
	// the station: a long low hall, a clock pavilion, and the newsstand's kiosk in front
	blog: function (c, x, g, b) {
		var w = b ? 23 : 13,
			l = x - (w >> 1),
			wall = b ? 6 : 4,
			pw = b ? 7 : 5,
			pl = x - (pw >> 1),
			ph = b ? 9 : 6,
			i;
		c.ink(l, g - wall + 1, w, wall);
		c.ink(l + 1, g - wall, w - 2, 1);
		c.ink(pl, g - ph + 1, pw, ph);
		c.ink(pl + 1, g - ph, pw - 2, 1);
		if (b) c.ink(pl + 3, g - ph - 1, 1, 1);
		c.win(x, g - ph + (b ? 3 : 2), 1, 1); // the clock
		for (i = l + 1; i < l + w - 1; i += 2)
			if (i < pl || i >= pl + pw) c.win(i, g - (b ? 3 : 2), 1, b ? 2 : 1);
		var kx = l - (b ? 5 : 4); // the newsstand
		c.ink(kx, g - (b ? 2 : 1), b ? 3 : 2, b ? 3 : 2);
		c.ink(kx - 1, g - (b ? 3 : 2), b ? 5 : 4, 1);
		return { x0: kx - 1, x1: l + w, top: g - ph - (b ? 1 : 0) };
	}
};
var ORDER = [
	'poems',
	'cathedral',
	'stories',
	'essays',
	'cookies',
	'home',
	'now',
	'contact',
	'books',
	'awards',
	'blog'
];
var XS = { cathedral: 0.2 };
function xOf(key) {
	return MARKS[key] ? MARKS[key][0] : XS[key];
}

function skyline(cv, o) {
	o = o || {};
	var W = Math.max(40, Math.floor(o.W) || 0),
		H = Math.max(40, Math.floor(o.H) || 0);
	var light = !!o.light,
		big = W >= 300,
		P = light ? DAY : NIGHT,
		g = H - 1;
	if (cv.width !== W) cv.width = W;
	if (cv.height !== H) cv.height = H;
	var cx = cv.getContext('2d');
	function fill(col) {
		return function (x, y, w, hh) {
			cx.fillStyle = col;
			cx.fillRect(x, y, w || 1, hh || 1);
		};
	}
	var paint = {
		ink: fill(P.ink),
		win: fill(P.win),
		tile: fill(P.tile),
		hill: fill(P.hill),
		tower: fill(P.tower),
		pod: fill(P.pod)
	};
	function noop() {}
	var dry = { ink: noop, win: noop, tile: noop, hill: noop, tower: noop, pod: noop };
	var x, y, i;

	/* sky: a vertical gradient, ordered dither in 8-level steps */
	var img = cx.createImageData(W, H),
		d = img.data,
		STEP = 8;
	function q(v) {
		v = Math.round(v / STEP) * STEP;
		return v < 0 ? 0 : v > 255 ? 255 : v;
	}
	for (y = 0; y < H; y++) {
		var col = grad(P.sky, y / (H - 1));
		for (x = 0; x < W; x++) {
			var th = (BAYER[y & 3][x & 3] / 16 - 0.5) * STEP,
				k = (y * W + x) * 4;
			d[k] = q(col[0] + th);
			d[k + 1] = q(col[1] + th);
			d[k + 2] = q(col[2] + th);
			d[k + 3] = 255;
		}
	}
	cx.putImageData(img, 0, 0);

	/* the ridge line first (stars and the moon keep clear of it); a taller frame gets a taller Mecsek */
	var ridge = [],
		rf = 1 + Math.max(0, H - 56) / 64;
	for (x = 0; x < W; x++) ridge[x] = g - Math.round(ridgeH((x + 0.5) / W) * rf);
	var tx = Math.round(xOf('proneko') * W),
		tBase = ridge[tx],
		tTip = Math.max(3, tBase - (big ? 18 : 17));

	/* moon: tonight's phase, lit side to the right while waxing */
	var phase = moonPhase(),
		R = big ? 5 : 4,
		mx = Math.round(0.06 * W),
		my = R + 3 + Math.round((H - 56) / 3);
	if (P.moon) {
		var tc = Math.cos(phase * 2 * Math.PI);
		for (y = -R; y <= R; y++) {
			for (x = -R; x <= R; x++) {
				if (x * x + y * y > R * R + 1) continue;
				var half = Math.sqrt(Math.max(0, 1 - (y / R) * (y / R))),
					nx = x / R,
					term = tc * half;
				var lit = phase < 0.5 ? nx > term : nx < -term;
				var edge = Math.abs(nx - (phase < 0.5 ? term : -term)) * R < 1.1;
				if (lit) {
					cx.fillStyle =
						edge || (x * x + y * y > R * R - 2 && BAYER[(y + 8) & 3][(x + 8) & 3] > 11)
							? P.moonDim
							: P.moon;
				} else if (P.moonDark) cx.fillStyle = P.moonDark;
				else continue;
				cx.fillRect(mx + x, my + y, 1, 1);
			}
		}
		// two dim maria where the face is lit
		[
			[-1, -1],
			[1, 1]
		].forEach(function (m) {
			var nx2 = m[0] / R,
				half2 = Math.sqrt(1 - (m[1] / R) * (m[1] / R)),
				term2 = tc * half2;
			if (phase < 0.5 ? nx2 > term2 + 0.2 : nx2 < -term2 - 0.2) {
				cx.fillStyle = P.moonDim;
				cx.fillRect(mx + m[0], my + m[1], 1, 1);
			}
		});
	}

	/* stars from the same hash, thinner towards the glow of the horizon */
	if (P.stars) {
		var n = Math.round((W * (H - 20)) / 400);
		for (i = 0; i < n; i++) {
			x = Math.floor(hash(i, 11) * W);
			var room = ridge[x] - 6;
			if (room < 3) continue;
			y = 1 + Math.floor(Math.pow(hash(i, 12), 1.5) * room);
			if ((x - mx) * (x - mx) + (y - my) * (y - my) < (R + 3) * (R + 3)) continue;
			if (Math.abs(x - tx) < 4 && y > tTip - 3) continue;
			var s = hash(i, 13);
			cx.fillStyle = P.stars[s < 0.18 ? 0 : s < 0.6 ? 1 : 2];
			cx.fillRect(x, y, 1, 1);
		}
	}

	/* the Mecsek */
	cx.fillStyle = P.ridge;
	for (x = 0; x < W; x++) cx.fillRect(x, ridge[x], 1, g - ridge[x] + 1);

	var marks = {};
	/* a street on the slope: three houses climbing the hill (the about page) */
	(function () {
		// low gabled houses with eaves, each a step higher up the slope; a chimney on the middle one
		var ax = Math.round(xOf('about') * W),
			hw = big ? 6 : 4,
			wall = big ? 3 : 2,
			step = big ? 9 : 6;
		var topY = 99,
			x0 = 99999,
			x1 = -1;
		[-1, 0, 1].forEach(function (k) {
			var hx = ax + k * step - (hw >> 1),
				base = Math.min(ridge[Math.max(0, hx)], ridge[Math.min(W - 1, hx + hw - 1)]) + 1,
				r;
			paint.hill(hx, base - wall, hw, wall + 1);
			for (r = 0; r < (hw >> 1) + 1; r++)
				paint.hill(hx - 1 + r, base - wall - 1 - r, hw + 2 - 2 * r, 1);
			if (k === 0) paint.hill(hx + hw - 2, base - wall - 3, 1, 2);
			paint.win(hx + 1, base - wall + 1, 1, 1);
			if (big) paint.win(hx + hw - 2, base - wall + 1, 1, 1);
			topY = Math.min(topY, base - wall - 1 - (hw >> 1));
			x0 = Math.min(x0, hx - 1);
			x1 = Math.max(x1, hx + hw + 1);
		});
		marks.about = { x: ax, x0: x0, x1: x1, top: topY };
	})();

	/* the TV tower on Misina: flared foot, shaft, the pod with its window band, antenna */
	var podY = tTip + (big ? 6 : 6);
	paint.tower(tx - 1, tBase - 2, 4, 3);
	paint.tower(tx, podY + 2, 2, tBase - podY - 2);
	paint.tower(tx - (big ? 2 : 1), podY, big ? 6 : 4, big ? 3 : 2);
	paint.pod(tx - (big ? 1 : 0), podY + 1, big ? 4 : 2, 1);
	paint.tower(tx, podY - 2, 2, 2);
	paint.tower(tx, tTip, 1, podY - 2 - tTip);
	marks.proneko = { x: tx, x0: tx - 3, x1: tx + 4, top: tTip };

	/* the town: seeded roofs, low in front of each landmark */
	var cap = [],
		roofs = [],
		ext = {};
	for (x = 0; x < W; x++) cap[x] = 99;
	ORDER.forEach(function (key) {
		var e = LM[key](dry, Math.round(xOf(key) * W), g, big);
		ext[key] = e;
		for (var xx = Math.max(0, e.x0 - 2); xx <= Math.min(W - 1, e.x1 + 1); xx++)
			cap[xx] = big ? 4 : 3;
	});
	x = 0;
	i = 0;
	while (x < W) {
		var bw = (big ? 4 : 3) + Math.floor(hash(i, 1) * (big ? 7 : 5));
		var bh = (big ? 5 : 4) + Math.floor(hash(i, 2) * (big ? 6 : 4));
		var kind = hash(i, 3),
			j;
		for (j = 0; j < bw && x + j < W; j++) {
			var xx2 = x + j,
				hgt = bh;
			if (kind < 0.35)
				hgt += Math.min(j, bw - 1 - j, 2); // gable
			else if (kind < 0.5 && j > 0 && j < bw - 1) hgt += 1; // mansard
			hgt = Math.min(hgt, cap[xx2]);
			roofs[xx2] = g - hgt + 1;
			paint.ink(xx2, g - hgt + 1, 1, hgt);
		}
		if (kind > 0.82 && bw > 3) {
			// a chimney
			var chx = x + 1 + Math.floor(hash(i, 4) * (bw - 2));
			if (chx < W && cap[chx] > 50) {
				paint.ink(chx, g - bh - 1, 1, 2);
				roofs[chx] = Math.min(roofs[chx], g - bh - 1);
			}
		}
		for (j = 1; j < bw - 1; j += 2) {
			// a few slate windows
			for (var r2 = 2; r2 < bh - 1; r2 += 3) {
				if (x + j < W && cap[x + j] > 50 && hash(i * 31 + j, r2) > 0.78)
					paint.win(x + j, g - r2, 1, 1);
			}
		}
		x += bw;
		i++;
	}

	/* the landmarks */
	ORDER.forEach(function (key) {
		var e = LM[key](paint, Math.round(xOf(key) * W), g, big);
		marks[key] = { x: Math.round(xOf(key) * W), x0: e.x0, x1: e.x1, top: e.top };
		for (var xx = Math.max(0, e.x0); xx < Math.min(W, e.x1); xx++)
			roofs[xx] = Math.min(roofs[xx], e.top);
	});

	var info = {
		W: W,
		H: H,
		big: big,
		ground: g,
		light: light,
		tower: { x: tx, y: tTip },
		moon: { x: mx, y: my, r: R, phase: phase },
		marks: marks,
		ridge: ridge,
		roofs: roofs
	};
	// what is under logical point (x, y): a place key, 'cathedral', 'moon', 'mecsek', 'sky' or 'town'
	info.hit = function (px, py) {
		px = Math.floor(px);
		py = Math.floor(py);
		if ((px - mx) * (px - mx) + (py - my) * (py - my) <= (R + 3) * (R + 3)) return 'moon';
		var best = '',
			bd = 1e9;
		Object.keys(marks).forEach(function (key) {
			var m = marks[key];
			if (px < m.x0 - 1 || px > m.x1) return;
			if (py < m.top - 3) return; // the sky above a landmark is not the landmark
			if (key === 'proneko' && py > ridge[Math.max(0, Math.min(W - 1, px))]) return; // the foot of the hill is the town
			var dd = Math.abs(px - m.x);
			if (dd < bd) {
				bd = dd;
				best = key;
			}
		});
		if (best) return best;
		var cxp = Math.max(0, Math.min(W - 1, px));
		if (py >= (roofs[cxp] || g)) return 'town';
		return py >= ridge[cxp] - 2 ? 'mecsek' : 'sky';
	};
	return info;
}

export { skyline, lineOf, moonPhase, MARKS };
