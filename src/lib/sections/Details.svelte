<script lang="ts">
	import { resolve } from '$app/paths';
	import { releases, splitNotes } from '../releases';
	import ReleaseHead from '../ReleaseHead.svelte';

	// The home page lists the newest releases by title only. Each one links to
	// its place on the changelog page, which has the full notes.
	const shown = 5;
	const items = releases.slice(0, shown).map((release) => ({ release, summary: splitNotes(release.notes).first }));
	const page = resolve('/changelog');
</script>

<section class="details page">
	<div class="requirements" data-testid="requirements">
		<h2>Requirements</h2>
		<ul>
			<li>macOS 26 or later</li>
			<li>Claude Code installed</li>
			<li>GitHub CLI (gh) signed in</li>
		</ul>
	</div>

	<div class="changelog" data-testid="changelog">
		<h2>Changelog</h2>
		{#if releases.length === 0}
			<p class="empty">No release yet.</p>
		{:else}
			<ol>
				{#each items as { release, summary } (release.version)}
					<li data-testid="release">
						<a class="row" href={`${page}#v${release.version}`}>
							<ReleaseHead version={release.version} date={release.date} {summary} />
						</a>
					</li>
				{/each}
			</ol>
			<p class="all">
				<a href={page} data-testid="all-releases">All {releases.length} {releases.length === 1 ? 'release' : 'releases'}</a>
			</p>
		{/if}
	</div>
</section>

<style>
	/* Requirements 4.9%-41.5%, a rule at 43%, the changelog from 47.8%. */
	.details {
		display: grid;
		grid-template-columns: minmax(0, 40fr) minmax(0, 53fr);
		margin-top: calc(1.5 * var(--u));
		border-top: 1.5px solid var(--rule-strong);
		padding-block: max(24px, calc(2.6 * var(--u)));
	}

	.requirements {
		padding-right: calc(3 * var(--u));
	}

	.changelog {
		padding-left: calc(4.6 * var(--u));
		border-left: 1.5px solid var(--rule-strong);
	}

	h2 {
		font-size: max(1.75rem, calc(4.3 * var(--u)));
		letter-spacing: -0.015em;
	}

	ul,
	ol {
		margin: calc(1.6 * var(--u)) 0 0;
		padding: 0;
		font-size: max(1.0625rem, calc(2.16 * var(--u)));
		line-height: 1.38;
	}

	ul {
		padding-left: 1.4em;
	}

	ol {
		list-style: none;
	}

	.details > div {
		min-width: 0;
	}

	ol li {
		border-top: 1px solid var(--rule);
	}

	ol li:last-child {
		border-bottom: 1px solid var(--rule);
	}

	.row {
		display: block;
		padding-block: calc(1.1 * var(--u));
		color: inherit;
		text-decoration: none;
	}

	.row:hover :global(.notes),
	.row:focus-visible :global(.notes) {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.row:focus-visible {
		outline: 2px solid var(--rule-strong);
		outline-offset: 2px;
	}

	.all {
		margin-top: calc(1.4 * var(--u));
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.all a {
		text-underline-offset: 3px;
	}

	.all a::after {
		content: ' →';
	}

	.empty {
		margin-top: calc(1.6 * var(--u));
		font-style: italic;
		font-size: max(1.0625rem, calc(2.05 * var(--u)));
		color: var(--ink-soft);
	}

	@media (max-width: 760px) {
		.details {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 24px;
		}

		.requirements {
			padding-right: 0;
		}

		.changelog {
			padding-left: 0;
			padding-top: 24px;
			border-left: 0;
			border-top: 1px solid var(--rule);
		}
	}
</style>
