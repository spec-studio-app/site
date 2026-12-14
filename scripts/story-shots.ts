/**
 * Shots of the story "Two specs, one release" at the end of the home page's tools
 * section, for specs/messaging-story/shots/: light and dark, on a desktop
 * (1440 px) and on a phone (390 px), at the start, in the middle (beat 4, a
 * message on its way) and at the end, and with reduced motion.
 *
 * It reaches each point with the part's own controls, so the page needs no
 * test hook. Start the test server first (./scripts/serve-tests.sh), or pass
 * another base URL:
 *     npx tsx scripts/story-shots.ts [http://127.0.0.1:4101/site/]
 */
import { chromium, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] ?? 'http://127.0.0.1:4101/site/';
const out = fileURLToPath(new URL('../specs/messaging-story/shots/', import.meta.url));
mkdirSync(out, { recursive: true });

/** The part: from its heading to the outcome line. */
async function shoot(page: Page, name: string) {
	const heading = page.getByRole('heading', {
		level: 3,
		name: 'Two specs, one release'
	});
	const part = page.getByTestId('story');
	const a = (await heading.boundingBox())!;
	const b = (await part.boundingBox())!;
	const path = `${out}${name}.png`;
	// The boxes are in the viewport; the clip of a full-page shot is in the page.
	const y = a.y + (await page.evaluate(() => window.scrollY));
	await page.screenshot({
		path,
		fullPage: true,
		clip: {
			x: 0,
			y: y - 8,
			width: page.viewportSize()!.width,
			height: b.y + b.height - a.y + 24
		}
	});
	console.log(path);
}

const browser = await chromium.launch();
for (const [device, width] of [
	['desktop', 1440],
	['phone', 390]
] as const) {
	for (const scheme of ['light', 'dark'] as const) {
		const page = await browser.newPage({
			viewport: { width, height: 900 },
			colorScheme: scheme,
			deviceScaleFactor: device === 'phone' ? 2 : 1
		});
		await page.goto(base);
		const part = page.getByTestId('story');
		await page.getByTestId('story-diagram').scrollIntoViewIfNeeded();
		await page.waitForTimeout(600);
		await shoot(page, `story-${device}-${scheme}-start`);
		// The middle: beat 4, the question on its way from the release chat to the user.
		await part.getByRole('button', { name: 'Go to beat 4' }).click();
		await page.waitForTimeout(2000);
		await shoot(page, `story-${device}-${scheme}-middle`);
		// The end: Next to the end of the story.
		await part.getByRole('button', { name: 'Go to beat 6' }).click();
		await page.getByRole('button', { name: 'Next beat' }).click();
		await page.waitForTimeout(900);
		await shoot(page, `story-${device}-${scheme}-end`);
		await page.close();
	}
}
for (const scheme of ['light', 'dark'] as const) {
	const page = await browser.newPage({
		viewport: { width: 1440, height: 900 },
		colorScheme: scheme,
		reducedMotion: 'reduce'
	});
	await page.goto(base);
	await page.getByTestId('story-diagram').scrollIntoViewIfNeeded();
	await shoot(page, `story-desktop-${scheme}-reduced`);
	await page.close();
}
await browser.close();
