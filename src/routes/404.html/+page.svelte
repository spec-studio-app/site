<script lang="ts">
	import { resolve } from '$app/paths';
	import Critter from '../../lib/critters/Critter.svelte';
	import Footer from '../../lib/layout/Footer.svelte';
</script>

<svelte:head>
	<title>Not found · Spec Studio</title>
	<meta name="robots" content="noindex" />
	<meta name="color-scheme" content="light dark" />
</svelte:head>

<main class="page lost" data-testid="not-found">
	<!-- A lost critter of the cast looks around: its eyes go from side to side. -->
	<div class="who"><Critter name="lost" mood="waiting" size={160} options={{ character: 9, color: 2, motion: 'breathe', look: true }} /></div>
	<h1>This page is not here.</h1>
	<p>The critter looked everywhere. <a href={resolve('/')}>Go to the start</a> or <a href={resolve('/guides')}>read the guides</a>.</p>
</main>

<Footer />

<style>
	.lost {
		display: grid;
		justify-items: center;
		text-align: center;
		padding-block: max(48px, 10vh) max(40px, 8vh);
	}

	.who :global(.tc) {
		width: min(160px, 40vw);
		height: auto;
		animation: none;
	}

	h1 {
		margin-top: 16px;
		font-size: max(2rem, calc(5 * var(--u)));
		letter-spacing: -0.02em;
	}

	p {
		margin-top: 8px;
		color: var(--ink-soft);
	}
</style>
