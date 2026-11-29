<script lang="ts">
	// Direction A: the stage cast. The logo critter leads the hero; a different
	// cast critter acts out each stage, in that stage's mood.
	import MockPage from '../../../lib/mockups/MockPage.svelte';
	import C from '../../../lib/mockups/MockCritter.svelte';

	const cast: Record<string, { art: string; motion: 'hop' | 'breathe' | 'bob' | 'wiggle' | 'party'; badge?: '' | '!' | '...' }> = {
		spec: { art: 'c03-bean-cat-yours', motion: 'hop' },
		plan: { art: 'c10-pear-cat', motion: 'breathe', badge: '...' },
		build: { art: 'm02-working', motion: 'bob' },
		check: { art: 'c09-square-stripes', motion: 'wiggle', badge: '!' },
		merge: { art: 'logo-m05-shipped', motion: 'party' }
	};
</script>

<MockPage label="A · The stage cast">
	{#snippet peek()}
		<div class="hero-cast">
			<C art="c07-round-leaf" size="28%" motion="breathe" delay={0.6} />
			<C art="logo-m03-yours" size="44%" motion="hop" />
			<C art="c05-drop-tuft" size="24%" motion="breathe" delay={1.3} />
		</div>
	{/snippet}
	{#snippet art(id: string)}
		<div class="stage-art"><C art={cast[id].art} size="min(150px, 100%)" motion={cast[id].motion} badge={cast[id].badge ?? ''} /></div>
	{/snippet}
</MockPage>

<style>
	.hero-cast {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 2%;
		width: calc(24 * var(--u));
		margin-left: calc(3 * var(--u));
		border-bottom: 1.5px solid var(--rule-strong);
	}
	.stage-art {
		display: flex;
		justify-content: center;
		width: calc(19 * var(--u));
		min-width: 120px;
		justify-self: end;
	}
	@media (max-width: 760px) {
		.hero-cast {
			width: min(320px, 100%);
			margin: 0;
		}
	}
	@media (max-width: 640px) {
		.stage-art {
			grid-area: art;
			justify-self: start;
			width: 140px;
		}
	}
</style>
