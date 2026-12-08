<script lang="ts">
	import Critter from '../critters/Critter.svelte';
	import { LOGO } from '../critters/logo';
	import type { Mood, Options } from '../critters/critter';

	// Each stage has a critter in the mood of that stage (direction A, the stage cast):
	// a different cast critter for Spec, Plan, Build and Check, and the logo critter for Review.
	type Cast = { mood: Mood; options: Options };

	const stages = [
		{
			id: 'spec',
			cast: { mood: 'yours', options: { character: 2, color: 4 } } as Cast,
			name: 'Spec',
			text: 'The agent asks you questions and writes the spec with you.'
		},
		{
			id: 'plan',
			cast: { mood: 'waiting', options: { character: 9, color: 3 } } as Cast,
			name: 'Plan',
			text: 'The agent reads the code and plans the change in each repo, and the order to merge them.'
		},
		{
			id: 'build',
			cast: { mood: 'working', options: { character: 1, color: 0, laptop: true } } as Cast,
			name: 'Build',
			text: 'The agent builds in its own worktrees and opens draft PRs.'
		},
		{
			id: 'check',
			cast: { mood: 'permission', options: { character: 8, color: 10 } } as Cast,
			name: 'Check',
			text: 'New agents review each pull request, and the agent checks each scenario in the spec.'
		},
		{
			id: 'review',
			cast: { mood: 'shipped', options: { ...LOGO, role: 'logo' } } as Cast,
			name: 'Review',
			text: 'The agent shows you the build beside the concept, answers the review comments and merges in order. Then the critter gets a party hat.'
		}
	];
</script>

<section class="stages page" aria-labelledby="stages-title">
	<h2 id="stages-title">The five stages</h2>
	<ol>
		{#each stages as stage, i (stage.id)}
			<li data-testid="stage">
				<span class="num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
				<div class="copy">
					<h3>{stage.name}</h3>
					<p>{stage.text}</p>
				</div>
				<div class="art"><Critter name="stage-{stage.id}" mood={stage.cast.mood} size={150} options={stage.cast.options} /></div>
			</li>
		{/each}
	</ol>
</section>

<style>
	.stages {
		margin-top: max(28px, calc(3.2 * var(--u)));
		border-top: 1.5px solid var(--rule-strong);
		padding-top: max(24px, calc(2.6 * var(--u)));
	}

	h2 {
		font-size: max(2rem, calc(6.05 * var(--u)));
		letter-spacing: -0.02em;
	}

	ol {
		list-style: none;
		margin: calc(0.6 * var(--u)) 0 0;
		padding: 0;
	}

	/* Numeral 5%-18%, a short rule at 18.4%, text from 21.5%, sketch at the right. */
	li {
		display: grid;
		grid-template-columns: calc(13 * var(--u)) minmax(0, 1fr) calc(20 * var(--u));
		align-items: center;
		
		min-height: calc(11.5 * var(--u));
		padding-block: calc(0.3 * var(--u));
		border-bottom: 1px solid var(--rule);
	}

	li:last-child {
		border-bottom: 0;
	}

	.num {
		position: relative;
		align-self: center;
		font-weight: 650;
		font-size: max(2.75rem, calc(9.7 * var(--u)));
		line-height: 1;
		color: var(--tan);
		font-variant-numeric: lining-nums;
		letter-spacing: -0.02em;
		margin-left: calc(0.4 * var(--u));
	}

	/* The short vertical rule between the numeral and the text. */
	.num::after {
		content: '';
		position: absolute;
		left: calc(13.4 * var(--u));
		top: 12%;
		height: 76%;
		border-left: 1.5px solid var(--rule-strong);
	}

	.copy {
		padding-left: calc(3.2 * var(--u));
		padding-right: calc(2 * var(--u));
	}

	h3 {
		font-size: max(1.5rem, calc(4.33 * var(--u)));
		letter-spacing: -0.01em;
	}

	.copy p {
		margin-top: calc(0.3 * var(--u));
		font-size: max(1.0625rem, calc(2.2 * var(--u)));
		line-height: 1.2;
		max-width: calc(48.5 * var(--u));
	}

	.art {
		display: flex;
		justify-content: center;
		width: calc(19 * var(--u));
		justify-self: end;
	}

	.art :global(.tc) {
		width: min(150px, calc(11 * var(--u)));
		min-width: 96px;
		height: auto;
		aspect-ratio: 1;
	}

	@media (max-width: 640px) {
		li {
			grid-template-columns: 64px minmax(0, 1fr);
			grid-template-areas: 'num copy' '. art';
			row-gap: 8px;
			padding-block: 16px;
		}

		.num {
			grid-area: num;
		}

		.num::after {
			display: none;
		}

		.copy {
			grid-area: copy;
			padding: 0;
		}

		.art {
			grid-area: art;
			justify-content: flex-start;
			justify-self: start;
			width: auto;
		}

		.art :global(.tc) {
			width: 120px;
		}
	}
</style>
