<script lang="ts">
	import { resolve } from '$app/paths';
	import { releasesUrl } from '../releases';
	import Critter from '../critters/Critter.svelte';
</script>

<footer class="page" data-testid="footer">
	<span class="name">Spec Studio</span>
	<a href={resolve('/guides')}>Guides</a>
	<a href={resolve('/changelog')}>Changelog</a>
	<a href={releasesUrl}>Releases</a>
	<!-- A small critter of the cast sleeps at the end of the row. -->
	<span class="sleeper" data-testid="footer-critter"><Critter name="footer-sleeper" mood="asleep" size={56} options={{ character: 7, color: 9 }} /></span>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(2.4 * var(--u));
		row-gap: 8px;
		padding-block: max(16px, calc(2 * var(--u))) max(32px, calc(4 * var(--u)));
		border-top: 1.5px solid var(--rule-strong);
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.name {
		font-weight: 700;
		padding-right: calc(2.4 * var(--u));
		border-right: 1.5px solid var(--rule-strong);
	}

	a {
		text-decoration: none;
	}

	.sleeper {
		margin-left: auto;
		margin-block: -8px;
	}

	a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
