// SELF-HOST (links.adamporkolab.com, 2026-12-11): a ház tartalma a PDS-kártyákból és a feedből.
// Minden kártya a címe (href) alapján kap helyet: csengő, ablak, kirakat, plakát. Amit nem ismerünk
// fel, az új csengőként kerül a kaputelefonra, így a /edit-ben felvett link sem vész el.
import type { Item, WebsiteData } from '$lib/types';
import type { PecsNow, PubWork, Reading, Recognition, Stats } from '$lib/cards/porkolab/types';
import { getImage } from '$lib/helpers/images';
import { getDescription, getName } from '$lib/helpers/website';
import type { Weather } from './desktop';

export type Lang = 'en' | 'hu';
export type Link = { href: string; text: string };
export type Tag = { title: string; sub: string; href: string; links?: Link[] };
export type TagKey =
	| 'proneko'
	| 'ttt'
	| 'wiki'
	| 'dev'
	| 'stories'
	| 'reading'
	| 'prizes'
	| 'podcast'
	| 'lemondrilla';
export type BellKind =
	| 'brass'
	| 'dymo-red'
	| 'tape'
	| 'typed'
	| 'dymo-black'
	| 'plastic'
	| 'note'
	| 'dymo-blue';
export type Bell = { kind: BellKind; label: string; sub: string; href: string };
export type Book = { src: string; alt: string; title: string; href: string };
export type Poster = { title: string; small: string[]; href: string; tone: number };
/** a tábla alsó sora: tagságok (az igazoló oldalukra linkelve, ha van) és a város */
export type Member = { text: string; href?: string; title?: string };

/** a tagságok igazoló oldala; ha a PDS-ben is van ilyen kártya, az ott megadott cím az érvényes */
const MEMBER_URLS: Record<string, string> = {
	SFWA: 'https://sfwa.org/membership-home/?member=adamporkolab'
};

export type House = {
	lang: Lang;
	sign: string;
	plaque: { pre: [string, string]; name: string; genres: string; members: Member[] };
	photo: string;
	bells: Bell[];
	tags: Partial<Record<TagKey, Tag>>;
	books: Book[];
	posters: Poster[];
	now: { title: string; sub: string; href: string } | null;
	shopSign: string;
	sticker: string;
	hint: string;
	inset: string;
	weather: Weather;
	moon: { k: number; waxing: boolean };
};

const T = {
	en: {
		pre: ['IN THIS HOUSE', 'LIVES AND WRITES'] as [string, string],
		genres: 'science fiction, horror, poems',
		shopSign: 'BOOKS',
		wiki: ['THE PRONEKO WIKI', 'the encyclopaedia'],
		stories: 'STORIES & POEMS',
		inPrint: (n: number) => `${n} in print`,
		reading: 'NOW READING',
		prizes: 'PRIZES',
		wins: (n: number) => `${n} wins so far`,
		podcast: 'LISTEN',
		podcastSub: 'Lemondrilla Podcast',
		lemondrilla: 'blog & newsletter',
		filmDiary: 'film diary',
		readingLog: 'reading log',
		authorPage: 'author page',
		writeToMe: 'write to me',
		contact: 'contact',
		now: ['NOW', "what I'm up to"],
		sticker: 'No junk mail, please!',
		hint: 'look up',
		inset: 'The doorbells, close up — every button is a link',
		cover: 'cover',
		lang: 'Language',
		memberPage: (org: string) => `${org} member profile`
	},
	hu: {
		pre: ['EBBEN A HÁZBAN', 'ÉL ÉS ALKOT'] as [string, string],
		genres: 'science fiction, horror, versek',
		shopSign: 'KÖNYVEK',
		wiki: ['A PRONEKO-WIKI', 'az enciklopédia'],
		stories: 'NOVELLÁK, VERSEK',
		inPrint: (n: number) => `${n} megjelent`,
		reading: 'MOST OLVASOM',
		prizes: 'DÍJAK',
		wins: (n: number) => `eddig ${n} győzelem`,
		podcast: 'HALLGASD',
		podcastSub: 'Lemondrilla Podcast',
		lemondrilla: 'angol blog, hírlevél',
		filmDiary: 'filmnapló',
		readingLog: 'olvasásnapló',
		authorPage: 'szerzői oldal',
		writeToMe: 'írj nekem',
		contact: 'kapcsolat',
		now: ['MOST', 'mivel foglalkozom'],
		sticker: 'Szórólapot nem kérünk!',
		hint: 'nézz fel',
		inset: 'A kapucsengő közelről — minden gomb egy link',
		cover: 'borító',
		lang: 'Nyelv',
		memberPage: (org: string) => `${org}-tagság igazolása`
	}
};
export const t = (lang: Lang) => T[lang];

/** a főoldal fix lapjai magyarul (a megjelenések magyar címét a feed adja: urlHu) */
const HU_PAGES: Record<string, string> = {
	'https://adamporkolab.com/en/': 'https://adamporkolab.com/hu/',
	'https://adamporkolab.com/en/books/': 'https://adamporkolab.com/hu/books/',
	'https://adamporkolab.com/en/stories/': 'https://adamporkolab.com/hu/stories/',
	'https://adamporkolab.com/en/poems/': 'https://adamporkolab.com/hu/poems/',
	'https://adamporkolab.com/en/contact/': 'https://adamporkolab.com/hu/kapcsolat/',
	'https://adamporkolab.com/en/now/': 'https://adamporkolab.com/hu/most/',
	'https://adamporkolab.com/en/other-writings-contest-submissions/':
		'https://adamporkolab.com/hu/egyeb-irasok-palyazati-munkak/',
	'https://adamporkolab.com/en/books/blood-for-the-throne-2026/':
		'https://adamporkolab.com/hu/books/ver-a-tronhoz-2026/'
};
const norm = (href: string) =>
	href
		.replace(/^http:/, 'https:')
		.replace('://www.', '://')
		.replace(/\/?$/, '/');
const loc = (href: string, lang: Lang) => (lang === 'hu' ? (HU_PAGES[norm(href)] ?? href) : href);

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
function urlOf(href: string) {
	try {
		return new URL(href);
	} catch {
		return null;
	}
}
const host = (href: string) => urlOf(href)?.hostname.replace(/^www\./, '') ?? '';
const unquote = (s: string) => s.replace(/^[„“"']+|[”“"']+$/g, '').trim();

/** WMO-kód → a jelenet időjárása */
export function weatherOf(code: number | undefined | null): Weather {
	if (code === undefined || code === null) return 'clear';
	if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
	if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
	if (code === 45 || code === 48) return 'fog';
	if (code === 2 || code === 3) return 'cloudy';
	return 'clear';
}

/** holdfázis egy időpontra (szinodikus hónap, 2000-01-06 18:14 UTC újholdtól) */
export function moonOf(ms: number) {
	const P = 29.530588853;
	const ref = Date.UTC(2000, 0, 6, 18, 14);
	const age = ((((ms - ref) / 86400000) % P) + P) % P;
	const k = (1 - Math.cos((2 * Math.PI * age) / P)) / 2;
	return { k: Math.round(k * 100) / 100, waxing: age < P / 2 };
}

function badgeOf(r: Recognition | undefined, lang: Lang) {
	if (!r) return '';
	const b = r.badge.split('·')[0].trim();
	if (lang === 'en') return b.toUpperCase();
	const m = b.match(/^(\d)(st|nd|rd|th) place/i);
	if (m) return `${m[1]}. HELYEZÉS`;
	if (/winner/i.test(b)) return 'GYŐZTES';
	return '';
}

export function buildHouse(data: WebsiteData, lang: Lang): House {
	const tr = T[lang];
	const extra = (data.additionalData ?? {}) as Record<string, unknown>;
	const cards = [...(data.cards as Item[])].sort((a, b) => a.y - b.y || a.x - b.x);
	const used = new Set<string>();

	type CardLink = { href: string; title: string; desc: string; card: Item };
	const links: CardLink[] = [];
	const images: (CardLink & { label: string; alt: string; cta: string; src: string })[] = [];
	for (const c of cards) {
		const cd = (c.cardData ?? {}) as Record<string, unknown>;
		const href = str(cd.href);
		if (c.cardType === 'link' && href)
			links.push({ href, title: str(cd.title), desc: str(cd.description), card: c });
		if (c.cardType === 'image' && href)
			images.push({
				href,
				title: str(cd.label),
				desc: '',
				card: c,
				label: str(cd.label),
				alt: str(cd.alt),
				cta: str(cd.hrefText),
				src: getImage(cd, data.did) ?? ''
			});
		if (c.cardType === 'apGithub') {
			const gh = href || 'https://github.com/aporkolab';
			links.push({ href: gh, title: 'GitHub', desc: '', card: c });
		}
	}
	const all = [...links, ...images];
	const find = (test: (h: string, u: URL) => boolean) => {
		const hit = all.find((l) => {
			const u = urlOf(l.href);
			return !!u && !used.has(l.href) && test(u.hostname.replace(/^www\./, ''), u);
		});
		if (hit) used.add(hit.href);
		return hit;
	};

	const sfwaCard = find((h) => h === 'sfwa.org');

	/* ---- csengők ---- */
	const bells: Bell[] = [];
	const main = find((h, u) => h === 'adamporkolab.com' && /^\/(en\/?)?$/.test(u.pathname));
	bells.push({
		kind: 'brass',
		label: 'PORKOLÁB Á.',
		sub: 'adamporkolab.com',
		href: loc(main?.href ?? 'https://adamporkolab.com/en/', lang)
	});
	const bsky = find((h) => h === 'bsky.app');
	if (bsky) {
		const handle = urlOf(bsky.href)?.pathname.split('/').filter(Boolean)[1] ?? '';
		bells.push({
			kind: 'dymo-red',
			label: 'BLUESKY',
			sub: handle ? '@' + handle : 'Bluesky',
			href: bsky.href
		});
	}
	const ig = find((h) => h === 'instagram.com');
	if (ig) {
		const handle = urlOf(ig.href)?.pathname.split('/').filter(Boolean)[0] ?? '';
		bells.push({
			kind: 'tape',
			label: 'Instagram',
			sub: handle ? '@' + handle : '',
			href: ig.href
		});
	}
	const lb = find((h) => h === 'letterboxd.com');
	if (lb) bells.push({ kind: 'typed', label: 'LETTERBOXD', sub: tr.filmDiary, href: lb.href });
	const lc = find((h) => h === 'literal.club');
	if (lc)
		bells.push({ kind: 'dymo-black', label: 'LITERAL.CLUB', sub: tr.readingLog, href: lc.href });
	const fb = find((h) => h === 'facebook.com');
	if (fb) bells.push({ kind: 'plastic', label: 'FACEBOOK', sub: tr.authorPage, href: fb.href });
	const contact = find((h, u) => h === 'adamporkolab.com' && /contact|kapcsolat/.test(u.pathname));

	/* ---- ablakok ---- */
	const tags: Partial<Record<TagKey, Tag>> = {};
	const pk = find((h) => h === 'pronekoverse.com');
	if (pk) tags.proneko = { title: 'PRONEKO', sub: 'pronekoverse.com', href: pk.href };
	const wk = find((h) => h === 'wiki.pronekoverse.com');
	if (wk) tags.wiki = { title: tr.wiki[0], sub: tr.wiki[1], href: wk.href };
	const ttt = find((h) => h === 'talestoterrify.com');
	if (ttt) {
		const ep = urlOf(ttt.href)?.pathname.match(/episodes\/(\d+)/)?.[1];
		const name = unquote(ttt.title);
		tags.ttt = {
			title: ep ? `TALES TO TERRIFY #${ep}` : 'TALES TO TERRIFY',
			sub: name,
			href: ttt.href
		};
	}
	const pod = find((h, u) => h === 'lemondrilla.com' && u.pathname.startsWith('/listen'));
	if (pod) tags.podcast = { title: tr.podcast, sub: tr.podcastSub, href: pod.href };
	const ld = find((h, u) => h === 'lemondrilla.com' && (u.pathname === '/' || u.pathname === ''));
	if (ld) tags.lemondrilla = { title: 'LEMONDRILLA', sub: tr.lemondrilla, href: ld.href };
	const pubs = extra['apPublications'] as
		| { works?: PubWork[]; total?: number; forthcoming?: number }
		| undefined;
	const stats = (extra['apStats'] as { stats?: Stats } | undefined)?.stats;
	const total = pubs?.total ?? (stats ? stats.storiesPublished + stats.poemsPublished : 0);
	tags.stories = {
		title: tr.stories,
		sub: total ? tr.inPrint(total) : 'adamporkolab.com',
		href: loc('https://adamporkolab.com/en/stories/', lang)
	};

	// fejlesztő: a portfólió + minden fejlesztői link egy cetlin
	const devLinks: Link[] = [];
	const addDev = (l: CardLink | undefined, text: string) =>
		l && devLinks.push({ href: l.href, text });
	addDev(
		find((h) => h === 'aporkolab.com'),
		'aporkolab.com'
	);
	addDev(
		find((h) => h === 'github.com'),
		'GitHub'
	);
	addDev(
		find((h) => h === 'linkedin.com'),
		'LinkedIn'
	);
	addDev(
		find((h) => h === 'medium.com'),
		'DevHackery'
	);
	addDev(
		find((h) => h === 'daily.dev'),
		'daily.dev'
	);
	addDev(
		find((h, u) => h === 'adamporkolab.com' && u.pathname.includes('/uses')),
		'Gear & Stack'
	);
	if (devLinks.length)
		tags.dev = { title: 'C:\\CODE', sub: '', href: devLinks[0].href, links: devLinks };

	const reading = extra['apReading'] as Reading | null | undefined;
	if (reading?.current)
		tags.reading = {
			title: tr.reading,
			sub: `${reading.current.title}${reading.current.n ? ` · ${reading.current.n}/${reading.total}` : ''}`,
			href: reading.shelfUrl || 'https://lemondrilla.com/shelf/'
		};
	const rec = extra['apRecognition'] as
		| { items?: Recognition[]; awardsUrl?: string; awardsUrlHu?: string | null }
		| undefined;
	if (stats?.wins || rec?.awardsUrl)
		tags.prizes = {
			title: tr.prizes,
			sub: stats?.wins ? tr.wins(stats.wins) : '',
			href:
				(lang === 'hu' && rec?.awardsUrlHu) ||
				loc(
					rec?.awardsUrl ?? 'https://adamporkolab.com/en/other-writings-contest-submissions/',
					lang
				)
		};

	/* ---- a járda krétatáblája: Now / Most ---- */
	const nowCard = find((h, u) => h === 'adamporkolab.com' && /\/now\/?$/.test(u.pathname));
	const now = nowCard ? { title: tr.now[0], sub: tr.now[1], href: loc(nowCard.href, lang) } : null;

	/* ---- kirakat ---- */
	const books: Book[] = [];
	for (const im of images) {
		if (used.has(im.href) || !/get the book/i.test(im.cta) || !im.src) continue;
		used.add(im.href);
		const title = unquote(im.label) || im.alt;
		const shelf = im.alt
			.split(':')[0]
			.replace(/\s+—.*$/, '')
			.trim();
		books.push({
			src: im.src,
			alt: `${shelf || title} — ${tr.cover}`,
			title: shelf && shelf !== title ? shelf : title,
			href: loc(im.href, lang)
		});
	}

	/* ---- plakátok: a három legfrissebb megjelenés ---- */
	const wins = (rec?.items ?? []).filter((r) => r.tier === 'win');
	const posters: Poster[] = (pubs?.works ?? []).slice(0, 3).map((w, i) => {
		const r = wins.find((x) => x.work.toLowerCase() === w.title.toLowerCase());
		const badge = badgeOf(r, lang);
		const href = (lang === 'hu' && w.urlHu) || w.url;
		// a plakáton a cím, a helyezés és a hely; a dátum nélkül is látszik, hogy ez a három legfrissebb
		return {
			title: w.title.toUpperCase(),
			small: [badge, w.venue.toUpperCase()].filter(Boolean),
			href,
			tone: i % 3
		};
	});

	/* ---- maradék linkek: új csengők, hogy semmi ne vesszen el ---- */
	for (const l of links) {
		if (used.has(l.href)) continue;
		used.add(l.href);
		bells.push({
			kind: 'dymo-blue',
			label: (l.title || host(l.href)).toUpperCase(),
			sub: host(l.href),
			href: l.href
		});
	}
	if (contact)
		bells.push({
			kind: 'note',
			label: tr.writeToMe,
			sub: tr.contact,
			href: loc(contact.href, lang)
		});

	/* ---- tábla, ég ---- */
	const recCard = cards.find((c) => c.cardType === 'apRecognition');
	const pinned = ((recCard?.cardData as { pinned?: string[] } | undefined)?.pinned ?? [])
		.map((p) => p.split('—')[0].trim())
		.filter(Boolean);
	const locCard = cards.find((c) => c.cardType === 'apLocation');
	const city =
		str((locCard?.cardData as Record<string, unknown> | undefined)?.title).split(',')[0] || 'Pécs';
	const members: Member[] = (pinned.length ? pinned : ['SFWA', 'HWA']).map((org) => {
		const href = (org === 'SFWA' && sfwaCard?.href) || MEMBER_URLS[org];
		return href ? { text: org, href, title: tr.memberPage(org) } : { text: org };
	});
	members.push({ text: city.toUpperCase() });

	const pecs = (extra['apLocation'] as { pecs?: PecsNow | null } | undefined)?.pecs ?? null;
	const at = pecs?.at ? Date.parse(pecs.at + ':00Z') - 3600000 : NaN;
	const moonAt = isNaN(at) ? Math.floor(Date.now() / 86400000) * 86400000 + 43200000 : at;

	const nameEn = (getName(data) || 'Adam Porkolab').trim();
	const name = lang === 'hu' ? 'PORKOLÁB ÁDÁM' : nameEn.toUpperCase();

	return {
		lang,
		sign: name,
		plaque: { pre: tr.pre, name, genres: tr.genres, members },
		photo: getImage(data.publication, data.did, 'icon') || data.profile?.avatar || '',
		bells,
		tags,
		books: books.slice(0, 3),
		posters,
		now,
		shopSign: tr.shopSign,
		sticker: tr.sticker,
		hint: tr.hint,
		inset: tr.inset,
		weather: weatherOf(pecs?.code),
		moon: moonOf(moonAt)
	};
}

const HU_DESC =
	'Science fiction, horror, versek. Porkoláb Ádám spekulatív fikciós író és senior fullstack ' +
	'fejlesztő Pécsről; az SFWA teljes jogú tagja, valamint a HWA tagja Active Pro Writer ' +
	'kategóriában. Novellák és versek angolul és magyarul; ezen az oldalon minden ajtó vezet valahová.';

/** a lap címe és leírása nyelvenként (az angol a PDS-ből jön, a magyar fix) */
export function houseMeta(data: WebsiteData, lang: Lang) {
	if (lang === 'hu') return { title: 'Porkoláb Ádám', description: HU_DESC };
	// a PDS-leírás Markdown; a meta-leírásba csillagok és sortörések nélkül kerül
	const plain = (getDescription(data) ?? '')
		.replace(/\*\*|__|\*/g, '')
		.replace(/\s+/g, ' ')
		.trim();
	return { title: getName(data), description: plain };
}

export const langOf = (url: URL): Lang => (url.searchParams.get('lang') === 'hu' ? 'hu' : 'en');
