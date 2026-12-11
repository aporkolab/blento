<script lang="ts">
	import { getImage } from '$lib/helpers/images';
	import { getStyleTokens } from '$lib/helpers/website';
	import { innerWidth } from 'svelte/reactivity/window';
	import { setDidContext, setHandleContext, setIsMobile } from '../data/context';
	import type { WebsiteData } from '$lib/types';
	import ContextProvider from './ContextProvider.svelte';
	import Head from './Head.svelte';
	import Haz from './haz/Haz.svelte';
	import { houseMeta, langOf } from './haz/content';
	import type { Did, Handle } from '@atcute/lexicons';
	import { user } from '$lib/atproto';
	import { env } from '$env/dynamic/public';
	import { page } from '$app/state';

	let { data }: { data: WebsiteData } = $props();

	// Check if floating edit button will be visible (to hide MadeWithBlento)
	const isOwnPage = $derived(user.isLoggedIn && user.profile?.did === data.did);
	const isBlento = $derived(!env.PUBLIC_IS_SELFHOSTED && data.handle === 'blento.app');
	const isEditPage = $derived(page.url.pathname.endsWith('/edit'));
	const showLoginOnEditPage = $derived(isEditPage && !user.isLoggedIn);
	const showFloatingButton = $derived(
		(isOwnPage && !isEditPage) ||
			showLoginOnEditPage ||
			(isBlento && !user.isLoggedIn) ||
			(isBlento && user.isLoggedIn && user.profile?.handle !== data.handle)
	);

	let isMobile = $derived((innerWidth.current ?? 1000) < 1024);
	setIsMobile(() => isMobile);

	// svelte-ignore state_referenced_locally
	setDidContext(data.did as Did);
	// svelte-ignore state_referenced_locally
	setHandleContext(data.handle as Handle);

	const ogImageUrl = $derived.by(() => {
		const v = data.updatedAt ? `?v=${data.updatedAt}` : '';
		return `${env.PUBLIC_DOMAIN}/${data.did}/og-new.png${v}`;
	});

	// SELF-HOST: angol az alap, ?lang=hu a magyar (a zászlók a házban váltanak)
	const meta = $derived(houseMeta(data, langOf(page.url)));
</script>

<Head
	favicon={getImage(data.publication, data.did, 'icon') || data.profile.avatar}
	title={meta.title}
	image={ogImageUrl}
	description={meta.description}
	accentColor={data.publication?.preferences?.accentColor}
	baseColor={data.publication?.preferences?.baseColor}
	tokens={getStyleTokens(data)}
/>

<ContextProvider {data}>
	<!-- SELF-HOST (links.adamporkolab.com, 2026-12-11): a csempés rács helyett egyetlen jelenet, egy
	     pécsi bérház éjjel (lib/website/view/haz). A szerkesztő (/edit) a régi marad. -->
	<Haz {data} />
</ContextProvider>
