<script lang="ts">
	import TopBar from '../../lib/layout/TopBar.svelte';
	import Footer from '../../lib/layout/Footer.svelte';
	import Share from '../../lib/layout/Share.svelte';
	import ReleaseHead from '../../lib/ReleaseHead.svelte';
	import { releases, splitNotes } from '../../lib/releases';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const description = 'Every release of Spec Studio, newest first, with its notes.';
</script>

<svelte:head>
	<title>Changelog · Spec Studio</title>
	<meta name="description" content={description} />
	<meta name="color-scheme" content="light dark" />
</svelte:head>

<Share slug="changelog" path="/changelog/" title="Spec Studio changelog" {description} />

<TopBar />

<main class="page guide-page changelog-page" data-testid="changelog">
	<h1>Changelog</h1>
	<p class="summary">Every release of Spec Studio, newest first.</p>

	{#if releases.length === 0}
		<p class="empty">No release yet.</p>
	{:else}
		<ol>
			{#each releases as release (release.version)}
				{@const html = data.notes[release.version] ?? ''}
				<li id={`v${release.version}`} data-testid="release">
					<div class="head">
						<ReleaseHead tag="h2" version={release.version} date={release.date} summary={splitNotes(release.notes).first} />
					</div>
					{#if html}<div class="more" data-testid="release-more">{@html html}</div>{/if}
				</li>
			{/each}
		</ol>
	{/if}
</main>

<Footer />

<style>
	ol {
		margin: max(24px, calc(3 * var(--u))) 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		padding-block: max(20px, calc(2.4 * var(--u)));
		border-top: 1px solid var(--rule);
		scroll-margin-top: 16px;
	}

	li:last-child {
		border-bottom: 1px solid var(--rule);
	}

	li:target .head {
		box-shadow: -10px 0 0 -7px var(--rule-strong);
	}

	.head {
		font-size: 1.1875rem;
	}

	.more {
		margin-top: 0.8em;
		font-size: 1rem;
		line-height: 1.5;
		color: var(--ink-soft);
		overflow-wrap: anywhere;
	}

	.more :global(p) {
		margin: 0 0 0.6em;
	}

	.more :global(ul) {
		margin: 0 0 0.6em;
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
		margin-top: 24px;
		font-style: italic;
		color: var(--ink-soft);
	}
</style>
