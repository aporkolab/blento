<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): a „főkönyv” — élő számok Sierra-pontszámtábla módra.
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { Stats } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { countUp } from './util';

	let { isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	type Slice = { stats: Stats; read: number; total: number };
	let s = $state<Slice | undefined>(data['apStats'] as Slice | undefined);

	onMount(() => {
		if (!s)
			getPorkolabFeed().then((f) => {
				if (f) s = { stats: f.stats, read: f.reading?.read ?? 0, total: f.reading?.total ?? 0 };
			});
	});

	let tiles = $derived(
		s
			? [
					{
						n: s.stats.storiesPublished + s.stats.poemsPublished,
						label: 'Published',
						sub: `${s.stats.storiesPublished} stories · ${s.stats.poemsPublished} poems`,
						href: 'https://adamporkolab.com/en/stories/'
					},
					{
						n: s.stats.forthcoming,
						label: 'Forthcoming',
						sub: 'accepted, on the way',
						href: 'https://adamporkolab.com/en/stories/'
					},
					{
						n: s.stats.recognitions,
						label: 'Honours',
						sub: `${s.stats.wins} wins`,
						href: 'https://adamporkolab.com/en/other-writings-contest-submissions/'
					},
					{
						n: s.stats.venues,
						label: 'Venues',
						sub: 'magazines & anthologies',
						href: 'https://adamporkolab.com/en/stories/'
					}
				]
			: []
	);
</script>

{#snippet tile(t: (typeof tiles)[number])}
	<span class="gk-title leading-none" use:countUp={t.n}>{t.n}</span>
	<span
		class="mt-1 text-[16px] leading-none text-[var(--gk-ink)] uppercase group-hover/tile:text-[var(--gk-red)]"
		>{t.label}</span
	>
	<span class="gk-vt gk-dim line-clamp-2 text-[16px]! leading-tight!">{t.sub}</span>
{/snippet}

{#if s}
	<div class="grid h-full w-full grid-cols-2 gap-2 p-3 @xl/card:grid-cols-4">
		{#each tiles as t (t.label)}
			{#if isEditing}
				<div class="gk-well flex min-w-0 flex-col justify-center px-3 py-2">{@render tile(t)}</div>
			{:else}
				<a
					href={t.href}
					target="_blank"
					rel="noopener"
					class="gk-well group/tile flex min-w-0 flex-col justify-center px-3 py-2"
					>{@render tile(t)}</a
				>
			{/if}
		{/each}
	</div>
{/if}
