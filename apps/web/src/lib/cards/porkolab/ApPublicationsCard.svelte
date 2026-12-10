<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): a legutóbbi megjelenések GK1-képkockákban (VGA-ditherelt
	// borítók, Sierra-tábla alattuk). Magától lapoz; ráhúzáskor/fókuszkor megáll; húzással is lapozható.
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { PubWork } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { isFresh, dayMonth, prefersReducedMotion } from './util';

	let { item, isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	type Slice = { works: PubWork[]; total: number; forthcoming: number };
	let slice = $state<Slice | undefined>(data['apPublications'] as Slice | undefined);

	let works = $derived((slice?.works ?? []).slice(0, Number(item.cardData.count ?? 8)));
	let i = $state(0);
	let paused = $state(false);
	let auto = $state(true);
	let cur = $derived(works[i % Math.max(1, works.length)]);
	let touchX = 0;
	const SLIDE_MS = 6500;

	onMount(() => {
		auto = !prefersReducedMotion();
		if (!slice) {
			getPorkolabFeed().then((f) => {
				if (f)
					slice = {
						works: f.published,
						total: f.stats.storiesPublished + f.stats.poemsPublished,
						forthcoming: f.stats.forthcoming
					};
			});
		}
		const t = setInterval(() => {
			if (auto && !paused && document.visibilityState === 'visible') go(1);
		}, SLIDE_MS);
		return () => clearInterval(t);
	});

	function go(d: number) {
		if (!works.length) return;
		i = (i + d + works.length) % works.length;
	}
</script>

{#if cur}
	<div
		class="ap-pub relative flex h-full w-full flex-col"
		role="region"
		aria-roledescription="carousel"
		aria-label="Recent publications"
		onmouseenter={() => (paused = true)}
		onmouseleave={() => (paused = false)}
		onfocusin={() => (paused = true)}
		onfocusout={() => (paused = false)}
		ontouchstart={(e) => (touchX = e.touches[0].clientX)}
		ontouchend={(e) => {
			const dx = e.changedTouches[0].clientX - touchX;
			if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
		}}
	>
		<!-- a képkocka: süllyesztett „kút” a panelben, benne a borítók -->
		<div class="gk-well relative m-3 mb-0 min-h-0 flex-1 overflow-hidden p-[5px]">
			<div class="relative size-full overflow-hidden bg-black">
				{#each works as w, idx (w.id)}
					<div class="ap-slide absolute inset-0" class:is-on={idx === i} aria-hidden={idx !== i}>
						{#if w.cover}
							<img src={w.cover} alt={w.coverAlt || ''} class="size-full object-cover" />
						{:else}
							<div class="flex size-full items-center justify-center p-6">
								<span class="gk-title text-center">{w.title}</span>
							</div>
						{/if}
					</div>
				{/each}
				{#if isFresh(cur.date)}
					<span class="gk-stamp absolute top-3 right-3 z-10 bg-black/70">New</span>
				{/if}
				<span class="gk-vt absolute top-2 left-2 z-10 bg-black/75 px-2 pt-[2px] text-[#eaeaea]"
					>{String(i + 1).padStart(2, '0')}/{String(works.length).padStart(2, '0')}</span
				>
			</div>
		</div>

		<!-- Sierra-tábla: hol, mi, mikor -->
		<div class="px-4 pt-3 pb-3">
			<div class="gk-vt gk-red truncate">{cur.venue}</div>
			<div class="mt-1 line-clamp-2 text-[24px] leading-[1.05] text-[var(--gk-ink)] uppercase">
				{cur.title}
			</div>
			<div class="gk-vt gk-dim mt-1 flex flex-wrap items-center gap-x-3">
				<span>{dayMonth(cur.date)}</span>
				<span>{cur.type === 'poem' ? 'Poem' : 'Short story'}</span>
				{#if cur.lang}<span>{cur.lang === 'HU' ? 'Hungarian' : 'English'}</span>{/if}
			</div>
			<div class="mt-3 flex items-center gap-2">
				<button
					type="button"
					class="gk-btn relative z-50"
					aria-label="Previous"
					onclick={() => go(-1)}>&lt;</button
				>
				<button type="button" class="gk-btn relative z-50" aria-label="Next" onclick={() => go(1)}
					>&gt;</button
				>
				<div class="ml-1 flex flex-1 gap-[3px]" aria-hidden="true">
					{#each works as _, idx (idx)}
						<span class="h-[6px] flex-1 {idx <= i ? 'bg-[var(--gk-blood)]' : 'bg-[var(--gk-lo)]'}"
						></span>
					{/each}
				</div>
			</div>
			{#if slice}
				<div class="gk-vt gk-dim mt-2">
					{slice.total} published · {slice.forthcoming} forthcoming
				</div>
			{/if}
		</div>

		{#if !isEditing}
			<a
				href={cur.url}
				target="_blank"
				rel="noopener"
				class="absolute inset-0 z-40"
				aria-label="Read {cur.title} on adamporkolab.com"
			></a>
		{/if}
	</div>
{:else}
	<div class="gk-vt gk-dim flex h-full items-center justify-center p-4">
		The publications ledger is loading…
	</div>
{/if}

<style>
	.ap-slide {
		opacity: 0;
		transition: opacity 0.45s steps(4);
	}
	.ap-slide.is-on {
		opacity: 1;
	}
	@media (prefers-reduced-motion: reduce) {
		.ap-slide {
			transition: none;
		}
	}
</style>
