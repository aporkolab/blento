<script lang="ts">
	// SELF-HOST (links.adamporkolab.com, PKD-OS kör 2026-12-10): a maplibre-térkép helyett pixeles
	// Magyarország-térkép (Natural Earth körvonal, Duna, Tisza, Balaton) villogó Péccsel, mellette
	// élő pécsi időjárás ASCII-ábrával, napszak-csíkkal, helyi idővel és a hold fázisával.
	import { onMount } from 'svelte';
	import { getAdditionalUserData } from '$lib/website/data/context';
	import type { ContentComponentProps } from '../types';
	import type { PecsNow } from './types';
	import { getPorkolabFeed } from './feed.remote';
	import { moonPhase } from './gk/skyline.js';
	import { award } from './gk/state.svelte';

	let { isEditing }: ContentComponentProps = $props();

	const data = getAdditionalUserData();
	type Slice = { pecs: PecsNow | null };
	let f = $state<Slice | undefined>(data['apLocation'] as Slice | undefined);
	const w = $derived(f?.pecs ?? null);

	// --- térképadat (fok; Natural Earth 1:110m, egyszerűsítve) ---
	const HUN: [number, number][] = [
		[16.2, 46.85],
		[16.53, 47.5],
		[16.34, 47.71],
		[16.9, 47.71],
		[16.98, 48.12],
		[17.49, 47.87],
		[17.86, 47.76],
		[18.7, 47.88],
		[18.78, 48.08],
		[19.17, 48.11],
		[19.66, 48.27],
		[19.77, 48.2],
		[20.24, 48.33],
		[20.47, 48.56],
		[20.8, 48.62],
		[21.87, 48.32],
		[22.09, 48.42],
		[22.64, 48.15],
		[22.71, 47.88],
		[22.1, 47.67],
		[21.63, 46.99],
		[21.02, 46.32],
		[20.22, 46.13],
		[19.6, 46.17],
		[18.83, 45.91],
		[18.46, 45.76],
		[17.63, 45.95],
		[16.88, 46.38],
		[16.56, 46.5],
		[16.37, 46.84]
	];
	const BALATON: [number, number][] = [
		[17.25, 46.72],
		[17.5, 46.75],
		[17.78, 46.86],
		[18.02, 46.97],
		[18.12, 47.03],
		[18.16, 46.98],
		[17.95, 46.88],
		[17.7, 46.78],
		[17.45, 46.7],
		[17.27, 46.69]
	];
	const DANUBE: [number, number][] = [
		[17.16, 48.0],
		[17.63, 47.73],
		[18.12, 47.76],
		[18.6, 47.77],
		[18.75, 47.8],
		[18.97, 47.79],
		[19.13, 47.72],
		[19.06, 47.5],
		[18.97, 47.25],
		[18.93, 46.97],
		[18.87, 46.6],
		[18.95, 46.18],
		[18.68, 45.99],
		[18.85, 45.8]
	];
	const TISZA: [number, number][] = [
		[22.15, 48.4],
		[21.75, 48.2],
		[21.4, 48.12],
		[20.85, 47.8],
		[20.55, 47.45],
		[20.2, 47.17],
		[20.14, 46.71],
		[20.15, 46.25],
		[20.1, 46.1]
	];
	const PECS: [number, number] = [18.2323, 46.0727];
	const BP: [number, number] = [19.04, 47.5];

	const LON0 = 16.0,
		LON1 = 22.95,
		LAT0 = 45.6,
		LAT1 = 48.75;
	const K = Math.cos((47.2 * Math.PI) / 180);
	const GW = 100; // logikai pixelek (≈ 1:2-es ANSI „félblokkok”)
	const GH = Math.round((GW * (LAT1 - LAT0)) / ((LON1 - LON0) * K));

	const px = (p: [number, number]): [number, number] => [
		((p[0] - LON0) / (LON1 - LON0)) * GW,
		((LAT1 - p[1]) / (LAT1 - LAT0)) * GH
	];

	function inside(poly: [number, number][], x: number, y: number) {
		let c = false;
		for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
			const [xi, yi] = poly[i];
			const [xj, yj] = poly[j];
			if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
		}
		return c;
	}

	let wrap: HTMLDivElement | undefined = $state();
	let cv: HTMLCanvasElement | undefined = $state();
	let scale = $state(4);
	const pecsPx = px(PECS);

	function cssVar(name: string, fb: string) {
		return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;
	}

	function draw() {
		if (!cv) return;
		const cx = cv.getContext('2d');
		if (!cx) return;
		cv.width = GW;
		cv.height = GH;
		const ink = cssVar('--gk-ink', '#eaeaea');
		const hi = cssVar('--gk-hi', '#5a4f6b');
		const panel = cssVar('--gk-panel', '#2a2433');
		const dim = cssVar('--gk-dim', '#9c96a8');
		const red = cssVar('--gk-blood', '#e61919');
		const well = cssVar('--gk-well', '#17131d');
		cx.fillStyle = well;
		cx.fillRect(0, 0, GW, GH);

		const hun = HUN.map(px);
		const bal = BALATON.map(px);
		const inn = (x: number, y: number) => inside(hun, x + 0.5, y + 0.5);
		for (let y = 0; y < GH; y++) {
			for (let x = 0; x < GW; x++) {
				const i = inn(x, y);
				if (!i) {
					// fokhálózat: halvány pontrács, mint egy radarernyőn
					if (x % 8 === 0 && y % 4 === 0) {
						cx.fillStyle = panel;
						cx.fillRect(x, y, 1, 1);
					}
					continue;
				}
				const edge = !inn(x - 1, y) || !inn(x + 1, y) || !inn(x, y - 1) || !inn(x, y + 1);
				if (edge) cx.fillStyle = ink;
				else if (inside(bal, x + 0.5, y + 0.5))
					cx.fillStyle = y % 2 ? dim : hi; // „≈” víz
				else cx.fillStyle = (x + y) % 2 ? hi : panel; // ▒ kitöltés
				cx.fillRect(x, y, 1, 1);
			}
		}
		// folyók: egypixeles vonal (Bresenham-szerű mintavétel)
		const river = (pts: [number, number][]) => {
			cx.fillStyle = dim;
			for (let i = 1; i < pts.length; i++) {
				const [x0, y0] = px(pts[i - 1]);
				const [x1, y1] = px(pts[i]);
				const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
				for (let k = 0; k <= n; k++) {
					const x = Math.floor(x0 + ((x1 - x0) * k) / n);
					const y = Math.floor(y0 + ((y1 - y0) * k) / n);
					if (inn(x, y)) cx.fillRect(x, y, 1, 1);
				}
			}
		};
		river(DANUBE);
		river(TISZA);
		// Budapest: kis négyzet + felirat
		const [bx, by] = px(BP).map(Math.floor);
		cx.fillStyle = ink;
		cx.fillRect(bx - 1, by - 1, 3, 3);
		cx.fillStyle = well;
		cx.fillRect(bx, by, 1, 1);
		cx.font = '8px Tiny5, monospace';
		cx.textBaseline = 'top';
		cx.fillStyle = ink;
		cx.fillText('BP', bx + 4, by - 3);
		// Pécs felirata (a villogó jel külön elem a vásznon kívül, CSS-animációval)
		const [qx, qy] = pecsPx.map(Math.floor);
		cx.fillStyle = red;
		cx.fillText('PÉCS', qx + 4, qy - 1);
	}

	function fit() {
		if (!wrap) return;
		const s = Math.max(2, Math.floor(Math.min(wrap.clientWidth / GW, wrap.clientHeight / GH)));
		scale = s;
	}

	// --- időjárás ---
	function kind(code: number): string {
		if (code === 0 || code === 1) return 'clear';
		if (code === 2) return 'partly';
		if (code === 3) return 'cloud';
		if (code === 45 || code === 48) return 'fog';
		if (code >= 95) return 'storm';
		if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
		return 'rain';
	}
	const WORDS: Record<number, string> = {
		0: 'clear sky',
		1: 'mainly clear',
		2: 'partly cloudy',
		3: 'overcast',
		45: 'fog',
		48: 'freezing fog',
		51: 'light drizzle',
		53: 'drizzle',
		55: 'heavy drizzle',
		56: 'freezing drizzle',
		57: 'freezing drizzle',
		61: 'light rain',
		63: 'rain',
		65: 'heavy rain',
		66: 'freezing rain',
		67: 'freezing rain',
		71: 'light snow',
		73: 'snow',
		75: 'heavy snow',
		77: 'snow grains',
		80: 'showers',
		81: 'showers',
		82: 'violent showers',
		85: 'snow showers',
		86: 'snow showers',
		95: 'thunderstorm',
		96: 'thunderstorm, hail',
		99: 'thunderstorm, hail'
	};
	// saját ASCII-ábrák (5 sor, 15 oszlop)
	const ART: Record<string, string[]> = {
		sun: [
			'    \\  |  /    ',
			'     .---.     ',
			' -- (     ) -- ',
			"     '---'     ",
			'    /  |  \\    '
		],
		moon: [
			'  *    .     *  ',
			'     .    *    .',
			'  .     *    .  ',
			'     *     .   *',
			'  .    .     *  '
		],
		partlyDay: [
			'   \\ | /       ',
			' -- .-.--.     ',
			'   (  .(   ).  ',
			'  (___(_____)  ',
			'               '
		],
		partlyNight: [
			' *   .-.  .    ',
			'    (  .--.    ',
			'  .-(  (   ).  ',
			' (___(______) *',
			'               '
		],
		cloud: [
			'               ',
			'      .--.     ',
			'   .-(    )-.  ',
			'  (___________) ',
			'               '
		],
		fog: [
			'  _ - _ - _ -  ',
			'   - _ - _ -   ',
			'  _ - _ - _ -  ',
			'   - _ - _ -   ',
			'  _ - _ - _ -  '
		],
		rain: [
			'      .--.     ',
			'   .-(    )-.  ',
			'  (___________) ',
			"   ' ' ' ' '   ",
			"  ' ' ' ' '    "
		],
		snow: [
			'      .--.     ',
			'   .-(    )-.  ',
			'  (___________) ',
			'   *  *  *  *  ',
			'  *  *  *  *   '
		],
		storm: [
			'      .--.     ',
			'   .-(    )-.  ',
			'  (___________) ',
			'     /_  /_    ',
			'      /   /    '
		]
	};
	const art = $derived.by(() => {
		if (!w) return ART.cloud;
		const k = kind(w.code);
		if (k === 'clear') return w.isDay ? ART.sun : ART.moon;
		if (k === 'partly') return w.isDay ? ART.partlyDay : ART.partlyNight;
		return ART[k];
	});

	let now = $state('');
	let mins = $state(-1);
	const toMin = (hhmm: string) => {
		const [h, m] = hhmm.split(':').map(Number);
		return h * 60 + m;
	};
	const daylight = $derived.by(() => {
		if (!w || mins < 0) return null;
		const a = toMin(w.sunrise);
		const b = toMin(w.sunset);
		// éjjel a csík az éjszaka haladását mutatja (napnyugtától napkeltéig), halványan
		const night = 24 * 60 - (b - a);
		if (mins < a)
			return {
				p: (24 * 60 - b + mins) / night,
				night: true,
				label: `night · sun up in ${fmtDur(a - mins)}`
			};
		if (mins > b)
			return {
				p: (mins - b) / night,
				night: true,
				label: `night · ${fmtDur(24 * 60 - mins + a)} to sunrise`
			};
		return { p: (mins - a) / (b - a), night: false, label: `daylight · ${fmtDur(b - mins)} left` };
	});
	function fmtDur(m: number) {
		const h = Math.floor(m / 60);
		return h ? `${h}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`;
	}
	const BLOCKS = 16;

	// hold
	const phase = moonPhase() as number;
	const PHASES = [
		'new moon',
		'waxing crescent',
		'first quarter',
		'waxing gibbous',
		'full moon',
		'waning gibbous',
		'last quarter',
		'waning crescent'
	];
	const phaseName = PHASES[Math.floor(((phase + 1 / 16) % 1) * 8)];
	let moonCv: HTMLCanvasElement | undefined = $state();
	function drawMoon() {
		if (!moonCv) return;
		const cx = moonCv.getContext('2d');
		if (!cx) return;
		const N = 11;
		moonCv.width = moonCv.height = N;
		const r = 5;
		const lit = cssVar('--gk-ink', '#eaeaea');
		const dark = cssVar('--gk-hi', '#5a4f6b');
		// terminátor: a fázisból számolt ellipszis
		const k = Math.cos(phase * 2 * Math.PI);
		for (let y = 0; y < N; y++)
			for (let x = 0; x < N; x++) {
				const dx = x - r,
					dy = y - r;
				if (dx * dx + dy * dy > r * r + 2) continue;
				const half = Math.sqrt(Math.max(0, r * r - dy * dy));
				const t = half ? dx / half : 0;
				const on = phase < 0.5 ? t > k : t < -k;
				cx.fillStyle = on ? lit : dark;
				cx.fillRect(x, y, 1, 1);
			}
	}

	onMount(() => {
		if (!f)
			getPorkolabFeed().then((x) => {
				if (x) f = { pecs: x.pecs ?? null };
			});
		const tickT = () => {
			const d = new Date();
			now = new Intl.DateTimeFormat('en-GB', {
				timeZone: 'Europe/Budapest',
				hour: '2-digit',
				minute: '2-digit',
				second: '2-digit',
				hourCycle: 'h23'
			}).format(d);
			const [h, m] = now.split(':').map(Number);
			mins = h * 60 + m;
		};
		tickT();
		const ti = setInterval(tickT, 1000);
		fit();
		const paint = () => {
			draw();
			drawMoon();
		};
		document.fonts?.ready.then(paint);
		paint();
		const ro = new ResizeObserver(fit);
		if (wrap) ro.observe(wrap);
		const mo = new MutationObserver(paint);
		mo.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['class', 'data-scheme']
		});
		return () => {
			clearInterval(ti);
			ro.disconnect();
			mo.disconnect();
		};
	});
</script>

<div class="os-loc">
	<div class="os-loc-map" bind:this={wrap}>
		<div
			class="os-loc-stage"
			role="img"
			aria-label="Pixel map of Hungary with Pécs marked in the south"
			style:width="{GW * scale}px"
			style:height="{GH * scale}px"
		>
			<canvas bind:this={cv} width={GW} height={GH} aria-hidden="true"></canvas>
			<i
				class="os-loc-pin"
				style:left="{Math.floor(pecsPx[0]) * scale - scale}px"
				style:top="{Math.floor(pecsPx[1]) * scale - scale}px"
				style:width="{scale * 3}px"
				style:height="{scale * 3}px"
				aria-hidden="true"
			></i>
			<i class="os-scan" aria-hidden="true"></i>
		</div>
	</div>

	<div class="os-loc-side">
		<div class="os-loc-head">
			<b>PÉCS, HUNGARY</b>
			<span>46°04′N 18°14′E · 141 m</span>
		</div>
		<pre class="os-art" aria-hidden="true">{art.slice(0, 4).join('\n')}</pre>
		{#if w}
			<p class="os-loc-temp">
				<b>{w.temp}°C</b> <span>{WORDS[w.code] ?? 'weather'}</span>
			</p>
			<p class="os-loc-row">
				wind {w.wind} km/h{w.humidity != null ? ` · hum ${w.humidity}%` : ''} · {w.min}…{w.max}°C
			</p>
			<p class="os-loc-row">sunrise {w.sunrise} · sunset {w.sunset}</p>
			{#if daylight}
				<p class="os-loc-row os-loc-bar">
					<span class={['os-meter', daylight.night && 'is-night']} aria-hidden="true"
						>{#each Array(BLOCKS) as _, i (i)}<i
								class={[i < Math.round(daylight.p * BLOCKS) && 'on']}
							></i>{/each}</span
					>
					{daylight.label}
				</p>
			{/if}
		{:else}
			<p class="os-loc-row">weather station not responding…</p>
		{/if}
		<p class="os-loc-row os-loc-clock">
			local time <b>{now || '--:--:--'}</b>
			<button
				type="button"
				class="os-moon"
				title="Look at the moon"
				disabled={isEditing}
				onclick={() => award('secret:moon', 'You looked at the moon long enough. It looked back.')}
			>
				<canvas bind:this={moonCv} width="11" height="11" aria-hidden="true"></canvas>
				{phaseName}
			</button>
		</p>
	</div>
</div>
