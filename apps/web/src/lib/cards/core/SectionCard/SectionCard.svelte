<script lang="ts">
	import { marked } from 'marked';
	import type { ContentComponentProps } from '../../types';
	import { textAlignClasses, textSizeClasses, verticalAlignClasses } from './styles';
	import { spriteUrl } from '../../porkolab/gk/sprites';

	let { item }: ContentComponentProps = $props();

	// SELF-HOST: a GK1-témában minden szakaszcím előtt egy 16×16-os pixel-ikon áll (mint a főoldalon)
	const ICONS: [RegExp, string][] = [
		[/world|universe|proneko/i, 'planet'],
		[/publicat|print|book|stor/i, 'book'],
		[/trophy|award|recogn|achiev|honou/i, 'trophy'],
		[/blog|news|read|lemon/i, 'news'],
		[/elsewhere|social|find|contact/i, 'bag'],
		[/dev|code|stack|terminal/i, 'ms'],
		[/quest|now|soon/i, 'clock']
	];
	let icon = $derived(
		spriteUrl(ICONS.find(([re]) => re.test(String(item.cardData.text ?? '')))?.[1] ?? 'quill', 2)
	);

	const renderer = new marked.Renderer();
	renderer.link = ({ href, title, text }) =>
		`<a target="_blank" href="${href}" title="${title}">${text}</a>`;
</script>

<div
	class={[
		'ap-section line-clamp-1 inline-flex h-full w-full rounded-md px-4 py-2 font-semibold',
		textAlignClasses[item.cardData.textAlign as string],
		verticalAlignClasses[item.cardData.verticalAlign ?? ('center' as string)],
		textSizeClasses[(item.cardData.textSize ?? 1) as number]
	]}
	style:--ap-icon={`url("${icon}")`}
>
	{item.cardData.text}
</div>
