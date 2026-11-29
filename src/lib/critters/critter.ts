/**
 * The app's critters, as SVG: a port of `TracedCritter2` in the app
 * (Sources/SpecStudio/Views/TracedCritter2.swift). A name picks one of the ten
 * traced characters, a colour and a small variation of the face, with the same
 * hashes as `CritterTraits` (Sources/SpecStudioCore/CritterTraits.swift), so a
 * spec looks the same here as in the app. The trace comes from library.ts
 * (made by scripts/critters.ts); the face, the moods and the marks are drawn
 * here, as in `TracedCritter2Drawing`.
 *
 * The drawing is in a 100 by 100 frame. The motion is CSS (src/app.css, the
 * `tc-` classes): the SVG only names it. The critter is decoration, so it is
 * hidden from screen readers.
 */
import { characters, type Character } from './library';

export type Mood = 'asleep' | 'waking' | 'working' | 'yours' | 'permission' | 'waiting' | 'shipped';
export type Motion = 'hop' | 'bob' | 'breathe' | 'party' | 'none';

/** The body colours of the names (Critter2Drawing.colors): hue, saturation, brightness. */
export const COLORS: [number, number, number][] = [
	[0.14, 0.52, 1.0], [0.06, 0.36, 1.0], [0.94, 0.28, 1.0], [0.98, 0.42, 0.98],
	[0.77, 0.24, 0.97], [0.72, 0.17, 0.98], [0.67, 0.3, 0.97], [0.55, 0.4, 0.98],
	[0.47, 0.52, 0.84], [0.31, 0.28, 0.97], [0.2, 0.58, 0.95], [0.3, 0.24, 0.86]
];

export { LOGO } from './logo';
/** How much the logo critter's trace is squashed in height, to the proportions of the logo. */
const LOGO_HEIGHT = 0.8;

const MASK = (1n << 64n) - 1n;
const mul = (a: bigint, b: bigint) => (a * b) & MASK;
const bytes = (s: string) => new TextEncoder().encode(s);

/** What a name decides (CritterTraits.init(name:)): the colour, the eye gap and the cheek size. */
export function traits(name: string): { color: number; eyeGap: number; cheek: number } {
	let h = 0xcbf29ce484222325n;
	for (const b of bytes(name)) h = mul(h ^ BigInt(b), 0x100000001b3n);
	h ^= h >> 33n;
	h = mul(h, 0xff51afd7ed558ccdn);
	h ^= h >> 33n;
	h = mul(h, 0xc4ceb9fe1a85ec53n);
	h ^= h >> 33n;
	const pick = (n: number, shift: bigint) => Number((h >> shift) % BigInt(n));
	return { color: pick(12, 0n), eyeGap: pick(3, 32n), cheek: pick(3, 40n) };
}

/** The traced character of a name (CritterTraits.pick(name:count:)), with its own hash. */
export function pick(name: string, count = characters.length): number {
	if (count <= 0) return 0;
	let h = 0x84222325cbf29ce8n;
	for (const b of bytes(name)) h = mul(h ^ BigInt(b), 0x100000001b3n);
	h ^= h >> 31n;
	h = mul(h, 0x94d049bb133111ebn);
	h ^= h >> 29n;
	return Number(h % BigInt(count));
}

function hex(h: number, s: number, v: number): string {
	const f = (n: number) => {
		const k = (n + h * 6) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return '#' + [f(5), f(3), f(1)].map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('');
}

function hsbOf([r, g, b]: number[]) {
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const d = max - min;
	let h = 0;
	if (d > 0) {
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h /= 6;
		if (h < 0) h += 1;
	}
	return { h, s: max === 0 ? 0 : d / max, b: max };
}

const INK = '#2b2120';
const BLUSH = '#ff8c9e';
const YELLOW = '#ffcc00';
const n = (v: number) => String(Math.round(v * 100) / 100);

/** The default motion of a mood: your turn hops, work bobs, sleep breathes, a party bounces. */
const MOTION: Record<Mood, Motion> = {
	asleep: 'breathe', waking: 'none', working: 'bob', yours: 'hop', permission: 'breathe', waiting: 'breathe', shipped: 'party'
};

export type Options = {
	/** Fix the character (0 is c01) in place of the name's pick. */
	character?: number;
	/** Fix the colour (an index into COLORS) in place of the name's colour. */
	color?: number;
	/** The motion; the mood decides it when it is not set. */
	motion?: Motion;
	/** False draws a still critter: no motion and no blink. */
	animated?: boolean;
	/** More classes on the svg element. */
	class?: string;
	/** A role for tests and styles, as data-critter (for example "logo"). */
	role?: string;
	/** Draw the logo critter: the logo's proportions, and the antenna ball in the body colour (LOGO). */
	logo?: boolean;
	/** A working critter at its laptop (the Build stage): a little smaller and to the left, the laptop in front. */
	laptop?: boolean;
	/** The eyes look from side to side (the lost critter of the 404 page). */
	look?: boolean;
};

/** One critter as an SVG string, `size` pixels square. */
export function critter(name: string, mood: Mood, size = 22, options: Options = {}): string {
	const t = traits(name);
	const index = options.character ?? pick(name);
	const c: Character = characters[((index % characters.length) + characters.length) % characters.length];
	const color = options.color ?? t.color;
	const small = size < 28;
	const animated = options.animated ?? true;
	const motion = animated ? (options.motion ?? MOTION[mood]) : 'none';

	// The fit (TracedCritter2Drawing.draw): smaller and lower for a mood with a mark.
	const marked = mood === 'asleep' || mood === 'permission' || mood === 'waiting' || mood === 'shipped';
	// The laptop is this site's own: the app's working critter has no mark.
	const laptopOn = mood === 'working' && !!options.laptop;
	const box = mood === 'shipped' ? 72 : mood === 'asleep' ? 78 : marked ? 80 : laptopOn ? 82 : 92;
	const [cx, cy] = mood === 'shipped' ? [50, 62] : mood === 'asleep' ? [50, 59] : marked ? [44, 56] : laptopOn ? [42, 50] : [50, 50];
	const [bx, by, bw, bh] = c.bounds;
	// The logo critter's trace is lower; its face keeps round eyes, at the places the squash moves them to.
	const sy = options.logo ? LOGO_HEIGHT : 1;
	const k = Math.min(box / bw, box / (bh * sy));
	const bmx = bx + bw / 2;
	const bmy = by + bh / 2;
	const toFrame = (x: number, y: number) => [cx + k * (x - bmx), cy + k * sy * (y - bmy)];

	// The colours.
	const [th, ts, tb] = COLORS[color % COLORS.length];
	const dim = mood === 'asleep' ? 0.88 : mood === 'waking' ? 0.94 : 1;
	const source = hsbOf(c.body);
	const body = hex(th, ts * dim, tb);
	// Critter2.cheekColor: a deeper pink on pink and rose critters; else the blush at 85%.
	const deep = th > 0.88 || th < 0.03;
	const cheek = deep ? '#ed5c78' : BLUSH;
	const cheekOpacity = deep ? '' : ' fill-opacity=".85"';

	let trace = `<path fill="${body}" d="${c.underlay}"/>`;
	for (const p of c.parts) {
		let fill = p.fill;
		let stroke = '';
		if (p.role === 'body') {
			fill = body;
			stroke = ` stroke="${body}" stroke-width="3"`;
		} else if (p.role === 'shade') {
			const own = hsbOf([parseInt(p.fill.slice(1, 3), 16) / 255, parseInt(p.fill.slice(3, 5), 16) / 255, parseInt(p.fill.slice(5, 7), 16) / 255]);
			fill = hex(th, Math.min(1, (ts * dim * own.s) / Math.max(source.s, 0.01)), Math.min(1, (tb * own.b) / Math.max(source.b, 0.01)));
			stroke = ` stroke="${fill}" stroke-width="3"`;
		} else if (p.role === 'cheek') {
			fill = cheek;
			stroke = cheekOpacity;
		} else if (p.role === 'other' && options.logo) fill = body;
		trace += `<path fill="${fill}"${stroke} d="${p.d}"/>`;
	}

	// The face boxes, moved with the squash of the logo critter (their sizes stay).
	const fy = (r: number[]) => [r[0], bmy + (r[1] + r[3] / 2 - bmy) * sy - r[3] / 2, r[2], r[3]];
	const shaped: Character = sy === 1 ? c : { ...c, eyes: c.eyes.map(fy), cheeks: c.cheeks.map(fy), mouth: c.mouth && fy(c.mouth) };
	const faceSvg = face(shaped, mood, t, k, small, cheek, cheekOpacity, animated, !!options.look);
	const place = `translate(${n(cx)} ${n(cy)})`;
	const back = `translate(${n(-bmx)} ${n(-bmy)})`;
	const kk = +k.toPrecision(5);
	const fit = `${place} scale(${kk}${sy === 1 ? '' : ' ' + +(k * sy).toPrecision(5)}) ${back}`;
	const faceFit = `${place} scale(${kk}) ${back}`;
	const carried = mood === 'shipped' ? hat(c, toFrame, small) : laptopOn ? laptop() : '';
	const marks = mark(mood, small);

	const delay = -((pick(name, 40) / 10) || 0);
	const classes = ['critter', 'tc', `tc-${mood}`, `tc-m-${motion}`, animated ? 'tc-live' : 'tc-still', options.class ?? ''].filter(Boolean).join(' ');
	const role = options.role ? ` data-critter="${options.role}"` : '';
	return (
		`<svg class="${classes}" viewBox="0 0 100 100" width="${size}" height="${size}" data-character="${c.stem}" data-mood="${mood}"${role}` +
		` style="--tc-delay:${delay}s" aria-hidden="true" focusable="false">` +
		`<g class="tc-hover"><g class="tc-move"><g transform="${fit}">${trace}</g><g transform="${faceFit}">${faceSvg}</g>${carried}</g></g>${marks}</svg>`
	);
}

/** The face (TracedCritter2Drawing.drawFace), in trace space. */
function face(
	c: Character,
	mood: Mood,
	t: { eyeGap: number; cheek: number },
	k: number,
	small: boolean,
	cheek: string,
	cheekOpacity: string,
	animated: boolean,
	lookAround: boolean
): string {
	const [l, r] = c.eyes;
	const unit = 1 / k;
	const eyeW = (l[2] + r[2]) / 2;
	const lx = l[0] + l[2] / 2;
	const ly = l[1] + l[3] / 2;
	const rx = r[0] + r[2] / 2;
	const ry = r[1] + r[3] / 2;
	const spread = [-0.04, 0, 0.04][t.eyeGap % 3] * (rx - lx);
	const eyes = [[lx - spread / 2, ly], [rx + spread / 2, ry]];
	const rad = (eyeW / 2) * (small ? 1.15 : 1) * (mood === 'yours' ? 1.1 : 1);
	const lw = Math.max(eyeW * 0.22, (small ? 3.2 : 2.2) * unit);
	const line = `fill="none" stroke="${INK}" stroke-width="${n(lw)}" stroke-linecap="round" stroke-linejoin="round"`;
	const m = c.mouth ?? [(eyes[0][0] + eyes[1][0]) / 2 - eyeW * 0.6, eyes[0][1] + eyeW, eyeW * 1.2, eyeW * 0.5];
	const arc = (ax: number, ay: number, bx: number, by: number, qx: number, qy: number) => `M${n(ax)} ${n(ay)}Q${n(qx)} ${n(qy)} ${n(bx)} ${n(by)}`;

	let out = '';
	const scale = [0.9, 1, 1.12][t.cheek % 3];
	for (const ch of c.cheeks) {
		out += `<ellipse fill="${cheek}"${cheekOpacity} cx="${n(ch[0] + ch[2] / 2)}" cy="${n(ch[1] + ch[3] / 2)}" rx="${n((ch[2] * scale) / 2)}" ry="${n((ch[3] * scale) / 2)}"/>`;
	}

	// A critter that looks around starts from the middle; CSS moves its eyes (.tc-look).
	const look = lookAround ? [0, 0] : mood === 'working' ? [rad * 0.3, rad * 0.55] : mood === 'waiting' ? [rad * 0.4, -rad * 0.4] : [0, 0];
	let open = '';
	let shut = '';
	for (const [ex, ey] of eyes) {
		const x = ex + look[0];
		const y = ey + look[1];
		if (mood === 'asleep') open += `<path ${line} d="${arc(ex - rad * 1.2, ey, ex + rad * 1.2, ey, ex, ey + rad * 1.2)}"/>`;
		else if (mood === 'shipped') open += `<path ${line} d="${arc(ex - rad * 1.2, ey + rad * 0.4, ex + rad * 1.2, ey + rad * 0.4, ex, ey - rad * 1.3)}"/>`;
		else {
			if (mood === 'waking') open += `<ellipse fill="${INK}" cx="${n(x)}" cy="${n(y + rad * 0.3)}" rx="${n(rad)}" ry="${n(rad / 2)}"/>`;
			else {
				open += `<ellipse fill="${INK}" cx="${n(x)}" cy="${n(y + rad * 0.04)}" rx="${n(rad)}" ry="${n(rad * 1.04)}"/>`;
				if (!small || rad * k > 3) open += `<circle fill="#fff" cx="${n(x + rad * 0.36)}" cy="${n(y - rad * 0.39)}" r="${n(rad * 0.31)}"/>`;
			}
			shut += `<path ${line} d="${arc(x - rad, y, x + rad, y, x, y + rad * 0.4)}"/>`;
		}
	}
	// The blink: the open eyes and the shut eyes take turns (src/app.css, .tc-open and .tc-shut).
	const eyesSvg = shut && animated ? `<g class="tc-open">${open}</g><g class="tc-shut">${shut}</g>` : open;
	out += lookAround ? `<g class="tc-look" style="--tc-look:${n(rad * 0.7)}px">${eyesSvg}</g>` : eyesSvg;

	const mx = m[0] + m[2] / 2;
	const my = m[1];
	const mw = Math.max(m[2], eyeW * 1.1);
	if (mood === 'yours') {
		const d =
			`M${n(mx - mw * 0.38)} ${n(my)}L${n(mx + mw * 0.38)} ${n(my)}` +
			`C${n(mx + mw * 0.4)} ${n(my + mw * 0.65)} ${n(mx - mw * 0.4)} ${n(my + mw * 0.65)} ${n(mx - mw * 0.38)} ${n(my)}Z`;
		out += `<path fill="#fa807a" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round" d="${d}"/>`;
	} else if (mood === 'shipped') out += `<path ${line} d="${arc(mx - mw * 0.5, my, mx + mw * 0.5, my, mx, my + mw * 0.8)}"/>`;
	else if (mood === 'waiting') out += `<path ${line} d="${arc(mx - mw * 0.3, my + mw * 0.15, mx + mw * 0.3, my + mw * 0.15, mx, my + mw * 0.17)}"/>`;
	else if (mood === 'permission') out += `<path ${line} d="${arc(mx - mw * 0.45, my, mx + mw * 0.45, my, mx, my + mw * 0.6)}"/>`;
	else out += `<path ${line} d="${arc(mx - mw * 0.3, my, mx + mw * 0.3, my, mx, my + mw * 0.4)}"/>`;
	return out;
}

/** The party hat on the head (drawMarks, .shipped), in the frame, with confetti. */
function hat(c: Character, toFrame: (x: number, y: number) => number[], small: boolean): string {
	const [x, y] = toFrame(c.hat[0], c.hat[1]);
	const turn = c.hatSide === 0 ? 6 : c.hatSide > 0 ? 18 : -14;
	const cone = 'M-11 2L0-24L11 2Q0 5-11 2Z';
	const stripes = small
		? ''
		: `<clipPath id="tc-hat-${c.stem}"><path d="${cone}"/></clipPath><g clip-path="url(#tc-hat-${c.stem})" fill="none" stroke="${BLUSH}" stroke-width="3.6">` +
			`<path d="M-14-12Q0-13 14-18"/><path d="M-14-3Q0-4 14-9"/></g>`;
	const confetti = [[8, 18, 3.6, '#f7707e'], [20, 8, 2.8, '#f7e270'], [90, 14, 3.4, '#70c4f7'], [94, 36, 3, '#f7707e']]
		.map(([cx, cy, r, f]) => `<circle class="tc-confetti" cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`)
		.join('');
	return (
		`<g transform="translate(${n(x)} ${n(Math.max(y + 4, 31))}) rotate(${turn})">` +
		`<path d="${cone}" fill="#fff5eb"/>${stripes}` +
		`<path d="${cone}" fill="none" stroke="${INK}" stroke-width="${small ? 3.6 : 2.6}" stroke-linejoin="round"/>` +
		`<circle cx="0" cy="-25" r="4.2" fill="${YELLOW}" stroke="${INK}" stroke-width="${small ? 2.8 : 2}"/></g>` +
		confetti
	);
}

/** The laptop of a working critter, in front of it, with "</>" on the screen. */
function laptop(): string {
	return (
		`<g class="tc-laptop" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">` +
		`<path d="M55 89L60 68H88L83 89Z" fill="#fdf6e8"/>` +
		`<path d="M46 89H88Q90 89 89 92H47Q45 92 46 89Z" fill="#e9dcc6"/>` +
		`<path d="M68 74L65 78.5L68 83M77 74L80 78.5L77 83M74.5 73L71 84" fill="none" stroke-width="1.8"/></g>`
	);
}

/** The marks clear of the body (drawMarks): the "z", the "!" and the dots. */
function mark(mood: Mood, small: boolean): string {
	if (mood === 'asleep') {
		return [0, 1]
			.map((i) => {
				const s = small ? [6.5, 8.5][i] : [5.5, 7][i];
				const x = 74 + i * 12;
				const y = 13.5 - i * 3.5;
				const d = `M${n(x - s / 2)} ${n(y - s / 2)}H${n(x + s / 2)}L${n(x - s / 2)} ${n(y + s / 2)}H${n(x + s / 2)}`;
				return `<path class="tc-z tc-z${i + 1}" d="${d}" fill="none" stroke="var(--tc-pen)" stroke-width="${small ? 3.2 : 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
			})
			.join('');
	}
	if (mood === 'permission') {
		return (
			// The place is on an outer group: the wiggle animates the inner one, and a CSS transform would replace the attribute.
			`<g transform="translate(90 17) rotate(14)"><g class="tc-bang">` +
			`<path d="M-4.5-9.5A4.5 4.5 0 0 1 4.5-9.5V.5A4.5 4.5 0 0 1-4.5 .5Z" fill="${YELLOW}" stroke="${INK}" stroke-width="${small ? 3 : 2.4}" stroke-linejoin="round"/>` +
			`<circle cx="0" cy="11.5" r="4" fill="${YELLOW}" stroke="${INK}" stroke-width="${small ? 3 : 2.4}"/></g></g>`
		);
	}
	if (mood === 'waiting') {
		return [0, 1, 2].map((i) => `<circle class="tc-dot tc-dot${i + 1}" cx="${80 + i * 8}" cy="9" r="3.2" fill="var(--tc-pen)"/>`).join('');
	}
	return '';
}
