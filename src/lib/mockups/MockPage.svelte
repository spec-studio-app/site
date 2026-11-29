<script lang="ts">
	/** MOCKUP ONLY: the home page with slots for a direction's critters. */
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import Hero from '../sections/Hero.svelte';
	import Stages from '../sections/Stages.svelte';
	import Details from '../sections/Details.svelte';
	import Footer from '../layout/Footer.svelte';

	let {
		label,
		peek,
		below,
		art,
		extra
	}: {
		label: string;
		peek?: Snippet;
		below?: Snippet;
		art?: Snippet<[string, number]>;
		extra?: Snippet;
	} = $props();
</script>

<svelte:head>
	<title>Mockup {label} · Spec Studio</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<a class="ribbon" href={resolve('/mockups')}>Mockup {label}</a>

<main>
	<Hero {peek} {below} />
	<Stages {art} />
	<Details />
</main>

<Footer {extra} />

<style>
	.ribbon {
		position: fixed;
		z-index: 10;
		right: 12px;
		bottom: 12px;
		padding: 6px 10px;
		border: 1.5px solid var(--rule-strong);
		background: var(--paper);
		font-family: var(--mono);
		font-size: 13px;
		text-decoration: none;
	}
</style>
