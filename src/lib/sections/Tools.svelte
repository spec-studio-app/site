<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Critter from '../critters/Critter.svelte';
	import { channels, codeParts, counts, groups, points, story, tools } from '../claude-tools';

	// The four channels sit two on each side of the agent session. The order in
	// the list is the reading order: on a phone the session comes first.
	const left = [channels[0], channels[2]];
	const right = [channels[1], channels[3]];

	let board: HTMLElement;
	let hub: HTMLElement;
	let wires: SVGSVGElement;
	let paths = $state<{ d: string; x: number; y: number }[]>([]);

	// The dashed lines join each channel to the session. They are drawn from the
	// boxes' places after the layout, and again when the board changes size.
	// Under 760 px the CSS hides them and the board stacks.
	function draw() {
		if (!board || !hub || getComputedStyle(wires).display === 'none') {
			paths = [];
			return;
		}
		const b = board.getBoundingClientRect();
		const h = hub.getBoundingClientRect();
		paths = [...board.querySelectorAll<HTMLElement>('[data-channel]')].map((el) => {
			const r = el.getBoundingClientRect();
			const onLeft = r.left < h.left;
			const x = onLeft ? r.right - b.left + 8 : r.left - b.left - 8;
			const y = r.top - b.top + 22;
			const hx = onLeft ? h.left - b.left : h.right - b.left;
			const hy = h.top - b.top + h.height / 2 + (r.top < h.top + h.height / 3 ? -16 : 16);
			const cx = (x + hx) / 2;
			return { d: `M${x} ${y} C${cx} ${y} ${cx} ${hy} ${hx} ${hy}`, x, y };
		});
	}

	onMount(() => {
		const observer = new ResizeObserver(draw);
		observer.observe(board);
		return () => observer.disconnect();
	});
</script>

{#snippet channel(c: (typeof channels)[number])}
	<li class="ch" data-channel={c.id} data-testid="channel">
		<h4>{c.title}</h4>
		<p class="job">{c.job}</p>
		<p class="text">{c.text}</p>
		<ul class="names" aria-label="{c.title}: some of its names">
			{#each c.names as name (name)}<li data-tool>{name}</li>{/each}
		</ul>
	</li>
{/snippet}

{#snippet rich(text: string)}
	{#each codeParts(text) as part, i (i)}{#if part.code}<code>{part.text}</code>{:else}{part.text}{/if}{/each}
{/snippet}

<section class="tools page" aria-labelledby="tools-title" data-testid="claude-tools">
	<h2 id="tools-title">What Spec Studio gives your coding agent</h2>
	<p class="lede">
		Spec Studio does not replace your coding agent. It sits beside its harness and gives each agent session four channels: a command line, a
		remote MCP server into your studio, hooks, and mail to the other sessions. All four read and write the same specs that the app shows.
	</p>

	<dl class="counts" data-testid="tool-counts">
		{#each counts as count (count.id)}
			<div data-count={count.id}>
				<dt>{count.label}</dt>
				<!-- The tan numeral is decoration (3:1, like the stage numbers); screen readers get the number in ink. -->
				<dd><span class="num" aria-hidden="true">{count.value}</span><span class="sr-only">{count.value}</span></dd>
			</div>
		{/each}
	</dl>
	<p class="from" data-testid="tool-versions">From Spec Studio {tools.app} and relay {tools.relay}.</p>

	<div class="board" bind:this={board} data-testid="tool-board">
		<svg class="wires" bind:this={wires} aria-hidden="true" focusable="false">
			{#each paths as p, i (i)}
				<path d={p.d} />
				<circle cx={p.x} cy={p.y} r="4" />
			{/each}
		</svg>
		<ul class="grid">
			<li class="hub" bind:this={hub} data-testid="tool-hub">
				<Critter name="tools-hub" mood="working" size={120} options={{ character: 4, color: 6, laptop: true }} />
				<h3>One agent session</h3>
				<p>A spec session or a chat, in the harness of its spec. Claude Code is the first harness.</p>
			</li>
			{@render channel(left[0])}
			{@render channel(right[0])}
			{@render channel(left[1])}
			{@render channel(right[1])}
		</ul>
	</div>

	<h3 class="sub">Every tool has one job</h3>
	<div class="cat">
		{#each groups as group (group.title)}
			<section data-testid="tool-group" aria-labelledby="group-{group.title.replace(/\W+/g, '-').toLowerCase()}">
				<h4 id="group-{group.title.replace(/\W+/g, '-').toLowerCase()}">{group.title}</h4>
				<p class="why">{group.why}</p>
				<dl>
					{#each group.entries as [name, line] (name)}
						<dt data-tool>{name}</dt>
						<dd>{@render rich(line)}</dd>
					{/each}
				</dl>
			</section>
		{/each}
	</div>

	<h3 class="sub">Why it is flexible</h3>
	<ul class="flex">
		{#each points as point (point.title)}
			<li data-testid="tool-point"><b>{point.title}</b><span>{@render rich(point.text)}</span></li>
		{/each}
	</ul>

	<h3 class="sub">{story.title}</h3>
	<div class="ex">
		<p>{story.text}</p>
		<ol class="tl">
			{#each story.steps as step, i (i)}
				<li class:done={step.done} data-testid="tool-step">
					<span class="who">{step.who}</span>
					<p>{step.text}</p>
				</li>
			{/each}
		</ol>
	</div>

	<p class="more">
		<a href={resolve('/guides/[slug]', { slug: 'relay' })}>The relay guide</a>
		<a href={resolve('/guides/[slug]', { slug: 'app' })}>The app guide</a>
	</p>
</section>

<style>
	.tools {
		margin-top: max(28px, calc(3.2 * var(--u)));
		border-top: 1.5px solid var(--rule-strong);
		padding-block: max(24px, calc(2.6 * var(--u)));
	}

	h2 {
		font-size: max(2rem, calc(6.05 * var(--u)));
		letter-spacing: -0.02em;
	}

	code,
	.names li,
	.cat dt,
	.who {
		font-family: var(--mono);
	}

	code {
		font-size: 0.86em;
		/* A flag never breaks after its two dashes. */
		white-space: nowrap;
	}

	.lede {
		margin-top: calc(1.2 * var(--u));
		max-width: calc(70 * var(--u));
		min-width: min(100%, 30ch);
		color: var(--ink-soft);
		font-size: max(1.0625rem, calc(2.2 * var(--u)));
		line-height: 1.3;
	}

	/* The counts, in the style of the stage numerals. */
	.counts {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin: calc(2.4 * var(--u)) 0 0;
		border-block: 1px solid var(--rule);
	}

	.counts div {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		padding: calc(1.2 * var(--u)) calc(1.6 * var(--u));
		border-left: 1.5px solid var(--rule-strong);
	}

	.counts div:first-child {
		border-left: 0;
		padding-left: 0;
	}

	.counts dd {
		margin: 0;
	}

	.counts .num {
		display: block;
		font-weight: 650;
		font-size: max(2.5rem, calc(7.5 * var(--u)));
		line-height: 1;
		color: var(--tan);
		font-variant-numeric: lining-nums;
		letter-spacing: -0.02em;
	}

	.counts dt {
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.from {
		margin-top: calc(0.8 * var(--u));
		font-size: max(0.9375rem, calc(1.7 * var(--u)));
		color: var(--ink-soft);
	}

	/* The diagram. */
	.board {
		position: relative;
		margin-top: calc(3.2 * var(--u));
	}

	.wires {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		overflow: visible;
	}

	.wires path {
		fill: none;
		stroke: var(--rule-strong);
		stroke-width: 1.5;
		stroke-dasharray: 5 5;
	}

	.wires circle {
		fill: var(--paper);
		stroke: var(--rule-strong);
		stroke-width: 1.5;
	}

	.grid {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 0.8fr) minmax(0, 1fr);
		grid-template-areas: 'a hub b' 'c hub d';
		gap: calc(2.4 * var(--u)) calc(6 * var(--u));
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.grid > :global(li:nth-child(2)) { grid-area: a; }
	.grid > :global(li:nth-child(3)) { grid-area: b; }
	.grid > :global(li:nth-child(4)) { grid-area: c; }
	.grid > :global(li:nth-child(5)) { grid-area: d; }

	.hub {
		grid-area: hub;
		align-self: center;
		text-align: center;
		border: 1.5px solid var(--rule-strong);
		background: var(--box);
		padding: calc(1.6 * var(--u));
	}

	.hub :global(.tc) {
		width: min(120px, calc(10 * var(--u)));
		min-width: 88px;
		height: auto;
		aspect-ratio: 1;
		margin: 0 auto;
	}

	.hub h3 {
		font-size: max(1.375rem, calc(3.2 * var(--u)));
		margin-top: 4px;
	}

	.hub p {
		margin-top: 6px;
		font-size: max(0.9375rem, calc(1.8 * var(--u)));
		color: var(--ink-soft);
	}

	.ch {
		border-top: 1.5px solid var(--rule-strong);
		padding-top: calc(1 * var(--u));
	}

	.ch h4 {
		margin: 0;
		font-size: max(1.25rem, calc(2.9 * var(--u)));
		line-height: 1;
		letter-spacing: -0.015em;
	}

	.job,
	.cat .why {
		font-style: italic;
		color: var(--ink-soft);
		font-size: max(0.9375rem, calc(1.8 * var(--u)));
		margin-top: 4px;
	}

	.ch .text {
		margin-top: calc(0.6 * var(--u));
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.names {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: calc(0.8 * var(--u)) 0 0;
		padding: 0;
		list-style: none;
	}

	.names li {
		font-size: max(0.8125rem, calc(1.5 * var(--u)));
		line-height: 1.5;
		border: 1px solid var(--rule);
		padding: 1px 7px;
		background: var(--box);
	}

	.sub {
		margin-top: calc(4.4 * var(--u));
		font-size: max(1.5rem, calc(4.33 * var(--u)));
		letter-spacing: -0.01em;
	}

	/* The catalogue. */
	.cat {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin-top: calc(1.6 * var(--u));
		border-top: 1px solid var(--rule);
	}

	.cat section {
		padding: calc(1.6 * var(--u)) calc(2 * var(--u)) calc(2 * var(--u));
		border-bottom: 1px solid var(--rule);
		border-left: 1px solid var(--rule);
	}

	.cat section:nth-child(3n + 1) {
		border-left: 0;
		padding-left: 0;
	}

	.cat h4 {
		margin: 0;
		font-size: max(1.1875rem, calc(2.6 * var(--u)));
		line-height: 1.05;
	}

	.cat dl {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 6px 12px;
		margin: calc(1 * var(--u)) 0 0;
		font-size: max(0.9375rem, calc(1.8 * var(--u)));
		line-height: 1.3;
	}

	.cat dt {
		font-size: 0.86em;
		line-height: 1.5;
		color: var(--sky-ink);
		white-space: nowrap;
	}

	.cat dd {
		margin: 0;
	}

	/* Why it is flexible. */
	.flex {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: calc(2.4 * var(--u));
		margin: calc(1.6 * var(--u)) 0 0;
		padding: 0;
		list-style: none;
	}

	.flex li {
		border-top: 1.5px solid var(--rule-strong);
		padding-top: calc(0.8 * var(--u));
	}

	.flex b {
		display: block;
		font-size: max(1.125rem, calc(2.4 * var(--u)));
		line-height: 1.1;
	}

	.flex span {
		display: block;
		margin-top: 4px;
		font-size: max(0.9375rem, calc(1.8 * var(--u)));
		color: var(--ink-soft);
	}

	/* The example. */
	.ex {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
		gap: calc(4 * var(--u));
		margin-top: calc(1.6 * var(--u));
	}

	.ex > p {
		font-size: max(1rem, calc(2 * var(--u)));
	}

	.tl {
		list-style: none;
		margin: 0;
		padding: 0;
		border-left: 1.5px solid var(--rule-strong);
	}

	.tl li {
		position: relative;
		padding: 0 0 calc(1.4 * var(--u)) 22px;
	}

	.tl li:last-child {
		padding-bottom: 0;
	}

	.tl li::before {
		content: '';
		position: absolute;
		left: -6.5px;
		top: 6px;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--paper);
		border: 1.5px solid var(--rule-strong);
	}

	.tl li.done::before {
		background: var(--tan);
		border-color: var(--tan);
	}

	.who {
		display: block;
		font-size: max(0.8125rem, calc(1.5 * var(--u)));
		line-height: 1.4;
		color: var(--ink-soft);
		overflow-wrap: anywhere;
	}

	.tl p {
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.more {
		display: flex;
		flex-wrap: wrap;
		gap: calc(3 * var(--u));
		margin-top: calc(3.2 * var(--u));
		font-size: max(1rem, calc(1.95 * var(--u)));
	}

	.more a {
		text-underline-offset: 3px;
	}

	.more a::after {
		content: ' →';
	}

	@media (max-width: 900px) {
		.cat {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.cat section:nth-child(3n + 1) {
			border-left: 1px solid var(--rule);
			padding-left: calc(2 * var(--u));
		}

		.cat section:nth-child(2n + 1) {
			border-left: 0;
			padding-left: 0;
		}

		.flex {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* A phone: the diagram stacks, the session first. */
	@media (max-width: 760px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'hub' 'a' 'b' 'c' 'd';
			gap: 18px;
		}

		.wires {
			display: none;
		}

		.ch {
			border-top: 0;
			border-left: 3px solid var(--tan);
			padding: 2px 0 2px 14px;
		}

		.counts div {
			padding: 10px 8px;
		}

		.counts .num {
			font-size: 2.25rem;
		}

		.cat,
		.flex,
		.ex {
			grid-template-columns: minmax(0, 1fr);
		}

		.cat section,
		.cat section:nth-child(3n + 1) {
			border-left: 0;
			padding-left: 0;
			padding-right: 0;
		}

		.cat dl {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}

		.cat dt {
			margin-top: 8px;
		}
	}
</style>
