<script lang="ts">
	import { releases, formatDate, splitNotes } from '../releases';

	// The HTML of each release's notes after the first line, by version. The
	// page's server load renders it at build time (src/lib/server/notes.ts).
	let { notes }: { notes: Record<string, string> } = $props();

	// The first line of the notes is the summary under the heading row. Only
	// the newest release is open.
	const items = $derived(
		releases.map((release, index) => ({
			release,
			first: splitNotes(release.notes).first,
			html: notes[release.version] ?? '',
			open: index === 0
		}))
	);
</script>

{#snippet head(version: string, date: string, first: string)}
	<span class="heading">
		<span class="version">{version}</span>
		<time datetime={date}>{formatDate(date)}</time>
	</span>
	<span class="notes">{first}</span>
{/snippet}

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
				{#each items as item (item.release.version)}
					<li data-testid="release">
						{#if item.html}
							<details open={item.open}>
								<summary>
									{@render head(item.release.version, item.release.date, item.first)}
									<span class="chevron" aria-hidden="true"></span>
								</summary>
								<div class="more" data-testid="release-more">{@html item.html}</div>
							</details>
						{:else}
							<div class="row">{@render head(item.release.version, item.release.date, item.first)}</div>
						{/if}
					</li>
				{/each}
			</ol>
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

	summary,
	.row {
		position: relative;
		display: block;
		padding-block: calc(1.1 * var(--u));
		padding-right: 2em;
	}

	summary {
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--rule-strong);
		outline-offset: 2px;
	}

	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25em 0.9em;
	}

	.version {
		font-family: var(--mono);
		font-weight: 600;
		font-size: 0.9em;
	}

	time {
		font-family: var(--mono);
		font-size: 0.78em;
		color: var(--ink-soft);
	}

	.version,
	time {
		font-variant-numeric: tabular-nums lining-nums;
	}

	.notes {
		display: block;
		margin-top: 0.25em;
		overflow-wrap: anywhere;
	}

	/* A small chevron that turns when the release opens. */
	.chevron {
		position: absolute;
		top: calc(1.1 * var(--u) + 0.45em);
		right: 0.3em;
		width: 0.5em;
		height: 0.5em;
		border-right: 1.5px solid var(--ink-soft);
		border-bottom: 1.5px solid var(--ink-soft);
		transform: rotate(45deg);
		transition: transform 160ms ease;
	}

	details[open] .chevron {
		transform: translateY(0.2em) rotate(-135deg);
	}

	summary:hover .chevron {
		border-color: var(--ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.chevron {
			transition: none;
		}
	}

	.more {
		padding-bottom: calc(1.3 * var(--u));
		font-size: 0.86em;
		line-height: 1.45;
		color: var(--ink-soft);
		overflow-wrap: anywhere;
	}

	.more :global(p) {
		margin: 0 0 0.6em;
	}

	.more :global(ul) {
		margin: 0;
		padding-left: 1.1em;
		list-style: disc;
	}

	.more :global(li) {
		margin-bottom: 0.45em;
		padding-left: 0.2em;
	}

	.more :global(li::marker) {
		color: var(--ink-soft);
	}

	.more :global(:last-child) {
		margin-bottom: 0;
	}

	/* A code block wraps, so a long command stays in the column. */
	.more :global(pre) {
		margin: 0 0 0.6em;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.more :global(code) {
		font-family: var(--mono);
		font-size: 0.88em;
	}

	.more :global(a) {
		color: inherit;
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
