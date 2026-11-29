<script lang="ts">
	import { formatDate } from './releases';

	// The heading row of a release (the version, then the date) and its
	// summary, the first line of the notes. The home page and the changelog
	// page both use it.
	let { version, date, summary }: { version: string; date: string; summary: string } = $props();
</script>

<span class="heading">
	<span class="version">{version}</span>
	<time datetime={date}>{formatDate(date)}</time>
</span>
<span class="notes">{summary}</span>

<style>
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
</style>
