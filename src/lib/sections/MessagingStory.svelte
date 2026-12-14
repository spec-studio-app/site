<script lang="ts">
	/**
	 * The story at the end of the tools section: "Two specs, one release"
	 * (specs/messaging-story). A diagram of the sessions, and one beat at a time
	 * beside it, with Back and Next, a Play button and one segment for each beat.
	 *
	 * The diagram is a pure function of time (src/lib/story-scene.ts, `frame`).
	 * The prerendered page shows the end (`frame(TOTAL)`), so without script and
	 * with reduced motion the reader sees the whole story at once, and no control
	 * that does nothing. With script and motion, the story goes to its start and
	 * waits for Play, Next or a segment. It pauses when the diagram leaves the
	 * view or the tab hides, and it never loops.
	 */
	import { onMount } from 'svelte';
	import Critter from '../critters/Critter.svelte';
	import { story, whoText } from '../claude-tools';
	import { BEATS, BURST, BURST_PATH, DURATIONS, H, PLACES, READS, SESSIONS, START, TOTAL, W, frame } from '../story-scene';

	let t = $state(TOTAL);
	let playing = $state(false);
	let scripted = $state(false);
	let still = $state(false);
	let live = $state('');
	// The page prerenders only the end's critters (shipped), to keep the page light (the
	// critter weight check of tests/critters.spec.ts). The other moods are drawn in the
	// browser when the diagram comes near the view: Critter.svelte loads the renderer then.
	let moods = $state(false);
	const f = $derived(frame(t));
	const end = $derived(f.beat >= BEATS);
	const cur = $derived(Math.min(f.beat, BEATS - 1));
	const action = $derived(t >= TOTAL ? 'replay' : playing ? 'pause' : 'play');

	const pct = (x: number, of: number) => `${((x / of) * 100).toFixed(2)}%`;
	const tag = (p: { x: number; anchor: number }) => `translate(${(-p.anchor * 100).toFixed(1)}%, -50%)`;

	let dia: HTMLElement;
	// Set in onMount: the controls call them.
	let play = () => {};
	let step = (_j: number) => {};
	let back = () => {};
	let next = () => {};

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: reduce)');
		let stopAt = Infinity;
		let started = false;
		let userPaused = false;
		let autoPaused = false;
		let last = 0;
		let raf = 0;
		let ratio = 0;

		const tick = (now: number) => {
			if (!playing) return;
			t = Math.min(TOTAL, stopAt, t + (now - last) / 1000);
			last = now;
			if (t >= TOTAL || t >= stopAt) {
				playing = false;
				// A step plays one beat, then waits as if the reader paused.
				if (t < TOTAL) userPaused = true;
				stopAt = Infinity;
				return;
			}
			raf = requestAnimationFrame(tick);
		};
		const run = () => {
			if (still) return;
			// Off screen it waits, and goes on when the diagram comes back (the observer).
			if (ratio < 0.45) {
				autoPaused = true;
				return;
			}
			playing = true;
			last = performance.now();
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(tick);
		};
		const pause = () => {
			playing = false;
			cancelAnimationFrame(raf);
		};
		const toView = () => {
			if (ratio < 0.45) dia.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'nearest' });
		};
		const go = (to: number, stop = Infinity) => {
			started = true;
			t = to;
			stopAt = stop;
			userPaused = false;
			run();
		};
		const beatNow = () => (t >= TOTAL ? BEATS : Math.max(0, START.findLastIndex((x) => x <= t)));

		play = () => {
			if (still) return;
			started = true;
			toView();
			if (t >= TOTAL) go(0);
			else if (playing) {
				userPaused = true;
				pause();
			} else {
				userPaused = false;
				run();
			}
		};
		// Go to a beat (BEATS: the end). With motion, that beat plays once and the story waits;
		// with reduced motion, the diagram shows the end of that beat at once.
		step = (j: number) => {
			j = Math.min(BEATS, Math.max(0, j));
			started = true;
			if (j === BEATS) {
				pause();
				userPaused = true;
				t = TOTAL;
			} else if (still) t = (START[j + 1] ?? TOTAL) - 0.001;
			else {
				toView();
				go(START[j] + 0.001, (START[j + 1] ?? TOTAL) - 0.001);
			}
			// Said only after a step by the reader: a story that plays by itself stays quiet.
			live = j === BEATS ? story.outcome : `Beat ${j + 1} of ${BEATS}. ${story.beats[j].text}`;
		};
		back = () => {
			const c = beatNow();
			// At the end: with motion, beat 6 plays again; with reduced motion (beat 6 already shows), beat 5.
			if (c === BEATS) return step(still ? BEATS - 2 : BEATS - 1);
			// Well into a beat that waits: Back plays that beat again; else the beat before.
			const inBeat = c < BEATS && t - START[c] > 1.2 && !playing;
			step(inBeat ? c : c - 1);
		};
		next = () => {
			const first = !started;
			step(first ? 0 : beatNow() + 1);
		};

		const setStill = () => {
			still = motion.matches;
			if (still) {
				pause();
				t = TOTAL;
			}
		};
		setStill();
		// With motion: the start, and nothing moves until the reader asks.
		if (!still) t = 0;
		scripted = true;
		const onMotion = () => {
			const was = still;
			setStill();
			if (was && !still) {
				started = false;
				t = 0;
			}
		};
		motion.addEventListener('change', onMotion);

		const observer = new IntersectionObserver(
			(entries) => {
				ratio = entries[0].intersectionRatio;
				if (!started) return;
				if (ratio < 0.2 && playing) {
					autoPaused = true;
					pause();
				} else if (ratio >= 0.45 && autoPaused && !userPaused) {
					autoPaused = false;
					run();
				}
			},
			{ threshold: [0, 0.2, 0.45, 0.8] }
		);
		observer.observe(dia);
		const near = new IntersectionObserver(
			(entries) => {
				if (!entries[0].isIntersecting) return;
				moods = true;
				near.disconnect();
			},
			{ rootMargin: '800px 0px' }
		);
		near.observe(dia);
		const onVisibility = () => {
			if (document.hidden && playing) {
				autoPaused = true;
				pause();
			} else if (!document.hidden && autoPaused && !userPaused) {
				autoPaused = false;
				run();
			}
		};
		document.addEventListener('visibilitychange', onVisibility);

		return () => {
			cancelAnimationFrame(raf);
			observer.disconnect();
			near.disconnect();
			motion.removeEventListener('change', onMotion);
			document.removeEventListener('visibilitychange', onVisibility);
		};
	});
</script>

<h3 class="sub">{story.title}</h3>
<p class="set">{story.intro}</p>

<div class="story" class:still class:paused={!playing} data-testid="story">
	<div class="col">
		<div class="dia" aria-hidden="true" bind:this={dia} data-testid="story-diagram">
			<svg class="lines" viewBox="0 0 {W} {H}">
				<g>
					{#each READS as d (d)}
						<path class="read" {d} opacity={f.reads} />
					{/each}
				</g>
				<g>
					{#each f.lines as line, j (j)}
						<path class="pair" d={line.d} pathLength="1" stroke-dasharray="1 1" stroke-dashoffset={1 - line.drawn} opacity={line.drawn > 0 ? 1 : 0} />
					{/each}
				</g>
				<g>
					{#each f.badges as badge (badge.pair)}
						<g class="badge" opacity={badge.shown ? 1 : 0}>
							{#each badge.items as item (item.n)}
								<circle cx={item.x.toFixed(1)} cy={item.y.toFixed(1)} r="8.5" />
								<text x={item.x.toFixed(1)} y={(item.y + 3.8).toFixed(1)} text-anchor="middle">{item.n}</text>
							{/each}
						</g>
					{/each}
				</g>
				<path
					class="burst"
					d={BURST_PATH}
					opacity={f.burst.opacity}
					style:transform="scale({f.burst.scale})"
					style:transform-origin="{BURST[0]}px {BURST[1]}px"
				/>
				<g>
					{#each f.envelopes as e, j (j)}
						<g class="env" transform="translate({e.x.toFixed(1)} {e.y.toFixed(1)})">
							<rect x="-12" y="-8.5" width="24" height="17" rx="1.5" />
							<path d="M-12 -8.5L0 1.5L12 -8.5" />
							{#if e.label}
								<rect class="lab" x="15" y="-8" width={e.label.length * 7 + 8} height="16" rx="8" />
								<text x="19" y="4">{e.label}</text>
							{/if}
						</g>
					{/each}
				</g>
			</svg>

			<span
				class="tag l"
				class:merged={f.merged}
				class:cut={f.fill > 0}
				class:ink={f.fill > 0.5}
				style:left={pct(f.left.x, W)}
				style:transform={tag(f.left)}
				style:--fill="{(f.fill * 100).toFixed(1)}%"
				data-testid="story-tag"
				><i class="dot a"></i><i class="dot b"></i>release<span class="plus">{' · 2 changes'}</span></span
			>
			<span class="tag" style:left={pct(f.right.x, W)} style:transform={tag(f.right)} style:opacity={f.right.opacity}><i class="dot b"></i>release</span>

			<div class="node user" style:left={pct(PLACES.user[0], W)} style:top={pct(PLACES.user[1], H)}>
				<div class="cr">
					<svg class="person" viewBox="0 0 100 100">
						<circle cx="50" cy="36" r="15" />
						<path d="M22 88 C24 64 38 56 50 56 C62 56 76 64 78 88" />
					</svg>
					<span class="mark" class:on={f.mark} data-testid="story-mark" data-v={f.mark}>
						<svg viewBox="0 0 24 24">
							{#if f.mark === 'ok'}
								<path d="M6.8 12.6l3.4 3.4 7-7.6" />
							{:else}
								<path d="M8.6 8.8a3.6 3.6 0 1 1 5.2 3.2c-1.2.6-1.8 1.4-1.8 2.7M12 18.6v.1" />
							{/if}
						</svg>
					</span>
				</div>
				<span class="nm">the user</span>
			</div>
			{#each SESSIONS as s (s.id)}
				<div class="node" style:left={pct(PLACES[s.id][0], W)} style:top={pct(PLACES[s.id][1], H)} data-node={s.id}>
					<div class="cr">
						{#each s.moods.filter((m) => moods || m === 'shipped') as m (m)}
							<span class="mood" class:on={f.moods[s.id] === m} data-mood={m}><Critter name={s.name} mood={m} size={100} options={s.options} /></span>
						{/each}
					</div>
					<span class="nm">{s.name}</span>
				</div>
			{/each}
		</div>

		<div class="ctl" hidden={!scripted || still} data-testid="story-controls">
			<button class="play" type="button" onclick={() => play()}>
				<svg viewBox="0 0 14 14" aria-hidden="true">
					{#if action === 'pause'}
						<path d="M4 2.5v9M10 2.5v9" />
					{:else if action === 'play'}
						<path class="solid" d="M3.5 2.2v9.6l8-4.8z" />
					{:else}
						<path d="M2.6 7.4A4.6 4.6 0 1 0 4 3.6M3.6 1.2v2.9h2.9" />
					{/if}
				</svg>
				<span>{action === 'replay' ? 'Replay' : action === 'pause' ? 'Pause' : 'Play'}</span>
			</button>
			<span class="segs">
				{#each DURATIONS as _, j (j)}
					<button
						class="seg"
						type="button"
						aria-label="Go to beat {j + 1}"
						aria-current={j === cur && !end ? 'step' : undefined}
						style:--k={f.segments[j].toFixed(3)}
						onclick={() => step(j)}><i></i></button
					>
				{/each}
			</span>
		</div>
	</div>

	<section class="panel" aria-label="The story, one beat at a time">
		<div class="stack" aria-hidden="true">
			{#each story.beats as beat, j (j)}
				<div class="slide" class:now={j === cur} data-testid="story-slide">
					<span class="k">{j + 1} of {BEATS}</span>
					<span class="who">
						{#each beat.who as stop, si (si)}{#if si}{' → '}{/if}{#each stop as name, ni (ni)}{#if ni}{' · '}{/if}<span class="name">{name}</span>{/each}{/each}
					</span>
					<span class="t">{beat.text}</span>
				</div>
			{/each}
		</div>
		<ol class="sr-only" aria-label="The story in full">
			{#each story.beats as beat, j (j)}
				<li data-testid="tool-step"><span class="who">{whoText(beat.who)}</span>: {beat.text}</li>
			{/each}
		</ol>
		<div class="nav" hidden={!scripted}>
			<button class="step" type="button" aria-label="Previous beat" disabled={f.beat === 0} onclick={() => back()}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
			</button>
			<button class="step" type="button" aria-label="Next beat" disabled={end} onclick={() => next()}>
				<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
			</button>
			<span class="sr-only" aria-live="polite" data-testid="story-live">{live}</span>
		</div>
		<div class="endwrap">
			<p class="end" class:hide={!end} data-testid="story-outcome">{story.outcome}</p>
		</div>
	</section>
</div>

<style>
	.sub {
		margin-top: calc(4.4 * var(--u));
		font-size: max(1.5rem, calc(4.33 * var(--u)));
		letter-spacing: -0.01em;
	}

	.set {
		margin-top: calc(1 * var(--u));
		max-width: 62ch;
		font-size: max(1rem, calc(2 * var(--u)));
		color: var(--ink-soft);
	}

	.story {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
		column-gap: calc(4 * var(--u));
		margin-top: calc(2.4 * var(--u));
		align-items: stretch;
	}

	[hidden] {
		display: none !important;
	}

	/* The diagram. */
	.dia {
		position: relative;
		aspect-ratio: 500 / 400;
		border: 1.5px solid var(--rule-strong);
		background: var(--box);
	}

	.lines {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	.pair {
		fill: none;
		stroke: var(--rule-strong);
		stroke-width: 2;
		stroke-linecap: round;
	}

	.read {
		fill: none;
		stroke: var(--sky-ink);
		stroke-width: 1.4;
		stroke-dasharray: 1 5;
		stroke-linecap: round;
	}

	.env rect {
		fill: var(--paper);
		stroke: var(--tan);
		stroke-width: 1.8;
	}

	.env path {
		fill: none;
		stroke: var(--tan);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}

	.env text {
		font: 600 11px var(--mono);
		fill: var(--ink);
	}

	.env .lab {
		fill: var(--paper);
		stroke: var(--rule-strong);
		stroke-width: 1;
	}

	.badge {
		transition: opacity 0.2s;
	}

	.badge circle {
		fill: var(--tan);
		stroke: var(--paper);
		stroke-width: 2;
	}

	.badge text {
		font: 500 11px var(--mono);
		fill: #1b1c20;
	}

	.burst {
		fill: color-mix(in srgb, var(--tan) 28%, transparent);
		stroke: var(--ink);
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.node {
		position: absolute;
		width: 16%;
		transform: translate(-50%, -50%);
		text-align: center;
	}

	.cr {
		position: relative;
		aspect-ratio: 1;
	}

	.mood {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 0.3s;
	}

	.mood.on {
		opacity: 1;
	}

	.mood :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.person {
		position: absolute;
		inset: 12%;
		width: 76%;
		height: 76%;
		fill: var(--paper);
		stroke: var(--rule-strong);
		stroke-width: 3.5;
		stroke-linecap: round;
	}

	.nm {
		display: block;
		margin-top: 1px;
		font: max(0.6875rem, calc(1.25 * var(--u))) / 1.2 var(--mono);
		color: var(--ink-soft);
		white-space: nowrap;
		text-shadow:
			0 0 3px var(--paper),
			0 0 3px var(--paper),
			0 0 2px var(--paper),
			0 0 2px var(--paper);
	}

	.mark {
		position: absolute;
		right: -8%;
		top: 16%;
		width: 32%;
		aspect-ratio: 1;
		border-radius: 50%;
		display: grid;
		place-items: center;
		background: var(--paper);
		border: 2px solid var(--tan);
		color: var(--tan);
		opacity: 0;
		transform: scale(0.6);
		transition:
			opacity 0.3s,
			transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
	}

	.mark.on {
		opacity: 1;
		transform: scale(1);
	}

	.mark svg {
		width: 72%;
		height: 72%;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* A release tag: under its session at the start; at the end the one release, filled with tan. */
	.tag {
		--fill: 0%;
		position: absolute;
		top: 86%;
		font: max(0.75rem, calc(1.4 * var(--u))) / 1 var(--mono);
		border: 1.5px solid var(--rule-strong);
		padding: 5px 10px;
		background: linear-gradient(90deg, var(--tan) var(--fill), var(--paper) var(--fill));
		color: var(--ink);
		white-space: nowrap;
		will-change: transform;
	}

	.tag.cut {
		border-color: var(--tan);
	}

	/* More than half filled: ink on the tan (also its background colour, under the gradient). */
	.tag.ink {
		color: #1b1c20;
		background-color: var(--tan);
	}

	.plus {
		display: none;
	}

	.merged .plus {
		display: inline;
	}

	.dot {
		display: inline-block;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		margin-right: 6px;
		vertical-align: -1px;
		border: 1.5px solid #1b1c20;
		box-shadow: 0 0 0 1.5px var(--paper);
	}

	.dot.a {
		background: #f8b896;
	}

	.dot.b {
		background: #f6a9c8;
	}

	.tag.l .dot.b {
		display: none;
		margin-left: -10px;
	}

	.tag.merged .dot.b {
		display: inline-block;
	}

	/* The controls under the diagram. */
	.ctl {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 12px;
		min-height: 32px;
	}

	.play {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font: max(0.875rem, calc(1.6 * var(--u))) / 1 var(--mono);
		color: var(--ink);
		background: var(--paper);
		border: 1.5px solid var(--rule-strong);
		padding: 7px 12px 7px 10px;
		cursor: pointer;
	}

	.play:hover,
	.step:hover:not(:disabled) {
		background: var(--box);
	}

	.play svg {
		width: 14px;
		height: 14px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.play svg .solid {
		fill: currentColor;
	}

	/* The bar: one segment for each beat; a click goes to that beat. */
	.segs {
		flex: 1;
		display: flex;
		gap: 6px;
		align-items: center;
	}

	.seg {
		all: unset;
		box-sizing: border-box;
		flex: 1;
		height: 22px;
		display: flex;
		align-items: center;
		cursor: pointer;
	}

	.seg i {
		display: block;
		width: 100%;
		height: 5px;
		background: var(--rule);
		position: relative;
		overflow: hidden;
		/* Thin at rest, full height on hover and for the current beat: a transform, not a layout change. */
		transform: scaleY(0.6);
		transition: transform 0.2s;
	}

	.seg i::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--tan);
		transform-origin: 0 50%;
		transform: scaleX(var(--k, 0));
	}

	.seg:hover i,
	.seg[aria-current] i {
		transform: none;
	}

	.play:focus-visible,
	.step:focus-visible {
		outline: 2px solid var(--sky-ink);
		outline-offset: 3px;
	}

	.seg:focus-visible {
		outline: 2px solid var(--sky-ink);
		outline-offset: 2px;
	}

	/* The panel: one beat at a time. All beats share one cell, so its height never jumps. */
	.panel {
		display: flex;
		flex-direction: column;
		min-height: 100%;
	}

	.stack {
		display: grid;
	}

	.slide {
		grid-area: 1 / 1;
		opacity: 0;
		visibility: hidden;
		transform: translateY(8px);
		transition:
			opacity 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			visibility 0s 0.35s;
	}

	.slide.now {
		opacity: 1;
		visibility: visible;
		transform: none;
		transition:
			opacity 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.k {
		display: block;
		font: max(0.8125rem, calc(1.5 * var(--u))) / 1 var(--mono);
		/* Small text needs 4.5:1 on the paper: in the light scheme, the tan a little toward the ink. */
		color: #855e32;
		letter-spacing: 0.04em;
	}

	@media (prefers-color-scheme: dark) {
		.k {
			color: var(--tan);
		}
	}

	.who {
		display: block;
		margin-top: calc(1.2 * var(--u));
		font: max(0.875rem, calc(1.6 * var(--u))) / 1.4 var(--mono);
		color: var(--ink-soft);
	}

	.who .name {
		white-space: nowrap;
	}

	.t {
		display: block;
		margin-top: calc(0.6 * var(--u));
		font-size: max(1.375rem, calc(3 * var(--u)));
		line-height: 1.22;
		letter-spacing: -0.01em;
		text-wrap: pretty;
	}

	.nav {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: calc(2 * var(--u));
	}

	.step {
		all: unset;
		box-sizing: border-box;
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border: 1.5px solid var(--rule-strong);
		background: var(--paper);
		color: var(--ink);
		cursor: pointer;
	}

	.step:disabled {
		border-color: var(--rule);
		color: var(--rule);
		cursor: default;
	}

	.step svg {
		width: 16px;
		height: 16px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.endwrap {
		margin-top: calc(2.4 * var(--u));
		min-height: 4.6em;
		display: flex;
		flex-direction: column;
	}

	.end {
		margin-top: auto;
		padding-top: calc(1.2 * var(--u));
		border-top: 1.5px solid var(--rule-strong);
		font-weight: 650;
		font-size: max(1.125rem, calc(2.4 * var(--u)));
		line-height: 1.25;
		transition:
			opacity 0.5s,
			transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.end.hide {
		opacity: 0;
		transform: translateY(6px);
	}

	.still .end,
	.still .mark,
	.still .slide,
	.still .mood {
		transition: none;
	}

	.paused :global(.tc *) {
		animation-play-state: paused !important;
	}

	/* A phone: the diagram above the panel. The badges are too small to read there. */
	@media (max-width: 760px) {
		.story {
			grid-template-columns: minmax(0, 1fr);
		}

		.panel {
			margin-top: 22px;
		}

		.t {
			font-size: 1.25rem;
		}

		.nm {
			font-size: 10px;
		}
	}

	@media (max-width: 560px) {
		.badge {
			display: none;
		}
	}
</style>
