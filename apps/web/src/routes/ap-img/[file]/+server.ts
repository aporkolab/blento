// SELF-HOST (links.adamporkolab.com): az adamporkolab.com / lemondrilla.com képeinek helyi másolatai
// (a porkolab_feed.py készíti őket a WordPress-feltöltésekből). Saját forrásból jönnek, így a
// böngésző VGA-ditherelni tudja őket, és a linkoldal nem hotlinkel.
import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import type { RequestHandler } from './$types';

const DIR = process.env.PORKOLAB_IMG_DIR ?? '/var/lib/blento/feeds/img';

export const GET: RequestHandler = async ({ params }) => {
	if (!/^[a-f0-9]{16}\.webp$/.test(params.file)) error(404, 'Not found');
	try {
		const buf = await readFile(`${DIR}/${params.file}`);
		return new Response(new Uint8Array(buf), {
			headers: {
				'content-type': 'image/webp',
				'cache-control': 'public, max-age=31536000, immutable'
			}
		});
	} catch {
		error(404, 'Not found');
	}
};
