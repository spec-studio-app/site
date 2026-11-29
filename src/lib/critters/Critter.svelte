<script lang="ts">
	/**
	 * One of the app's critters (critter.ts), for the pages. It is decoration:
	 * the SVG is hidden from screen readers.
	 */
	import { critter, type Mood, type Options } from './critter';

	let {
		name,
		mood,
		size = 96,
		options = {}
	}: { name: string; mood: Mood; size?: number; options?: Options } = $props();

	const svg = $derived(critter(name, mood, size, options));
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- the SVG comes from our own critter.ts, not from a user -->
{@html svg}
