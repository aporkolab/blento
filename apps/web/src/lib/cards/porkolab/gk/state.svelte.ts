// SELF-HOST (links.adamporkolab.com): a BBS-réteg közös állapota (2026-12-10, BBS-kör).
// narr: a lenti terminál-státuszsor súgószövege (a kártya fölé víve elmondja, mi az).
// score: „megnyitott ajtók” — minden először megnyitott link egy ajtó; a látogató gépén marad.
// (NEM letöltés: semmi nem töltődik le, csak a számláló nő — ezért a felirat sem „download”.)

export const narr = $state({ on: false, title: '', text: '' });

let hideTimer: ReturnType<typeof setTimeout> | undefined;

export function say(title: string, text: string, ms = 0) {
	if (!text) return;
	clearTimeout(hideTimer);
	narr.title = title;
	narr.text = text;
	narr.on = true;
	if (ms > 0) hideTimer = setTimeout(hush, ms);
}

export function hush(delay = 0) {
	clearTimeout(hideTimer);
	if (delay > 0) hideTimer = setTimeout(() => (narr.on = false), delay);
	else narr.on = false;
}

const KEY = 'ap_links_found';
export const POINTS = 10;

export const score = $state({ found: [] as string[], max: 0, ready: false });

/** Egy link azonosítója: host + útvonal, a záró perjel és a lekérdezés nélkül. */
export function linkKey(href: string): string | null {
	try {
		const u = new URL(href, location.href);
		if (!/^https?:$/.test(u.protocol) || u.origin === location.origin) return null;
		return (u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/+$/, '')).toLowerCase();
	} catch {
		return null;
	}
}

export function loadScore(keys: string[]) {
	let saved: string[] = [];
	try {
		saved = JSON.parse(localStorage.getItem(KEY) || '[]');
	} catch {
		saved = [];
	}
	if (!Array.isArray(saved)) saved = [];
	const all = new Set(keys);
	score.found = saved.filter((k) => all.has(k));
	score.max = all.size;
	score.ready = true;
}

/** Igaz, ha ez új felfedezés volt (és így pontot ért). */
export function discover(key: string): boolean {
	if (score.found.includes(key)) return false;
	score.found = [...score.found, key];
	try {
		localStorage.setItem(KEY, JSON.stringify(score.found));
	} catch {
		/* privát mód: a pont csak erre a látogatásra él */
	}
	return true;
}

/** Rejtett ajtók (a parser varázsszava, a Konami-kód, a hold a Pécs-ablakban, a Lomtár). */
export const SECRETS = ['secret:xyzzy', 'secret:konami', 'secret:moon', 'secret:bin'];

/** Egy felfedezés (megnyitott ajtó); a státuszsor bejelenti. */
export function award(key: string, line: string) {
	if (discover(key)) {
		say(
			'DOOR OPENED',
			`${line} Doors opened: ${score.found.length} of ${score.max}.` +
				(score.found.length === score.max ? ' Every door. Elite status granted.' : ''),
			6000
		);
	} else say('SYSOP', line, 4000);
}

export function resetScore() {
	score.found = [];
	try {
		localStorage.removeItem(KEY);
	} catch {
		/* nincs tároló */
	}
}

/** A VGA-réteg (ditherelt képek) be/ki; alapból be. */
export const vga = $state({ on: true });
const VKEY = 'ap_vga';
export function loadVga() {
	try {
		vga.on = localStorage.getItem(VKEY) !== '0';
	} catch {
		vga.on = true;
	}
}
export function setVga(on: boolean) {
	vga.on = on;
	try {
		localStorage.setItem(VKEY, on ? '1' : '0');
	} catch {
		/* nincs tároló */
	}
}
