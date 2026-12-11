<script lang="ts">
	// SELF-HOST (links.adamporkolab.com, 2026-12-11): a linkoldal egyetlen jelenet, egy pécsi bérház éjjel.
	// Név = tetőreklám, bemutatkozás = emléktábla, linkek = kaputelefon, könyvek = kirakat,
	// friss megjelenések = hirdetőoszlop, a többi az ablakokban. Az ég a valódi pécsi ég
	// (időjárás a feedből, holdfázis). Asztalon egy kép (1440×1080 egység, a nézethez skálázva);
	// mobilon a ház keskeny szelete, ami lent, a kapunál nyílik. Nyelv: angol, ?lang=hu magyar.
	import type { WebsiteData } from '$lib/types';
	import { page } from '$app/state';
	import {
		buildHouse,
		langOf,
		t,
		type Bell,
		type Book,
		type Lang,
		type Tag,
		type TagKey
	} from './content';
	import { desktopRain, desktopSvg, DESK, DH, insetH, type TagPos } from './desktop';
	import { mobileFrame, mobileRain, mobileSvg, MOB } from './mobile';
	import { fitTitle } from './fit';

	let { data }: { data: WebsiteData } = $props();

	const lang: Lang = $derived(langOf(page.url));
	const house = $derived(buildHouse(data, lang));
	const tr = $derived(t(lang));
	const opts = $derived({
		sign: house.sign,
		weather: house.weather,
		moonK: house.moon.k,
		waxing: house.moon.waxing,
		bells: house.bells.length
	});
	// a kaputelefon csengőnként nő: asztalon felfelé, mobilon lefelé
	const ih = $derived(insetH(house.bells.length));
	const mf = $derived(mobileFrame(house.bells.length));
	type Box = { x: number; y: number; w: number; h: number };
	const TAGS: TagKey[] = [
		'proneko',
		'ttt',
		'wiki',
		'dev',
		'stories',
		'reading',
		'lemondrilla',
		'prizes',
		'podcast'
	];
	const ROT = [-1.2, 0.8, -0.6];

	const u = (n: number) => `calc(var(--u) * ${n})`;
	function at(x: number, y: number, w?: number, h?: number, rot?: number) {
		let s = `left: ${u(x)}; top: ${u(y)};`;
		if (w !== undefined) s += ` width: ${u(w)};`;
		if (h !== undefined) s += ` height: ${u(h)};`;
		if (rot) s += ` transform: rotate(${rot}deg);`;
		return s;
	}
	/** cetli: a tengelyére középre, a szélessége a szövege (legfeljebb max) */
	const tagAt = (p: TagPos) =>
		`left: ${u(p.cx)}; top: ${u(p.y)}; max-width: ${u(p.max)}; --rot: ${p.rot}deg;`;
	function chunks<T>(xs: T[], n: number) {
		const out: T[][] = [];
		for (let i = 0; i < xs.length; i += n) out.push(xs.slice(i, i + n));
		return out;
	}
	const langHref = (l: Lang) => (l === 'hu' ? '?lang=hu' : page.url.pathname);

	// mobilon a jelenet lent, az utcán indul; az első görgetés után eltűnik a „nézz fel” cetli
	let looked = $state(false);
	function onMobScroll(e: Event) {
		if (Math.abs((e.currentTarget as HTMLElement).scrollTop) > 40) looked = true;
	}

	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<link rel="alternate" hreflang="en" href={page.url.origin + page.url.pathname} />
	<link rel="alternate" hreflang="hu" href={page.url.origin + page.url.pathname + '?lang=hu'} />
	<link rel="alternate" hreflang="x-default" href={page.url.origin + page.url.pathname} />
	<link
		rel="preload"
		href="/fonts/big-shoulders-display-900-latin.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/courier-prime-700-latin.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/bodoni-moda-600-700-latin.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

{#snippet tag(k: TagKey, tg: Tag, p: TagPos, per: number)}
	{#if tg.links}
		<div class="hz-tag hz-tag-dev" style={tagAt(p)}>
			<span class="hz-pin" aria-hidden="true"></span>
			<b>{tg.title}</b>
			<span class="hz-devlinks">
				{#each chunks(tg.links, per) as row, r (r)}
					<span class="hz-devrow">
						{#each row as l, i (l.href)}{#if i}<span class="hz-sep" aria-hidden="true">·</span
								>{/if}<a href={l.href} target="_blank" rel="noopener">{l.text}</a>{/each}
					</span>
				{/each}
			</span>
		</div>
	{:else}
		<a
			class="hz-tag"
			class:hz-banner={k === 'lemondrilla'}
			href={tg.href}
			target="_blank"
			rel="noopener"
			style={tagAt(p)}
		>
			{#if k !== 'lemondrilla'}<span class="hz-pin" aria-hidden="true"></span>{/if}
			<b>{tg.title}</b>
			{#if tg.sub}<span class="hz-tag-sub">{tg.sub}</span>{/if}
		</a>
	{/if}
{/snippet}

{#snippet intercom(list: Bell[], withSticker: boolean)}
	<div class="hz-ic">
		<div class="hz-grille" aria-hidden="true"></div>
		<ul class="hz-bells">
			{#each list as b (b.href + b.label)}
				<li>
					<a class="hz-bell" href={b.href} target="_blank" rel="noopener">
						<span class="hz-btn" aria-hidden="true"></span>
						<span class="hz-bl">
							<span class="hz-lab hz-{b.kind}">{b.label}</span>
							<span class="hz-sub">{b.sub}</span>
						</span>
					</a>
				</li>
			{/each}
		</ul>
		{#if withSticker}
			<p class="hz-sticker hz-sticker-ic" aria-hidden="true">{house.sticker}</p>
		{/if}
	</div>
{/snippet}

{#snippet plaque(photo: Box, text: Box)}
	{#if house.photo}
		<img class="hz-photo" src={house.photo} alt="" style={at(photo.x, photo.y, photo.w, photo.h)} />
	{/if}
	<div class="hz-plaque" style={at(text.x, text.y, text.w, text.h)}>
		<p class="hz-pl-pre">{house.plaque.pre[0]}<br />{house.plaque.pre[1]}</p>
		<h1>{house.plaque.name}</h1>
		<p class="hz-pl-gen">{house.plaque.genres}</p>
		<p class="hz-pl-mem">
			{#each house.plaque.members as m, i (m.text)}{#if i}{' '}<span aria-hidden="true">·</span
					>{' '}{/if}{#if m.href}<a href={m.href} title={m.title} target="_blank" rel="noopener"
						>{m.text}</a
					>{:else}{m.text}{/if}{/each}
		</p>
	</div>
{/snippet}

{#snippet posters(pp: { x: number; w: number; h: number; ys: number[] }, small: number)}
	{#each house.posters as p, i (p.href + i)}
		{@const ft = fitTitle(p.title, pp.w, pp.h, p.small, small)}
		<a
			class="hz-post hz-tone{p.tone}"
			href={p.href}
			target="_blank"
			rel="noopener"
			style={at(pp.x, pp.ys[i], pp.w, pp.h, ROT[i])}
		>
			<span class="hz-post-t" class:hz-post-n={ft.narrow} style="font-size: {u(ft.size)}"
				>{p.title}</span
			>
			<span class="hz-post-s" style="font-size: {u(small)}">
				{#each p.small as s (s)}<span>{s}</span>{/each}
			</span>
		</a>
	{/each}
{/snippet}

{#snippet shop(sign: Box, bk: { y: number; w: number; h: number; xs: number[] }, list: Book[])}
	<div class="hz-shopsign" style={at(sign.x, sign.y, sign.w, sign.h)} aria-hidden="true">
		{house.shopSign}
	</div>
	{#each list as b, i (b.href + i)}
		<a
			class="hz-book"
			href={b.href}
			target="_blank"
			rel="noopener"
			style={at(bk.xs[i], bk.y, bk.w)}
		>
			<img src={b.src} alt="" style="height: {u(bk.h)}" />
			<span>{b.title}</span>
		</a>
	{/each}
{/snippet}

{#snippet chalk(c: Box)}
	{#if house.now}
		<a
			class="hz-chalk"
			href={house.now.href}
			target="_blank"
			rel="noopener"
			style={at(c.x + 5, c.y + 9, c.w - 10, c.h - 24)}
		>
			<b>{house.now.title}</b>
			<span>{house.now.sub}</span>
		</a>
	{/if}
{/snippet}

<div class="haz" data-weather={house.weather}>
	<nav class="hz-lang" aria-label={tr.lang}>
		<a
			href={langHref('en')}
			hreflang="en"
			lang="en"
			aria-current={lang === 'en' ? 'true' : undefined}
			data-sveltekit-noscroll
			data-sveltekit-replacestate
		>
			<svg viewBox="0 0 60 30" aria-hidden="true">
				<clipPath id="hz-uk"
					><path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" /></clipPath
				>
				<path d="M0,0 v30 h60 v-30 z" fill="#012169" />
				<path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6" />
				<path
					d="M0,0 L60,30 M60,0 L0,30"
					clip-path="url(#hz-uk)"
					stroke="#C8102E"
					stroke-width="4"
				/>
				<path d="M30,0 v30 M0,15 h60" stroke="#fff" stroke-width="10" />
				<path d="M30,0 v30 M0,15 h60" stroke="#C8102E" stroke-width="6" />
			</svg>
			<span class="hz-sr">English</span>
		</a>
		<a
			href={langHref('hu')}
			hreflang="hu"
			lang="hu"
			aria-current={lang === 'hu' ? 'true' : undefined}
			data-sveltekit-noscroll
			data-sveltekit-replacestate
		>
			<svg viewBox="0 0 60 30" aria-hidden="true">
				<rect width="60" height="10" fill="#CE2939" />
				<rect y="10" width="60" height="10" fill="#FFFFFF" />
				<rect y="20" width="60" height="10" fill="#477050" />
			</svg>
			<span class="hz-sr">Magyar</span>
		</a>
	</nav>

	<!-- asztal: egy kép, a nézethez skálázva -->
	<div class="hz-d">
		<div class="hz-wrap hz-dwrap">
			<div class="hz-stage" style="--u: calc(100cqw / 1440); height: {u(DH)}">
				{@html desktopSvg(opts)}
				{@render plaque(DESK.photo, DESK.plaqueText)}
				{#each TAGS as k (k)}
					{@const tg = house.tags[k]}
					{#if tg}{@render tag(k, tg, DESK.tags[k], 3)}{/if}
				{/each}
				{@render shop(DESK.shopSign, DESK.books, house.books)}
				{@render posters(DESK.posters, 13.5)}
				{@render chalk(DESK.chalk)}
				{@html desktopRain(opts)}
				<section
					class="hz-inset"
					aria-label={house.inset}
					style={at(DESK.inset.x, DESK.inset.bottom - ih, DESK.inset.w, ih)}
				>
					<div class="hz-inset-wall">
						<div class="hz-inset-ic">{@render intercom(house.bells, true)}</div>
					</div>
				</section>
			</div>
		</div>
	</div>

	<!-- mobil: lent, a kapunál indul, felfelé görgetve a ház -->
	<div class="hz-m" onscroll={onMobScroll}>
		<div class="hz-mfull">
			<div class="hz-wrap hz-mwrap">
				<div class="hz-stage" style="--u: calc(100cqw / 390); height: {u(mf.MH)}">
					{@html mobileSvg(opts)}
					{@render plaque(MOB.photo, MOB.plaqueText)}
					<section
						class="hz-m-ic"
						aria-label={house.inset}
						style={at(MOB.intercom.x, MOB.intercom.y, MOB.intercom.w)}
					>
						{@render intercom(house.bells, true)}
					</section>
					{@render posters(MOB.posters, 13)}
					{@render chalk({ ...MOB.chalk, y: mf.chalkY })}
					{#each TAGS as k (k)}
						{@const tg = house.tags[k]}
						{#if tg}{@render tag(k, tg, MOB.tags[k], 2)}{/if}
					{/each}
					{@render shop(MOB.shopSign, MOB.books, house.books)}
					{@html mobileRain(opts)}
				</div>
			</div>
		</div>
	</div>
	<div class="hz-hint" class:hz-hint-gone={looked} aria-hidden="true">↑ {house.hint}</div>
</div>

<style>
	.haz {
		position: relative;
		overflow-x: clip;
		color: #2a2118;
	}
	.haz :global(a:focus-visible) {
		outline: 2px solid #f2c46d;
		outline-offset: 2px;
	}
	.hz-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* ---------- színpadok ---------- */
	.hz-wrap {
		container-type: inline-size;
		margin: 0 auto;
	}
	.hz-stage {
		position: relative;
	}
	.haz :global(.hz-svg) {
		position: absolute;
		left: 0;
		top: 0;
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.haz :global(.hz-rainlayer) {
		pointer-events: none;
	}
	.hz-d {
		position: relative;
		min-height: 100vh;
		background: #0d0e17;
	}
	/* egész kép a nézetben, ha a szöveg így is olvasható marad: 1 egység legalább 0,9 px
	   (laptopon így kicsit görgetni kell, de a cetlik felirata 18 px, a gépelt sor 13 px) */
	.hz-dwrap {
		width: min(100%, max(1296px, 133.33vh));
	}
	.hz-m {
		position: fixed;
		inset: 0;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column-reverse;
		background: #232852;
	}
	.hz-mfull {
		position: relative;
		flex: none;
	}
	.hz-mwrap {
		width: min(100%, 560px);
	}
	/* papírszemcse a koncepcióból (csempézett zaj, nem szűrő: a görgetést nem lassítja) */
	.hz-d::after,
	.hz-mfull::after {
		content: '';
		position: absolute;
		inset: 0;
		background: url('/haz/grain.webp') repeat;
		opacity: 0.2;
		mix-blend-mode: multiply;
		pointer-events: none;
	}
	@media (max-width: 1199px) {
		.hz-d {
			display: none;
		}
	}
	@media (min-width: 1200px) {
		.hz-m,
		.hz-hint {
			display: none;
		}
	}

	/* ---------- az SVG feliratai és apró mozgásai ---------- */
	.haz :global(.hz-neon) {
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		fill: #e24b31;
		stroke: #6e1a10;
		stroke-width: 3px;
		paint-order: stroke;
	}
	.hz-m :global(.hz-neon) {
		stroke-width: 2px;
	}
	.haz :global(.hz-num) {
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
	}
	@keyframes hz-bl {
		0%,
		55% {
			opacity: 1;
		}
		56%,
		100% {
			opacity: 0.12;
		}
	}
	@keyframes hz-tw {
		0%,
		100% {
			opacity: 0.9;
		}
		50% {
			opacity: 0.25;
		}
	}
	@keyframes hz-ey {
		0%,
		90%,
		100% {
			transform: scaleY(1);
		}
		93% {
			transform: scaleY(0.1);
		}
	}
	@keyframes hz-fl {
		0%,
		100% {
			transform: scale(1, 1);
		}
		50% {
			transform: scale(0.8, 1.12);
		}
	}
	@keyframes hz-rn {
		from {
			transform: translate(0, 0);
		}
		to {
			transform: translate(-30px, 120px);
		}
	}
	@keyframes hz-sn {
		from {
			transform: translate(0, 0);
		}
		to {
			transform: translate(0, 160px);
		}
	}
	.haz :global(.hz-blink) {
		animation: hz-bl 2.4s infinite;
	}
	.haz :global(.hz-tw) {
		animation: hz-tw 3.4s ease-in-out infinite;
	}
	.haz :global(.hz-eye) {
		transform-box: fill-box;
		transform-origin: center;
		animation: hz-ey 5s infinite;
	}
	.haz :global(.hz-flame) {
		transform-box: fill-box;
		transform-origin: 50% 100%;
		animation: hz-fl 0.9s infinite;
	}
	.haz :global(.hz-rain) {
		animation: hz-rn 0.42s linear infinite;
	}
	.haz :global(.hz-snow) {
		animation: hz-sn 7s linear infinite;
	}

	/* ---------- nyelvváltó zászlók ---------- */
	/* mobilon lent, az utca fölött (felül az emléktáblát takarnák); asztalon bal felül, mert jobb
	   felül a hold és a tévétorony van */
	.hz-lang {
		position: fixed;
		right: 14px;
		bottom: 14px;
		z-index: 20;
		display: flex;
		gap: 10px;
	}
	@media (min-width: 1200px) {
		.hz-lang {
			right: auto;
			bottom: auto;
			top: 14px;
			left: 14px;
		}
	}
	.hz-lang a {
		display: block;
		width: 38px;
		height: 25px;
		padding: 3px;
		background: #efe6ce;
		box-shadow: 0 3px 6px rgba(0, 0, 0, 0.55);
		opacity: 0.6;
		transform: rotate(-3deg);
		transition:
			opacity 0.15s,
			transform 0.15s;
	}
	.hz-lang a + a {
		transform: rotate(2deg);
	}
	.hz-lang a svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.hz-lang a[aria-current='true'] {
		opacity: 1;
	}
	.hz-lang a:hover,
	.hz-lang a:focus-visible {
		opacity: 1;
		transform: translateY(-2px) rotate(0deg);
	}

	/* ---------- cetlik az ablakok alatt ---------- */
	/* Egy stílus mindenhol: vastag, keskeny felirat, alatta egy gépelt sor. A cetli a tengelyére
	   középre áll, olyan széles, mint a szövege; egy emelet cetlijei egy vonalban. */
	.hz-tag {
		position: absolute;
		box-sizing: border-box;
		width: max-content;
		padding: calc(var(--u) * 7) calc(var(--u) * 10) calc(var(--u) * 6);
		transform: translateX(-50%) rotate(var(--rot, 0deg));
		background: #f1e8d3;
		color: #231c14;
		text-align: center;
		text-decoration: none;
		box-shadow: 0 3px 6px rgba(0, 0, 0, 0.5);
		transition: transform 0.15s;
	}
	a.hz-tag:hover,
	a.hz-tag:focus-visible {
		transform: translate(-50%, calc(var(--u) * -3)) rotate(0deg);
	}
	.hz-tag b {
		display: block;
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		font-size: calc(var(--u) * 20);
		line-height: 1;
		letter-spacing: 0.02em;
	}
	.hz-tag-sub {
		display: block;
		margin-top: calc(var(--u) * 3);
		font-family: 'Courier Prime', 'Courier New', monospace;
		font-size: calc(var(--u) * 14.5);
		line-height: 1.2;
		text-wrap: balance;
	}
	.hz-m .hz-tag {
		padding: calc(var(--u) * 6) calc(var(--u) * 8) calc(var(--u) * 5);
	}
	.hz-m .hz-tag b {
		font-size: calc(var(--u) * 18);
	}
	.hz-m .hz-tag-sub {
		font-size: calc(var(--u) * 14);
	}
	/* Lemondrilla: citromsárga zászló az erkélykorláton (mobilon az ablakpárkányon), tű nélkül */
	.hz-banner {
		padding-inline: calc(var(--u) * 8);
		background: #efcd4c;
		color: #2b2208;
		border-top: calc(var(--u) * 3) solid #3a2e10;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.45);
	}
	.hz-pin {
		position: absolute;
		top: calc(var(--u) * -3);
		left: 50%;
		width: calc(var(--u) * 8);
		height: calc(var(--u) * 8);
		margin-left: calc(var(--u) * -4);
		border-radius: 50%;
		background: #b8322a;
		box-shadow: 0 1px 1px rgba(0, 0, 0, 0.6);
	}
	.hz-devlinks {
		display: block;
		margin-top: calc(var(--u) * 5);
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		font-size: calc(var(--u) * 16);
		line-height: 1.4;
		letter-spacing: 0.03em;
	}
	.hz-m .hz-devlinks {
		font-size: calc(var(--u) * 15);
	}
	.hz-sep {
		margin: 0 0.45em;
		color: #7a6a52;
	}
	.hz-devrow {
		display: block;
		white-space: nowrap;
	}
	.hz-devlinks a {
		color: #1e2c6a;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 2px;
	}
	.hz-devlinks a:hover {
		color: #b8322a;
	}

	/* ---------- kirakat ---------- */
	.hz-shopsign {
		position: absolute;
		display: flex;
		align-items: center;
		justify-content: center;
		padding-left: 0.25em;
		font-family: 'Bodoni Moda', Georgia, serif;
		font-style: italic;
		font-weight: 600;
		font-size: calc(var(--u) * 20);
		letter-spacing: 0.25em;
		color: #d9b45e;
		white-space: nowrap;
	}
	.hz-m .hz-shopsign {
		font-size: calc(var(--u) * 17);
	}
	.hz-book {
		position: absolute;
		display: block;
		text-decoration: none;
		transition: transform 0.15s;
	}
	.hz-book:hover,
	.hz-book:focus-visible {
		transform: translateY(calc(var(--u) * -6));
	}
	.hz-book img {
		display: block;
		width: 100%;
		object-fit: cover;
		box-shadow: 0 6px 8px -4px rgba(40, 20, 0, 0.6);
	}
	/* a cím a polc élén; asztalon egy sorban (két oldalra lóghat), mobilon két sorban */
	.hz-book span {
		display: flex;
		justify-content: center;
		margin-top: calc(var(--u) * 3);
		text-align: center;
		font-family: 'Bodoni Moda', Georgia, serif;
		font-style: italic;
		font-weight: 600;
		font-size: calc(var(--u) * 13.5);
		line-height: 1.1;
		color: #f6e7c6;
		white-space: nowrap;
	}
	.hz-m .hz-book span {
		margin-inline: calc(var(--u) * -3);
		font-size: calc(var(--u) * 13);
		white-space: normal;
		text-wrap: balance;
	}

	/* ---------- emléktábla ---------- */
	.hz-photo {
		position: absolute;
		border-radius: 50%;
		object-fit: cover;
		object-position: 50% 18%;
	}
	.hz-plaque {
		position: absolute;
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: center;
		font-family: 'Bodoni Moda', Georgia, serif;
		color: #34312b;
		text-shadow: 0 1px 0 #d6d1c3;
	}
	.hz-plaque p {
		margin: 0;
	}
	.hz-pl-pre {
		font-size: calc(var(--u) * 13.5);
		font-weight: 600;
		letter-spacing: 0.12em;
		line-height: 1.3;
	}
	.hz-plaque h1 {
		margin: calc(var(--u) * 5) 0 0;
		font-size: calc(var(--u) * 22);
		font-weight: 700;
		letter-spacing: 0.03em;
		line-height: 1.1;
	}
	.hz-plaque .hz-pl-gen {
		margin-top: calc(var(--u) * 4);
		font-size: calc(var(--u) * 15);
		font-style: italic;
		line-height: 1.2;
		text-wrap: balance;
	}
	.hz-plaque .hz-pl-mem {
		margin-top: calc(var(--u) * 6);
		font-size: calc(var(--u) * 13.5);
		font-weight: 600;
		letter-spacing: 0.12em;
	}
	/* a tagság igazoló oldala: vékony aláhúzás, hogy a táblán is látsszon, hogy link */
	.hz-pl-mem a {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: rgba(52, 49, 43, 0.55);
	}
	.hz-pl-mem a:hover,
	.hz-pl-mem a:focus-visible {
		color: #8a1f17;
		text-decoration-color: currentColor;
	}
	.hz-m .hz-pl-pre {
		font-size: calc(var(--u) * 13);
	}
	.hz-m .hz-plaque h1 {
		margin-top: calc(var(--u) * 4);
		font-size: calc(var(--u) * 16);
	}
	.hz-m .hz-plaque .hz-pl-gen {
		margin-top: calc(var(--u) * 3);
		font-size: calc(var(--u) * 13);
	}
	.hz-m .hz-plaque .hz-pl-mem {
		margin-top: calc(var(--u) * 5);
		font-size: calc(var(--u) * 13);
	}

	/* ---------- hirdetőoszlop ---------- */
	.hz-post {
		position: absolute;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: calc(var(--u) * 9) calc(var(--u) * 8) calc(var(--u) * 7);
		overflow: hidden;
		text-decoration: none;
		box-shadow: 0 2px 3px rgba(0, 0, 0, 0.4);
		transition: transform 0.15s;
	}
	.hz-post::before,
	.hz-post::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
	}
	.hz-post::before {
		left: 0;
		width: calc(var(--u) * 12);
		background: rgba(0, 0, 0, 0.22);
	}
	.hz-post::after {
		right: 0;
		width: calc(var(--u) * 7);
		background: rgba(255, 255, 255, 0.1);
	}
	.hz-post:hover,
	.hz-post:focus-visible {
		transform: scale(1.04) !important;
	}
	.hz-tone0 {
		background: #c8361f;
		color: #f6eedc;
	}
	.hz-tone1 {
		background: #e2a72e;
		color: #1a1410;
	}
	.hz-tone2 {
		background: #24427f;
		color: #f6eedc;
	}
	.hz-post-t {
		position: relative;
		font-family: 'Alfa Slab One', Georgia, serif;
		line-height: 0.98;
		letter-spacing: 0.01em;
		overflow-wrap: anywhere;
	}
	.hz-post-n {
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: 0.02em;
	}
	/* betűköz és sormagasság: fit.ts SMALL */
	.hz-post-s {
		position: relative;
		display: flex;
		flex-direction: column;
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		letter-spacing: 0.04em;
		line-height: 1.12;
	}

	/* ---------- krétatábla ---------- */
	.hz-chalk {
		position: absolute;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
		text-decoration: none;
		color: #eef0ea;
		font-family: 'Reenie Beanie', 'Comic Sans MS', cursive;
		line-height: 0.95;
	}
	.hz-chalk b {
		font-weight: 400;
		font-size: calc(var(--u) * 34);
		letter-spacing: 0.06em;
	}
	.hz-chalk span {
		font-size: calc(var(--u) * 21);
	}
	.hz-chalk:hover b,
	.hz-chalk:focus-visible b {
		color: #f2c46d;
	}

	/* ---------- kaputelefon ---------- */
	.hz-inset {
		position: absolute;
		box-sizing: border-box;
		padding: calc(var(--u) * 8);
		background: #efe6c9;
		box-shadow: 0 16px 30px -10px rgba(0, 0, 0, 0.75);
	}
	.hz-inset-wall {
		position: relative;
		height: 100%;
		background: #c5b896;
		overflow: hidden;
	}
	.hz-inset-wall::before {
		content: '';
		position: absolute;
		inset: 0;
		background: url('/haz/stucco.webp') repeat;
		opacity: 0.55;
		mix-blend-mode: multiply;
		pointer-events: none;
	}
	.hz-inset-ic {
		position: absolute;
		left: calc(var(--u) * 22);
		top: calc(var(--u) * 30);
		width: calc(var(--u) * 272);
	}
	.hz-m-ic {
		position: absolute;
	}
	.hz-ic {
		position: relative;
		box-sizing: border-box;
		padding: calc(var(--u) * 16) calc(var(--u) * 16) calc(var(--u) * 18);
		background: #afb4b9;
		border: calc(var(--u) * 3) solid #747a80;
		border-radius: calc(var(--u) * 8);
		box-shadow:
			inset 0 2px 0 #d7dbdf,
			0 8px 12px rgba(0, 0, 0, 0.35);
	}
	.hz-grille {
		width: calc(var(--u) * 112);
		height: calc(var(--u) * 40);
		margin: 0 auto calc(var(--u) * 8);
		border-radius: calc(var(--u) * 6);
		background:
			radial-gradient(circle, #4b5055 calc(var(--u) * 1.7), transparent calc(var(--u) * 2.2)) 0 0 /
				calc(var(--u) * 8) calc(var(--u) * 8),
			#a2a7ac;
		box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.35);
	}
	.hz-bells {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hz-bell {
		display: grid;
		grid-template-columns: calc(var(--u) * 30) minmax(0, 1fr);
		column-gap: calc(var(--u) * 12);
		align-items: center;
		margin-top: calc(var(--u) * 12);
		color: #2b3035;
		text-decoration: none;
	}
	.hz-btn {
		box-sizing: border-box;
		width: calc(var(--u) * 28);
		height: calc(var(--u) * 28);
		border-radius: 50%;
		background: #d9dde1;
		border: calc(var(--u) * 2) solid #7a8086;
		box-shadow:
			inset 0 calc(var(--u) * -3) 0 #b3b9bf,
			0 1px 0 #eef0f2;
		transition: background 0.12s;
	}
	.hz-bell:hover .hz-btn,
	.hz-bell:focus-visible .hz-btn {
		background: #f4d58a;
	}
	.hz-bl {
		min-width: 0;
	}
	.hz-lab {
		display: inline-block;
		max-width: 100%;
		box-sizing: border-box;
		padding: calc(var(--u) * 3) calc(var(--u) * 8) calc(var(--u) * 2);
		border-radius: 2px;
		font-size: calc(var(--u) * 17);
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.hz-sub {
		display: block;
		margin-top: calc(var(--u) * 3);
		font-family: 'Courier Prime', 'Courier New', monospace;
		font-size: calc(var(--u) * 14.5);
		color: #2f3439;
		overflow-wrap: anywhere;
	}
	.hz-brass {
		padding: calc(var(--u) * 4) calc(var(--u) * 9) calc(var(--u) * 3);
		background: #c9a95c;
		color: #3b2b0e;
		font-family: 'Bodoni Moda', Georgia, serif;
		font-weight: 700;
		font-size: calc(var(--u) * 18);
		letter-spacing: 0.1em;
		box-shadow:
			inset 0 0 0 1px #8e7130,
			inset 0 1px 0 #e8d293;
	}
	.hz-dymo-red,
	.hz-dymo-black,
	.hz-dymo-blue {
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		font-size: calc(var(--u) * 19);
		letter-spacing: 0.12em;
		text-shadow:
			0 1px 0 rgba(255, 255, 255, 0.28),
			0 -1px 0 rgba(0, 0, 0, 0.35);
	}
	.hz-dymo-red {
		background: #c8221e;
		color: #fdf3ee;
	}
	.hz-dymo-black {
		background: #1d1d20;
		color: #f0f0f0;
	}
	.hz-dymo-blue {
		background: #1f3f8f;
		color: #f0f4ff;
	}
	.hz-tape,
	.hz-note {
		font-family: 'Reenie Beanie', 'Comic Sans MS', cursive;
		color: #1e2c6a;
		line-height: 0.9;
		box-shadow: 0 1px 1px rgba(0, 0, 0, 0.25);
	}
	.hz-tape {
		padding: calc(var(--u) * 2) calc(var(--u) * 12) 0;
		background: #e4d9ae;
		font-size: calc(var(--u) * 32);
		transform: rotate(-2.5deg);
	}
	.hz-note {
		padding: calc(var(--u) * 3) calc(var(--u) * 10) calc(var(--u) * 1);
		background: #fbfaf4;
		font-size: calc(var(--u) * 30);
		border-bottom: 1px solid #9db4d8;
		transform: rotate(1.5deg);
	}
	.hz-typed {
		padding: calc(var(--u) * 3) calc(var(--u) * 7) calc(var(--u) * 2);
		background: #f3ecd8;
		color: #222;
		font-family: 'Courier Prime', 'Courier New', monospace;
		font-weight: 700;
		font-size: calc(var(--u) * 17);
		border: 1px solid #868c92;
		box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.4);
	}
	.hz-plastic {
		padding: calc(var(--u) * 4) calc(var(--u) * 8) calc(var(--u) * 3);
		background: #25272b;
		color: #e6e6e6;
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		font-size: calc(var(--u) * 17);
		letter-spacing: 0.2em;
	}
	/* mobilon a kaputelefon keskenyebb: kicsit kisebb címkék (360 px-en is 15 px fölött) */
	.hz-m .hz-brass {
		font-size: calc(var(--u) * 16.5);
	}
	.hz-m .hz-dymo-red,
	.hz-m .hz-dymo-black,
	.hz-m .hz-dymo-blue {
		font-size: calc(var(--u) * 17);
	}
	.hz-m .hz-tape {
		font-size: calc(var(--u) * 30);
	}
	.hz-m .hz-note {
		font-size: calc(var(--u) * 28);
	}
	.hz-m .hz-typed,
	.hz-m .hz-plastic {
		font-size: calc(var(--u) * 16);
	}
	.hz-m .hz-sub {
		font-size: calc(var(--u) * 13.5);
	}
	/* mobilon tömörebb keret és sorköz: 360×640-en is egy képernyő az emléktábla és minden csengő */
	.hz-m .hz-ic {
		padding: calc(var(--u) * 12) calc(var(--u) * 14) calc(var(--u) * 14);
	}
	.hz-m .hz-grille {
		height: calc(var(--u) * 28);
		margin-bottom: calc(var(--u) * 4);
	}
	.hz-m .hz-bell {
		margin-top: calc(var(--u) * 7);
	}
	.hz-m .hz-sub {
		margin-top: calc(var(--u) * 2);
	}
	.hz-sticker {
		position: absolute;
		margin: 0;
		transform: rotate(-4deg);
		background: #fff;
		color: #c8221e;
		border: calc(var(--u) * 2) solid #c8221e;
		border-radius: 3px;
		padding: calc(var(--u) * 5) calc(var(--u) * 10) calc(var(--u) * 4);
		font-family: 'Big Shoulders Display', 'Arial Narrow', sans-serif;
		font-weight: 900;
		font-size: calc(var(--u) * 16);
		letter-spacing: 0.03em;
		white-space: nowrap;
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
	}
	/* a kaputelefon jobb felső sarkára ragasztva (mobilon lent a zászlók és a „nézz fel” cetli vannak) */
	.hz-sticker-ic {
		right: calc(var(--u) * -10);
		top: calc(var(--u) * -18);
		transform: rotate(3deg);
	}

	/* ---------- mobil „nézz fel” cetli ---------- */
	.hz-hint {
		position: fixed;
		bottom: 16px;
		left: 50%;
		z-index: 15;
		transform: translateX(-50%) rotate(-2deg);
		padding: 4px 12px 3px;
		background: #efe6ce;
		color: #2a2118;
		font-family: 'Reenie Beanie', 'Comic Sans MS', cursive;
		font-size: 22px;
		line-height: 1;
		box-shadow: 0 3px 6px rgba(0, 0, 0, 0.5);
		pointer-events: none;
		transition: opacity 0.4s;
	}
	.hz-hint-gone {
		opacity: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.haz :global(.hz-blink),
		.haz :global(.hz-tw),
		.haz :global(.hz-eye),
		.haz :global(.hz-flame),
		.haz :global(.hz-rain),
		.haz :global(.hz-snow) {
			animation: none;
		}
		.hz-tag,
		.hz-post,
		.hz-book,
		.hz-lang a,
		.hz-hint {
			transition: none;
		}
	}
</style>
