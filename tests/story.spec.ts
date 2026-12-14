import { expect, test, type Locator, type Page } from '@playwright/test';

// specs/messaging-story: the story "Two specs, one release" at the end of the
// home page's tools section.

const part = (page: Page) => page.getByTestId('story');
const diagram = (page: Page) => page.getByTestId('story-diagram');
/** The number of the beat that the panel shows, as "4 of 6". */
const shown = (page: Page) => page.locator('[data-testid="story-slide"].now .k');
const playButton = (page: Page) => part(page).locator('button.play');
const segment = (page: Page, n: number) => part(page).getByRole('button', { name: `Go to beat ${n}` });
/** How much of a segment is filled, 0 to 1. */
const fill = (seg: Locator) => seg.evaluate((e) => Number((e as HTMLElement).style.getPropertyValue('--k')));

async function open(page: Page) {
	await page.goto('./');
	await diagram(page).scrollIntoViewIfNeeded();
	await expect(part(page).getByTestId('story-controls')).toBeVisible();
}

/** The contrast of two colours, as in WCAG. */
function contrast(a: string, b: string): number {
	const lum = (c: string) => {
		// rgb(…) has 0 to 255; color(srgb …), from color-mix(), has 0 to 1.
		const scale = c.startsWith('color(') ? 1 : 255;
		const [r, g, bl] = (c.match(/[\d.]+/g) ?? [])
			.slice(0, 3)
			.map(Number)
			.map((v) => {
				const s = v / scale;
				return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
			});
		return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
	};
	const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

// R1.S1
test('the story has six beats in order, the problem first and the outcome last', async ({ page }) => {
	await open(page);
	const list = page.getByRole('list', { name: 'The story in full' });
	const steps = list.getByTestId('tool-step');
	await expect(steps).toHaveCount(6);
	for (let i = 0; i < 6; i++) await expect(steps.nth(i).locator('.who')).not.toBeEmpty();
	await expect(steps.first()).toContainText('the two releases collide');
	await expect(page.getByTestId('story-outcome')).toHaveText('One release, no collision, and the user said yes once.');
	for (let i = 1; i <= 6; i++) {
		await page.getByRole('button', { name: 'Next beat' }).click();
		await expect(shown(page)).toHaveText(`${i} of 6`);
	}
	// Beat 6 plays to the end of the story: the outcome line shows after it.
	await expect(page.getByTestId('story-outcome')).not.toHaveClass(/hide/, { timeout: 10_000 });
	await expect(page.getByRole('button', { name: 'Next beat' })).toBeDisabled();
});

// R1.S2
test('no real chat, version, date or person is in the story', async ({ page }) => {
	await page.goto('./');
	// The page names no real chat and no date. The versions line of the section (not changed
	// by this spec) shows the real relay version, which can be 0.10.0: the story names none.
	const html = await page.content();
	for (const real of ['chats-replace-benches', 'cmd-w-closes-shell', '7 December']) expect(html).not.toContain(real);
	const story =
		(await page
			.getByTestId('claude-tools')
			.locator('h3.sub')
			.last()
			.evaluate((h) => h.outerHTML)) + (await part(page).innerHTML());
	for (const real of ['chats-replace-benches', 'cmd-w-closes-shell', '0.10.0', '0.11.7', '7 December']) expect(story).not.toContain(real);
	const text = await part(page).innerText();
	expect(text).toContain('the user');
	expect(text).not.toMatch(/\bRoss\b/);
});

// R2.S1
test('the story waits until the reader starts it, then beat 1 plays', async ({ page }) => {
	await open(page);
	const tag = page.getByTestId('story-tag');
	const before = await tag.getAttribute('style');
	await page.waitForTimeout(800);
	await expect(playButton(page)).toHaveText('Play');
	await expect(shown(page)).toHaveText('1 of 6');
	expect(await fill(segment(page, 1))).toBe(0);
	expect(await tag.getAttribute('style')).toBe(before);
	await playButton(page).click();
	await expect(playButton(page)).toHaveText('Pause');
	await expect.poll(() => fill(segment(page, 1))).toBeGreaterThan(0.3);
	expect(await tag.getAttribute('style')).not.toBe(before);
});

// R2.S2
test('a finished beat stays, and the end shows every line and the one release', async ({ page }) => {
	await open(page);
	await segment(page, 6).click();
	await expect(shown(page)).toHaveText('6 of 6');
	// Beat 6 plays to the end of the story.
	await expect(playButton(page)).toHaveText('Replay', { timeout: 10_000 });
	await expect(page.getByTestId('story-outcome')).not.toHaveClass(/hide/);
	await expect(diagram(page).locator('path.pair[opacity="1"]')).toHaveCount(8);
	await expect(diagram(page).locator('.badge circle')).toHaveCount(8);
	await expect(page.getByTestId('story-tag')).toHaveText('release · 2 changes');
	await expect(page.getByTestId('story-tag')).toHaveClass(/ink/);
});

// R2.S3
test('Back and Next step through the beats, and each step waits', async ({ page }) => {
	await open(page);
	const back = page.getByRole('button', { name: 'Previous beat' });
	const next = page.getByRole('button', { name: 'Next beat' });
	await expect(back).toBeDisabled();
	await next.click();
	await expect(shown(page)).toHaveText('1 of 6');
	await next.click();
	await expect(shown(page)).toHaveText('2 of 6');
	// After beat 2 has played and waits, Back goes to beat 1 (it does not play beat 2 again).
	await expect(playButton(page)).toHaveText('Play', { timeout: 10_000 });
	await back.click();
	await expect(shown(page)).toHaveText('1 of 6');
	// The step plays its beat, then waits there.
	await expect(playButton(page)).toHaveText('Play', { timeout: 10_000 });
	await page.waitForTimeout(600);
	await expect(shown(page)).toHaveText('1 of 6');
	await segment(page, 6).click();
	await next.click();
	await expect(next).toBeDisabled();
});

// R2.S4
test('the bar has a segment for each beat, and a click goes to that beat', async ({ page }) => {
	await open(page);
	await expect(part(page).locator('.seg')).toHaveCount(6);
	await segment(page, 4).click();
	await expect(shown(page)).toHaveText('4 of 6');
	await expect(segment(page, 4)).toHaveAttribute('aria-current', 'step');
	for (const n of [1, 2, 3]) expect(await fill(segment(page, n))).toBe(1);
	for (const n of [5, 6]) expect(await fill(segment(page, n))).toBe(0);
	await expect.poll(() => fill(segment(page, 4))).toBeGreaterThan(0.2);
});

// R2.S5
test('Pause stops the story, it does not loop, and Replay plays it from beat 1', async ({ page }) => {
	await open(page);
	await playButton(page).click();
	await expect.poll(() => fill(segment(page, 1))).toBeGreaterThan(0.1);
	await playButton(page).click();
	await expect(playButton(page)).toHaveText('Play');
	const paused = await fill(segment(page, 1));
	await page.waitForTimeout(1000);
	expect(await fill(segment(page, 1))).toBe(paused);

	await segment(page, 6).click();
	await page.getByRole('button', { name: 'Next beat' }).click();
	await expect(playButton(page)).toHaveText('Replay');
	await page.waitForTimeout(2000);
	await expect(playButton(page)).toHaveText('Replay');
	await expect(shown(page)).toHaveText('6 of 6');
	await playButton(page).click();
	await expect(shown(page)).toHaveText('1 of 6');
	await expect(playButton(page)).toHaveText('Pause');
});

test.describe('with reduced motion', () => {
	test.use({ reducedMotion: 'reduce' });

	// R3.S1
	test('the part shows its final state, and Back and Next still change the beat', async ({ page }) => {
		await page.goto('./');
		await diagram(page).scrollIntoViewIfNeeded();
		const back = page.getByRole('button', { name: 'Previous beat' });
		await expect(back).toBeVisible();
		await expect(shown(page)).toHaveText('6 of 6');
		await expect(page.getByTestId('story-outcome')).not.toHaveClass(/hide/);
		await expect(page.getByTestId('story-tag')).toHaveClass(/merged/);
		await expect(page.getByTestId('story-controls')).toBeHidden();
		await back.click();
		await expect(shown(page)).toHaveText('5 of 6');
		await expect(page.getByTestId('story-mark')).toHaveAttribute('data-v', 'ok');
		await back.click();
		await expect(shown(page)).toHaveText('4 of 6');
		// Nothing moves: the slide changes with no transition.
		expect(await shown(page).evaluate((e) => getComputedStyle(e.parentElement!).transitionDuration)).toMatch(/^0s/);
	});

	// R4.S2
	test('on a phone, a step with the diagram out of view scrolls it back first', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 480 });
		await page.goto('./');
		const back = page.getByRole('button', { name: 'Previous beat' });
		await diagram(page).evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().bottom + window.scrollY - 80));
		await expect(diagram(page)).not.toBeInViewport({ ratio: 0.45 });
		await back.click();
		await expect(shown(page)).toHaveText('5 of 6');
		await expect(diagram(page)).toBeInViewport({ ratio: 0.9 });
	});
});

test.describe('without script', () => {
	test.use({ javaScriptEnabled: false });

	// R3.S2
	test('the part shows its final state and no control', async ({ page }) => {
		await page.goto('./');
		await expect(shown(page)).toHaveText('6 of 6');
		await expect(shown(page)).toBeVisible();
		await expect(page.getByTestId('story-outcome')).toBeVisible();
		await expect(page.getByTestId('story-tag')).toHaveText('release · 2 changes');
		await expect(diagram(page).locator('path.pair[opacity="1"]')).toHaveCount(8);
		await expect(part(page).getByRole('button')).toHaveCount(0);
	});
});

// R3.S3
test('a screen reader hears the whole story, and no beat while it plays by itself', async ({ page }) => {
	await open(page);
	await expect(diagram(page)).toHaveAttribute('aria-hidden', 'true');
	await expect(part(page).locator('.stack')).toHaveAttribute('aria-hidden', 'true');
	await expect(page.getByRole('list', { name: 'The story in full' }).getByRole('listitem')).toHaveCount(6);
	const live = page.getByTestId('story-live');
	await playButton(page).click();
	await page.waitForTimeout(1500);
	await expect(live).toBeEmpty();
	await page.getByRole('button', { name: 'Next beat' }).click();
	await expect(live).toContainText('Beat 2 of 6.');
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 480 } });

	// R4.S1
	test('the diagram stacks above the panel, and the page does not scroll sideways', async ({ page }) => {
		await open(page);
		const d = (await diagram(page).boundingBox())!;
		const panel = (await part(page).locator('.panel').boundingBox())!;
		expect(d.y + d.height).toBeLessThanOrEqual(panel.y);
		expect(d.width).toBeGreaterThan(330);
		for (const name of await diagram(page).locator('.nm').all()) {
			const box = (await name.boundingBox())!;
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(390);
		}
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
	});

	// R4.S2
	test('a step with the diagram out of view scrolls it back first', async ({ page }) => {
		await open(page);
		const next = page.getByRole('button', { name: 'Next beat' });
		// Only the bottom 80 px of the diagram stay in view; Next is still in view below it.
		await diagram(page).evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().bottom + window.scrollY - 80));
		await expect(next).toBeInViewport();
		await expect(diagram(page)).not.toBeInViewport({ ratio: 0.45 });
		await next.click();
		await expect(diagram(page)).toBeInViewport({ ratio: 0.9 });
		await expect.poll(() => fill(segment(page, 1))).toBeGreaterThan(0.2);
	});
});

// R5.S1
for (const scheme of ['light', 'dark'] as const) {
	test.describe(`in the ${scheme} scheme`, () => {
		test.use({ colorScheme: scheme });

		test('the text of the part has a contrast of at least 4.5:1', async ({ page }) => {
			await open(page);
			const paper = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
			for (const sel of ['.slide.now .t', '.slide.now .who', '.slide.now .k', '.set', '.nm', 'button.play']) {
				const color = await page
					.getByTestId('claude-tools')
					.locator(sel)
					.first()
					.evaluate((e) => getComputedStyle(e).color);
				expect(contrast(color, paper), `${sel} in ${scheme}`).toBeGreaterThanOrEqual(4.5);
			}
		});
	});
}

// R6.S1
test('the guide links follow the story part', async ({ page }) => {
	await page.goto('./');
	const bottom = (await part(page).boundingBox())!;
	const link = (await page.getByTestId('claude-tools').getByRole('link', { name: 'The relay guide' }).boundingBox())!;
	expect(link.y).toBeGreaterThan(bottom.y + bottom.height);
	await expect(page.getByTestId('claude-tools').getByRole('link', { name: 'The app guide' })).toBeVisible();
});
