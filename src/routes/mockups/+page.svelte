<script lang="ts">
	import { resolve } from '$app/paths';
	import C from '../../lib/mockups/MockCritter.svelte';
	const dirs = [
		{ href: '/mockups/a/', name: 'A · The stage cast', note: 'The logo critter leads the hero. A different cast critter acts out each stage, in its mood.', art: 'c03-bean-cat-yours' },
		{ href: '/mockups/b/', name: 'B · The crowd', note: 'The logo critter stars in the hero and every stage. A crowd of many critters lives under the install line.', art: 'c06-squat-horns' },
		{ href: '/mockups/c/', name: 'C · Peek and play', note: 'Critters peek in from the edge as you scroll, lean toward the pointer, and hop on hover.', art: 'c04-pear-sprout-yours' },
		{ href: '/mockups/d/', name: "D · One spec's journey", note: 'One small critter (your spec) moves from stage to stage as you scroll, and its mood changes.', art: 'c08-bean-plain-yours' },
		{ href: '/mockups/lost/', name: 'Extra · The lost critter (404)', note: 'Works with any direction.', art: 'c10-pear-cat' }
	];
</script>

<svelte:head><title>Critter mockups</title><meta name="robots" content="noindex" /></svelte:head>

<main class="page">
	<h1>Critter mockups</h1>
	<ul>
		{#each dirs as d (d.href)}
			<li>
				<C art={d.art} size={64} motion="breathe" />
				<div><a href={resolve(d.href as '/')}>{d.name}</a><p>{d.note}</p></div>
			</li>
		{/each}
	</ul>
</main>

<style>
	main {
		padding-block: 40px;
	}
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 20px;
		margin-top: 24px;
	}
	li {
		display: flex;
		gap: 16px;
		align-items: center;
	}
	p {
		color: var(--ink-soft);
	}
</style>
