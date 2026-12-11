// SELF-HOST (PKD-OS, 2. kör 2026-12-10): retró színsémák, mint a régi Vezérlőpult „Color” párbeszédében.
// A tényleges színek a porkolab.css `[data-scheme=…]` szabályaiban vannak; itt csak a lista és a váltás.
// A séma dönti el a Blento nappali/éjszakai módját is (a világos sémák fehér ügyfélterületűek).
// Az első festés előtti beállítás az app.html beágyazott szkriptje (ugyanez a lista, ugyanezek a kulcsok).
// Alapból minden betöltés véletlen sémát kap; csak a Color párbeszédben OK-val rögzített marad meg.

export type Scheme = { id: string; name: string; dark: boolean; sw: string[] };

export const SCHEMES: Scheme[] = [
	{
		id: 'synth',
		name: "Synthwave '84",
		dark: true,
		sw: ['#ff2a6d', '#05d9e8', '#ffd319', '#b967ff', '#ff901f', '#05ffa1']
	},
	{
		id: 'ega',
		name: 'EGA Classic',
		dark: false,
		sw: ['#0000aa', '#aa0000', '#00aa00', '#aa00aa', '#aa5500', '#5555ff']
	},
	{
		id: 'memphis',
		name: "Memphis '86",
		dark: false,
		sw: ['#ff6f91', '#00c9a7', '#ffc75f', '#845ec2', '#ff9671', '#0081cf']
	},
	{
		id: 'hotdog',
		name: 'Ketchup & Mustard',
		dark: false,
		sw: ['#ff0000', '#000000', '#ffff00', '#ff0000', '#000000', '#ffff00']
	},
	{
		id: 'phosphor',
		name: 'Green Phosphor',
		dark: true,
		sw: ['#33ff66', '#1fbf4a', '#8dffa9', '#149c3a', '#b4ffc8', '#063d16']
	},
	{
		id: 'amber',
		name: 'Amber Terminal',
		dark: true,
		sw: ['#ffb000', '#cc8400', '#ffd36b', '#a86b00', '#ffe3a3', '#4a2f00']
	},
	{
		id: 'pkd',
		name: 'PKD Night',
		dark: true,
		sw: ['#e61919', '#3a3248', '#860a0a', '#9c96a8', '#c40f0f', '#5a4f6b']
	}
];

export const DEFAULT_SCHEME = 'synth';
/** a Color párbeszéd „Random” sora */
export const RANDOM = 'random';
const FIX_KEY = 'ap_scheme_fix';
const LAST_KEY = 'ap_scheme_last';

/** fixed: a látogató rögzített egy sémát; különben minden betöltésnél véletlen */
export const scheme = $state({ id: DEFAULT_SCHEME, fixed: false });
/** a Program Manager „Control Panel” ikonja és a tálca nyitja */
export const ui = $state({ colors: false });

function store(key: string, val: string | null) {
	try {
		if (val === null) localStorage.removeItem(key);
		else localStorage.setItem(key, val);
	} catch {
		/* nincs tároló */
	}
}

export function loadScheme() {
	const id = document.documentElement.dataset.scheme;
	if (id && SCHEMES.some((s) => s.id === id)) scheme.id = id;
	let fix: string | null = null;
	try {
		fix = localStorage.getItem(FIX_KEY);
	} catch {
		/* nincs tároló */
	}
	scheme.fixed = SCHEMES.some((s) => s.id === fix);
}

/** egy másik séma véletlenszerűen (a „Random” előnézetéhez) */
export function randomScheme(except = scheme.id) {
	const pool = SCHEMES.filter((s) => s.id !== except);
	return pool[Math.floor(Math.random() * pool.length)].id;
}

/** csak átfesti az asztalt (előnézet is); a választást a saveScheme menti */
export function showScheme(id: string) {
	const s = SCHEMES.find((x) => x.id === id);
	if (!s) return;
	scheme.id = id;
	const root = document.documentElement;
	root.dataset.scheme = id;
	store(LAST_KEY, id);
	if (root.classList.contains('dark') === s.dark) return;
	// a Blento (mode-watcher) kapcsolóját nyomjuk meg, hogy a saját állapota is átálljon
	const t = document.querySelector<HTMLElement>('.ap-theme-toggle');
	if (t) t.click();
	else {
		root.classList.toggle('dark', s.dark);
		root.style.colorScheme = s.dark ? 'dark' : 'light';
	}
}

/** OK a Color párbeszédben: egy séma rögzítése, vagy RANDOM = vissza a betöltésenkénti véletlenre */
export function saveScheme(pick: string) {
	const fixed = SCHEMES.some((s) => s.id === pick);
	scheme.fixed = fixed;
	store(FIX_KEY, fixed ? pick : null);
}
