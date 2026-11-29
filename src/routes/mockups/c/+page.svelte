<script lang="ts">
	// Direction C: peek and play. Critters peek in from the edge of each
	// section as it scrolls into view, lean toward the pointer, and hop when you
	// point at them. The logo critter peeks over the hero line, as now.
	import MockPage from '../../../lib/mockups/MockPage.svelte';
	import C from '../../../lib/mockups/MockCritter.svelte';
	import { inview } from '../../../lib/mockups/inview';

	const peekers: Record<string, string> = {
		spec: 'c03-bean-cat-yours',
		plan: 'c06-squat-horns-yours',
		build: 'c04-pear-sprout-yours',
		check: 'c01-round-bear-yours',
		merge: 'c07-round-leaf-shipped'
	};
	let lean = $state(0);
	function onmove(e: PointerEvent) {
		lean = Math.max(-1, Math.min(1, (e.clientX / innerWidth) * 2 - 1));
	}
</script>

<svelte:window onpointermove={onmove} />

<MockPage label="C · Peek and play">
	{#snippet peek()}
		<div class="hero-peek" style:--lean={lean}><div class="rise"><C art="logo-m03-yours" size="100%" motion="none" /></div></div>
	{/snippet}
	{#snippet art(id: string, i: number)}
		<div class="edge" class:left={i % 2 === 1} use:inview style:--lean={lean}>
			<div class="slide"><C art={peekers[id]} size="100%" motion="breathe" delay={i * 0.4} flip={i % 2 === 1} /></div>
		</div>
	{/snippet}
	{#snippet extra()}
		<span class="sleeper"><C art="c05-drop-tuft-asleep" size={48} motion="sleep" badge="z" /></span>
	{/snippet}
</MockPage>

<style>
	.hero-peek {
		width: calc(15 * var(--u));
		margin-left: calc(7 * var(--u));
		height: calc(9 * var(--u));
		overflow: hidden;
		border-bottom: 1.5px solid var(--rule-strong);
	}
	.rise {
		transform: translateY(4%) rotate(calc(var(--lean) * 6deg));
		transform-origin: 50% 100%;
		transition: transform 0.4s cubic-bezier(0.3, 0.7, 0.4, 1);
	}
	.edge {
		width: 120px;
		height: 120px;
		overflow: hidden;
		justify-self: end;
		align-self: end;
		border-right: 1.5px solid var(--rule-strong);
	}
	.slide {
		width: 120px;
		transform: translateX(105%);
		transition: transform 0.7s cubic-bezier(0.3, 0.7, 0.4, 1);
	}
	.edge:global([data-inview]) .slide {
		transform: translate(38%, 8%) rotate(calc(-10deg + var(--lean) * 4deg));
	}
	@media (prefers-reduced-motion: reduce) {
		.slide,
		.edge:global([data-inview]) .slide {
			transform: translate(38%, 8%) rotate(-10deg);
			transition: none;
		}
		.rise {
			transition: none;
			transform: translateY(4%);
		}
	}
	.sleeper {
		margin-left: auto;
	}
	@media (max-width: 760px) {
		.hero-peek {
			display: none;
		}
	}
	@media (max-width: 640px) {
		.edge {
			grid-area: art;
			justify-self: end;
			height: 90px;
			width: 100px;
		}
		.slide {
			width: 100px;
		}
	}
</style>
