/**
 * Shots of the home section "What Spec Studio gives your coding agent" in light and
 * dark, on a desktop (1440 px) and on a phone (390 px), for
 * specs/home-claude-tools/shots/.
 *
 * Start the test server first (./scripts/serve-tests.sh; Playwright stops
 * its own server after `npm test`), or pass another base URL:
 *     npx tsx scripts/tools-shots.ts [http://127.0.0.1:4101/site/]
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] ?? 'http://127.0.0.1:4101/site/';
const out = fileURLToPath(new URL('../specs/home-claude-tools/shots/', import.meta.url));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const [device, width] of [['desktop', 1440], ['phone', 390]] as const) {
	for (const scheme of ['light', 'dark'] as const) {
		const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme, deviceScaleFactor: device === 'phone' ? 2 : 1 });
		await page.goto(base);
		const section = page.getByTestId('claude-tools');
		await section.scrollIntoViewIfNeeded();
		await page.waitForTimeout(300);
		const path = `${out}tools-${device}-${scheme}.png`;
		await section.screenshot({ path });
		console.log(path);
		await page.close();
	}
}
await browser.close();
