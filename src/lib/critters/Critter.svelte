<script lang="ts">
	/**
	 * One of the app's critters (critter.ts), for the pages. It is decoration:
	 * the SVG is hidden from screen readers.
	 *
	 * The SVG is drawn when the page is prerendered, and the browser keeps it
	 * when the page hydrates. In the browser build `./critter` is an empty
	 * renderer (vite.config.ts, critterPrerenderOnly), so the critter library
	 * (all ten traces) stays out of the page's script. Only when the page is
	 * drawn in the browser (after a move inside the site) does the component
	 * load the renderer, on demand.
	 */
	import { onMount } from 'svelte';
	import { critter, type Mood, type Options } from './critter';

	let {
		name,
		mood,
		size = 96,
		options = {}
	}: { name: string; mood: Mood; size?: number; options?: Options } = $props();

	let slot: HTMLElement;
	let drawn = $state('');
	// In the browser the value is never empty: with a value, Svelte adopts the prerendered SVG when it
	// hydrates (an empty value would make it rebuild the block, and drop the SVG).
	const svg = $derived(import.meta.env.SSR ? critter(name, mood, size, options) : drawn || ' ');

	onMount(async () => {
		if (slot.querySelector('svg')) return;
		const { critter: draw } = await import('./render');
		drawn = draw(name, mood, size, options);
	});
</script>

<span class="critter-slot" bind:this={slot}>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the SVG comes from our own critter.ts, not from a user -->
	{@html svg}
</span>

<style>
	.critter-slot {
		display: contents;
	}
</style>
