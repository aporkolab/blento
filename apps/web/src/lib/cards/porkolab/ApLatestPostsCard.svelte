<script lang="ts">
	// SELF-HOST (links.adamporkolab.com): friss „aktaszámok” a lemondrilla.com blogról, ugyanúgy, mint
	// a főoldal „From the blog” paneljén (CASE: előtag, CLASSIFIED pecsét, dátumfül).
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { BlogPost } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { spriteUrl } from './gk/sprites';

	let { item, isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	type Slice = { posts: BlogPost[]; home: string };
	let slice = $state<Slice | undefined>(data['apLatestPosts'] as Slice | undefined);

	onMount(() => {
		if (!slice)
			getPorkolabFeed().then((f) => {
				if (f) slice = { posts: f.lemondrilla.posts, home: f.lemondrilla.home };
			});
	});

	let posts = $derived((slice?.posts ?? []).slice(0, Number(item.cardData.count ?? 4)));
	let lead = $derived(posts[0]);
	let rest = $derived(posts.slice(1));
	const dot = (iso: string) => iso.slice(0, 10).replaceAll('-', '.');
	const news = spriteUrl('news', 2);
</script>

{#snippet leadBody(p: BlogPost)}
	{#if p.image}
		<div class="gk-well relative p-[4px]">
			<img src={p.image} alt="" class="aspect-[16/8] w-full object-cover" />
			<span class="gk-stamp absolute right-3 bottom-3 bg-black/70">Classified</span>
		</div>
	{/if}
	<div class="relative mt-2">
		<span class="gk-vt gk-well inline-block px-2 pt-[3px] pb-[1px] text-[var(--gk-ink)]"
			>{dot(p.date)}</span
		>
		<div class="mt-2 line-clamp-2 text-[16px] leading-snug text-[var(--gk-ink)]">
			<span class="gk-red">CASE:</span>
			{p.title}
		</div>
		{#if p.excerpt}
			<p class="gk-dim mt-1 line-clamp-2 text-[16px] leading-snug">{p.excerpt}</p>
		{/if}
	</div>
{/snippet}

{#if lead}
	<div class="flex h-full w-full flex-col p-3">
		<div class="flex items-center justify-between gap-2 px-1 pb-2">
			<div class="flex items-center gap-2">
				<img src={news} alt="" width="32" height="32" class="[image-rendering:pixelated]" />
				<span class="gk-head">Case files</span>
			</div>
			{#if !isEditing && slice?.home}
				<a class="gk-btn relative z-50" href={slice.home} target="_blank" rel="noopener"
					>Lemondrilla</a
				>
			{/if}
		</div>

		{#if isEditing}
			<div class="block">{@render leadBody(lead)}</div>
		{:else}
			<a href={lead.url} target="_blank" rel="noopener" class="group/lead block"
				>{@render leadBody(lead)}</a
			>
		{/if}

		<ul class="mt-3 flex min-h-0 flex-1 list-none flex-col gap-1 overflow-hidden p-0">
			{#each rest as p (p.url)}
				<li>
					{#if isEditing}
						<div class="gk-well flex gap-2 px-2 py-[6px] text-[16px]">
							<span class="gk-vt gk-red shrink-0">{p.date.slice(5, 10).replace('-', '.')}</span>
							<span class="truncate text-[var(--gk-ink)]">{p.title}</span>
						</div>
					{:else}
						<a
							href={p.url}
							target="_blank"
							rel="noopener"
							class="gk-well flex gap-2 px-2 py-[6px] text-[16px] hover:text-[var(--gk-red)]"
						>
							<span class="gk-vt gk-red shrink-0">{p.date.slice(5, 10).replace('-', '.')}</span>
							<span class="truncate text-[var(--gk-ink)]">{p.title}</span>
						</a>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
{/if}
