<script lang="ts">
	import { marked } from 'marked';
	import { sanitize } from '$lib/helpers/sanitize';
	import type { WebsiteData } from '$lib/types';
	import { getImage } from '$lib/helpers/images';
	import { getDescription, getName } from '$lib/helpers/website';
	import { page } from '$app/state';
	import { qrOverlay } from '$lib/components/qr/qrOverlay.svelte';
	import { onMount } from 'svelte';
	import Pronouns from '../../components/Pronouns.svelte';
	import { getAdditionalUserData } from '../data/context';
	import type { PecsNow, PubWork, Reading } from '$lib/cards/porkolab/types';
	import { iconUrl } from '$lib/cards/porkolab/os/icons';
	import { caller } from '$lib/cards/porkolab/os/caller.svelte';
	import { award } from '$lib/cards/porkolab/gk/state.svelte';
	import { ui } from '$lib/cards/porkolab/os/scheme.svelte';

	let {
		data
	}: {
		data: WebsiteData;
	} = $props();

	// SELF-HOST (PKD-OS kör 2026-12-10): a profil egy 3.1-es „System Properties” ablak két füllel
	// (General: gép = a szerző, Status: élő állapot), alatta a Program Manager a parancsikonokkal (a leírás
	// linklistájából) + Control Panel (színsémák) + Lomtár. A főoldal hero-ját szándékosan nem ismételjük.
	const extra = getAdditionalUserData();
	const loc = $derived(extra?.['apLocation'] as { pecs?: PecsNow | null } | undefined);
	const pubs = $derived(
		extra?.['apPublications'] as { works?: PubWork[]; forthcoming?: number } | undefined
	);
	const reading = $derived(extra?.['apReading'] as Reading | null | undefined);

	// a leírás: a „- [Név](url)” sorok parancsikonok lesznek, a többi a General fülre kerül
	const parts = $derived.by(() => {
		const src = getDescription(data) || '';
		const links: { text: string; href: string }[] = [];
		const rest = src
			.split('\n')
			.filter((line) => {
				const m = line.match(/^\s*[-*]\s*\[([^\]]+)\]\((https?:[^)\s]+)\)\s*$/);
				if (m) links.push({ text: m[1], href: m[2] });
				return !m;
			})
			.join('\n');
		const renderer = new marked.Renderer();
		renderer.link = ({ href, title, text }) =>
			`<a target="_blank" href="${href}" title="${title ?? ''}">${text}</a>`;
		const html = sanitize(marked.parse(rest, { renderer }) as string, { ADD_ATTR: ['target'] });
		return { links, html };
	});
	const shortcutIcon = (href: string) => (/adamporkolab\.com/.test(href) ? 'folder' : 'globe');

	const profileUrl = $derived.by(() => {
		if (page.data.customDomain) return `${page.url.origin}/`;
		const pubUrl = data.publication?.url;
		if (
			pubUrl &&
			/^https?:\/\//.test(pubUrl) &&
			!/^https?:\/\/([^/]*\.)?blento\.app/i.test(pubUrl)
		) {
			return pubUrl;
		}
		// SELF-HOST fallback a handle-alapu url ELOTT: enelkul a handle (ami maga is
		// domain) az origin moge kerul, es latszolag relativ linket ad.
		if (page.data.selfhostProfileUrl) return page.data.selfhostProfileUrl;
		const handle = data.profile?.handle;
		const actor = handle && handle !== 'handle.invalid' ? handle : data.did;
		return `${page.url.origin}/${actor}`;
	});

	const WORDS: Record<number, string> = {
		0: 'clear',
		1: 'mainly clear',
		2: 'partly cloudy',
		3: 'overcast',
		45: 'fog',
		48: 'fog',
		61: 'light rain',
		63: 'rain',
		65: 'heavy rain',
		71: 'light snow',
		73: 'snow',
		75: 'heavy snow',
		80: 'showers',
		95: 'thunderstorm'
	};
	const weather = $derived.by(() => {
		const w = loc?.pecs;
		if (!w) return '';
		const word = WORDS[w.code] ?? (w.code >= 51 && w.code < 70 ? 'drizzle' : 'unsettled');
		return `${w.temp}°C, ${word}`;
	});

	// rendszerverzió: év.hónap (mint egy kiadás)
	const d0 = new Date();
	const version = `${String(d0.getFullYear()).slice(2)}.${String(d0.getMonth() + 1).padStart(2, '0')}`;

	let tab = $state<'general' | 'status'>('general');
	let now = $state('--:--');
	let binOpen = $state(false);

	onMount(() => {
		const t = () => {
			now = new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Europe/Budapest',
				hour: '2-digit',
				minute: '2-digit',
				hourCycle: 'h23'
			}).format(new Date());
		};
		t();
		const i = setInterval(t, 15_000);
		return () => clearInterval(i);
	});

	function tabKey(e: KeyboardEvent) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
			e.preventDefault();
			tab = tab === 'general' ? 'status' : 'general';
			document.getElementById(`os-tab-${tab}`)?.focus();
		}
	}
</script>

<div class="mx-auto max-w-lg px-3 pt-4 sm:pt-8 @5xl/wrapper:max-w-4xl @5xl/wrapper:px-12">
	<section class="os-win os-props" aria-label="About {getName(data)}">
		<div class="os-title">
			<i class="os-ctl" aria-hidden="true"></i>
			<h1>System Properties · {getName(data)}</h1>
			<i class="os-tb os-tb-min" aria-hidden="true"></i><i
				class="os-tb os-tb-max"
				aria-hidden="true"
			></i>
		</div>
		<div class="os-menu" aria-hidden="true">
			<span><u>F</u>ile</span><span><u>O</u>ptions</span><span><u>W</u>indow</span><span
				><u>H</u>elp</span
			>
		</div>

		<div class="os-props-in">
			<!-- svelte-ignore a11y_interactive_supports_focus -->
			<div class="os-tabs" role="tablist" aria-label="Properties" onkeydown={tabKey}>
				<button
					id="os-tab-general"
					type="button"
					role="tab"
					aria-selected={tab === 'general'}
					aria-controls="os-panel"
					tabindex={tab === 'general' ? 0 : -1}
					onclick={() => (tab = 'general')}>General</button
				>
				<button
					id="os-tab-status"
					type="button"
					role="tab"
					aria-selected={tab === 'status'}
					aria-controls="os-panel"
					tabindex={tab === 'status' ? 0 : -1}
					onclick={() => (tab = 'status')}>Status</button
				>
			</div>

			<div id="os-panel" class="os-panel" role="tabpanel" aria-labelledby="os-tab-{tab}">
				{#if tab === 'general'}
					<div class="os-general">
						<a
							href={profileUrl}
							class="os-monitor"
							use:qrOverlay={{
								context: {
									title: getName(data) + "'s links"
								}
							}}
						>
							<span class="os-screen">
								<img
									src={getImage(data.publication, data.did, 'icon') || data.profile.avatar}
									alt={getName(data)}
									width="168"
									height="168"
								/>
							</span>
							<span class="os-stand" aria-hidden="true"></span>
						</a>

						<dl class="os-specs os-specs-id">
							<dt>System:</dt>
							<dd>PKD-OS<br />Version {version}</dd>
							<dt>Registered to:</dt>
							<dd><b>{getName(data)}</b><br />Pécs, Hungary</dd>
						</dl>
						<dl class="os-specs os-specs-bio">
							<dt>Computer:</dt>
							<dd class="os-bio">{@html parts.html}</dd>
						</dl>
					</div>
					{#if data.pronounsRecord?.value?.sets?.length}
						<Pronouns {data} />
					{/if}
				{:else}
					<table class="os-status">
						<tbody>
							<tr><th>Local time</th><td>{now} in Pécs</td></tr>
							{#if weather}<tr><th>Weather</th><td>{weather}</td></tr>{/if}
							{#if pubs?.works?.[0]}
								<tr>
									<th>Latest release</th>
									<td
										><a href={pubs.works[0].url} target="_blank" rel="noopener"
											>{pubs.works[0].title}</a
										>, {pubs.works[0].venue}</td
									>
								</tr>
							{/if}
							{#if pubs?.forthcoming}
								<tr><th>In the queue</th><td>{pubs.forthcoming} accepted, on the way</td></tr>
							{/if}
							{#if reading?.current}
								<tr>
									<th>Now reading</th>
									<td>{reading.current.title} · {reading.current.author}</td>
								</tr>
							{/if}
							<tr>
								<th>Visitor</th>
								<td>{caller.ready ? `#${caller.n}` : '…'}</td>
							</tr>
						</tbody>
					</table>
				{/if}
			</div>
		</div>
	</section>

	<section class="os-win os-progman" data-acc="3" aria-label="Program Manager">
		<div class="os-title" aria-hidden="true">
			<i class="os-ctl"></i><span>Program Manager</span><i class="os-tb os-tb-min"></i><i
				class="os-tb os-tb-max"
			></i>
		</div>
		<nav class="os-desktop" aria-label="Shortcuts">
			{#each parts.links as l (l.href)}
				<a class="os-icon" href={l.href} target="_blank" rel="noopener">
					<img src={iconUrl(shortcutIcon(l.href), 2)} alt="" width="32" height="32" />
					<span>{l.text}</span>
				</a>
			{/each}
			<button type="button" class="os-icon" onclick={() => (ui.colors = true)}>
				<img src={iconUrl('palette', 2)} alt="" width="32" height="32" />
				<span>Control Panel</span>
			</button>
			<button
				type="button"
				class="os-icon"
				onclick={() => {
					binOpen = true;
					award('secret:bin', 'You opened the Recycle Bin.');
				}}
			>
				<img src={iconUrl('bin', 2)} alt="" width="32" height="32" />
				<span>Recycle Bin</span>
			</button>
		</nav>
	</section>

	{#if binOpen}
		<div class="os-win os-note" data-acc="4" role="dialog" aria-label="Recycle Bin">
			<div class="os-title is-dlg">
				<button type="button" class="os-ctl" aria-label="Close" onclick={() => (binOpen = false)}
				></button>
				<span>Recycle Bin</span>
				<i class="os-gap" aria-hidden="true"></i>
			</div>
			<div class="os-note-in">
				<p>The Recycle Bin is empty.</p>
				<p class="os-dim">Every rejected draft gets recycled into the next story.</p>
				<button type="button" class="gk-btn" onclick={() => (binOpen = false)}>OK</button>
			</div>
		</div>
	{/if}
</div>
