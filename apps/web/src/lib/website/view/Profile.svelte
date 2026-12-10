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

	let {
		data
	}: {
		data: WebsiteData;
	} = $props();

	const renderer = new marked.Renderer();
	renderer.link = ({ href, title, text }) =>
		`<a target="_blank" href="${href}" title="${title ?? ''}">${text}</a>`;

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

	// a polaroid felirata a pécsi napszakhoz igazodik (SSR-ben „Tonight”, a böngészőben pontosítva)
	let when = $state('Tonight');
	onMount(() => {
		const h = Number(
			new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Europe/Budapest',
				hour: '2-digit',
				hourCycle: 'h23'
			}).format(new Date())
		);
		when =
			h >= 5 && h < 12
				? 'This morning'
				: h < 17 && h >= 12
					? 'This afternoon'
					: h >= 17 && h < 21
						? 'This evening'
						: 'Tonight';
	});
</script>

<!-- SELF-HOST: a profil az adamporkolab.com „hero-console”-ja (GK1-panel, polaroid, pixelcím) -->
<div class="mx-auto max-w-lg px-3 pt-14 @5xl/wrapper:max-w-4xl @5xl/wrapper:px-12">
	<section class="ap-hero">
		<a
			href={profileUrl}
			class="ap-polaroid"
			use:qrOverlay={{
				context: {
					title: getName(data) + "'s links"
				}
			}}
		>
			<span class="ap-polaroid-cap">Pécs, Hungary. {when}.</span>
			<img
				src={getImage(data.publication, data.did, 'icon') || data.profile.avatar}
				alt={getName(data)}
				width="150"
				height="150"
			/>
		</a>

		<div>
			<h1 class="ap-name">{getName(data)}</h1>

			{#if data.pronounsRecord?.value?.sets?.length}
				<Pronouns {data} />
			{/if}

			<div class="ap-desc">
				{@html sanitize(
					marked.parse(getDescription(data), {
						renderer
					}) as string,
					{ ADD_ATTR: ['target'] }
				)}
			</div>
		</div>
	</section>
</div>
