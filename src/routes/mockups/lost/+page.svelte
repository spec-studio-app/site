<script lang="ts">
	// An extra for any direction: the 404 page with a lost critter.
	import { resolve } from '$app/paths';
	import C from '../../../lib/mockups/MockCritter.svelte';
	import Footer from '../../../lib/layout/Footer.svelte';
</script>

<svelte:head><title>Not found · Spec Studio</title><meta name="robots" content="noindex" /></svelte:head>

<main class="page lost">
	<div class="who"><C art="c10-pear-cat" size={160} motion="wiggle" badge="..." /></div>
	<h1>This page is not here.</h1>
	<p>The critter looked everywhere. <a href={resolve('/')}>Go to the start</a> or <a href={resolve('/guides')}>read the guides</a>.</p>
</main>
<Footer />

<style>
	.lost {
		display: grid;
		justify-items: center;
		text-align: center;
		padding-block: 12vh 10vh;
	}
	h1 {
		font-size: max(2rem, calc(5 * var(--u)));
		margin-top: 16px;
	}
	p {
		color: var(--ink-soft);
		margin-top: 8px;
	}
</style>
