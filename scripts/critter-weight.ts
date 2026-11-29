/**
 * The weight of the critter art of the home page (R11 of specs/site-critters):
 * the inline critter SVGs in index.html, compressed with gzip, against the old
 * stage art (the hero and the five stage images, light theme, WebP) that the
 * page loaded before. Run: `npx tsx scripts/critter-weight.ts [site folder]`.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

/** The commit before the critters changed: it still has static/stages/. */
export const OLD_COMMIT = '6254026';
const OLD = ['hero', 'spec', 'plan', 'build', 'check', 'merge'].map((s) => `static/stages/${s}.webp`);

/** The gzip size of the critter SVGs in a built index.html. */
export function critterBytes(html: string): number {
	const svgs = html.match(/<svg class="critter tc[\s\S]*?<\/svg>/g) ?? [];
	return gzipSync(svgs.join('')).length;
}

/** The size of the old stage art for one theme, from git. WebP does not compress further. */
export function oldBytes(): number {
	return OLD.reduce((sum, file) => sum + execFileSync('git', ['show', `${OLD_COMMIT}:${file}`]).length, 0);
}

if (process.argv[1]?.endsWith('critter-weight.ts')) {
	const folder = process.argv[2] ?? 'build';
	const now = critterBytes(readFileSync(`${folder}/index.html`, 'utf8'));
	const before = oldBytes();
	console.log(`critter art before: ${(before / 1024).toFixed(1)} KB (WebP)`);
	console.log(`critter art now:    ${(now / 1024).toFixed(1)} KB (inline SVG, gzip)`);
	if (now >= 150 * 1024 || now >= before) process.exit(1);
}
