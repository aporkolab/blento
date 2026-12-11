// SELF-HOST (PKD-OS kör 2026-12-10): minden kártya egy ablak; ez adja a címsor szövegét, ikonját,
// a címsor színét (a séma hat színéből, a kártya azonosítójából számolva) és a menüsort (csak a „programoknál”).
import type { Item } from '$lib/types';

const TYPE_WIN: Record<string, [string, string]> = {
	apPublications: ['Releases.exe', 'app'],
	apParser: ['Command.com', 'dos'],
	apQuests: ['Forthcoming.txt', 'doc'],
	apStats: ['System Monitor', 'chart'],
	apRecognition: ['Awards.doc', 'doc'],
	apReading: ['Now reading.txt', 'doc'],
	apLatestPosts: ['Inbox - Lemondrilla', 'mail'],
	apLocation: ['Weather - Pécs', 'globe'],
	apGithub: ['File Manager - C:\\CODE', 'folder'],
	latestPost: ['Bluesky - Messages', 'mail'],
	githubProfile: ['GitHub.url', 'globe'],
	mapLocation: ['Map.exe', 'globe']
};

// menüsor a 3.1-es programok módjára; a linkek, képek, a parancssor és a műszerek menü nélküliek
const MENU: Record<string, string[]> = {
	apPublications: ['File', 'Edit', 'Play', 'Help'],
	apQuests: ['File', 'Edit', 'Search', 'Help'],
	apRecognition: ['File', 'Edit', 'Find', 'Help'],
	apReading: ['File', 'Edit', 'Search', 'Help'],
	apLatestPosts: ['File', 'Mail', 'View', 'Help'],
	apGithub: ['File', 'Disk', 'Tree', 'View', 'Help'],
	latestPost: ['File', 'Mail', 'Help']
};

// ext: a fájlkiterjesztés külön (.url, .bmp), hogy keskeny ablakban elhagyható legyen
export type WinInfo = { title: string; ext?: string; icon: string; acc: number; menu?: string[] };

function accent(id: string) {
	let h = 7;
	for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
	return h % 6;
}

export function winInfo(item: Item): WinInfo | null {
	const w = baseInfo(item);
	return w && { ...w, acc: accent(item.id), menu: MENU[item.cardType] };
}

function baseInfo(item: Item): { title: string; ext?: string; icon: string } | null {
	if (item.cardType === 'section') return null;
	const cd = (item.cardData ?? {}) as Record<string, unknown>;
	const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
	const t = TYPE_WIN[item.cardType];
	if (t) return { title: t[0], icon: t[1] };
	if (item.cardType === 'link') {
		const name = s(cd.title) || s(cd.domain) || 'Link';
		return { title: name, ext: '.url', icon: 'globe' };
	}
	if (item.cardType === 'image') {
		const name = s(cd.label) || s(cd.alt) || 'Picture';
		return { title: name, ext: '.bmp', icon: 'picture' };
	}
	return { title: s(cd.title) || s(cd.label) || item.cardType, icon: 'app' };
}
