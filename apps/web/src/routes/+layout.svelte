<script lang="ts">
	import '../app.css';

	import { Tooltip } from 'bits-ui';
	import { ThemeToggle, Toaster, toast } from '@foxui/core';
	import YoutubeVideoPlayer, { videoPlayer } from '$lib/components/YoutubeVideoPlayer.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { AtprotoLoginModal } from '@foxui/social';
	import { login, signup } from '$lib/atproto';
	import type { ActorIdentifier } from '@atcute/lexicons';
	import LoginModal from '$lib/atproto/LoginModal.svelte';

	let { children, data } = $props();
	let showThemeToggle = $derived(
		!/(?:\/card\/[^/]+|\/embed\/type\/[^/]+)$/.test(page.url.pathname)
	);

	const errorMessages: Record<string, (params: URLSearchParams) => string> = {
		handle_not_found: (p) => `Handle ${p.get('handle') ?? ''} not found!`
	};
</script>

<Tooltip.Provider delayDuration={300}>
	{@render children()}
</Tooltip.Provider>

{#if showThemeToggle}
	<!-- SELF-HOST: a linkoldal (Ház) mindig éjszakai, a szerkesztő világos; a kapcsoló rejtve (haz.css) -->
	<ThemeToggle defaultMode="light" class="ap-theme-toggle" />
{/if}

<Toaster />

{#if videoPlayer.id}
	<YoutubeVideoPlayer />
{/if}

<LoginModal />
