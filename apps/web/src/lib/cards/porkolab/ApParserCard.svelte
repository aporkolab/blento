<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): Sierra-féle szöveges parser. Igék: LOOK, INVENTORY, READ, GO,
	// SCORE, WHO, HINT, HELP (és néhány rejtett). A válaszok élő adatból jönnek (porkolab.json).
	import { onMount, tick } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { PubWork, Reading, Stats } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { dayMonth } from './util';
	import { award, score, POINTS } from './gk/state.svelte';
	import { lineOf } from './gk/skyline.js';

	let { item, isEditing }: ContentComponentProps = $props();

	type Work = Pick<PubWork, 'title' | 'type' | 'venue' | 'url' | 'lang'> & { date?: string };
	type Slice = { published: Work[]; forthcoming: Work[]; stats: Stats; reading: Reading | null };
	const data = getAdditionalUserData();
	let f = $state<Slice | undefined>(data['apParser'] as Slice | undefined);

	type Line = { kind: 'cmd' | 'out' | 'sys'; text: string; href?: string; hrefText?: string };
	let lines = $state<Line[]>([]);
	let input = $state('');
	let history: string[] = [];
	let hpos = -1;
	let box: HTMLDivElement | undefined = $state();
	let field: HTMLInputElement | undefined = $state();

	const AP = 'https://adamporkolab.com/en';
	const PLACES: Record<string, [string, string]> = {
		blog: ['https://lemondrilla.com/', 'Lemondrilla, the blog'],
		lemondrilla: ['https://lemondrilla.com/', 'Lemondrilla, the blog'],
		podcast: ['https://lemondrilla.com/listen/', 'the Lemondrilla podcast'],
		shelf: ['https://lemondrilla.com/shelf/', 'The Essentials shelf'],
		books: [`${AP}/books/`, 'the bookshelf'],
		stories: [`${AP}/stories/`, 'the story archive'],
		poems: [`${AP}/poems/`, 'the poetry room'],
		about: [`${AP}/about/`, 'the About page'],
		now: [`${AP}/now/`, 'the Now page'],
		contact: [`${AP}/contact/`, 'the post office (contact form)'],
		awards: [`${AP}/other-writings-contest-submissions/`, 'the trophy cabinet'],
		interviews: [`${AP}/interviews/`, 'the interviews'],
		home: [`${AP}/`, 'adamporkolab.com'],
		site: [`${AP}/`, 'adamporkolab.com'],
		proneko: ['https://pronekoverse.com/', 'the PRONEKO empire'],
		wiki: ['https://wiki.pronekoverse.com/', 'the PRONEKO wiki'],
		github: ['https://github.com/aporkolab', 'GitHub'],
		linkedin: ['https://linkedin.com/in/adamporkolab', 'LinkedIn'],
		bluesky: ['https://bsky.app/profile/adamporkolab.com', 'Bluesky'],
		bsky: ['https://bsky.app/profile/adamporkolab.com', 'Bluesky'],
		dev: ['https://www.aporkolab.com/', 'the developer portfolio']
	};
	const HINTS = [
		'Try READ LATEST.',
		'Try GO BLOG. Or GO PRONEKO, if you are feeling imperial.',
		'The moon in the skyline is worth looking at. Closely.',
		'Old adventurers know a magic word. It starts with X.',
		'INVENTORY tells you what is in the satchel.',
		'Every link on this page is worth ten points. The first time.'
	];
	const NOPE = [
		"I don't know the word “%”.",
		"You can't do that. At least not here.",
		'The parser stares at “%” and decides not to.'
	];

	function out(text: string, href?: string, hrefText?: string) {
		lines.push({ kind: 'out', text, href, hrefText });
	}

	function intro() {
		lines = [
			{
				kind: 'sys',
				text: 'You are on a links page in Pécs, Hungary. Exits lead in every direction. A red lamp blinks on the TV tower.'
			},
			{ kind: 'sys', text: 'Type HELP if you are lost. Everyone is, at first.' }
		];
	}

	function words(s: string) {
		return s
			.toLowerCase()
			.replace(/[^\p{L}\p{N}\s+'-]/gu, ' ')
			.split(/\s+/)
			.filter((w) => w && !['the', 'a', 'an', 'at', 'to', 'on', 'in', 'into', 'my'].includes(w));
	}

	function findWork(q: string): { w: Work; soon: boolean } | null {
		if (!f) return null;
		const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
		const n = norm(q);
		const hit = (w: Work) => norm(w.title).includes(n);
		const p = f.published.find(hit);
		if (p) return { w: p, soon: false };
		const s = f.forthcoming.find(hit);
		return s ? { w: s, soon: true } : null;
	}

	function go(target: string) {
		const p = PLACES[target];
		if (!p) {
			out(`You can't go to “${target}” from here. Try BLOG, BOOKS, STORIES, POEMS, NOW, PRONEKO.`);
			return;
		}
		out(`You walk to ${p[1]}.`, p[0], 'Open');
		window.open(p[0], '_blank', 'noopener');
	}

	function run(raw: string) {
		const cmd = raw.trim();
		if (!cmd) return;
		lines.push({ kind: 'cmd', text: cmd });
		history = [cmd, ...history].slice(0, 30);
		hpos = -1;
		const [verb, ...restW] = words(cmd);
		const rest = restW.join(' ');
		const st = f?.stats;
		const pub = st ? st.storiesPublished + st.poemsPublished : 0;
		const cur = f?.reading?.current;

		switch (verb) {
			case 'help':
			case 'h':
			case '?':
				out('Verbs: LOOK, INVENTORY, READ, GO, SCORE, WHO, HINT, CLEAR.');
				out('Examples: READ LATEST · READ EUNOIA · GO BLOG · LOOK MOON');
				break;
			case 'look':
			case 'l':
			case 'examine':
			case 'x':
				if (!rest || rest === 'around' || rest === 'room') {
					out(
						`A links page. On the walls: ${pub} publications, ${st?.recognitions ?? 0} honours. ` +
							(cur ? `In the satchel: “${cur.title}”. ` : '') +
							'Through the window: Pécs, the Mecsek, and a red lamp on the TV tower.'
					);
				} else if (/^(moon)$/.test(rest)) out(lineOf('moon', null));
				else if (/(tower|lamp|misina)/.test(rest)) out(lineOf('proneko', null));
				else if (/cathedral/.test(rest)) out(lineOf('cathedral', null));
				else if (/(sky|stars?)/.test(rest)) out(lineOf('sky', null));
				else if (/(adam|me|author|writer|porkolab|mirror)/.test(rest)) who();
				else if (/(satchel|bag|book)/.test(rest) && cur)
					out(`“${cur.title}” by ${cur.author}. Book ${cur.n ?? '?'} of ${f?.reading?.total}.`);
				else if (/(lemon|gorilla)/.test(rest))
					out('A gorilla with a lemon. It is a long story. It is on the blog.');
				else out(`You see nothing special about the ${rest}.`);
				break;
			case 'inventory':
			case 'inv':
			case 'i':
				out(
					`You are carrying: ${pub} published works, ${st?.forthcoming ?? 0} accepted manuscripts, ` +
						`${st?.recognitions ?? 0} honours (${st?.wins ?? 0} of them wins)` +
						(cur ? `, and a copy of “${cur.title}”.` : '.')
				);
				break;
			case 'read': {
				if (!f) {
					out('The shelf is still loading. Try again in a moment.');
					break;
				}
				if (!rest || /^(latest|new|newest|last|something|story|poem)$/.test(rest)) {
					const w = f.published[0];
					out(
						`The latest in print: “${w.title}”, ${w.venue}, ${dayMonth(w.date)}.`,
						w.url,
						'Read it'
					);
					break;
				}
				if (/^(blog|essays?)$/.test(rest)) return go('blog');
				const hit = findWork(rest);
				if (!hit) out(`There's no “${rest}” on the shelf. Try READ LATEST.`);
				else if (hit.soon)
					out(
						`“${hit.w.title}” is accepted at ${hit.w.venue}, not out yet. It's on the quest log.`,
						hit.w.url,
						'Details'
					);
				else
					out(
						`“${hit.w.title}”, ${hit.w.venue}${hit.w.date ? ', ' + dayMonth(hit.w.date) : ''}.`,
						hit.w.url,
						'Read it'
					);
				break;
			}
			case 'go':
			case 'walk':
			case 'visit':
			case 'open':
			case 'enter':
				if (!rest) out('Go where? BLOG, BOOKS, STORIES, POEMS, NOW, CONTACT, PRONEKO, GITHUB…');
				else go(restW[restW.length - 1]);
				break;
			case 'score':
				out(
					`Your score is ${score.found.length * POINTS} of ${score.max * POINTS}. ` +
						'Every link you open is worth ten points. Some things are worth more than links.'
				);
				break;
			case 'who':
			case 'whoami':
			case 'about':
				who();
				break;
			case 'hint':
				out(HINTS[Math.floor(Math.random() * HINTS.length)]);
				break;
			case 'xyzzy':
			case 'plugh':
				out('A hollow voice says: “Fool.” Then, grudgingly, a point counter clicks.');
				award('secret:xyzzy', 'The magic word still works.');
				break;
			case 'take':
			case 'get':
			case 'pick':
				if (/lemon/.test(rest)) out('You take a lemon. It is for the gorilla.');
				else out("You can't take that. It is nailed to the internet.");
				break;
			case 'die':
			case 'kill':
			case 'quit':
				out('You have died. Thank you for playing. Restore, Restart, or Quit?');
				break;
			case 'save':
			case 'restore':
			case 'restart':
				out('No saving here. Your score lives in this browser, which is almost the same.');
				break;
			case 'sleep':
				out('Not now. There are manuscripts.');
				break;
			case 'hello':
			case 'hi':
			case 'hey':
				out('Hello. The narrator nods politely.');
				break;
			case 'clear':
			case 'cls':
				intro();
				break;
			default:
				out(NOPE[Math.floor(Math.random() * NOPE.length)].replace('%', verb ?? cmd));
		}
		if (lines.length > 60) lines = lines.slice(-60);
	}

	function who() {
		out(
			'Adam Porkolab. Speculative fiction writer and senior fullstack developer in Pécs, Hungary. ' +
				'SFWA full member, HWA Active Pro Writer. Writes in English and Hungarian, mostly after dark.'
		);
	}

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		run(input);
		input = '';
		await tick();
		box?.scrollTo({ top: box.scrollHeight });
	}

	function keys(e: KeyboardEvent) {
		e.stopPropagation(); // a Konami-figyelő ne lássa a gépelést
		if (e.key === 'ArrowUp' && history.length) {
			e.preventDefault();
			hpos = Math.min(history.length - 1, hpos + 1);
			input = history[hpos];
		} else if (e.key === 'ArrowDown') {
			e.preventDefault();
			hpos = Math.max(-1, hpos - 1);
			input = hpos < 0 ? '' : history[hpos];
		}
	}

	onMount(() => {
		intro();
		if (!f)
			getPorkolabFeed().then((x) => {
				if (x)
					f = {
						published: x.published,
						forthcoming: x.forthcoming,
						stats: x.stats,
						reading: x.reading
					};
			});
	});
	let title = $derived(String(item.cardData.title ?? 'Text parser'));
</script>

<div class="flex h-full w-full flex-col p-3">
	<div
		class="flex items-center justify-between bg-[var(--gk-lo)] px-2 pt-[3px] pb-[1px] shadow-[inset_0_-2px_0_var(--gk-blood)]"
	>
		<span class="gk-vt text-[#eaeaea]">{title}</span>
		<span class="gk-vt text-[#9c96a8]">type HELP</span>
	</div>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		bind:this={box}
		class="gk-well mt-2 min-h-0 flex-1 overflow-y-auto px-3 py-2"
		onclick={() => field?.focus()}
		aria-live="polite"
	>
		{#each lines as l, k (k)}
			<p
				class="gk-vt m-0 mb-1 {l.kind === 'cmd'
					? 'text-[var(--gk-ink)]'
					: l.kind === 'sys'
						? 'gk-dim'
						: 'text-[var(--gk-ink)] opacity-90'}"
			>
				{#if l.kind === 'cmd'}<span class="gk-red">&gt;</span>
					{l.text.toUpperCase()}{:else}{l.text}{/if}
				{#if l.href && !isEditing}
					<a
						href={l.href}
						target="_blank"
						rel="noopener"
						class="gk-red underline underline-offset-2">[{l.hrefText ?? 'Open'}]</a
					>
				{/if}
			</p>
		{/each}
	</div>
	<form class="mt-2 flex items-center gap-2" onsubmit={submit}>
		<span class="gk-vt gk-red text-[25px]!" aria-hidden="true">&gt;</span>
		<input
			bind:this={field}
			bind:value={input}
			onkeydown={keys}
			disabled={isEditing}
			class="gk-vt gk-well min-w-0 flex-1 border-0 px-2 py-1 text-[var(--gk-ink)] caret-[var(--gk-blood)] focus:ring-2 focus:ring-[var(--gk-blood)] focus:outline-none"
			placeholder="read latest"
			aria-label="Type a command"
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			enterkeyhint="send"
			maxlength="80"
		/>
	</form>
</div>
