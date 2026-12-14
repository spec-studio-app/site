/**
 * The diagram of the story "Two specs, one release" (src/lib/claude-tools.ts,
 * `story`), as a pure function of time: `frame(t)` gives the state of every part
 * at `t` seconds. MessagingStory.svelte draws it. The same `t` always gives the
 * same picture, so the server draws the end (`frame(TOTAL)`) for the page with
 * no script and for reduced motion, and the tests can read the timeline.
 *
 * The drawing is 500 × 400 units (the SVG's viewBox). From
 * specs/messaging-story/design/prototype.html.
 */
import type { Mood } from './critters/critter';
import { story } from './claude-tools';

export type Session = 'chat' | 'checkout' | 'billing';
export type Node = Session | 'user';
type Point = [number, number];
type Curve = { a: Point; b: Point; c: Point };

export const W = 500;
export const H = 400;

/** The point of each node: the middle of its critter is 8 units above it, its name under it. */
export const PLACES: Record<Node, Point> = {
	user: [250, 52],
	chat: [250, 190],
	checkout: [84, 262],
	billing: [416, 262]
};

/** The sessions, with the name, the critter options and the moods that the story uses. */
export const SESSIONS: {
	id: Session;
	name: string;
	options: { character?: number; color?: number };
	moods: Mood[];
}[] = [
	{
		id: 'chat',
		name: 'release chat',
		options: { character: 4, color: 6 },
		moods: ['asleep', 'working', 'shipped']
	},
	{
		id: 'checkout',
		name: 'checkout-redesign',
		options: {},
		moods: ['permission', 'waiting', 'working', 'shipped']
	},
	{
		id: 'billing',
		name: 'billing-fix',
		options: {},
		moods: ['permission', 'waiting', 'shipped']
	}
];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const out = (k: number) => 1 - (1 - k) ** 3;
/** An ease that goes a little past 1, then back: the burst of the collision. */
const back = (k: number) => 1 + 2.9 * (k - 1) ** 3 + 1.9 * (k - 1) ** 2;

const middle = (n: Node): Point => [PLACES[n][0], PLACES[n][1] - 8];

/** Where a line leaves a node: from the critter's side, or under its name when it goes straight down. */
function endpoint(n: Node, to: Node): Point {
	const a = middle(n);
	const b = middle(to);
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const l = Math.hypot(dx, dy);
	const r = dy > Math.abs(dx) * 1.5 ? 58 : dy < -Math.abs(dx) * 1.5 ? 38 : 34;
	return [a[0] + (dx / l) * r, a[1] + (dy / l) * r];
}

const key = (a: Node, b: Node) => [a, b].sort().join('|');
const BEND: Record<string, number> = {
	'billing|chat': -0.14,
	'chat|checkout': -0.14,
	'chat|user': 0.1
};

/** One curve for each pair of nodes, the same in both directions; `f` to `t` gives its direction. */
function curve(f: Node, t: Node, bend = BEND[key(f, t)]): Curve {
	const [x, y] = [f, t].sort() as [Node, Node];
	const a = endpoint(x, y);
	const b = endpoint(y, x);
	const c: Point = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend];
	return f === x ? { a, b, c } : { a: b, b: a, c };
}

const at = (q: Curve, t: number): Point => [
	(1 - t) ** 2 * q.a[0] + 2 * (1 - t) * t * q.c[0] + t * t * q.b[0],
	(1 - t) ** 2 * q.a[1] + 2 * (1 - t) * t * q.c[1] + t * t * q.b[1]
];
const n1 = (x: number) => x.toFixed(1);
const path = (q: Curve) => `M${n1(q.a[0])} ${n1(q.a[1])}Q${n1(q.c[0])} ${n1(q.c[1])} ${n1(q.b[0])} ${n1(q.b[1])}`;

/** A move: from, to, its start in the beat (s), and the word on its envelope. */
type Move = [Node, Node, number, string?];
type BeatScene = {
	mood: Record<Session, Mood>;
	moves: Move[];
	reads?: number;
	mark?: ['q' | 'ok', number];
	cut?: number;
	min: number;
};

const SCENES: BeatScene[] = [
	{
		mood: { chat: 'asleep', checkout: 'permission', billing: 'permission' },
		moves: [],
		min: 3.8
	},
	{
		mood: { chat: 'working', checkout: 'waiting', billing: 'waiting' },
		moves: [],
		reads: 0.4,
		min: 3.6
	},
	{
		mood: { chat: 'working', checkout: 'working', billing: 'waiting' },
		moves: [
			['chat', 'checkout', 0.6, 'go'],
			['chat', 'billing', 0.6, 'wait']
		],
		min: 3.4
	},
	{
		mood: { chat: 'working', checkout: 'waiting', billing: 'waiting' },
		moves: [
			['checkout', 'chat', 0.3],
			['chat', 'user', 1.5]
		],
		mark: ['q', 2.6],
		min: 4.2
	},
	{
		mood: { chat: 'working', checkout: 'working', billing: 'waiting' },
		moves: [
			['user', 'chat', 0.3],
			['chat', 'checkout', 1.6]
		],
		mark: ['ok', 0.5],
		min: 3.8
	},
	{
		mood: { chat: 'working', checkout: 'working', billing: 'waiting' },
		moves: [
			['checkout', 'chat', 1.3],
			['billing', 'chat', 1.3]
		],
		cut: 0.4,
		min: 3.8
	}
];
if (SCENES.length !== story.beats.length) throw new Error('story-scene.ts has a scene for each beat of story.beats');

/** How long an envelope flies, and how long the shipped tag takes to fill. */
const FLY = 1.1;
const FILL = 0.45;
const SHIP = SCENES[5].cut! + FILL;

/** Each beat lasts as long as its words need to read, and at least its `min`. */
export const DURATIONS = SCENES.map((s, i) => Math.max(s.min, clamp(1.2 + 0.22 * story.beats[i].text.split(/\s+/).length, 3.2, 5.8)));
export const START = DURATIONS.map((_, i) => DURATIONS.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = DURATIONS.reduce((a, b) => a + b, 0);
/** The number of beats; `beatAt` gives it at the end. */
export const BEATS = SCENES.length;

/** The beat at `t` (0-based), or BEATS at the end. */
export function beatAt(t: number): number {
	if (t >= TOTAL) return BEATS;
	return Math.max(
		0,
		START.findLastIndex((s) => s <= t)
	);
}

/** The messages in the order of the story, each on its pair's curve. */
const MESSAGES = SCENES.flatMap((s, i) =>
	s.moves.map(([f, t, start, label]) => ({
		beat: i,
		f,
		t,
		start,
		label,
		q: curve(f, t),
		pair: key(f, t)
	}))
);
/** The pairs of nodes that a message uses, in the order of their first message. */
const PAIRS = [...new Set(MESSAGES.map((m) => m.pair))];
/** The dotted lines of beat 2: the release chat reads the state of the two sessions. */
export const READS = (['checkout', 'billing'] as const).map((n) => path(curve('chat', n, n === 'checkout' ? 0.26 : -0.26)));

/** The burst of the collision: a star where the two tags meet. */
export const BURST: Point = [250, 344];
export const BURST_PATH =
	Array.from({ length: 16 }, (_, j) => {
		const r = j % 2 ? 7 : 15;
		const a = (j / 16) * Math.PI * 2 - Math.PI / 2;
		return `${j ? 'L' : 'M'}${n1(BURST[0] + Math.cos(a) * r)} ${n1(BURST[1] + Math.sin(a) * r * 0.8)}`;
	}).join('') + 'Z';

/** A tag's place: `x` in units, and `anchor`, the share of its own width left of `x` (0.5: centred). */
export type TagPlace = { x: number; anchor: number; opacity: number };

export type Frame = {
	/** The beat (0-based), or BEATS at the end. */
	beat: number;
	moods: Record<Session, Mood>;
	/** Each message's line: its path, and how much of it is drawn (0 to 1), from its sender. */
	lines: { d: string; drawn: number }[];
	/** The envelopes in flight. */
	envelopes: { x: number; y: number; label?: string }[];
	/** For each pair that a message used: the numbers of those beats beside its line. */
	badges: {
		pair: string;
		shown: boolean;
		items: { x: number; y: number; n: number }[];
	}[];
	/** The opacity of the dotted lines of beat 2. */
	reads: number;
	left: TagPlace;
	right: TagPlace;
	/** The left tag says "release · 2 changes", with both dots. */
	merged: boolean;
	/** The share of the merged tag filled with tan: the release shipped. */
	fill: number;
	burst: { opacity: number; scale: number };
	/** The mark beside the user: a question, then a tick. */
	mark: 'q' | 'ok' | null;
	/** The fill of each segment of the bar (0 to 1). */
	segments: number[];
};

/** The state of the whole diagram at `t` seconds. */
export function frame(t: number): Frame {
	const i = beatAt(t);
	const end = i >= BEATS;
	const bt = end ? 0 : t - START[i];
	const scene = SCENES[Math.min(i, BEATS - 1)];
	const shipped = end || (i === BEATS - 1 && bt >= SHIP);
	const moods = Object.fromEntries((Object.keys(scene.mood) as Session[]).map((n) => [n, shipped ? 'shipped' : scene.mood[n]])) as Record<Session, Mood>;

	const lines: Frame['lines'] = [];
	const envelopes: Frame['envelopes'] = [];
	const done = new Map<string, Set<number>>();
	const flying = new Set<string>();
	for (const m of MESSAGES) {
		const k = m.beat < i ? 1 : m.beat > i ? 0 : clamp((bt - m.start) / FLY);
		const e = ease(k);
		lines.push({ d: path(m.q), drawn: k > 0 ? e : 0 });
		if (k > 0 && k < 1) {
			const [x, y] = at(m.q, e);
			envelopes.push({ x, y, label: m.label });
			flying.add(m.pair);
		}
		if (k >= 1) done.set(m.pair, (done.get(m.pair) ?? new Set()).add(m.beat + 1));
	}

	// Into the open middle of the diagram (to the right of the vertical line), never on a critter or a name.
	const badges = PAIRS.map((pair) => {
		const numbers = [...(done.get(pair) ?? [])];
		const [a, b] = pair.split('|') as [Node, Node];
		const q = curve(a, b);
		const vertical = Math.abs(q.a[0] - q.b[0]) < 20;
		const [mx, my] = at(q, vertical ? 0.55 : 0.5);
		const step = 19;
		const w = (numbers.length - 1) * step;
		let x0: number;
		let y: number;
		if (vertical) {
			x0 = mx + 18;
			y = my;
		} else {
			const dx = 250 - mx;
			const dy = 345 - my;
			const dl = Math.hypot(dx, dy);
			const px = mx + (dx / dl) * 30;
			y = my + (dy / dl) * 30;
			x0 = mx < 250 ? px - w : px;
		}
		return {
			pair,
			shown: !flying.has(pair),
			items: numbers.map((n, j) => ({ x: x0 + j * step, y, n }))
		};
	});

	const reads = i > 1 ? 0 : i < 1 ? 0 : clamp((bt - SCENES[1].reads!) / 0.8);

	// The collision: each session's tag leaves from under it, they meet and clash; then the two tags merge into one.
	const [bx] = BURST;
	let left: TagPlace;
	let right: TagPlace;
	let burst = { opacity: 0, scale: 0 };
	if (i === 0) {
		const k = out(clamp((bt - 0.3) / 0.9));
		const hit = bt - 1.2;
		const jolt = hit > 0 && hit < 0.25 ? Math.sin(hit * 50) * 6 * (1 - hit / 0.25) : 0;
		left = {
			x: PLACES.checkout[0] + (bx - 9 - PLACES.checkout[0]) * k - jolt,
			anchor: 0.5 + 0.5 * k,
			opacity: 1
		};
		right = {
			x: PLACES.billing[0] + (bx + 9 - PLACES.billing[0]) * k + jolt,
			anchor: 0.5 - 0.5 * k,
			opacity: 1
		};
		if (hit > 0)
			burst = {
				opacity: 1,
				scale: hit < 0.28 ? 0.4 + 0.6 * back(hit / 0.28) : 1
			};
	} else if (i === 1) {
		const k = ease(clamp((bt - 1) / 0.7));
		left = { x: bx - 9 + 9 * k, anchor: 1 - 0.5 * k, opacity: 1 };
		right = {
			x: bx + 9 - 9 * k,
			anchor: 0.5 * k,
			opacity: 1 - clamp((bt - 1.5) / 0.2)
		};
		burst = { opacity: 1 - clamp((bt - (DURATIONS[1] - 1)) / 0.6), scale: 1 };
	} else {
		left = { x: bx, anchor: 0.5, opacity: 1 };
		right = { x: bx, anchor: 0.5, opacity: 0 };
	}
	const merged = i >= 2 || (i === 1 && bt >= 1.7);
	const fill = end ? 1 : i === BEATS - 1 ? clamp((bt - SCENES[5].cut!) / FILL) : 0;

	let mark: Frame['mark'] = null;
	for (let j = 0; j <= Math.min(i, BEATS - 1); j++) {
		const m = SCENES[j].mark;
		if (m && (j < i || bt >= m[1])) mark = m[0];
	}

	const segments = DURATIONS.map((d, j) => (end || j < i ? 1 : j > i ? 0 : clamp(bt / d)));
	return {
		beat: i,
		moods,
		lines,
		envelopes,
		badges,
		reads,
		left,
		right,
		merged,
		fill,
		burst,
		mark,
		segments
	};
}
