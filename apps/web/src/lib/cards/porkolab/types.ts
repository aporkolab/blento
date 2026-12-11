// links.adamporkolab.com saját kártyáinak adattípusai (2026-12-10).
// A forrás: /var/lib/blento/feeds/porkolab.json (~/blento-restore/feed/porkolab_feed.py, cron).
export type PubWork = {
	id: number;
	type: 'story' | 'poem';
	title: string;
	url: string;
	/** a magyar fordítás címe (Polylang), ha van közzétett */
	urlHu?: string | null;
	venue: string;
	date: string;
	original?: string | null;
	lang: 'EN' | 'HU' | '';
	genre?: string;
	summary?: string;
	cover?: string | null;
	coverAlt?: string;
};

export type Recognition = {
	section: string;
	tier: 'win' | 'hm' | 'fin' | 'other';
	year: string;
	badge: string;
	venue: string;
	work: string;
	href?: string | null;
};

export type ShelfBook = {
	title: string;
	author: string;
	year: string;
	n: number | null;
	review?: string | null;
};

export type Reading = {
	current: ShelfBook | null;
	next: ShelfBook | null;
	lastFinished: ShelfBook | null;
	read: number;
	abandoned: number;
	total: number;
	togo: number;
	shelfUrl: string;
};

export type BlogPost = {
	title: string;
	url: string;
	date: string;
	image?: string | null;
	excerpt?: string;
};

export type Stats = {
	storiesPublished: number;
	poemsPublished: number;
	forthcoming: number;
	recognitions: number;
	wins: number;
	venues: number;
};

/** Pécs: időjárás + nap (open-meteo.com, a feed 20 percenként frissíti). */
export type PecsNow = {
	temp: number;
	code: number;
	isDay: boolean;
	wind: number;
	humidity?: number | null;
	sunrise: string;
	sunset: string;
	max: number;
	min: number;
	at: string;
};

export type GithubNow = {
	user: string;
	url: string;
	repos: number;
	followers: number;
	langs: [string, number][];
	recent: {
		name: string;
		desc: string;
		lang: string | null;
		at: string;
		url: string;
		stars: number;
	}[];
	calendar: {
		total: number;
		commits?: number;
		prs?: number;
		days: [string, number][];
	} | null;
};

export type PorkolabFeed = {
	published: PubWork[];
	forthcoming: Pick<PubWork, 'title' | 'type' | 'venue' | 'url' | 'cover' | 'lang'>[];
	recognition: Recognition[];
	stats: Stats;
	awardsUrl: string;
	awardsUrlHu?: string | null;
	reading: Reading | null;
	lemondrilla: { posts: BlogPost[]; home: string; listen: string };
	pecs?: PecsNow | null;
	github?: GithubNow | null;
	avatarAnsi?: string | null;
	generatedAt: string;
};
