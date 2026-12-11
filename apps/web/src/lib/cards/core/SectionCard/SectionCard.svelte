<script lang="ts">
	import { marked } from 'marked';
	import type { ContentComponentProps } from '../../types';
	import { textAlignClasses, textSizeClasses, verticalAlignClasses } from './styles';
	import { iconUrl } from '../../porkolab/os/icons';

	let { item }: ContentComponentProps = $props();

	// SELF-HOST (PKD-OS kör 2026-12-10): a szakaszcím egy programcsoport — mappaikon, név, bemetszett
	// vonal (mint a 90-es évek csoportdobozai). A tálca gombjai ezekre ugranak.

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
	style:--ap-icon={`url("${iconUrl('folder', 2)}")`}
>
	<span class="ap-section-t">{item.cardData.text}</span>
</div>
