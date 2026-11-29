<script lang="ts">
	/**
	 * MOCKUP ONLY. One traced critter from static/mock-critters/, with light
	 * motion in CSS. The build replaces this with a real port of the app's
	 * TracedCritter2 (code faces, blinks, recolor by name).
	 */
	import { asset } from '$app/paths';

	let {
		art,
		size = 96,
		motion = 'breathe',
		tint = 0,
		badge = '',
		delay = 0,
		hover = true,
		flip = false,
		class: className = ''
	}: {
		art: string;
		size?: number | string;
		motion?: 'breathe' | 'bob' | 'hop' | 'wiggle' | 'party' | 'sleep' | 'none';
		tint?: number;
		badge?: '' | 'z' | '!' | '...';
		delay?: number;
		hover?: boolean;
		flip?: boolean;
		class?: string;
	} = $props();

	const width = $derived(typeof size === 'number' ? `${size}px` : size);
</script>

<span
	class="critter {motion} {className}"
	class:hover
	style:--w={width}
	style:--delay="{delay}s"
	style:--tint="{tint}deg"
	aria-hidden="true"
>
	<span class="body" class:flip>
		<img src={asset(`mock-critters/${art}.svg` as Parameters<typeof asset>[0])} alt="" draggable="false" />
	</span>
	{#if badge === 'z'}
		<span class="badge z">z<small>z</small></span>
	{:else if badge === '!'}
		<span class="badge bang">!</span>
	{:else if badge === '...'}
		<span class="badge dots"><i></i><i></i><i></i></span>
	{/if}
</span>

<style>
	.critter {
		position: relative;
		display: inline-block;
		width: var(--w);
		aspect-ratio: 1;
		flex: none;
		vertical-align: bottom;
		container-type: inline-size;
	}

	.body {
		display: block;
		width: 100%;
		height: 100%;
		transform-origin: 50% 92%;
		filter: hue-rotate(var(--tint));
	}

	.body.flip img {
		transform: scaleX(-1);
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		user-select: none;
	}

	.badge {
		position: absolute;
		top: 2%;
		right: 4%;
		font-family: var(--mono);
		font-weight: 700;
		color: var(--ink);
		line-height: 1;
		font-size: 20cqw;
	}

	.z small {
		font-size: 0.7em;
		vertical-align: super;
	}

	.bang {
		color: #e7a700;
		font-size: 28cqw;
		top: -4%;
	}

	.dots {
		display: flex;
		gap: 3cqw;
		top: 6%;
	}

	.dots i {
		width: 6cqw;
		height: 6cqw;
		border-radius: 50%;
		background: var(--ink-soft);
	}

	@media (prefers-reduced-motion: no-preference) {
		.breathe .body {
			animation: breathe 3.4s ease-in-out var(--delay) infinite;
		}
		.sleep .body {
			animation: breathe 5s ease-in-out var(--delay) infinite;
		}
		.bob .body {
			animation: bob 0.9s ease-in-out var(--delay) infinite;
		}
		.hop .body {
			animation: hop 2.6s cubic-bezier(0.3, 0.7, 0.4, 1) var(--delay) infinite;
		}
		.wiggle .body {
			animation: wiggle 2.2s ease-in-out var(--delay) infinite;
		}
		.party .body {
			animation: party 1.6s cubic-bezier(0.3, 0.7, 0.4, 1) var(--delay) infinite;
		}
		.z {
			animation: z 3s ease-in-out var(--delay) infinite;
		}
		.bang {
			animation: bang 2.2s ease-in-out var(--delay) infinite;
		}
		.dots i {
			animation: dot 1.4s ease-in-out infinite;
		}
		.dots i:nth-child(2) {
			animation-delay: 0.2s;
		}
		.dots i:nth-child(3) {
			animation-delay: 0.4s;
		}
		.hover:hover .body {
			animation: hop-once 0.5s cubic-bezier(0.3, 0.7, 0.4, 1);
		}
	}

	@keyframes breathe {
		0%,
		100% {
			transform: scale(1, 1);
		}
		50% {
			transform: scale(1.025, 0.965);
		}
	}

	@keyframes bob {
		0%,
		100% {
			transform: translateY(0) rotate(-1.5deg);
		}
		50% {
			transform: translateY(-3%) rotate(1.5deg);
		}
	}

	@keyframes hop {
		0%,
		70%,
		100% {
			transform: translateY(0) scale(1, 1);
		}
		76% {
			transform: translateY(0) scale(1.06, 0.92);
		}
		84% {
			transform: translateY(-14%) scale(0.96, 1.05);
		}
		92% {
			transform: translateY(0) scale(1.04, 0.95);
		}
	}

	@keyframes hop-once {
		0%,
		100% {
			transform: translateY(0) scale(1, 1);
		}
		20% {
			transform: translateY(0) scale(1.08, 0.9);
		}
		55% {
			transform: translateY(-18%) scale(0.95, 1.06);
		}
		85% {
			transform: translateY(0) scale(1.05, 0.94);
		}
	}

	@keyframes wiggle {
		0%,
		60%,
		100% {
			transform: rotate(0);
		}
		68% {
			transform: rotate(-5deg);
		}
		76% {
			transform: rotate(5deg);
		}
		84% {
			transform: rotate(-3deg);
		}
	}

	@keyframes party {
		0%,
		100% {
			transform: translateY(0) rotate(0);
		}
		30% {
			transform: translateY(-10%) rotate(-4deg);
		}
		60% {
			transform: translateY(0) rotate(3deg);
		}
	}

	@keyframes z {
		0%,
		100% {
			opacity: 0.2;
			transform: translate(0, 0);
		}
		50% {
			opacity: 1;
			transform: translate(10%, -20%);
		}
	}

	@keyframes bang {
		0%,
		60%,
		100% {
			transform: rotate(0) scale(1);
		}
		70% {
			transform: rotate(-12deg) scale(1.15);
		}
		80% {
			transform: rotate(10deg) scale(1.15);
		}
	}

	@keyframes dot {
		0%,
		100% {
			opacity: 0.25;
		}
		50% {
			opacity: 1;
		}
	}
</style>
