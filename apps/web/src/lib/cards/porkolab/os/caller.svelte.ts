// SELF-HOST (BBS-kör, PKD-OS-ben „Visitor #N”): látogatószámláló + a látogató saját naplója (csak a gépén).
// A szerver csak egy számot tárol (/ap-caller); 6 órán belül ugyanarról a gépről nem számol újra.

export const caller = $state({
	n: 0, // a látogató hívásszáma
	calls: 0, // hányszor hívott már (ezen a gépen)
	last: 0, // előző hívás ideje (ms), 0 = első hívás
	ready: false
});

const KEY = 'ap_caller';
const AGAIN_MS = 6 * 3600_000;

type Saved = { n: number; calls: number; last: number; at: number };

export async function dialIn() {
	let saved: Saved | null = null;
	try {
		saved = JSON.parse(localStorage.getItem(KEY) || 'null');
	} catch {
		saved = null;
	}
	const now = Date.now();
	if (saved && now - saved.at < AGAIN_MS) {
		Object.assign(caller, { n: saved.n, calls: saved.calls, last: saved.last, ready: true });
		return;
	}
	let n = saved?.n ?? 0;
	try {
		const r = await fetch('/ap-caller', { method: 'POST' });
		const j = (await r.json()) as { n: number; you: number | null };
		n = j.you ?? saved?.n ?? j.n;
	} catch {
		/* a számláló nem érhető el: marad a régi szám */
	}
	const next: Saved = {
		n,
		calls: (saved?.calls ?? 0) + 1,
		last: saved?.at ?? 0,
		at: now
	};
	try {
		localStorage.setItem(KEY, JSON.stringify(next));
	} catch {
		/* privát mód */
	}
	Object.assign(caller, { n: next.n, calls: next.calls, last: next.last, ready: true });
}

export function lastCallText(): string {
	if (!caller.ready) return '…';
	if (!caller.last) return 'first call · welcome, new user';
	const d = (Date.now() - caller.last) / 1000;
	const ago =
		d < 3600
			? `${Math.max(1, Math.round(d / 60))} min ago`
			: d < 86400
				? `${Math.round(d / 3600)} h ago`
				: `${Math.round(d / 86400)} days ago`;
	return `welcome back · last call ${ago} · ${caller.calls} calls`;
}
