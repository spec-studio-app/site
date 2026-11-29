/**
 * The weight of the critter art of the home page (R11 of specs/site-critters),
 * compressed with gzip: the inline critter SVGs in index.html, plus every
 * script that the page loads at start and that holds critter traces. It is
 * compared with the old stage art (the hero and the five stage images, light
 * theme, WebP) that the page loaded before.
 * Run: `npx tsx scripts/critter-weight.ts [site folder]` (default: build).
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';

/**
 * The old stage art for one theme, in bytes: static/stages/{hero,spec,plan,build,check,merge}.webp
 * at commit 24e884e of main, the last commit with them (`git show 24e884e:<file> | wc -c`).
 * A number, not a git command, so the check also runs in a shallow CI checkout.
 */
export const OLD_BYTES = 133_438;

/** A file of the critter library holds the traces; this name is in it. */
const TRACE = 'c01-round-bear';

/** The scripts that a page loads at start: its module links, and their static imports. */
function scripts(site: string, html: string): string[] {
	const seen = new Set<string>();
	const walk = (file: string) => {
		if (seen.has(file) || !existsSync(join(site, file))) return;
		seen.add(file);
		const code = readFileSync(join(site, file), 'utf8');
		for (const m of code.matchAll(/(?:from\s*|import\s*)"(\.{1,2}\/[^"]+\.js)"/g)) walk(posix.join(posix.dirname(file), m[1]));
	};
	for (const m of html.matchAll(/\/site\/(_app\/immutable\/[^"']+\.js)/g)) walk(m[1]);
	return [...seen];
}

/** The gzip size of the critter art of a built page. */
export function critterBytes(site: string, page = 'index.html'): { svg: number; script: number; total: number } {
	const html = readFileSync(join(site, page), 'utf8');
	const svgs = html.match(/<svg class="critter tc[\s\S]*?<\/svg>/g) ?? [];
	const svg = gzipSync(svgs.join('')).length;
	const script = scripts(site, html)
		.map((file) => readFileSync(join(site, file), 'utf8'))
		.filter((code) => code.includes(TRACE))
		.reduce((sum, code) => sum + gzipSync(code).length, 0);
	return { svg, script, total: svg + script };
}

if (process.argv[1]?.endsWith('critter-weight.ts')) {
	const site = process.argv[2] ?? 'build';
	const now = critterBytes(existsSync(join(site, 'site')) ? join(site, 'site') : site);
	const kb = (b: number) => `${(b / 1024).toFixed(1)} KB`;
	console.log(`critter art before: ${kb(OLD_BYTES)} (WebP, one theme)`);
	console.log(`critter art now:    ${kb(now.total)} (inline SVG ${kb(now.svg)} + critter scripts ${kb(now.script)}, gzip)`);
	if (now.total >= 150 * 1024 || now.total >= OLD_BYTES) process.exit(1);
}

