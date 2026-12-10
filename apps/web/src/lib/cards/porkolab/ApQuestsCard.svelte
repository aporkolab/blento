<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): „Quest log” — az elfogadott, még meg nem jelent írások
	// (forthcoming) élő listája az adamporkolab.com-ról. Csak ami ott már nyilvános (a feed a
	// [reveal_after] embargókat tiszteletben tartva rendereli a tartalmat).
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { PorkolabFeed } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { spriteUrl } from './gk/sprites';

	let { item, isEditing }: ContentComponentProps = $props();

	type Slice = { items: PorkolabFeed['forthcoming']; total: number };
	const data = getAdditionalUserData();
	let slice = $state<Slice | undefined>(data['apQuests'] as Slice | undefined);

	onMount(() => {
		if (!slice)
			getPorkolabFeed().then((f) => {
				if (f) slice = { items: f.forthcoming, total: f.stats.forthcoming };
			});
	});

	let items = $derived((slice?.items ?? []).slice(0, Number(item.cardData.count ?? 8)));
	const clock = spriteUrl('clock', 2);
</script>

{#if items.length}
	<div class="flex h-full w-full flex-col p-3">
		<div class="flex items-center gap-3 px-1 pt-1 pb-2">
			<img src={clock} alt="" width="32" height="32" class="[image-rendering:pixelated]" />
			<div class="min-w-0">
				<div class="gk-head">Quest log</div>
				<div class="gk-vt gk-dim">
					{slice?.total ?? items.length} accepted · on the way to print
				</div>
			</div>
		</div>
		<ul class="gk-well m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
			{#each items as w (w.url)}
				<li class="border-b border-[var(--gk-lo)]">
					{#if isEditing}
						<div class="flex gap-2 px-3 py-2">
							<span class="gk-vt gk-red shrink-0">[ ]</span>
							<span class="min-w-0">
								<span class="block truncate text-[16px] text-[var(--gk-ink)]">{w.title}</span>
								<span class="gk-vt gk-dim block truncate">{w.venue}</span>
							</span>
						</div>
					{:else}
						<a
							href={w.url}
							target="_blank"
							rel="noopener"
							class="group/q flex gap-2 px-3 py-2 hover:bg-[var(--gk-panel)]"
						>
							<span class="gk-vt gk-red shrink-0">[ ]</span>
							<span class="min-w-0">
								<span
									class="block truncate text-[16px] text-[var(--gk-ink)] group-hover/q:text-[var(--gk-red)]"
									>{w.title}</span
								>
								<span class="gk-vt gk-dim block truncate"
									>{w.venue} · {w.type === 'poem' ? 'poem' : 'story'}{w.lang
										? ' · ' + w.lang
										: ''}</span
								>
							</span>
						</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}
