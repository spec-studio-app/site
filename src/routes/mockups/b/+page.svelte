<script lang="ts">
	// Direction B: the crowd. The logo critter stars in the hero and in every
	// stage; under the install line a crowd of specs, in the app's name-based
	// variety, breathes and hops when you point at one.
	import MockPage from '../../../lib/mockups/MockPage.svelte';
	import C from '../../../lib/mockups/MockCritter.svelte';

	const chars = ['c01-round-bear', 'c03-bean-cat', 'c04-pear-sprout', 'c05-drop-tuft', 'c06-squat-horns', 'c07-round-leaf', 'c08-bean-plain', 'c09-square-stripes', 'c10-pear-cat', 'c02-square-antenna'];
	// A fixed pseudo-random crowd, as names would give.
	const crowd = Array.from({ length: 16 }, (_, i) => {
		const h = (i * 2654435761) >>> 0;
		const asleep = i === 4 || i === 13;
		const shipped = i === 9;
		const base = chars[h % 10];
		const art = asleep && base !== 'c02-square-antenna' ? `${base}-asleep` : shipped && base !== 'c02-square-antenna' ? `${base}-shipped` : base;
		return { art, tint: [0, 40, -60, 120, 0, -150, 80, 0, 200][(h >>> 8) % 9], size: 54 + ((h >>> 12) % 5) * 7, delay: ((h >>> 4) % 30) / 10, asleep, shipped };
	});
	const star: Record<string, { art: string; motion: 'hop' | 'breathe' | 'bob' | 'wiggle' | 'party'; badge?: '' | '!' | '...' }> = {
		spec: { art: 'logo-m03-yours', motion: 'hop' },
		plan: { art: 'logo-m03-yours', motion: 'breathe', badge: '...' },
		build: { art: 'logo-m02-working', motion: 'bob' },
		check: { art: 'logo-m04-permission', motion: 'wiggle' },
		merge: { art: 'logo-m05-shipped', motion: 'party' }
	};
</script>

<MockPage label="B · The crowd">
	{#snippet peek()}
		<div class="hero-star"><C art="logo-m03-yours" size="100%" motion="breathe" /></div>
	{/snippet}
	{#snippet below()}
		<div class="crowd">
			{#each crowd as c, i (i)}
				<C art={c.art} size={c.size} tint={c.tint} delay={c.delay} motion={c.asleep ? 'sleep' : c.shipped ? 'party' : 'breathe'} badge={c.asleep ? 'z' : ''} flip={i % 3 === 0} />
			{/each}
		</div>
	{/snippet}
	{#snippet art(id: string)}
		<div class="stage-art"><C art={star[id].art} size="min(150px, 100%)" motion={star[id].motion} badge={star[id].badge ?? ''} /></div>
	{/snippet}
	{#snippet extra()}
		<span class="sleeper"><C art="c08-bean-plain-asleep" size={48} motion="sleep" badge="z" /></span>
	{/snippet}
</MockPage>

<style>
	.hero-star {
		width: calc(14 * var(--u));
		margin-left: calc(7 * var(--u));
	}
	.crowd {
		display: flex;
		align-items: flex-end;
		gap: 4px;
		margin-top: max(20px, calc(2.4 * var(--u)));
		padding-bottom: 2px;
		border-bottom: 1.5px solid var(--rule-strong);
		overflow: hidden;
		mask-image: linear-gradient(90deg, #000 85%, transparent);
	}
	.stage-art {
		display: flex;
		justify-content: center;
		width: calc(19 * var(--u));
		min-width: 120px;
		justify-self: end;
	}
	.sleeper {
		margin-left: auto;
	}
	@media (max-width: 760px) {
		.hero-star {
			display: none;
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
