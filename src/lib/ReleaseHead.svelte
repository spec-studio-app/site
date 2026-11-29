<script lang="ts">
	import { formatDate } from './releases';

	// The heading row of a release (the version, then the date) and its
	// summary, the first line of the notes. The home page and the changelog
	// page both use it. On the changelog page the row is a heading (`tag`), so
	// a screen reader can move from release to release.
	let {
		version,
		date,
		summary,
		tag = 'span'
	}: { version: string; date: string; summary: string; tag?: 'span' | 'h2' | 'h3' } = $props();
</script>

<svelte:element this={tag} class="heading">
	<span class="version">{version}</span>
	<time datetime={date}>{formatDate(date)}</time>
</svelte:element>
<span class="notes">{summary}</span>

<style>
	.heading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25em 0.9em;
		/* As a heading, it keeps the look of the row. */
		margin: 0;
		font-size: inherit;
		font-weight: 400;
		letter-spacing: normal;
		line-height: inherit;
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
</style>
