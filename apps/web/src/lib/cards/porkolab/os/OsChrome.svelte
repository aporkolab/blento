<script lang="ts">
	// SELF-HOST (links.adamporkolab.com, PKD-OS kör 2026-12-10): a linkoldal SAJÁT retró rétege.
	// A főoldal (adamporkolab.com) Sierra-kalandjáték; ez egy 90-es évekbeli asztali operációs rendszer:
	//  - lent tálca: Start-menü, a szakaszok mint futó programcsoportok (görgetéskövetéssel), tálca-óra
	//  - Start-menü: parancsikonok, Run… (a Command.com ablak), képernyővédő, VGA/HD, téma, Shut Down…
	//  - képernyővédő tétlenségnél (csillagmező), leállító képernyő, újraindításkor BIOS-indulás
	//  - Konami-kód: Guru Meditation; homokóra-kurzor link megnyitásakor; ditherelt képek (pixel.ts)
	//  - 2. kör: 3.1-es ablakok, retró színsémák (Control Panel → Color), sémánként saját asztal
	//    (szintipop-naplemente rácspadlóval, EGA-minta, Memphis, foszfor…), CRT-pásztázás
	// A főoldal menüjét, státuszsorát és látképét szándékosan NEM másoljuk ide.
	import { onMount, tick, untrack } from 'svelte';
	import type { WebsiteData } from '$lib/types';
	import { getDescription } from '$lib/helpers/website';
	import { ditherImg, undither } from '../gk/pixel';
	import { award, vga, loadVga, setVga } from '../gk/state.svelte';
	import { caller, dialIn } from './caller.svelte';
	import { iconUrl } from './icons';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { PecsNow } from '../types';
	import Screensaver from './Screensaver.svelte';
	import {
		SCHEMES,
		RANDOM,
		scheme,
		ui,
		loadScheme,
		showScheme,
		saveScheme,
		randomScheme
	} from './scheme.svelte';

	let { data }: { data: WebsiteData } = $props();

	const extra = getAdditionalUserData();
	const pecs = $derived((extra?.['apLocation'] as { pecs?: PecsNow | null } | undefined)?.pecs);

	const DITHER = '.card img, .os-screen img';

	// parancsikonok a leírás linklistájából (ugyanaz, mint az asztalon)
	const shortcuts = $derived.by(() => {
		const out: { text: string; href: string }[] = [];
		for (const line of (getDescription(data) || '').split('\n')) {
			const m = line.match(/^\s*[-*]\s*\[([^\]]+)\]\((https?:[^)\s]+)\)\s*$/);
			if (m) out.push({ text: m[1], href: m[2] });
		}
		return out;
	});

	// ---- szakaszok = futó programcsoportok a tálcán ----
	let groups = $state<{ id: string; label: string }[]>([]);
	let current = $state('');
	function readGroups() {
		const els = [
			...document.querySelectorAll<HTMLElement>('.card[data-card-type="section"]')
		].filter((el) => el.offsetParent !== null);
		els.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
		groups = els.map((el) => ({ id: el.id, label: (el.textContent || '').trim() }));
	}
	function jump(id: string) {
		const el = document.getElementById(id);
		if (!el) return;
		const y = el.getBoundingClientRect().top + scrollY - 12;
		scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
		startOpen = false;
	}
	function spy() {
		let cur = '';
		for (const g of groups) {
			const el = document.getElementById(g.id);
			if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = g.id;
		}
		current = cur;
	}

	// ---- Start-menü ----
	let startOpen = $state(false);
	let startBtn: HTMLButtonElement | undefined = $state();
	let menu: HTMLDivElement | undefined = $state();
	async function toggleStart() {
		startOpen = !startOpen;
		if (startOpen) {
			await tick();
			menu?.querySelector<HTMLElement>('a, button')?.focus();
		}
	}
	function menuKey(e: KeyboardEvent) {
		const items = [...(menu?.querySelectorAll<HTMLElement>('a, button') ?? [])];
		const i = items.indexOf(document.activeElement as HTMLElement);
		if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
			items[n]?.focus();
		} else if (e.key === 'Escape') {
			startOpen = false;
			startBtn?.focus();
		}
	}
	function run() {
		startOpen = false;
		const card = document.querySelector<HTMLElement>('.card[data-card-type="apParser"]');
		if (!card) return;
		card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
		setTimeout(
			() => card.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true }),
			450
		);
	}

	// ---- színsémák (Control Panel → Color) ----
	let schemeAtOpen = '';
	// RANDOM vagy egy séma azonosítója; csak az OK menti el
	let pick = $state(RANDOM);
	// a „Random” sor mintája: egy-egy szín több sémából
	const RANDOM_SW = ['#ff2a6d', '#0000aa', '#ffc75f', '#33ff66', '#ffb000', '#05d9e8'];
	let colorsDlg: HTMLDivElement | undefined = $state();
	async function openColors() {
		startOpen = false;
		ui.colors = true;
	}
	$effect(() => {
		if (!ui.colors) return;
		// csak a megnyitáskori séma kell (a Cancel ide tér vissza), a későbbi váltás ne írja felül
		untrack(() => {
			schemeAtOpen = scheme.id;
			pick = scheme.fixed ? scheme.id : RANDOM;
		});
		tick().then(() =>
			colorsDlg?.querySelector<HTMLInputElement>('input:checked')?.focus({ preventScroll: true })
		);
	});
	function pickScheme(id: string) {
		pick = id;
		// a Random rögtön mutat is egy másikat, hogy látsszon, mit csinál
		showScheme(id === RANDOM ? randomScheme() : id);
	}
	function closeColors(revert = false) {
		if (!revert) saveScheme(pick);
		else if (schemeAtOpen && schemeAtOpen !== scheme.id) showScheme(schemeAtOpen);
		ui.colors = false;
	}

	// ---- CRT-pásztázás ----
	let crtOn = $state(true);
	function setCrt(on: boolean) {
		crtOn = on;
		try {
			localStorage.setItem('ap_crt', on ? '1' : '0');
		} catch {
			/* nincs tároló */
		}
	}

	// ---- képek ----
	function scanImages() {
		if (!vga.on) return;
		document.querySelectorAll<HTMLImageElement>(DITHER).forEach((img) => {
			if (!img.dataset.gk && !img.closest('[data-card-type="latestPost"]')) ditherImg(img);
		});
	}
	function toggleVga() {
		setVga(!vga.on);
		if (vga.on) scanImages();
		else undither();
	}

	// ---- leállítás / újraindítás / képernyővédő / Guru ----
	let shutdownAsk = $state(false);
	let shutChoice = $state<'off' | 'restart'>('off');
	let off = $state(false);
	let booting = $state(false);
	let saver = $state(false);
	let saverOn = $state(true);
	let guru = $state(false);
	let reduce = false;
	let bootTimer: ReturnType<typeof setTimeout> | undefined;

	function boot() {
		off = false;
		booting = true;
		scrollTo({ top: 0 });
		clearTimeout(bootTimer);
		bootTimer = setTimeout(() => (booting = false), reduce ? 300 : 2600);
	}
	function confirmShutdown() {
		shutdownAsk = false;
		if (shutChoice === 'restart') boot();
		else off = true;
	}
	function setSaver(on: boolean) {
		saverOn = on;
		try {
			localStorage.setItem('ap_saver', on ? '1' : '0');
		} catch {
			/* nincs tároló */
		}
	}

	const fmtDate = (d: Date) =>
		`${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
	const updated = $derived(data.updatedAt ? fmtDate(new Date(data.updatedAt)) : '');

	let clock = $state('--:--');

	onMount(() => {
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		loadScheme();
		loadVga();
		dialIn();
		try {
			saverOn = localStorage.getItem('ap_saver') !== '0';
			crtOn = localStorage.getItem('ap_crt') !== '0';
		} catch {
			saverOn = true;
		}

		const tickClock = () => {
			clock = new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Europe/Budapest',
				hour: '2-digit',
				minute: '2-digit',
				hourCycle: 'h23'
			}).format(new Date());
		};
		tickClock();
		const ci = setInterval(tickClock, 15_000);

		readGroups();
		spy();
		const gt = setTimeout(() => (readGroups(), spy()), 700);
		let rt: ReturnType<typeof setTimeout>;
		const onResize = () => {
			clearTimeout(rt);
			rt = setTimeout(() => (readGroups(), spy()), 250);
		};
		addEventListener('resize', onResize);
		addEventListener('scroll', spy, { passive: true });

		scanImages();
		let st: ReturnType<typeof setTimeout>;
		const imo = new MutationObserver(() => {
			clearTimeout(st);
			st = setTimeout(scanImages, 250);
		});
		imo.observe(document.body, { childList: true, subtree: true });
		addEventListener('load', scanImages, { once: true });

		// homokóra: link megnyitásakor egy pillanatig „dolgozik a gép”
		const html = document.documentElement;
		let bt: ReturnType<typeof setTimeout>;
		const click = (e: MouseEvent) => {
			const a = (e.target as Element | null)?.closest?.('a[href]');
			if (a) {
				html.classList.add('os-busy');
				clearTimeout(bt);
				bt = setTimeout(() => html.classList.remove('os-busy'), 900);
			}
			// a Start-menü bezárul, ha mellé kattintanak
			if (
				startOpen &&
				!(e.target as Element).closest?.('.os-startmenu') &&
				!(e.target as Element).closest?.('.os-start')
			)
				startOpen = false;
		};
		document.addEventListener('click', click, true);

		// képernyővédő: 2 perc tétlenség után
		let idle: ReturnType<typeof setTimeout>;
		const IDLE_MS = 120_000;
		const wake = () => {
			if (saver) saver = false;
			clearTimeout(idle);
			if (!reduce) idle = setTimeout(() => saverOn && !off && (saver = true), IDLE_MS);
		};
		wake();
		const evs = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];
		evs.forEach((ev) => addEventListener(ev, wake, { passive: true, capture: true }));

		// Konami-kód → Guru Meditation
		const KONAMI = [
			'ArrowUp',
			'ArrowUp',
			'ArrowDown',
			'ArrowDown',
			'ArrowLeft',
			'ArrowRight',
			'ArrowLeft',
			'ArrowRight',
			'b',
			'a'
		];
		let kpos = 0;
		const key = (e: KeyboardEvent) => {
			const t = e.target as HTMLElement | null;
			if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
			const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
			kpos = k === KONAMI[kpos] ? kpos + 1 : k === KONAMI[0] ? 1 : 0;
			if (kpos === KONAMI.length) {
				kpos = 0;
				guru = true;
			}
			if (e.key === 'Escape') {
				startOpen = false;
				shutdownAsk = false;
				if (ui.colors) closeColors(true);
			}
		};
		document.addEventListener('keydown', key);

		return () => {
			clearInterval(ci);
			clearTimeout(gt);
			clearTimeout(idle);
			clearTimeout(bootTimer);
			removeEventListener('resize', onResize);
			removeEventListener('scroll', spy);
			imo.disconnect();
			document.removeEventListener('click', click, true);
			document.removeEventListener('keydown', key);
			evs.forEach((ev) => removeEventListener(ev, wake, true));
		};
	});
</script>

<div class="os-bg" aria-hidden="true">
	<i class="os-sun"></i>
	<div class="os-floor"><i class="os-grid"></i></div>
</div>
{#if crtOn}<div class="os-crt" aria-hidden="true"></div>{/if}

<footer class="os-foot">
	<img src={iconUrl('logo')} alt="" width="16" height="16" />
	<span>PKD-OS · Pécs, Hungary</span>
	{#if caller.ready}<span>Visitor #{String(caller.n).padStart(5, '0')}</span>{/if}
	{#if updated}<span>Last update {updated}</span>{/if}
</footer>

<div class="os-taskbar">
	<button
		bind:this={startBtn}
		type="button"
		class={['os-start', startOpen && 'is-down']}
		aria-expanded={startOpen}
		aria-controls="os-startmenu"
		onclick={toggleStart}
	>
		<img src={iconUrl('logo')} alt="" width="16" height="16" />
		<b>Start</b>
	</button>
	<div class="os-tasks" aria-label="Sections">
		{#each groups as g (g.id)}
			<button
				type="button"
				class={['os-task', current === g.id && 'is-down']}
				aria-current={current === g.id ? 'true' : undefined}
				onclick={() => jump(g.id)}
			>
				<img src={iconUrl('folder')} alt="" width="16" height="16" />
				<span>{g.label}</span>
			</button>
		{/each}
	</div>
	<div class="os-tray">
		<button type="button" class="os-tray-btn" title="Pictures: VGA dither or HD" onclick={toggleVga}
			>{vga.on ? 'VGA' : 'HD'}</button
		>
		<button
			type="button"
			class="os-tray-btn os-tray-pal"
			title="Color schemes"
			aria-label="Color schemes"
			onclick={openColors}><img src={iconUrl('palette')} alt="" width="16" height="16" /></button
		>
		{#if pecs}<span class="os-tray-w" title="Weather in Pécs">{pecs.temp}°C</span>{/if}
		<span class="os-clock" title="Local time in Pécs">{clock}</span>
	</div>
</div>

{#if startOpen}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div id="os-startmenu" class="os-startmenu" bind:this={menu} onkeydown={menuKey}>
		<div class="os-banner" aria-hidden="true"><span>PKD-<b>OS</b></span></div>
		<ul>
			{#each shortcuts as s (s.href)}
				<li>
					<a href={s.href} target="_blank" rel="noopener" onclick={() => (startOpen = false)}>
						<img
							src={iconUrl(/adamporkolab\.com/.test(s.href) ? 'folder' : 'globe', 2)}
							alt=""
							width="32"
							height="32"
						/>{s.text}</a
					>
				</li>
			{/each}
			<li class="os-sep" role="separator"></li>
			<li>
				<button type="button" onclick={run}
					><img src={iconUrl('dos', 2)} alt="" width="32" height="32" />Run…</button
				>
			</li>
			<li>
				<button type="button" onclick={openColors}
					><img src={iconUrl('palette', 2)} alt="" width="32" height="32" />Color schemes…</button
				>
			</li>
			<li>
				<button type="button" onclick={toggleVga}
					><img src={iconUrl('picture', 2)} alt="" width="32" height="32" />Pictures: {vga.on
						? 'VGA'
						: 'HD'}</button
				>
			</li>
			<li>
				<button type="button" onclick={() => setSaver(!saverOn)}
					><img src={iconUrl('computer', 2)} alt="" width="32" height="32" />Screen saver: {saverOn
						? 'on'
						: 'off'}</button
				>
			</li>
			<li>
				<button type="button" onclick={() => setCrt(!crtOn)}
					><img src={iconUrl('chart', 2)} alt="" width="32" height="32" />CRT scanlines: {crtOn
						? 'on'
						: 'off'}</button
				>
			</li>
			<li class="os-sep" role="separator"></li>
			<li>
				<button
					type="button"
					onclick={() => {
						startOpen = false;
						shutChoice = 'off';
						shutdownAsk = true;
					}}><img src={iconUrl('power', 2)} alt="" width="32" height="32" />Shut Down…</button
				>
			</li>
		</ul>
	</div>
{/if}

{#if ui.colors}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="os-modal-back" onclick={() => closeColors(true)}></div>
	<div
		class="os-win os-dialog os-colors"
		data-acc="1"
		role="dialog"
		aria-modal="true"
		aria-labelledby="os-colors-t"
		bind:this={colorsDlg}
	>
		<div class="os-title is-dlg">
			<button type="button" class="os-ctl" aria-label="Close" onclick={() => closeColors(true)}
			></button>
			<span id="os-colors-t">Color</span>
			<i class="os-gap" aria-hidden="true"></i>
		</div>
		<div class="os-colors-in">
			<fieldset>
				<legend><u>C</u>olor Schemes</legend>
				<label class={['os-scheme', 'os-scheme-rnd', pick === RANDOM && 'is-on']}>
					<input
						type="radio"
						name="os-scheme"
						value={RANDOM}
						checked={pick === RANDOM}
						onchange={() => pickScheme(RANDOM)}
					/>
					<span class="os-sw" aria-hidden="true"
						>{#each RANDOM_SW as c, i (i)}<i style:background={c}></i>{/each}</span
					>
					<span>Random <small>· new one every visit</small></span>
				</label>
				{#each SCHEMES as sc (sc.id)}
					<label class={['os-scheme', pick === sc.id && 'is-on']}>
						<input
							type="radio"
							name="os-scheme"
							value={sc.id}
							checked={pick === sc.id}
							onchange={() => pickScheme(sc.id)}
						/>
						<span class="os-sw" aria-hidden="true"
							>{#each sc.sw as c, i (i)}<i style:background={c}></i>{/each}</span
						>
						<span>{sc.name}</span>
					</label>
				{/each}
			</fieldset>
			<p class="os-dim">
				Random repaints the desktop on every load. Pick one and press OK to keep it.
			</p>
		</div>
		<div class="os-dialog-btns">
			<button type="button" class="gk-btn" onclick={() => closeColors(false)}>OK</button>
			<button type="button" class="gk-btn" onclick={() => closeColors(true)}>Cancel</button>
		</div>
	</div>
{/if}

{#if shutdownAsk}
	<div class="os-modal-back"></div>
	<div
		class="os-win os-dialog"
		data-acc="0"
		role="dialog"
		aria-modal="true"
		aria-label="Shut Down PKD-OS"
	>
		<div class="os-title is-dlg">
			<button type="button" class="os-ctl" aria-label="Close" onclick={() => (shutdownAsk = false)}
			></button>
			<span>Shut Down PKD-OS</span>
			<i class="os-gap" aria-hidden="true"></i>
		</div>
		<div class="os-dialog-in">
			<img src={iconUrl('computer', 2)} alt="" width="32" height="32" />
			<fieldset>
				<legend>Are you sure you want to:</legend>
				<label
					><input type="radio" bind:group={shutChoice} value="off" /> Shut down the computer?</label
				>
				<label
					><input type="radio" bind:group={shutChoice} value="restart" /> Restart the computer?</label
				>
			</fieldset>
		</div>
		<div class="os-dialog-btns">
			<button type="button" class="gk-btn" onclick={confirmShutdown}>Yes</button>
			<button type="button" class="gk-btn" onclick={() => (shutdownAsk = false)}>No</button>
		</div>
	</div>
{/if}

{#if off}
	<button type="button" class="os-off" onclick={boot}>
		<span>It’s now safe to turn off<br />your computer.</span>
		<small>Click anywhere to switch it back on</small>
	</button>
{/if}

{#if booting}
	<div class="os-boot" aria-hidden="true">
		<p style:--i="0">PKD BIOS v4.51 · Pécs, Hungary</p>
		<p style:--i="1">CPU: Storyteller 486DX2 @ 66 MHz</p>
		<p style:--i="2">Memory test: 16384K OK</p>
		<p style:--i="3">Detecting drives… C: MANUSCRIPTS · D: CD-ROM</p>
		<p style:--i="4">&nbsp;</p>
		<p style:--i="5" class="os-boot-big">Starting PKD-OS…</p>
	</div>
{/if}

{#if guru}
	<button
		type="button"
		class="os-guru"
		onclick={() => {
			guru = false;
			award('secret:konami', 'Guru Meditation survived.');
		}}
	>
		<span class="os-guru-box">
			<span>Software Failure. Press left mouse button to continue.</span>
			<span>Guru Meditation #00000026.0000PECS</span>
		</span>
	</button>
{/if}

{#if saver}
	<Screensaver />
{/if}
