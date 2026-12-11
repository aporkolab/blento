import { json } from '@sveltejs/kit';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import type { RequestHandler } from './$types';

// SELF-HOST (links.adamporkolab.com, BBS-kör 2026-12-10): „You are caller #N” — hívásszámláló.
// Csak egy szám kerül lemezre; IP-t nem tárolunk (a 6 órás ismétlésszűrő sózott hash-e csak memóriában él).
const FILE = process.env.PORKOLAB_CALLERS ?? '/var/lib/blento/feeds/callers.json';
const SALT = createHash('sha256')
	.update(String(Math.random()) + Date.now())
	.digest('hex');
const SEEN_MS = 6 * 3600_000;
const seen = new Map<string, number>();
let n: number | null = null;
let writing: Promise<void> = Promise.resolve();

async function load(): Promise<number> {
	if (n !== null) return n;
	let v = 0;
	try {
		const raw = JSON.parse(await readFile(FILE, 'utf-8'))?.n;
		if (Number.isInteger(raw) && raw >= 0) v = raw;
	} catch {
		v = 0;
	}
	n = v;
	return v;
}

function save(v: number) {
	writing = writing
		.then(async () => {
			const tmp = `${FILE}.tmp`;
			await writeFile(tmp, JSON.stringify({ n: v }), { mode: 0o640 });
			await rename(tmp, FILE);
		})
		.catch((e) => console.error('caller counter write failed', e));
}

export const GET: RequestHandler = async () => {
	return json({ n: await load() }, { headers: { 'cache-control': 'no-store' } });
};

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const total = await load();
	const ip =
		request.headers.get('cf-connecting-ip') ??
		request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
		getClientAddress();
	const key = createHash('sha256')
		.update(SALT + ip)
		.digest('hex')
		.slice(0, 24);
	const now = Date.now();
	if (seen.size > 5000) {
		for (const [k, t] of seen) if (now - t > SEEN_MS) seen.delete(k);
	}
	const last = seen.get(key);
	if (last && now - last < SEEN_MS) {
		return json({ n: total, you: null }, { headers: { 'cache-control': 'no-store' } });
	}
	seen.set(key, now);
	n = total + 1;
	save(n);
	return json({ n, you: n }, { headers: { 'cache-control': 'no-store' } });
};
