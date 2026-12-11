<script lang="ts">
	// SELF-HOST (links.adamporkolab.com, PKD-OS kör 2026-12-10): a GitHub-kártya helyett „File Manager”:
	// a legutóbb frissített repók mappaként (szándékosan NEM .ZIP: ne tűnjön letöltésnek), mellette 52 hetes VU-mérő
	// és nyelvi arány. Adat: porkolab.json → github (a feed 20 percenként frissíti).
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { GithubNow } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { iconUrl } from './os/icons';

	let { isEditing }: ContentComponentProps = $props();
	const data = getAdditionalUserData();
	let g = $state<GithubNow | null | undefined>(data['apGithub'] as GithubNow | null | undefined);

	const LANG: Record<string, string> = {
		TypeScript: 'TS',
		JavaScript: 'JS',
		Python: 'PY',
		Java: 'JAVA',
		HTML: 'HTML',
		SCSS: 'SCSS',
		CSS: 'CSS',
		Svelte: 'SVLT',
		Shell: 'SH',
		PHP: 'PHP',
		Go: 'GO',
		Rust: 'RS',
		Kotlin: 'KT'
	};
	const lang = (l: string | null) => (l ? (LANG[l] ?? l.slice(0, 4).toUpperCase()) : '----');

	/** 8 betűs DOS-könyvtárnév: „Miserere-Mei” → MISERERE */
	function dosName(n: string) {
		const base = n
			.normalize('NFD')
			.replace(/\p{M}/gu, '')
			.replace(/[^A-Za-z0-9]+/g, '')
			.toUpperCase()
			.slice(0, 8);
		return base || 'REPO';
	}

	// a második paraméter csak azért kell, hogy a felirat percenként újraszámolódjon
	function ago(iso: string, _tick = 0) {
		const s = (Date.now() - Date.parse(iso)) / 1000;
		if (!isFinite(s)) return '';
		if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
		if (s < 86400) return `${Math.round(s / 3600)}h ago`;
		if (s < 86400 * 60) return `${Math.round(s / 86400)}d ago`;
		return `${Math.round(s / 86400 / 30)}mo ago`;
	}
	let tick = $state(0); // a „ago” feliratok percenként frissülnek

	// 52 hét: heti összeg, 8 fokozatra osztva (mint egy VU-mérő)
	const weeks = $derived.by(() => {
		const days = g?.calendar?.days ?? [];
		const out: number[] = [];
		for (let i = 0; i < days.length; i += 7) {
			out.push(days.slice(i, i + 7).reduce((a, d) => a + (d[1] ?? 0), 0));
		}
		return out.slice(-52);
	});
	const peak = $derived(Math.max(1, ...weeks));
	const LEVELS = 8;
	const level = (n: number) => (n <= 0 ? 0 : Math.max(1, Math.round((n / peak) * LEVELS)));
	const langTotal = $derived((g?.langs ?? []).reduce((a, l) => a + l[1], 0) || 1);

	let meter: HTMLDivElement | undefined = $state();
	let live = $state(false);

	onMount(() => {
		if (g === undefined)
			getPorkolabFeed().then((x) => {
				g = x?.github ?? null;
			});
		const ti = setInterval(() => tick++, 60_000);
		const io = new IntersectionObserver((es) => {
			if (es.some((e) => e.isIntersecting)) {
				live = true;
				io.disconnect();
			}
		});
		if (meter) io.observe(meter);
		return () => {
			clearInterval(ti);
			io.disconnect();
		};
	});
</script>

<div class="os-gh">
	<div class="os-addr">
		<span>Address</span>
		<span class="os-field"
			><img src={iconUrl('folder')} alt="" width="16" height="16" />C:\CODE</span
		>
	</div>

	{#if g}
		<div class="os-gh-body">
			<div class="os-files" role="table" aria-label="Recently updated repositories">
				<div class="os-files-head" role="row">
					<span role="columnheader">Name</span>
					<span role="columnheader">Type</span>
					<span role="columnheader">Modified</span>
					<span role="columnheader">Description</span>
				</div>
				{#each g.recent as r (r.name)}
					<a
						class="os-file"
						role="row"
						href={isEditing ? undefined : r.url}
						target="_blank"
						rel="noopener"
						title={r.name}
					>
						<span role="cell" class="os-file-name"
							><img src={iconUrl('folder')} alt="" width="16" height="16" />{dosName(r.name)}</span
						>
						<span role="cell" class="gk-dim">{lang(r.lang)}</span>
						<span role="cell" class="gk-dim">{ago(r.at, tick)}</span>
						<span role="cell" class="os-file-desc">{r.desc || r.name}</span>
					</a>
				{/each}
			</div>

			<div class="os-gh-side">
				<div class="os-vu-head">
					<span>Commits, last 52 weeks</span>
					<b>{g.calendar?.total ?? '--'}</b>
				</div>
				<div
					class={['os-vu', live && 'is-live']}
					bind:this={meter}
					role="img"
					aria-label="{g.calendar?.total ?? 0} contributions in the last year, by week"
				>
					{#each weeks as n, i (i)}
						{@const lv = level(n)}
						<span style:--d="{i * 18}ms" title="{n} contributions">
							{#each Array(LEVELS) as _, k (k)}
								<i class={[k < lv && 'on', k === lv - 1 && n === peak && 'peak']}></i>
							{/each}
						</span>
					{/each}
				</div>
				<div class="os-langs" aria-label="Languages">
					{#each g.langs.slice(0, 4) as [l, n] (l)}
						<div class="os-lang">
							<span>{lang(l)}</span>
							<span class="os-lang-bar"><i style:width="{(n / langTotal) * 100}%"></i></span>
							<span class="gk-dim">{n}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
		<div class="os-statusbar">
			<span>{g.repos} object(s)</span>
			{#if g.calendar?.commits}<span>{g.calendar.commits} commits · {g.calendar.prs ?? 0} PRs</span
				>{/if}
			<a href={isEditing ? undefined : g.url} target="_blank" rel="noopener">Open on GitHub</a>
		</div>
	{:else}
		<p class="gk-vt gk-dim p-4">Drive C: not ready. Probably rebasing.</p>
	{/if}
</div>
