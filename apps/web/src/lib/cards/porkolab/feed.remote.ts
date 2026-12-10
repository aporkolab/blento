import { query } from '$app/server';
import { readFile, stat } from 'node:fs/promises';
import type { PorkolabFeed } from './types';

// SELF-HOST (links.adamporkolab.com): a cron által írt JSON-t olvassa, mtime-alapú memóriacache-sel.
const FEED_PATH = process.env.PORKOLAB_FEED ?? '/var/lib/blento/feeds/porkolab.json';
let cached: { mtime: number; data: PorkolabFeed } | null = null;

export const getPorkolabFeed = query(async (): Promise<PorkolabFeed | null> => {
	try {
		const st = await stat(FEED_PATH);
		if (cached && cached.mtime === st.mtimeMs) return cached.data;
		const data = JSON.parse(await readFile(FEED_PATH, 'utf-8')) as PorkolabFeed;
		cached = { mtime: st.mtimeMs, data };
		return data;
	} catch (e) {
		console.error('porkolab feed read failed', e);
		return cached?.data ?? null;
	}
});
