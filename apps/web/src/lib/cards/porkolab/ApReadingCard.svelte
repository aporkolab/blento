<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): az olvasási terv (The Essentials, lemondrilla.com/shelf/)
	// élő állása, GK1-leltártárgyként: mi van most a tarisznyában, és hol tart az út.
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { Reading } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { spriteUrl } from './gk/sprites';

	let { isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	let r = $state<Reading | null | undefined>(data['apReading'] as Reading | null | undefined);

	onMount(() => {
		if (r === undefined) getPorkolabFeed().then((f) => (r = f?.reading ?? null));
	});

	const SEG = 30;
	let readSeg = $derived(r ? Math.round((r.read / r.total) * SEG) : 0);
	let abSeg = $derived(
		r ? Math.max(r.abandoned ? 1 : 0, Math.round((r.abandoned / r.total) * SEG)) : 0
	);
	const book = spriteUrl('book', 2);
</script>

{#if r?.current}
	<div class="relative flex h-full w-full flex-col justify-between gap-2 p-4">
		<div class="flex items-start gap-3">
			<img src={book} alt="" width="32" height="32" class="shrink-0 [image-rendering:pixelated]" />
			<div class="min-w-0">
				<div class="gk-head">In the satchel</div>
				<div class="gk-vt gk-dim">
					Book {r.current.n ?? r.read + r.abandoned + 1} of {r.total} · The Essentials
				</div>
			</div>
		</div>

		<div class="min-w-0">
			<div class="line-clamp-2 text-[24px] leading-[1.05] text-[var(--gk-ink)] uppercase">
				{r.current.title}
			</div>
			<div class="gk-vt gk-red truncate">
				{r.current.author}{r.current.year ? ` · ${r.current.year}` : ''}
			</div>
		</div>

		<div>
			<div class="gk-well flex gap-[2px] p-[4px]" aria-hidden="true">
				{#each Array(SEG) as _, k (k)}
					<span
						class="h-[10px] flex-1 {k < readSeg
							? 'bg-[var(--gk-blood)]'
							: k < readSeg + abSeg
								? 'ap-hatch'
								: 'bg-[var(--gk-lo)]'}"
					></span>
				{/each}
			</div>
			<div class="gk-vt gk-dim mt-1 flex justify-between gap-2">
				<span><span class="text-[var(--gk-ink)]">{r.read}</span>/{r.total} read</span>
				<span>{r.abandoned} abandoned · {r.togo} to go</span>
			</div>
			{#if r.next}
				<div class="gk-vt gk-dim mt-1 truncate">
					Next: <span class="text-[var(--gk-ink)]">{r.next.title}</span> · {r.next.author}
				</div>
			{/if}
		</div>

		{#if !isEditing}
			<a
				href={r.shelfUrl}
				target="_blank"
				rel="noopener"
				class="absolute inset-0 z-40"
				aria-label="The Essentials reading plan on lemondrilla.com"
			></a>
		{/if}
	</div>
{:else}
	<div class="gk-vt gk-dim flex h-full items-center justify-center p-4">The satchel is empty.</div>
{/if}

<style>
	.ap-hatch {
		background: repeating-linear-gradient(90deg, var(--gk-hi) 0 2px, var(--gk-lo) 2px 4px);
	}
</style>
