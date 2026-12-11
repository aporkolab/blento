// SELF-HOST (links.adamporkolab.com, PKD-OS kör 2026-12-10): a retró asztal saját 16×16-os ikonjai
// (mappa, dokumentum, URL-glóbusz, kép, program, parancssor, gép, kuka, rendszerfigyelő, levél, főkapcsoló,
// Start-jel). A főoldal Sierra-sprite-jait szándékosan NEM használjuk. SVG-ként állnak elő (SSR-ben is).

const PAL: Record<string, string> = {
	k: '#0a0a0a',
	w: '#eaeaea',
	g: '#9c96a8',
	s: '#5a4f6b',
	d: '#2a2433',
	r: '#e61919',
	m: '#860a0a',
	y: '#ffd319',
	c: '#05d9e8',
	p: '#ff2a6d',
	n: '#05ffa1',
	b: '#2a3bd7'
};

const ICONS: Record<string, string[]> = {
	folder: [
		'................',
		'.kkkkk..........',
		'kgggggk.........',
		'kgggggkkkkkkkkk.',
		'kgwwwwwwwwwwwwgk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kgggggggggggggsk',
		'kssssssssssssssk',
		'.kkkkkkkkkkkkkk.',
		'................',
		'................'
	],
	doc: [
		'................',
		'..kkkkkkkkk.....',
		'..kwwwwwwwkk....',
		'..kwwwwwwwkwk...',
		'..kwwwwwwwkkkk..',
		'..kwkkkkkwwwwk..',
		'..kwwwwwwwwwwk..',
		'..kwkkkkkkkkwk..',
		'..kwwwwwwwwwwk..',
		'..kwkkkkkkkwwk..',
		'..kwwwwwwwwwwk..',
		'..kwkkkkkkkkwk..',
		'..kwwwwwwwwwwk..',
		'..kwrrrrrwwwwk..',
		'..kwwwwwwwwwwk..',
		'..kkkkkkkkkkkk..'
	],
	globe: [
		'................',
		'.....kkkkkk.....',
		'...kkggwwggkk...',
		'..kgggwggwgggk..',
		'..kgwwwwwwwwgk..',
		'.kggggwggwggggk.',
		'.kggggwggwggggk.',
		'.kwwwwwwwwwwwwk.',
		'.kggggwggwggggk.',
		'.kggggwggwggggk.',
		'..kgwwwwwwwwgk..',
		'..kgggwggwgggk..',
		'...kkggwwggkk...',
		'.....kkkkkk.....',
		'................',
		'................'
	],
	picture: [
		'................',
		'.kkkkkkkkkkkkkk.',
		'.kwwwwwwwwwwwwk.',
		'.kwddddddddddwk.',
		'.kwddddddddrrwk.',
		'.kwddddddddrrwk.',
		'.kwddddsdddddwk.',
		'.kwdddsssddddwk.',
		'.kwddsssssdgdwk.',
		'.kwdsssssssggwk.',
		'.kwsssssssssswk.',
		'.kwwwwwwwwwwwwk.',
		'.kkkkkkkkkkkkkk.',
		'................',
		'................',
		'................'
	],
	app: [
		'................',
		'.kkkkkkkkkkkkkk.',
		'.krrrrrrrrrrwwk.',
		'.kkkkkkkkkkkkkk.',
		'.kwwwwwwwwwwwwk.',
		'.kwggggwwwwwwwk.',
		'.kwwwwwwwwwwwwk.',
		'.kwggggggggwwwk.',
		'.kwwwwwwwwwwwwk.',
		'.kwggggggwwwwwk.',
		'.kwwwwwwwwwwwwk.',
		'.kkkkkkkkkkkkkk.',
		'................',
		'................',
		'................',
		'................'
	],
	dos: [
		'................',
		'.gggggggggggggg.',
		'.gsssssssssswwg.',
		'.gggggggggggggg.',
		'.gkkkkkkkkkkkkg.',
		'.gkwkkkkkkkkkkg.',
		'.gkkwkkkkkkkkkg.',
		'.gkwkkrrrkkkkkg.',
		'.gkkkkkkkkkkkkg.',
		'.gkkkkkkkkkkkkg.',
		'.gggggggggggggg.',
		'................',
		'................',
		'................',
		'................',
		'................'
	],
	computer: [
		'................',
		'..kkkkkkkkkkkk..',
		'..kggggggggggk..',
		'..kgkkkkkkkkgk..',
		'..kgkssssskkgk..',
		'..kgksssskkkgk..',
		'..kgkkkkkkkkgk..',
		'..kgkkkkkkkkgk..',
		'..kggggggggrgk..',
		'..kkkkkkkkkkkk..',
		'......kggk......',
		'....kkkggkkk....',
		'....kggggggk....',
		'....kkkkkkkk....',
		'................',
		'................'
	],
	bin: [
		'................',
		'.....kkkkkk.....',
		'...kkggggggkk...',
		'..kwwwwwwwwwwk..',
		'..kkkkkkkkkkkk..',
		'...kgwgwgwgwk...',
		'...kgwgwgwgwk...',
		'...kgwgwgwgwk...',
		'...kgwgwgwgwk...',
		'...kgwgwgwgwk...',
		'...kgwgwgwgwk...',
		'....kgwgwgwk....',
		'....kkkkkkkk....',
		'................',
		'................',
		'................'
	],
	chart: [
		'................',
		'.kkkkkkkkkkkkkk.',
		'.krrrrrrrrrrwwk.',
		'.kkkkkkkkkkkkkk.',
		'.kddddddddddddk.',
		'.kddddddddddrdk.',
		'.kddddddddddrdk.',
		'.kddddddrdddrdk.',
		'.kdddrddrdddrdk.',
		'.kdddrddrdrdrdk.',
		'.kdrdrddrdrdrdk.',
		'.kddddddddddddk.',
		'.kkkkkkkkkkkkkk.',
		'................',
		'................',
		'................'
	],
	mail: [
		'................',
		'................',
		'.kkkkkkkkkkkkkk.',
		'.kwwwwwwwwwwwwk.',
		'.kkwwwwwwwwwwkk.',
		'.kwkwwwwwwwwkwk.',
		'.kwwkwwwwwwkwwk.',
		'.kwwwkwwwwkwwwk.',
		'.kwwwwkrrkwwwwk.',
		'.kwwwwwkkwwwwwk.',
		'.kwwwwwwwwwwwwk.',
		'.kwwwwwwwwwwwwk.',
		'.kkkkkkkkkkkkkk.',
		'................',
		'................',
		'................'
	],
	power: [
		'................',
		'.......kk.......',
		'...kk..rr..kk...',
		'..krr..rr..rrk..',
		'.krr...rr...rrk.',
		'.krr...rr...rrk.',
		'.krr...kk...rrk.',
		'.krr........rrk.',
		'.krr........rrk.',
		'..krr......rrk..',
		'...krrrrrrrrk...',
		'....kkkkkkkk....',
		'................',
		'................',
		'................',
		'................'
	],
	logo: [
		'................',
		'.......kk.......',
		'......krrk......',
		'.....krrrrk.....',
		'....krrwwrrk....',
		'...krrwwwwrrk...',
		'..krrwwkkwwrrk..',
		'.krrwwkkkkwwrrk.',
		'.krrwwkkkkwwrrk.',
		'..krrwwkkwwrrk..',
		'...krrwwwwrrk...',
		'....krrwwrrk....',
		'.....krrrrk.....',
		'......krrk......',
		'.......kk.......',
		'................'
	],
	palette: [
		'................',
		'.....kkkkkk.....',
		'...kkwwwwwwkk...',
		'..kwwppwwwwwwk..',
		'.kwwwppwwwccwwk.',
		'.kwwwwwwwwccwwk.',
		'kwyywwwwwwwwwwwk',
		'kwyywwwkkwwwnnwk',
		'kwwwwwkggkwwnnwk',
		'kwwwwwwkkwwwwwwk',
		'.kwbbwwwwwwwwwk.',
		'.kwbbwwwwwwwwk..',
		'..kwwwwwkkkkk...',
		'...kkkkk........',
		'................',
		'................'
	],
	progman: [
		'................',
		'kkkkkkkkkkkkkkkk',
		'kbbbbbbbbbbbbbbk',
		'kkkkkkkkkkkkkkkk',
		'kwwwwwwwwwwwwwwk',
		'kwyywwccwwppwwwk',
		'kwyywwccwwppwwwk',
		'kwwwwwwwwwwwwwwk',
		'kwnnwwrrwwggwwwk',
		'kwnnwwrrwwggwwwk',
		'kwwwwwwwwwwwwwwk',
		'kwwwwwwwwwwwwwwk',
		'kkkkkkkkkkkkkkkk',
		'................',
		'................',
		'................'
	]
};

export type IconName = keyof typeof ICONS;

export function iconSvg(name: string, scale = 1): string {
	const g = ICONS[name] ?? ICONS.app;
	const size = 16 * scale;
	let rects = '';
	g.forEach((row, y) => {
		for (let x = 0; x < row.length; x++) {
			const c = PAL[row[x]];
			if (c)
				rects += `<rect x="${x * scale}" y="${y * scale}" width="${scale}" height="${scale}" fill="${c}"/>`;
		}
	});
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${rects}</svg>`;
}

const cache = new Map<string, string>();
/** data: URL, <img src>-be vagy CSS-be. */
export function iconUrl(name: string, scale = 1): string {
	const k = `${name}@${scale}`;
	let u = cache.get(k);
	if (!u) {
		u = 'data:image/svg+xml,' + encodeURIComponent(iconSvg(name, scale));
		cache.set(k, u);
	}
	return u;
}
