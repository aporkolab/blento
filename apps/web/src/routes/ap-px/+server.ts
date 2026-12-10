// SELF-HOST (links.adamporkolab.com): szűk proxy a saját Bluesky-blobképekhez. A cdn.bsky.app nem
// küld CORS-fejlécet, ezért a böngésző nem tudná ditherelni a képeket. Csak a saját DID képei
// mehetnek át (nincs nyitott proxy), kis memóriabeli gyorsítótárral.
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

const DID = process.env.AP_PX_DID ?? 'did:plc:cx3gq3ppj3t53jtwrhy4duvz';
const ALLOWED = new RegExp(
	'^https://cdn\\.bsky\\.app/img/(avatar|avatar_thumbnail|feed_thumbnail|feed_fullsize|banner)/plain/' +
		DID.replace(/[.:]/g, (c) => '\\' + c) +
		'/[a-z0-9]{20,80}(@(jpeg|webp|png))?$'
);
const cache = new Map<string, { body: ArrayBuffer; type: string }>();
const MAX = 80;

export const GET: RequestHandler = async ({ url, fetch }) => {
	const u = url.searchParams.get('u') ?? '';
	if (!ALLOWED.test(u)) error(404, 'Not found');
	let hit = cache.get(u);
	if (!hit) {
		const r = await fetch(u, { headers: { accept: 'image/webp,image/*' } });
		const type = r.headers.get('content-type') ?? '';
		if (!r.ok || !type.startsWith('image/')) error(502, 'Upstream image unavailable');
		const body = await r.arrayBuffer();
		if (body.byteLength > 4_000_000) error(502, 'Image too large');
		hit = { body, type };
		cache.set(u, hit);
		if (cache.size > MAX) cache.delete(cache.keys().next().value as string);
	}
	return new Response(hit.body, {
		headers: {
			'content-type': hit.type,
			'cache-control': 'public, max-age=604800',
			'x-content-type-options': 'nosniff'
		}
	});
};
