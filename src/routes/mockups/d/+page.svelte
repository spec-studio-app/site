<script lang="ts">
	// Direction D: one spec's journey. The logo critter hands a small critter
	// (your spec) into the page. As you scroll, that same critter moves from
	// stage to stage and changes its mood; the stages behind it keep a footprint.
	import MockPage from '../../../lib/mockups/MockPage.svelte';
	import C from '../../../lib/mockups/MockCritter.svelte';
	import { onMount } from 'svelte';

	const mood: Record<string, { art: string; motion: 'hop' | 'breathe' | 'bob' | 'wiggle' | 'party'; badge?: '' | '!' | '...' }> = {
		spec: { art: 'c08-bean-plain-yours', motion: 'hop' },
		plan: { art: 'c08-bean-plain', motion: 'breathe', badge: '...' },
		build: { art: 'c08-bean-plain', motion: 'bob' },
		check: { art: 'c08-bean-plain', motion: 'wiggle', badge: '!' },
		merge: { art: 'c08-bean-plain-shipped', motion: 'party' }
	};
	let active = $state(-1);
	onMount(() => {
		const rows = [...document.querySelectorAll<HTMLElement>('[data-journey]')];
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) active = Math.max(active, Number((e.target as HTMLElement).dataset.journey));
			},
			{ rootMargin: '-40% 0px -40% 0px' }
		);
		rows.forEach((r) => io.observe(r));
		return () => io.disconnect();
	});
</script>

<MockPage label="D · One spec's journey">
	{#snippet peek()}
		<div class="handoff">
			<C art="logo-m03-yours" size="62%" motion="breathe" />
			<C art="c08-bean-plain-yours" size="30%" motion="hop" delay={0.8} />
		</div>
	{/snippet}
	{#snippet art(id: string, i: number)}
		<div class="spot" data-journey={i} class:here={active === i} class:past={active > i}>
			{#if active === i}
				<div class="arrive"><C art={mood[id].art} size="100%" motion={mood[id].motion} badge={mood[id].badge ?? ''} /></div>
			{:else if active > i}
				<span class="print">✓</span>
			{/if}
		</div>
	{/snippet}
</MockPage>

<style>
	.handoff {
		display: flex;
		align-items: flex-end;
		width: calc(22 * var(--u));
		margin-left: calc(4 * var(--u));
		border-bottom: 1.5px solid var(--rule-strong);
	}
	.spot {
		display: grid;
		place-items: center;
		width: 130px;
		height: 130px;
		justify-self: end;
		border: 1.5px dashed var(--rule);
		border-radius: 50%;
	}
	.spot.here {
		border-color: transparent;
	}
	.arrive {
		width: 120px;
	}
	@media (prefers-reduced-motion: no-preference) {
		.arrive {
			animation: arrive 0.6s cubic-bezier(0.3, 0.7, 0.4, 1);
		}
	}
	@keyframes arrive {
		from {
			transform: translateY(-60%) scale(0.6);
			opacity: 0;
		}
	}
	.print {
		font-family: var(--mono);
		font-size: 28px;
		color: var(--tan);
	}
	@media (max-width: 760px) {
		.handoff {
			width: min(260px, 100%);
			margin: 0;
		}
	}
	@media (max-width: 640px) {
		.spot {
			grid-area: art;
			justify-self: start;
			width: 110px;
			height: 110px;
		}
		.arrive {
			width: 100px;
		}
	}
</style>
