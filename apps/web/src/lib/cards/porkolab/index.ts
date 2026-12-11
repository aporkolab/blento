// SELF-HOST (links.adamporkolab.com, 2026-12-10): saját kártyák, amelyek a
// /var/lib/blento/feeds/porkolab.json-ból élőben frissülnek (adamporkolab.com + lemondrilla.com).
import type { CardDefinition } from '../types';
import type { Item } from '$lib/types';
import type { PorkolabFeed } from './types';
import { getPorkolabFeed } from './feed.remote';
import ApPublicationsCard from './ApPublicationsCard.svelte';
import ApRecognitionCard from './ApRecognitionCard.svelte';
import ApReadingCard from './ApReadingCard.svelte';
import ApStatsCard from './ApStatsCard.svelte';
import ApLatestPostsCard from './ApLatestPostsCard.svelte';
import ApParserCard from './ApParserCard.svelte';
import ApQuestsCard from './ApQuestsCard.svelte';
import ApLocationCard from './ApLocationCard.svelte';
import ApGithubCard from './ApGithubCard.svelte';

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="size-4"><path d="M4 19.5V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2Zm0 0A2 2 0 0 0 6 21h12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function feedCard(
	type: string,
	name: string,
	component: CardDefinition['contentComponent'],
	pick: (f: PorkolabFeed) => unknown,
	size: { w: number; h: number; mobileW: number; mobileH: number },
	cardData: Record<string, unknown> = {}
): CardDefinition {
	const load = async () => {
		const f = await getPorkolabFeed();
		return f ? pick(f) : undefined;
	};
	return {
		type,
		name,
		contentComponent: component,
		createNew: (card: Item) => {
			card.cardType = type;
			card.cardData = { ...cardData };
			Object.assign(card, size);
		},
		loadData: load,
		loadDataServer: load,
		groups: ['Porkolab'],
		keywords: ['porkolab', 'author', 'publications'],
		icon: ICON
	};
}

export const ApPublicationsCardDefinition = feedCard(
	'apPublications',
	'Latest publications',
	ApPublicationsCard,
	(f) => ({
		works: f.published,
		total: f.stats.storiesPublished + f.stats.poemsPublished,
		forthcoming: f.stats.forthcoming
	}),
	{ w: 4, h: 6, mobileW: 8, mobileH: 12 },
	{ count: 8 }
);

export const ApRecognitionCardDefinition = feedCard(
	'apRecognition',
	'Recognition',
	ApRecognitionCard,
	(f) => ({ items: f.recognition, awardsUrl: f.awardsUrl, awardsUrlHu: f.awardsUrlHu ?? null }),
	{ w: 4, h: 6, mobileW: 8, mobileH: 14 },
	{ pinned: [] }
);

export const ApReadingCardDefinition = feedCard(
	'apReading',
	'Now reading',
	ApReadingCard,
	(f) => f.reading,
	{ w: 4, h: 3, mobileW: 8, mobileH: 6 }
);

export const ApStatsCardDefinition = feedCard(
	'apStats',
	'Author stats',
	ApStatsCard,
	(f) => ({ stats: f.stats, read: f.reading?.read ?? 0, total: f.reading?.total ?? 0 }),
	{ w: 8, h: 2, mobileW: 8, mobileH: 6 }
);

export const ApLatestPostsCardDefinition = feedCard(
	'apLatestPosts',
	'Lemondrilla posts',
	ApLatestPostsCard,
	(f) => ({ posts: f.lemondrilla.posts, home: f.lemondrilla.home }),
	{ w: 4, h: 6, mobileW: 8, mobileH: 12 },
	{ count: 4 }
);

export const ApParserCardDefinition = feedCard(
	'apParser',
	'Text parser',
	ApParserCard,
	(f) => ({
		published: f.published,
		forthcoming: f.forthcoming,
		stats: f.stats,
		reading: f.reading
	}),
	{ w: 4, h: 5, mobileW: 8, mobileH: 10 },
	{ title: 'PÉCS, HUNGARY — TEXT PARSER' }
);

export const ApQuestsCardDefinition = feedCard(
	'apQuests',
	'Quest log (forthcoming)',
	ApQuestsCard,
	(f) => ({ items: f.forthcoming, total: f.stats.forthcoming }),
	{ w: 4, h: 4, mobileW: 8, mobileH: 8 },
	{ count: 8 }
);

// BBS-kör (2026-12-10): a maplibre-térkép és a GitHub-kártya helyett saját, ANSI-stílusú kártyák
export const ApLocationCardDefinition = feedCard(
	'apLocation',
	'Pécs (ANSI map + weather)',
	ApLocationCard,
	(f) => ({ pecs: f.pecs ?? null, avatarAnsi: f.avatarAnsi ?? null }),
	{ w: 8, h: 4, mobileW: 8, mobileH: 10 }
);

export const ApGithubCardDefinition = feedCard(
	'apGithub',
	'GitHub (BBS file area)',
	ApGithubCard,
	(f) => f.github ?? null,
	{ w: 8, h: 4, mobileW: 8, mobileH: 12 }
);

export const PorkolabCardDefinitions = [
	ApLocationCardDefinition,
	ApGithubCardDefinition,
	ApPublicationsCardDefinition,
	ApRecognitionCardDefinition,
	ApReadingCardDefinition,
	ApStatsCardDefinition,
	ApLatestPostsCardDefinition,
	ApParserCardDefinition,
	ApQuestsCardDefinition
];
