// SELF-HOST (links.adamporkolab.com): a Sierra-réteg közös állapota.
// Narrátor: a képernyő alján megjelenő szövegdoboz (mint a GK1-ben és az adamporkolab.com-on).
// Pontszám: minden először megnyitott link +10 pont; a látogató gépén (localStorage) marad.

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

/** Rejtett pontok (a parser, a Konami-kód és a hold a látképen). */
export const SECRETS = ['secret:xyzzy', 'secret:konami', 'secret:moon'];

/** Pont egy felfedezésért, és a narrátor bejelenti. */
export function award(key: string, line: string) {
	if (discover(key)) {
		say(
			`+${POINTS} points`,
			`${line} Score: ${score.found.length * POINTS} of ${score.max * POINTS}.` +
				(score.found.length === score.max ? ' Maximum score. Sierra would be proud.' : '')
		);
	} else say('Narrator', line, 4000);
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
