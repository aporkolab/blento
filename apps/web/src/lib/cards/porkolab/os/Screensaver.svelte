<script lang="ts">
	// SELF-HOST (PKD-OS kör 2026-12-10): képernyővédő — csillagmező teljes képernyőn, tétlenség után.
	// Fél felbontású vászon, ~30 fps; bármilyen mozdulat/billentyű elveszi (az OsChrome kezeli).
	import { onMount } from 'svelte';

	let cv: HTMLCanvasElement | undefined = $state();

	onMount(() => {
		if (!cv) return;
		const cx = cv.getContext('2d');
		if (!cx) return;
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const html = document.documentElement;
		type Star = { x: number; y: number; z: number; red: boolean };
		let W = 0,
			H = 0;
		let stars: Star[] = [];
		const N = 260;
		const spawn = (far = false): Star => ({
			x: (Math.random() - 0.5) * 2,
			y: (Math.random() - 0.5) * 2,
			z: far ? 1 : Math.random() * 0.95 + 0.05,
			red: Math.random() < 0.06
		});
		const size = () => {
			W = Math.ceil(innerWidth / 2);
			H = Math.ceil(innerHeight / 2);
			cv!.width = W;
			cv!.height = H;
		};
		size();
		stars = Array.from({ length: N }, () => spawn());

		let raf = 0;
		let last = 0;
		const frame = (t: number) => {
			raf = requestAnimationFrame(frame);
			if (t - last < 33) return;
			const dt = Math.min(0.1, (t - last) / 1000);
			last = t;
			paint(dt);
		};
		const paint = (dt: number) => {
			const light = false;
			cx.clearRect(0, 0, W, H);
			const cxm = W / 2,
				cym = H / 2;
			for (const s of stars) {
				s.z -= dt * 0.22;
				if (s.z <= 0.03) Object.assign(s, spawn(true));
				const k = 0.5 / s.z;
				const x = Math.round(cxm + s.x * k * cxm);
				const y = Math.round(cym + s.y * k * cym);
				if (x < 0 || y < 0 || x >= W || y >= H) {
					Object.assign(s, spawn(true));
					continue;
				}
				const b = 1 - s.z;
				const sz = b > 0.8 ? 2 : 1;
				if (light) cx.fillStyle = s.red ? '#860a0a' : `rgba(40,36,51,${0.15 + b * 0.45})`;
				else
					cx.fillStyle = s.red
						? `rgba(230,25,25,${0.35 + b * 0.6})`
						: `rgba(234,234,234,${0.12 + b * 0.75})`;
				cx.fillRect(x, y, sz, sz);
			}
		};
		const start = () => {
			cancelAnimationFrame(raf);
			if (reduce) paint(0);
			else raf = requestAnimationFrame(frame);
		};
		start();
		const vis = () => (document.hidden ? cancelAnimationFrame(raf) : start());
		document.addEventListener('visibilitychange', vis);
		let rt: ReturnType<typeof setTimeout>;
		const onResize = () => {
			clearTimeout(rt);
			rt = setTimeout(() => {
				size();
				if (reduce) paint(0);
			}, 150);
		};
		addEventListener('resize', onResize);
		const mo = new MutationObserver(() => reduce && paint(0));
		mo.observe(html, { attributes: true, attributeFilter: ['class'] });
		return () => {
			cancelAnimationFrame(raf);
			document.removeEventListener('visibilitychange', vis);
			removeEventListener('resize', onResize);
			mo.disconnect();
		};
	});
</script>

<canvas bind:this={cv} class="os-saver" aria-hidden="true"></canvas>
