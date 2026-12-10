<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): a „trófeás szekrény” élőben az adamporkolab.com díjoldaláról
	// (/en/other-writings-contest-submissions/, a feed 20 percenként olvassa). Lassan görgő lista,
	// ráhúzáskor megáll; mozgáscsökkentésnél sima görgethető lista.
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { Recognition } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { countUp, prefersReducedMotion } from './util';
	import { spriteUrl } from './gk/sprites';

	let { item, isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	type Slice = { items: Recognition[]; awardsUrl: string };
	let slice = $state<Slice | undefined>(data['apRecognition'] as Slice | undefined);
	let reduced = $state(false);

	let items = $derived(slice?.items ?? []);
	let wins = $derived(items.filter((r) => r.tier === 'win').length);
	let pinned = $derived((item.cardData.pinned as string[] | undefined) ?? []);
	const TIER: Record<string, string> = {
		win: 'Win',
		hm: 'Honourable mention',
		fin: 'Finalist',
		other: 'Selected'
	};

	onMount(() => {
		reduced = prefersReducedMotion();
		if (!slice)
			getPorkolabFeed().then((f) => {
				if (f) slice = { items: f.recognition, awardsUrl: f.awardsUrl };
			});
	});

	const trophy = spriteUrl('trophy', 2);
	const quill = spriteUrl('quill', 1);
</script>

{#if items.length}
	<div class="flex h-full w-full flex-col p-3">
		<div class="flex items-center gap-3 px-1 pt-1">
			<img src={trophy} alt="" width="32" height="32" class="[image-rendering:pixelated]" />
			<div class="min-w-0">
				<div class="gk-head">
					<span class="gk-red" use:countUp={wins}>{wins}</span>&nbsp;wins ·&nbsp;<span
						use:countUp={items.length}>{items.length}</span
					>&nbsp;honours
				</div>
				<div class="gk-vt gk-dim">Live from the awards page</div>
			</div>
		</div>

		{#if pinned.length}
			<div class="mt-2 flex flex-wrap gap-1 px-1">
				{#each pinned as p (p)}
					<span class="gk-vt gk-well px-2 pt-[3px] pb-[1px] text-[var(--gk-ink)]">{p}</span>
				{/each}
			</div>
		{/if}

		<div class="gk-well ap-rec-mask relative mt-3 min-h-0 flex-1 overflow-hidden">
			<div
				class={['ap-rec-track', !reduced && 'is-auto', reduced && 'h-full overflow-y-auto']}
				style:--ap-dur="{Math.max(40, items.length * 4)}s"
			>
				{#each reduced ? [0] : [0, 1] as copy (copy)}
					<ul class="m-0 list-none p-0" aria-hidden={copy === 1}>
						{#each items as r, idx (copy + '-' + idx)}
							<li class="flex gap-2 border-b border-[var(--gk-lo)] px-3 py-2">
								<img
									src={r.tier === 'win' ? spriteUrl('trophy', 1) : quill}
									alt=""
									width="16"
									height="16"
									class="mt-[3px] shrink-0 [image-rendering:pixelated]"
								/>
								<div class="min-w-0">
									<div class="gk-vt gk-red truncate">
										{r.badge.split('·')[0].trim() || TIER[r.tier]} · {r.year}
									</div>
									<div class="truncate text-[16px] leading-tight text-[var(--gk-ink)]">
										„{r.work}”
									</div>
									<div class="gk-vt gk-dim truncate text-[16px]!">{r.venue}</div>
								</div>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		</div>

		<div class="mt-2 flex justify-end">
			{#if !isEditing && slice?.awardsUrl}
				<a class="gk-btn relative z-50" href={slice.awardsUrl} target="_blank" rel="noopener"
					>Full record</a
				>
			{/if}
		</div>
	</div>
{:else}
	<div class="gk-vt gk-dim flex h-full items-center justify-center p-4">
		Polishing the trophies…
	</div>
{/if}

<style>
	.ap-rec-track.is-auto {
		animation: ap-rec-scroll var(--ap-dur, 90s) linear infinite;
	}
	.ap-rec-mask:hover .ap-rec-track.is-auto,
	.ap-rec-mask:focus-within .ap-rec-track.is-auto {
		animation-play-state: paused;
	}
	@keyframes ap-rec-scroll {
		to {
			transform: translateY(-50%);
		}
	}
</style>
