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
	 * load the renderer, on demand. Until it arrives, an empty SVG of the same
	 * size and classes holds the critter's place, so the layout does not move.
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
	// The same box as the critter: the same element, classes and size, with nothing in it.
	const placeholder = $derived(
		`<svg class="critter tc tc-${mood} tc-placeholder" viewBox="0 0 100 100" width="${size}" height="${size}"` +
			`${options.role ? ` data-critter="${options.role}"` : ''} aria-hidden="true" focusable="false"></svg>`
	);
	// In the browser the value is never empty: with a value, Svelte adopts the prerendered SVG when it
	// hydrates (an empty value would make it rebuild the block, and drop the SVG).
	const svg = $derived(import.meta.env.SSR ? critter(name, mood, size, options) : drawn || placeholder);

	onMount(() => {
		if (!slot.querySelector('svg.tc-placeholder')) return;
		import('./render')
			.then(({ critter: draw }) => (drawn = draw(name, mood, size, options)))
			// Without the renderer (a network error), the empty box stays: the page still works.
			.catch(() => {});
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
