/**
 * Builds src/lib/critters/library.ts from the ten traced critters in
 * src/lib/critters/vectors/ (copied from the app repo, Resources/critters/).
 *
 * It does at build time what the app does at launch (TracedLibrary and
 * SVGPaths in Sources/SpecStudio/Views/): it reads the Image Trace SVG, sorts
 * the shapes into roles (body, shade, ink, cheek, other), finds the traced
 * face (eyes, mouth, cheeks) and leaves it out, finds the outer contour (the
 * underlay) and the place of the party hat. The site draws the face and the
 * moods in code (src/lib/critters/critter.ts).
 *
 * The paths are written as absolute commands with one decimal, so they stay
 * sharp and get much smaller. Run it with `npm run critters` after a change
 * to the vectors, and commit the result.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../src/lib/critters/vectors/', import.meta.url));
const out = fileURLToPath(new URL('../src/lib/critters/library.ts', import.meta.url));

type RGB = { r: number; g: number; b: number };
type Pt = { x: number; y: number };
type Rect = { x: number; y: number; w: number; h: number };
type Seg = { c: 'M' | 'L' | 'C' | 'Q' | 'Z'; pts: Pt[] };
type Role = 'body' | 'shade' | 'ink' | 'cheek' | 'other';
type Shape = { hex: string; rgb: RGB; segs: Seg[]; box: Rect };

// --- Colours (SVGPaths.rgb, SVGPaths.hsb) ---

function rgbOf(hex: string): RGB {
	let d = hex.slice(1);
	if (d.length === 3) d = [...d].map((c) => c + c).join('');
	const v = parseInt(d, 16);
	return { r: ((v >> 16) & 255) / 255, g: ((v >> 8) & 255) / 255, b: (v & 255) / 255 };
}

function hsb(c: RGB) {
	const max = Math.max(c.r, c.g, c.b);
	const min = Math.min(c.r, c.g, c.b);
	const d = max - min;
	let h = 0;
	if (d > 0) {
		if (max === c.r) h = ((c.g - c.b) / d) % 6;
		else if (max === c.g) h = (c.b - c.r) / d + 2;
		else h = (c.r - c.g) / d + 4;
		h /= 6;
		if (h < 0) h += 1;
	}
	return { h, s: max === 0 ? 0 : d / max, b: max };
}

const lum = (c: RGB) => 0.3 * c.r + 0.6 * c.g + 0.1 * c.b;

// --- Rectangles ---

const area = (r: Rect) => r.w * r.h;
const midX = (r: Rect) => r.x + r.w / 2;
const midY = (r: Rect) => r.y + r.h / 2;
const maxX = (r: Rect) => r.x + r.w;
const maxY = (r: Rect) => r.y + r.h;
const NULL: Rect = { x: Infinity, y: Infinity, w: -Infinity, h: -Infinity };
const isNull = (r: Rect) => !Number.isFinite(r.x);
function union(a: Rect, b: Rect): Rect {
	if (isNull(a)) return b;
	if (isNull(b)) return a;
	const x = Math.min(a.x, b.x);
	const y = Math.min(a.y, b.y);
	return { x, y, w: Math.max(maxX(a), maxX(b)) - x, h: Math.max(maxY(a), maxY(b)) - y };
}
const contains = (r: Rect, p: Pt) => p.x >= r.x && p.x <= maxX(r) && p.y >= r.y && p.y <= maxY(r);
const containsRect = (a: Rect, b: Rect) => b.x >= a.x && maxX(b) <= maxX(a) && b.y >= a.y && maxY(b) <= maxY(a);
const intersects = (a: Rect, b: Rect) => a.x < maxX(b) && b.x < maxX(a) && a.y < maxY(b) && b.y < maxY(a);
const inset = (r: Rect, dx: number, dy: number): Rect => ({ x: r.x + dx, y: r.y + dy, w: r.w - 2 * dx, h: r.h - 2 * dy });
const center = (r: Rect): Pt => ({ x: midX(r), y: midY(r) });

// --- Paths (SVGPaths.tokens, SVGPaths.path) ---

function tokens(d: string): (string | number)[] {
	const out: (string | number)[] = [];
	const re = /([A-DF-Za-df-z])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
	for (const m of d.matchAll(re)) out.push(m[1] ?? Number(m[2]));
	return out;
}

function parse(d: string): Seg[] {
	const t = tokens(d);
	const segs: Seg[] = [];
	let i = 0;
	let cmd = 'M';
	let cur: Pt = { x: 0, y: 0 };
	let start: Pt = { x: 0, y: 0 };
	let last: Pt | null = null;
	let lastCubic = false;
	let lastQuad = false;
	const num = () => (typeof t[i] === 'number' ? (t[i++] as number) : null);
	const pt = (rel: boolean, base: Pt): Pt | null => {
		const x = num();
		const y = num();
		if (x === null || y === null) return null;
		return rel ? { x: base.x + x, y: base.y + y } : { x, y };
	};
	while (i < t.length) {
		if (typeof t[i] === 'string') {
			cmd = t[i++] as string;
			if (cmd === 'Z' || cmd === 'z') {
				segs.push({ c: 'Z', pts: [] });
				cur = start;
				lastCubic = lastQuad = false;
				continue;
			}
		}
		const rel = cmd === cmd.toLowerCase();
		switch (cmd.toUpperCase()) {
			case 'M': {
				const p = pt(rel, cur);
				if (!p) { i++; break; }
				segs.push({ c: 'M', pts: [p] });
				cur = start = p;
				cmd = rel ? 'l' : 'L';
				lastCubic = lastQuad = false;
				break;
			}
			case 'L': {
				const p = pt(rel, cur);
				if (!p) { i++; break; }
				segs.push({ c: 'L', pts: [p] });
				cur = p;
				lastCubic = lastQuad = false;
				break;
			}
			case 'H': {
				const x = num();
				if (x === null) { i++; break; }
				cur = { x: rel ? cur.x + x : x, y: cur.y };
				segs.push({ c: 'L', pts: [cur] });
				lastCubic = lastQuad = false;
				break;
			}
			case 'V': {
				const y = num();
				if (y === null) { i++; break; }
				cur = { x: cur.x, y: rel ? cur.y + y : y };
				segs.push({ c: 'L', pts: [cur] });
				lastCubic = lastQuad = false;
				break;
			}
			case 'C': {
				const base = cur;
				const c1 = pt(rel, base);
				if (!c1) { i++; break; }
				const c2 = pt(rel, base);
				const p = pt(rel, base);
				if (!c2 || !p) break;
				segs.push({ c: 'C', pts: [c1, c2, p] });
				cur = p; last = c2; lastCubic = true; lastQuad = false;
				break;
			}
			case 'S': {
				const base = cur;
				const c1 = lastCubic && last ? { x: 2 * cur.x - last.x, y: 2 * cur.y - last.y } : cur;
				const c2 = pt(rel, base);
				if (!c2) { i++; break; }
				const p = pt(rel, base);
				if (!p) break;
				segs.push({ c: 'C', pts: [c1, c2, p] });
				cur = p; last = c2; lastCubic = true; lastQuad = false;
				break;
			}
			case 'Q': {
				const base = cur;
				const c = pt(rel, base);
				if (!c) { i++; break; }
				const p = pt(rel, base);
				if (!p) break;
				segs.push({ c: 'Q', pts: [c, p] });
				cur = p; last = c; lastQuad = true; lastCubic = false;
				break;
			}
			case 'T': {
				const c = lastQuad && last ? { x: 2 * cur.x - last.x, y: 2 * cur.y - last.y } : cur;
				const p = pt(rel, cur);
				if (!p) { i++; break; }
				segs.push({ c: 'Q', pts: [c, p] });
				cur = p; last = c; lastQuad = true; lastCubic = false;
				break;
			}
			default:
				i++;
		}
	}
	return segs;
}

/** The points of a path, with each curve cut into short lines. */
function flatten(segs: Seg[], steps = 8): Pt[][] {
	const contours: Pt[][] = [];
	let c: Pt[] = [];
	let cur: Pt = { x: 0, y: 0 };
	for (const s of segs) {
		if (s.c === 'M') {
			if (c.length) contours.push(c);
			c = [s.pts[0]];
			cur = s.pts[0];
		} else if (s.c === 'L') {
			c.push(s.pts[0]);
			cur = s.pts[0];
		} else if (s.c === 'C') {
			const [a, b, p] = s.pts;
			for (let k = 1; k <= steps; k++) {
				const t = k / steps;
				const u = 1 - t;
				c.push({
					x: u * u * u * cur.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * p.x,
					y: u * u * u * cur.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * p.y
				});
			}
			cur = p;
		} else if (s.c === 'Q') {
			const [a, p] = s.pts;
			for (let k = 1; k <= steps; k++) {
				const t = k / steps;
				const u = 1 - t;
				c.push({ x: u * u * cur.x + 2 * u * t * a.x + t * t * p.x, y: u * u * cur.y + 2 * u * t * a.y + t * t * p.y });
			}
			cur = p;
		} else if (c.length) {
			cur = c[0];
		}
	}
	if (c.length) contours.push(c);
	return contours;
}

function boxOf(points: Pt[]): Rect {
	let r = NULL;
	for (const p of points) r = union(r, { x: p.x, y: p.y, w: 0, h: 0 });
	return r;
}

/** True when p is inside the closed polygons, by the nonzero winding rule (SwiftUI's default fill). */
function inside(polys: Pt[][], p: Pt): boolean {
	let wind = 0;
	for (const poly of polys) {
		for (let i = 0; i < poly.length; i++) {
			const a = poly[i];
			const b = poly[(i + 1) % poly.length];
			if (a.y <= p.y) {
				if (b.y > p.y && (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y) > 0) wind++;
			} else if (b.y <= p.y && (b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y) < 0) wind--;
		}
	}
	return wind !== 0;
}

// --- Reading a trace (SVGPaths.init) ---

function read(text: string): { shapes: Shape[] } {
	const gradients: Record<string, string> = {};
	for (const m of text.matchAll(/<(?:linear|radial)Gradient[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/(?:linear|radial)Gradient>/g)) {
		const stops = [...m[2].matchAll(/stop-color[=:]\s*"?(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\b/g)].map((s) => rgbOf(s[1]));
		if (!stops.length) continue;
		const avg = (k: keyof RGB) => Math.floor((stops.reduce((a, s) => a + s[k], 0) / stops.length) * 255);
		gradients[m[1]] = '#' + [avg('r'), avg('g'), avg('b')].map((v) => v.toString(16).padStart(2, '0')).join('');
	}
	const fills: Record<string, string> = {};
	for (const m of text.matchAll(/\.(cls-\d+)\s*\{\s*fill:\s*(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|url\(#([^)]+)\))/g)) {
		if (m[3]) {
			if (gradients[m[3]]) fills[m[1]] = gradients[m[3]];
		} else fills[m[1]] = m[2];
	}
	const shapes: Shape[] = [];
	for (const m of text.matchAll(/<path([^>]*)\/?>/g)) {
		const d = m[1].match(/\bd="([^"]+)"/)?.[1];
		if (!d) continue;
		const cls = m[1].match(/class="([^"]+)"/)?.[1];
		const hex = (cls && fills[cls]) || m[1].match(/fill="(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})"/)?.[1] || '#000000';
		const segs = parse(d);
		shapes.push({ hex, rgb: rgbOf(hex), segs, box: boxOf(flatten(segs).flat()) });
	}
	return { shapes };
}

// --- Roles (SVGPaths.roles) ---

function isLeaf(rgb: RGB, rect: Rect, box: Rect): boolean {
	const h = hsb(rgb).h;
	return h > 0.18 && h < 0.45 && maxY(rect) < box.y + box.h * 0.08 && Math.abs(midX(rect) - midX(box)) < box.w * 0.25;
}

function roles(shapes: Shape[], keepsGreenTop: boolean): Role[] {
	const light = shapes.map((_, i) => i).filter((i) => lum(shapes[i].rgb) > 0.35);
	if (!light.length) return shapes.map((s) => (lum(s.rgb) <= 0.35 ? 'ink' : 'other'));
	const bodyIndex = light.reduce((a, b) => (area(shapes[b].box) > area(shapes[a].box) ? b : a));
	const body = shapes[bodyIndex];
	const box = body.box;
	const dark = shapes.map((_, i) => i).filter((i) => lum(shapes[i].rgb) <= 0.35);
	const inkBox = dark.map((i) => shapes[i].box).reduce((a, b) => (area(b) > area(a) ? b : a), box);
	const top = box.y - box.h * 0.3;
	const left = Math.min(inkBox.x, box.x);
	const region: Rect = { x: left, y: top, w: Math.max(maxX(inkBox), maxX(box)) - left, h: Math.max(maxY(inkBox), maxY(box)) - top };
	const near = (a: RGB, b: RGB) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.25;
	const bodyHSB = hsb(body.rgb);
	const leaf = (i: number) => keepsGreenTop && isLeaf(shapes[i].rgb, shapes[i].box, box);
	const cheek = (i: number) => {
		const s = shapes[i];
		const r = s.box;
		const within = contains(box, center(r));
		const low = r.y > box.y + box.h * 0.15;
		const small = area(r) < area(box) * 0.04;
		const round = r.w > r.h * 0.55 && r.h > r.w * 0.55;
		return within && low && small && round && s.rgb.r > 0.85 && s.rgb.g < 0.72 && s.rgb.b < 0.75;
	};
	const bodyLike = (i: number): Role | null => {
		const s = shapes[i];
		const a = hsb(s.rgb);
		if (lum(s.rgb) <= 0.35 || leaf(i) || cheek(i)) return null;
		if (near(s.rgb, body.rgb)) return 'body';
		const gap = Math.min(Math.abs(a.h - bodyHSB.h), 1 - Math.abs(a.h - bodyHSB.h));
		if (a.s > 0.12 && bodyHSB.s > 0.12 && gap < 0.12 && area(s.box) > 400) return 'shade';
		return null;
	};
	const out: Role[] = shapes.map(() => 'other');
	out[bodyIndex] = 'body';
	let grown = box;
	let changed = true;
	while (changed) {
		changed = false;
		for (let i = 0; i < shapes.length; i++) {
			if (out[i] !== 'other') continue;
			const r = shapes[i].box;
			if (!(contains(region, center(r)) || contains(grown, center(r)))) continue;
			if (!(intersects(r, inset(grown, -8, -8)) || containsRect(grown, r))) continue;
			const role = bodyLike(i);
			if (!role) continue;
			out[i] = role;
			if (area(r) > area(box) * 0.01) grown = union(grown, r);
			changed = true;
		}
	}
	for (let i = 0; i < shapes.length; i++) {
		if (out[i] !== 'other') continue;
		if (lum(shapes[i].rgb) <= 0.35) out[i] = 'ink';
		else if (cheek(i)) out[i] = 'cheek';
	}
	return out;
}

// --- The face (SVGPaths.face) ---

type Face = { eyes: Rect[]; mouth: Rect | null; cheeks: Rect[]; removed: Set<number> };

function face(shapes: Shape[], role: Role[]): Face {
	let bodyBox = NULL;
	role.forEach((r, i) => {
		if (r === 'body' || r === 'shade') bodyBox = union(bodyBox, shapes[i].box);
	});
	const none: Face = { eyes: [], mouth: null, cheeks: [], removed: new Set() };
	if (isNull(bodyBox)) return none;
	const inner = shapes
		.map((_, i) => i)
		.filter((i) => {
			const r = shapes[i].box;
			return role[i] === 'ink' && contains(bodyBox, center(r)) && area(r) < area(bodyBox) * 0.04 && area(r) > area(bodyBox) * 0.002;
		});
	const round = inner.filter((i) => {
		const r = shapes[i].box;
		return r.w / r.h > 0.6 && r.w / r.h < 1.6;
	});
	let best: [number, number] | null = null;
	let bestGap = 0;
	for (const a of round) {
		for (const b of round) {
			if (a === b) continue;
			const ra = shapes[a].box;
			const rb = shapes[b].box;
			if (!(midX(rb) > midX(ra)) || Math.abs(midY(ra) - midY(rb)) >= bodyBox.h * 0.05) continue;
			if (Math.abs(ra.w - rb.w) >= Math.max(ra.w, rb.w) * 0.35) continue;
			const gap = midX(rb) - midX(ra);
			if (gap > bestGap && gap < bodyBox.w * 0.7) {
				best = [a, b];
				bestGap = gap;
			}
		}
	}
	if (!best) return none;
	const eyeL = shapes[best[0]].box;
	const eyeR = shapes[best[1]].box;
	const merged = (eye: Rect) => inner.map((i) => shapes[i].box).filter((r) => intersects(r, eye)).reduce(union, eye);
	const f: Face = { eyes: [merged(eyeL), merged(eyeR)], mouth: null, cheeks: [], removed: new Set() };
	const eyeY = (midY(eyeL) + midY(eyeR)) / 2;
	const mouths = inner
		.map((i) => shapes[i].box)
		.filter(
			(r) =>
				midY(r) > eyeY &&
				midY(r) < eyeY + bodyBox.h * 0.3 &&
				midX(r) > midX(eyeL) &&
				midX(r) < midX(eyeR) &&
				!intersects(r, f.eyes[0]) &&
				!intersects(r, f.eyes[1])
		);
	const mouth = mouths.reduce(union, NULL);
	f.mouth = isNull(mouth) ? null : mouth;
	let faceBox = union(f.eyes[0], f.eyes[1]);
	if (f.mouth) faceBox = union(faceBox, f.mouth);
	faceBox = inset(faceBox, -bodyBox.w * 0.015, -bodyBox.h * 0.015);
	shapes.forEach((s, i) => {
		if (role[i] === 'body' || role[i] === 'shade') return;
		const r = s.box;
		if (contains(faceBox, center(r)) && area(r) < area(bodyBox) * 0.04) f.removed.add(i);
		const c = s.rgb;
		const pink = c.r > 0.88 && c.g < 0.82 && c.b < 0.85 && c.r - c.g > 0.15;
		if (pink && r.w / r.h > 0.6 && r.w / r.h < 1.7 && Math.abs(midY(r) - eyeY) < bodyBox.h * 0.25 && area(r) < area(bodyBox) * 0.05) {
			f.cheeks.push(r);
			f.removed.add(i);
		}
	});
	shapes.forEach((s, i) => {
		if (role[i] !== 'ink' || f.removed.has(i)) return;
		const r = s.box;
		if (area(r) < area(bodyBox) * 0.002 && f.cheeks.some((c) => contains(inset(c, -4, -4), center(r)))) f.removed.add(i);
	});
	f.cheeks.sort((a, b) => midX(a) - midX(b));
	return f;
}

// --- The outer contour (SVGPaths.outerContour) ---

function outerContour(shapes: Shape[]): Seg[] {
	const dark = shapes.filter((s) => lum(s.rgb) <= 0.35);
	if (!dark.length) return [];
	const outline = dark.reduce((a, b) => (area(b.box) > area(a.box) ? b : a));
	const contours: Seg[][] = [];
	let cur: Seg[] = [];
	for (const s of outline.segs) {
		if (s.c === 'M') {
			if (cur.length) contours.push(cur);
			cur = [s];
		} else cur.push(s);
	}
	if (cur.length) contours.push(cur);
	const boxOfSegs = (segs: Seg[]) => boxOf(flatten(segs).flat());
	return contours.reduce((a, b) => (area(boxOfSegs(b)) > area(boxOfSegs(a)) ? b : a));
}

// --- Writing ---

/** One decimal, no trailing zeros, and no leading zero: "12.3", "-.4", "7". */
function n(v: number): string {
	const s = String(Math.round(v * 10) / 10);
	return s === '-0' ? '0' : s.replace(/^(-?)0\./, '$1.');
}

/** Absolute path data; every number has a separator, so none can run into the next. */
function write(segs: Seg[]): string {
	let d = '';
	for (const s of segs) {
		d += s.c;
		if (s.pts.length) d += s.pts.map((p) => `${n(p.x)} ${n(p.y)}`).join(' ');
	}
	return d.replace(/ -/g, '-');
}

const rect = (r: Rect) => [r.x, r.y, r.w, r.h].map((v) => Math.round(v * 10) / 10);

/** Where the party hat sits on each character (TracedLibrary.hatSide). */
const HAT_SIDE: Record<string, number> = { c01: 0, c02: 0.22, c03: 0, c04: 0.36, c05: 0.22, c06: 0, c07: -0.22, c08: 0, c09: 0, c10: 0 };

const files = readdirSync(folder)
	.filter((f) => f.endsWith('.svg') && f.startsWith('c') && f.split('-').length === 3)
	.sort();
const characters = files.map((file) => {
	const stem = file.slice(0, -4);
	const { shapes } = read(readFileSync(folder + file, 'utf8'));
	const role = roles(shapes, stem.startsWith('c04'));
	const bodyIndex = role.indexOf('body');
	if (bodyIndex < 0) throw new Error(`${file}: no body`);
	const f = face(shapes, role);
	if (f.eyes.length !== 2) throw new Error(`${file}: no face found`);
	let bounds = NULL;
	shapes.forEach((s, i) => {
		if (!f.removed.has(i)) bounds = union(bounds, s.box);
	});
	const underlay = outerContour(shapes);
	const hatSide = HAT_SIDE[stem.slice(0, 3)] ?? 0;
	// The top of the outline at the hat's x (TracedLibrary.Character.top).
	const hatX = midX(bounds) + bounds.w * hatSide;
	const poly = flatten(underlay);
	let hatTop = bounds.y;
	for (let y = bounds.y; y < maxY(bounds); y += 4) {
		if (inside(poly, { x: hatX, y })) {
			hatTop = y;
			break;
		}
	}
	// The kept shapes, in paint order. Neighbours with the same fill and role share one path.
	const parts: { role: Role; fill: string; d: string }[] = [];
	shapes.forEach((s, i) => {
		if (f.removed.has(i)) return;
		const d = write(s.segs);
		const prev = parts[parts.length - 1];
		if (prev && prev.role === role[i] && prev.fill === s.hex.toLowerCase()) prev.d += d;
		else parts.push({ role: role[i], fill: s.hex.toLowerCase(), d });
	});
	const body = shapes[bodyIndex].rgb;
	return {
		stem,
		bounds: rect(bounds),
		body: [body.r, body.g, body.b].map((v) => Math.round(v * 1000) / 1000),
		hatSide,
		hat: [Math.round(hatX * 10) / 10, Math.round(hatTop * 10) / 10],
		eyes: f.eyes.map(rect),
		mouth: f.mouth ? rect(f.mouth) : null,
		cheeks: f.cheeks.slice(0, 2).map(rect),
		underlay: write(underlay),
		parts
	};
});

const header = `// Generated by scripts/critters.ts from src/lib/critters/vectors/. Do not edit: run \`npm run critters\`.\n`;
const types = `export type Role = 'body' | 'shade' | 'ink' | 'cheek' | 'other';
export type Character = {
	/** The file name without .svg, for example "c03-bean-cat". */
	stem: string;
	/** The box of everything that is drawn, without the face: x, y, width, height, in trace space. */
	bounds: number[];
	/** The traced body colour, red, green and blue from 0 to 1. */
	body: number[];
	/** Where the party hat sits, as a fraction of the width from the middle. */
	hatSide: number;
	/** The point on top of the head where the hat sits, in trace space. */
	hat: number[];
	/** The traced eyes, mouth and cheeks, as boxes in trace space. */
	eyes: number[][];
	mouth: number[] | null;
	cheeks: number[][];
	/** The outer contour of the outline, filled with the body colour under the trace. */
	underlay: string;
	/** The trace without its face, in paint order. */
	parts: { role: Role; fill: string; d: string }[];
};
`;
const body = `export const characters: Character[] = ${JSON.stringify(characters)};\n`;
writeFileSync(out, header + types + body);
for (const c of characters) console.log(c.stem, c.parts.length, 'parts', c.cheeks.length, 'cheeks', c.mouth ? 'mouth' : 'no mouth');
console.log('library.ts', (header + types + body).length, 'bytes');
