// SELF-HOST (links.adamporkolab.com): a GK1-téma VGA-rétege (az adamporkolab.com gk-pixel.js-ének
// átirata). Két dolgot tud: a háttér ditherelt éjszakai egét, és a képek 256 színű, Bayer-
// mátrixos ditherelését. Csak saját forrású képet tud ditherelni (a canvas különben „szennyezett”):
// az adamporkolab.com/lemondrilla.com képei a /ap-img/ alól jönnek, a Bluesky-CDN képei a
// /ap-px proxyn át.

export const BAYER = [
	[0, 8, 2, 10],
	[12, 4, 14, 6],
	[3, 11, 1, 9],
	[15, 7, 13, 5]
];

// 2026-12-10, kérésre tompítva: a főoldal 7 szintje (343 szín) helyett 11 szint, kisebb pixelek
// (lent: PX_MIN / FRAME_W) és enyhébb kontraszt — a VGA-hangulat marad, de csak textúraként.
const LEVELS = 11;
const STEP = 255 / (LEVELS - 1);
const PX_MIN = 1.35; // a főoldalon 1,8
const FRAME_W = 340; // a főoldalon 220

/** Rendezett dither helyben. Kivételt dob, ha a canvas szennyezett. */
export function dither(cx: CanvasRenderingContext2D, w: number, h: number) {
	const d = cx.getImageData(0, 0, w, h);
	const p = d.data;
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const i = (y * w + x) * 4;
			const t = (BAYER[y & 3][x & 3] / 16 - 0.5) * STEP;
			for (let k = 0; k < 3; k++) {
				const v = (p[i + k] - 128) * 1.02 + 129 + t;
				p[i + k] = Math.max(0, Math.min(255, Math.round(v / STEP) * STEP));
			}
		}
	}
	cx.putImageData(d, 0, 0);
}

/** A háttér-ég: ibolya derengés balra fent, pala jobbra fent, vörös látóhatár lent (1/4 felbontás). */
export function paintSky(cv: HTMLCanvasElement, light: boolean) {
	const q = 4;
	const w = Math.ceil(innerWidth / q);
	const h = Math.ceil(innerHeight / q);
	cv.width = w;
	cv.height = h;
	const cx = cv.getContext('2d');
	if (!cx) return;
	const d = cx.createImageData(w, h);
	const p = d.data;
	const base = light ? [228, 228, 226] : [10, 10, 12];
	const glows: [number, number, number, number[], number][] = light
		? [
				[0.15, 0.0, 0.9, [120, 110, 150], 0.35],
				[0.5, 1.15, 0.8, [230, 25, 25], 0.12]
			]
		: [
				[0.12, -0.05, 0.85, [74, 46, 120], 0.55],
				[0.92, 0.1, 0.7, [36, 40, 78], 0.45],
				[0.5, 1.2, 0.75, [140, 18, 24], 0.42]
			];
	const S = 6;
	for (let y = 0; y < h; y++) {
		for (let x = 0; x < w; x++) {
			const u = x / w;
			const v = y / h;
			let r = base[0];
			let g = base[1];
			let b = base[2];
			for (const G of glows) {
				const dx = (u - G[0]) * (w / h);
				const dy = v - G[1];
				let f = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / G[2]);
				f = f * f * G[4];
				r += (G[3][0] - r) * f;
				g += (G[3][1] - g) * f;
				b += (G[3][2] - b) * f;
			}
			const t = (BAYER[y & 3][x & 3] / 16 - 0.5) * S;
			const i = (y * w + x) * 4;
			p[i] = Math.round((r + t) / S) * S;
			p[i + 1] = Math.round((g + t) / S) * S;
			p[i + 2] = Math.round((b + t) / S) * S;
			p[i + 3] = 255;
		}
	}
	cx.putImageData(d, 0, 0);
}

/** Honnan olvasható be a kép canvasra (saját forrás vagy a Bluesky-CDN proxyja); null = sehonnan. */
function readableUrl(src: string): string | null {
	if (!src || src.startsWith('data:')) return null;
	let u: URL;
	try {
		u = new URL(src, location.href);
	} catch {
		return null;
	}
	if (u.origin === location.origin) return u.href;
	if (u.hostname === 'cdn.bsky.app') return '/ap-px?u=' + encodeURIComponent(u.href);
	return null;
}

function loadImage(url: string): Promise<HTMLImageElement> {
	return new Promise((res, rej) => {
		const im = new Image();
		im.decoding = 'async';
		im.onload = () => res(im);
		im.onerror = rej;
		im.src = url;
	});
}

/** Egy <img> VGA-képkockává alakítása. Az eredeti forrás a data-gk-src-ben marad (visszakapcsoláshoz). */
export async function ditherImg(img: HTMLImageElement) {
	if (img.dataset.gk) return;
	img.dataset.gk = 'pending';
	try {
		if (!img.complete) await new Promise((r) => img.addEventListener('load', r, { once: true }));
		const src = img.currentSrc || img.src;
		const url = readableUrl(src);
		const bw = img.clientWidth;
		const bh = img.clientHeight;
		if (!url || bw < 72 || bh < 72) {
			img.dataset.gk = 'skip';
			return;
		}
		const im = await loadImage(url);
		const fit = getComputedStyle(img).objectFit;
		const sc =
			fit === 'cover'
				? Math.max(bw / im.naturalWidth, bh / im.naturalHeight)
				: Math.min(bw / im.naturalWidth, bh / im.naturalHeight);
		const px = Math.max(PX_MIN, bw / FRAME_W); // egy logikai pixel ≥1,35 CSS px, a képkocka ≤340 széles
		const w = Math.max(8, Math.round((im.naturalWidth * sc) / px));
		const h = Math.max(8, Math.round((im.naturalHeight * sc) / px));
		const cv = document.createElement('canvas');
		cv.width = w;
		cv.height = h;
		const cx = cv.getContext('2d', { willReadFrequently: true });
		if (!cx) return;
		cx.drawImage(im, 0, 0, w, h);
		dither(cx, w, h);
		img.dataset.gkSrc = src;
		if (img.srcset) img.dataset.gkSrcset = img.srcset;
		img.srcset = '';
		img.src = cv.toDataURL('image/png');
		img.dataset.gk = 'on';
	} catch {
		img.dataset.gk = 'skip';
	}
}

/** Vissza az eredeti képekhez (a „VGA” kapcsoló kikapcsolt állása). */
export function undither(root: ParentNode = document) {
	root.querySelectorAll<HTMLImageElement>('img[data-gk="on"]').forEach((img) => {
		if (img.dataset.gkSrcset) img.srcset = img.dataset.gkSrcset;
		if (img.dataset.gkSrc) img.src = img.dataset.gkSrc;
		delete img.dataset.gk;
	});
}

export const DITHER_SELECTOR = '.card img, .ap-polaroid img';
