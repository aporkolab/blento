const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthYear(iso?: string | null): string {
	if (!iso) return '';
	const [y, m] = iso.split('-').map(Number);
	return y && m ? `${MONTHS[m - 1]} ${y}` : '';
}

export function dayMonth(iso?: string | null): string {
	if (!iso) return '';
	const [y, m, d] = iso.split('-').map(Number);
	return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : '';
}

export function isFresh(iso?: string | null, days = 45): boolean {
	if (!iso) return false;
	const t = Date.parse(iso + 'T12:00:00Z');
	return !isNaN(t) && Date.now() - t < days * 86400_000 && Date.now() - t > -86400_000;
}

export function prefersReducedMotion(): boolean {
	return (
		typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

/** Számláló felpörgetése, amikor az elem láthatóvá válik (Svelte action). */
export function countUp(node: HTMLElement, target: number) {
	const run = () => {
		if (prefersReducedMotion() || target <= 0) {
			node.textContent = String(target);
			return;
		}
		const t0 = performance.now();
		const dur = 1100 + Math.min(900, target * 12);
		const step = (now: number) => {
			const p = Math.min(1, (now - t0) / dur);
			node.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
			if (p < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};
	const io = new IntersectionObserver((entries) => {
		if (entries.some((e) => e.isIntersecting)) {
			io.disconnect();
			run();
		}
	});
	io.observe(node);
	return {
		destroy: () => io.disconnect()
	};
}

export const TIER_STYLE: Record<string, string> = {
	win: 'bg-amber-400/15 text-amber-600 dark:text-amber-300 ring-amber-400/40',
	hm: 'bg-zinc-400/15 text-zinc-600 dark:text-zinc-200 ring-zinc-400/40',
	fin: 'bg-cyan-400/15 text-cyan-700 dark:text-cyan-300 ring-cyan-400/40',
	other: 'bg-violet-400/15 text-violet-700 dark:text-violet-300 ring-violet-400/40'
};
