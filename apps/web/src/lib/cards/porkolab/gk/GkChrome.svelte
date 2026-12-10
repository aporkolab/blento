<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): a GK1/Sierra-réteg, ugyanaz a nyelv, mint az adamporkolab.com-on.
	//  - ditherelt éjszakai ég a háttérben, VGA-ditherelt képek (kapcsolható)
	//  - státuszsor Sierra-pontszámmal: minden először megnyitott link +10 pont, plusz rejtett pontok
	//  - narrátordoboz: a kártya fölé víve a narrátor elmondja, mi az
	//  - igekurzorok (kéz = használd, szem = nézd)
	//  - lent Pécs látképe (ugyanaz a rajzoló, mint a főoldalon), kattintható tájékozódási pontokkal
	import { onMount } from 'svelte';
	import type { WebsiteData, Item } from '$lib/types';
	import { skyline, lineOf, MARKS } from './skyline.js';
	import { paintSky, ditherImg, undither, DITHER_SELECTOR } from './pixel';
	import { spriteCursor, spriteUrl } from './sprites';
	import {
		narr,
		say,
		hush,
		score,
		loadScore,
		linkKey,
		POINTS,
		SECRETS,
		award,
		vga,
		loadVga,
		setVga
	} from './state.svelte';

	let { data }: { data: WebsiteData } = $props();

	const AP = 'https://adamporkolab.com/en';
	/** A látkép helyei → hová visznek (az adamporkolab.com menüje szerint). */
	const PLACES: Record<string, { url: string; label: string }> = {
		poems: { url: `${AP}/poems/`, label: 'Poems' },
		stories: { url: `${AP}/stories/`, label: 'Stories' },
		about: { url: `${AP}/about/`, label: 'About' },
		essays: { url: `${AP}/interviews/`, label: 'Interviews' },
		home: { url: `${AP}/`, label: 'Home' },
		now: { url: `${AP}/now/`, label: 'Now' },
		contact: { url: `${AP}/contact/`, label: 'Contact' },
		books: { url: `${AP}/books/`, label: 'Books' },
		proneko: { url: 'https://pronekoverse.com/', label: 'PRONEKO' },
		awards: { url: `${AP}/other-writings-contest-submissions/`, label: 'Awards' },
		blog: { url: 'https://lemondrilla.com/', label: 'Blog' }
	};
	const LINE_OVERRIDE: Record<string, string> = {
		essays:
			'The Nádor café on Széchenyi Square. This is where the interviews happen: one coffee, three opinions.'
	};

	const NAME = $derived(data.publication?.name || data.profile?.displayName || 'Adam Porkolab');
	const cardsById = $derived(new Map(data.cards.map((c) => [c.id, c])));

	/** Pontot érő linkek: a kártyák saját célpontjai + a rejtett pontok. */
	const targets = $derived.by(() => {
		const keys = new Set<string>();
		for (const c of data.cards) {
			const href = c.cardData?.href;
			if (typeof href === 'string') {
				const k = linkKey(href);
				if (k) keys.add(k);
			}
		}
		for (const s of SECRETS) keys.add(s);
		return [...keys];
	});

	const SECRET_NAMES: Record<string, string> = {
		'secret:xyzzy': 'The magic word',
		'secret:konami': 'The cheat code',
		'secret:moon': 'The moon'
	};
	/** A pontlista sorai: mit talált már a látogató, és mi van még hátra. */
	const ledger = $derived.by(() => {
		const names = new Map<string, string>();
		for (const c of data.cards) {
			const href = c.cardData?.href;
			if (typeof href !== 'string') continue;
			const k = linkKey(href);
			if (!k || names.has(k)) continue;
			const l = lineFor(c);
			names.set(k, l?.[0] || String(c.cardData?.title || c.cardData?.label || k));
		}
		const rows = [...names].map(([k, n]) => ({ k, n, secret: false }));
		for (const k of SECRETS) rows.push({ k, n: SECRET_NAMES[k] ?? k, secret: true });
		return rows;
	});
	let ledgerOpen = $state(false);

	const TYPE_LINES: Record<string, [string, string]> = {
		githubProfile: ['GitHub', 'GitHub. Commits, pull requests and the occasional 3 a.m. refactor.'],
		mapLocation: [
			'Pécs, Hungary',
			'Pécs. Two thousand years old, four cathedral towers, and the desk where all of this gets written.'
		],
		latestPost: ['Bluesky', 'The latest dispatch from Bluesky. Still warm.'],
		apPublications: [
			'Recent publications',
			'The latest work in print. Look closer, or just read it.'
		],
		apRecognition: ['Trophy cabinet', 'The trophy cabinet. Dusted weekly. Mostly by the narrator.'],
		apReading: ['The satchel', 'The book currently in the satchel. It goes everywhere.'],
		apStats: [
			'The ledger',
			'The ledger. It updates itself, which is more than the narrator can say.'
		],
		apLatestPosts: [
			'Lemondrilla',
			'Fresh case files from Lemondrilla, the blog. Handle with irony.'
		],
		apParser: [
			'Text parser',
			'A text parser. Type a command. HELP works. So do a few other things.'
		],
		apQuests: ['Quest log', 'The quest log: stories and poems accepted and on their way to print.']
	};

	function lineFor(item: Item): [string, string] | null {
		const cd = (item.cardData ?? {}) as Record<string, unknown>;
		const s = (v: unknown) => (typeof v === 'string' ? v : '');
		if (s(cd.narr)) return [s(cd.title) || s(cd.label) || 'Look', s(cd.narr)];
		if (TYPE_LINES[item.cardType]) return TYPE_LINES[item.cardType];
		if (item.cardType === 'link') {
			const t = s(cd.title);
			return [t || s(cd.domain), [t, s(cd.description) || s(cd.domain)].filter(Boolean).join('. ')];
		}
		if (item.cardType === 'image') return [s(cd.label) || 'Look', s(cd.alt) || s(cd.label)];
		return null;
	}

	let skyCv: HTMLCanvasElement | undefined = $state();
	let band: HTMLDivElement | undefined = $state();
	let bandCv: HTMLCanvasElement | undefined = $state();
	let lamp: HTMLElement | undefined = $state();
	let bandLive = $state(false);
	type SkyInfo = {
		tower: { x: number; y: number };
		moon: { x: number; y: number; r: number; phase: number };
		hit: (x: number, y: number) => string;
	};
	let info: SkyInfo | null = null;
	let bandS = 1;
	let painted = '';
	let localTime = $state('');
	let feedTime = $state('');

	const fmt = (d: Date) =>
		`${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
	const lastUpdate = $derived(data.updatedAt ? fmt(new Date(data.updatedAt)) : fmt(new Date()));

	function isLight() {
		return !document.documentElement.classList.contains('dark');
	}

	function paintBand(force = false) {
		if (!band || !bandCv || !lamp) return;
		const avail = Math.min(band.parentElement?.clientWidth ?? 0, 1200);
		if (avail < 120) return;
		const S = avail >= 900 ? 3 : 2;
		const W = Math.floor(avail / S);
		const H = 56;
		const light = isLight();
		const key = `${W}x${S}${light ? 'L' : 'D'}`;
		if (key === painted && !force) return;
		painted = key;
		bandS = S;
		try {
			info = skyline(bandCv, { W, H, light }) as unknown as SkyInfo;
		} catch {
			return;
		}
		bandCv.style.width = W * S + 'px';
		bandCv.style.height = H * S + 'px';
		band.style.width = W * S + 'px';
		lamp.style.left = info.tower.x * S + 'px';
		lamp.style.top = info.tower.y * S + 'px';
		lamp.style.width = lamp.style.height = S + 'px';
	}

	function bandKey(e: PointerEvent | MouseEvent): string {
		if (!info || !bandCv) return 'town';
		const r = bandCv.getBoundingClientRect();
		return info.hit((e.clientX - r.left) / bandS, (e.clientY - r.top) / bandS) || 'town';
	}
	let lastBandKey = '';
	function bandMove(e: PointerEvent) {
		const k = bandKey(e);
		if (k === lastBandKey) return;
		lastBandKey = k;
		const place = PLACES[k];
		const mark = (MARKS as Record<string, string[]>)[k];
		const title = mark ? `${mark[2]}${place ? ' → ' + place.label : ''}` : 'Look';
		say(title, LINE_OVERRIDE[k] ?? lineOf(k, info));
		if (bandCv) bandCv.style.cursor = place || k === 'moon' ? 'var(--gk-cur-hand, pointer)' : '';
	}
	function bandLeave() {
		lastBandKey = '';
		hush(900);
	}
	function bandClick(e: MouseEvent) {
		const k = bandKey(e);
		if (k === 'moon') {
			award('secret:moon', 'You looked at the moon long enough. It looked back.');
			return;
		}
		const place = PLACES[k];
		if (place) window.open(place.url, '_blank', 'noopener');
	}

	function scanImages() {
		if (!vga.on) return;
		document.querySelectorAll<HTMLImageElement>(DITHER_SELECTOR).forEach((img) => {
			if (!img.dataset.gk && !img.closest('[data-card-type="latestPost"]')) ditherImg(img);
		});
	}
	function toggleVga() {
		setVga(!vga.on);
		if (vga.on) scanImages();
		else undither();
		say(
			'Detail',
			vga.on
				? 'VGA mode. 256 colours, ordered dither, 1993 forever.'
				: 'Modern mode. The pictures are smooth again. The narrator misses the pixels.',
			3500
		);
	}

	onMount(() => {
		const html = document.documentElement;
		loadVga();
		loadScore(targets);

		// igekurzorok
		if (matchMedia('(pointer: fine)').matches) {
			html.style.setProperty('--gk-cur-hand', spriteCursor('hand', 14, 2, 'pointer'));
			html.style.setProperty('--gk-cur-eye', spriteCursor('eye', 16, 15, 'zoom-in'));
			html.classList.add('gk-cursors');
		}

		// ég + látkép: újrafestés téma- és méretváltáskor
		const repaint = (force = false) => {
			if (skyCv) paintSky(skyCv, isLight());
			paintBand(force);
		};
		repaint(true);
		let rt: ReturnType<typeof setTimeout>;
		const onResize = () => {
			clearTimeout(rt);
			rt = setTimeout(() => repaint(), 200);
		};
		addEventListener('resize', onResize);
		const mo = new MutationObserver(() => repaint(true));
		mo.observe(html, { attributes: true, attributeFilter: ['class'] });

		// a tévétorony lámpája csak akkor villog, ha a látkép látszik
		const io = new IntersectionObserver((es) => (bandLive = es[es.length - 1].isIntersecting));
		if (band) io.observe(band);

		// képek ditherelése (most, és ha új kép kerül a lapra)
		scanImages();
		let st: ReturnType<typeof setTimeout>;
		const imo = new MutationObserver(() => {
			clearTimeout(st);
			st = setTimeout(scanImages, 250);
		});
		imo.observe(document.body, { childList: true, subtree: true });
		addEventListener('load', scanImages, { once: true });

		// narrátor: mutatóval a kártyák fölött
		let lastId = '';
		const fine = matchMedia('(hover: hover)').matches;
		const over = (e: PointerEvent) => {
			if (!fine || e.pointerType === 'touch') return;
			const el = (e.target as Element | null)?.closest?.('.card');
			if (!el) {
				if (lastId) {
					lastId = '';
					hush(900);
				}
				return;
			}
			if (el.id === lastId) return;
			lastId = el.id;
			const item = cardsById.get(el.id);
			const l = item ? lineFor(item) : null;
			if (l) say(l[0], l[1]);
			else hush(400);
		};
		document.addEventListener('pointerover', over);

		// pontszám: kattintás egy kártya saját linkjére
		const click = (e: MouseEvent) => {
			const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
			if (!a || !a.closest('.card')) return;
			const k = linkKey(a.href);
			if (!k || !targets.includes(k)) return;
			const card = a.closest('.card');
			const item = card ? cardsById.get(card.id) : undefined;
			const name = (item && lineFor(item)?.[0]) || a.hostname;
			award(k, `You found ${name}.`);
		};
		document.addEventListener('click', click, true);
		document.addEventListener('auxclick', click, true);

		// Konami-kód
		const KONAMI = [
			'ArrowUp',
			'ArrowUp',
			'ArrowDown',
			'ArrowDown',
			'ArrowLeft',
			'ArrowRight',
			'ArrowLeft',
			'ArrowRight',
			'b',
			'a'
		];
		let kpos = 0;
		const key = (e: KeyboardEvent) => {
			kpos = e.key === KONAMI[kpos] ? kpos + 1 : e.key === KONAMI[0] ? 1 : 0;
			if (kpos === KONAMI.length) {
				kpos = 0;
				award('secret:konami', 'Cheat mode is not available in this reality. Nice try, though.');
			}
		};
		document.addEventListener('keydown', key);

		// helyi idő Pécsen (a státuszsorban)
		const tick = () => {
			localTime = new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Europe/Budapest',
				hour: '2-digit',
				minute: '2-digit'
			}).format(new Date());
		};
		tick();
		const ti = setInterval(tick, 30_000);
		feedTime = lastUpdate;

		return () => {
			removeEventListener('resize', onResize);
			mo.disconnect();
			io.disconnect();
			imo.disconnect();
			document.removeEventListener('pointerover', over);
			document.removeEventListener('click', click, true);
			document.removeEventListener('auxclick', click, true);
			document.removeEventListener('keydown', key);
			clearInterval(ti);
		};
	});
</script>

<canvas bind:this={skyCv} class="gk-sky" aria-hidden="true"></canvas>

<div class="gk-status" role="status">
	<span class="gk-status-name">{NAME.toUpperCase()}</span>
	<span class="gk-status-mid" aria-hidden="true">Pécs {localTime}</span>
	<span class="gk-status-right">
		<button
			type="button"
			class="gk-vga"
			aria-pressed={vga.on}
			title="Toggle the VGA pixel layer"
			onclick={toggleVga}>{vga.on ? 'VGA' : 'HD'}</button
		>
		<button
			type="button"
			class="gk-score"
			aria-expanded={ledgerOpen}
			aria-controls="gk-ledger"
			onclick={() => (ledgerOpen = !ledgerOpen)}
			>Score: {score.ready ? score.found.length * POINTS : 0} of {(score.ready
				? score.max
				: targets.length) * POINTS}</button
		>
	</span>
</div>

{#if ledgerOpen}
	<div id="gk-ledger" class="gk-ledger" role="dialog" aria-label="Score">
		<div class="gk-ledger-bar">
			<span>SCORE: {score.found.length * POINTS} OF {score.max * POINTS}</span>
			<button type="button" aria-label="Close" onclick={() => (ledgerOpen = false)}>✕</button>
		</div>
		<p class="gk-ledger-lede">
			Every place you open is worth {POINTS} points, the first time. Some points are hidden.
		</p>
		<ul>
			{#each ledger as r (r.k)}
				{@const got = score.found.includes(r.k)}
				<li class={[got && 'is-got']}>
					<span aria-hidden="true">{got ? '■' : '□'}</span>
					{got || !r.secret ? r.n : '???'}
				</li>
			{/each}
		</ul>
	</div>
{/if}

<div class={['gk-narr', narr.on && 'is-on']} aria-live="polite">
	<img src={spriteUrl('eye', 3)} alt="" width="48" height="48" />
	<div>
		<b>{narr.title}</b>
		<p>{narr.text}</p>
	</div>
</div>

<footer class="gk-foot">
	<div bind:this={band} class={['gk-skyline', bandLive && 'is-live']}>
		<canvas
			bind:this={bandCv}
			aria-hidden="true"
			onpointermove={bandMove}
			onpointerleave={bandLeave}
			onclick={bandClick}
		></canvas>
		<i bind:this={lamp} class="gk-lamp" aria-hidden="true"></i>
	</div>
	<nav class="gk-travel" aria-label="Places on adamporkolab.com">
		{#each Object.entries(PLACES) as [k, p] (k)}
			<a href={p.url} target="_blank" rel="noopener">{p.label}</a>
		{/each}
	</nav>
	<div class="gk-sysline">
		<span>CONNECTION: <b>STABLE</b></span>
		<span>DATA STREAM: <b>ACTIVE</b></span>
		<span>LAST UPDATE: <b>{feedTime || lastUpdate}</b></span>
		<span>SECURITY PROTOCOL: <b>ENCRYPTED</b></span>
	</div>
</footer>
