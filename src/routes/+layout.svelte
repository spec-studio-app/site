<script lang="ts">
	import '../app.css';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The critters stop moving while the page is hidden (src/app.css, html[data-hidden]).
	function onvisibilitychange() {
		document.documentElement.toggleAttribute('data-hidden', document.hidden);
	}
</script>

<svelte:head>
	<link rel="icon" type="image/png" href={asset("favicon.png")} />
	<link rel="apple-touch-icon" href={asset("apple-touch-icon.png")} />
</svelte:head>

<svelte:document {onvisibilitychange} />

{@render children()}
