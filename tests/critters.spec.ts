import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import { critterBytes, OLD_BYTES } from '../scripts/critter-weight';
import { pick, traits } from '../src/lib/critters/critter';

// The tests of specs/site-critters. The test server serves the build in test-out/two (scripts/serve-tests.sh).
const SITE = 'test-out/two/site';

/** No critter reaches past the right edge of the window. (The body hides the overflow of the page.) */
async function noHorizontalScroll(page: Page) {
	const width = await page.evaluate(() => innerWidth);
	const boxes = await page.locator('svg.tc').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().right));
	for (const right of boxes) expect(right).toBeLessThanOrEqual(width + 0.5);
}

// R1.S1
test('the logo critter leads the hero, with a cast critter at each side', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (r) => requests.push(r.url()));
	await page.goto('./');
	const cast = page.getByTestId('hero-cast').locator('svg.tc');
	await expect(cast).toHaveCount(3);
	await expect(cast.nth(1)).toHaveAttribute('data-critter', 'logo');
	await expect(cast.nth(1)).toHaveAttribute('data-mood', 'yours');
	const [left, logo, right] = await cast.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
	expect(left.right).toBeLessThanOrEqual(logo.left + 1);
	expect(right.left).toBeGreaterThanOrEqual(logo.right - 1);
	expect(left.width).toBeLessThan(logo.width);
	expect(right.width).toBeLessThan(logo.width);
	expect(requests.some((u) => u.includes('stages/hero'))).toBe(false);
});

// R1.S1: the logo critter keeps the logo's look: a wide body and a blue ball on the antenna.
test('the logo critter looks like the logo', async ({ page }) => {
	await page.goto('./');
	const logo = page.getByTestId('hero-cast').locator('[data-critter=logo]');
	const fills = await logo.locator('path[fill]').evaluateAll((els) => els.map((e) => e.getAttribute('fill')));
	// No yellow part (the traced antenna ball is yellow; the logo's is blue).
	expect(fills.filter((f) => f && /^#f[ef][cdef][0-9a-f]{3}$/i.test(f) && !/^#ff8c9e$/i.test(f))).toEqual([]);
	// The trace is lower than it is wide, as the logo is: its scale in height is 0.8 of its scale in width.
	const fit = (await logo.locator('.tc-move > g').first().getAttribute('transform'))!;
	const [, sx, sy] = fit.match(/scale\(([\d.]+) ([\d.]+)\)/)!.map(Number);
	expect(sy / sx).toBeCloseTo(0.8, 2);
});

// R1.S2
test('on a phone, the hero critters stand in one row under the intro', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./');
	const cast = page.getByTestId('hero-cast').locator('svg.tc');
	const boxes = await cast.evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
	const bottoms = boxes.map((b) => b.bottom);
	expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThan(4);
	const intro = await page.locator('.aside p').boundingBox();
	expect(boxes[0].top).toBeGreaterThan(intro!.y + intro!.height - 1);
	await noHorizontalScroll(page);
});

// R2.S1
test('each stage has its critter, in the mood of that stage', async ({ page }) => {
	await page.goto('./');
	const stages = page.getByTestId('stage');
	const moods = ['yours', 'waiting', 'working', 'permission', 'shipped'];
	const motions = ['tc-m-hop', 'tc-m-breathe', 'tc-m-bob', 'tc-m-breathe', 'tc-m-party'];
	const characters: string[] = [];
	for (const [i, mood] of moods.entries()) {
		const critter = stages.nth(i).locator('svg.tc');
		await expect(critter).toHaveAttribute('data-mood', mood);
		await expect(critter).toHaveClass(new RegExp(motions[i]));
		characters.push((await critter.getAttribute('data-character'))!);
	}
	// Spec, Plan and Check are three different cast critters; Build is the antenna critter; Review is the logo critter.
	expect(new Set([characters[0], characters[1], characters[3]]).size).toBe(3);
	expect(characters[2]).toBe('c02-square-antenna');
	await expect(stages.nth(4).locator('svg.tc')).toHaveAttribute('data-critter', 'logo');
	await expect(stages.nth(1).locator('.tc-dot')).toHaveCount(3);
	await expect(stages.nth(2).locator('.tc-laptop')).toHaveCount(1);
	await expect(stages.nth(3).locator('.tc-bang')).toHaveCount(1);
});

// R2.S1: the "!" stays at the top right of the Check critter while it wiggles.
test('the "!" of the Check critter stays at its top right with motion on', async ({ page }) => {
	await page.goto('./');
	const critter = page.getByTestId('stage').nth(3).locator('svg.tc');
	await critter.scrollIntoViewIfNeeded();
	const box = (await critter.boundingBox())!;
	for (let i = 0; i < 4; i++) {
		const bang = (await critter.locator('.tc-bang').boundingBox())!;
		expect(bang.x + bang.width / 2).toBeGreaterThan(box.x + box.width * 0.7);
		expect(bang.y + bang.height / 2).toBeLessThan(box.y + box.height * 0.4);
		await page.waitForTimeout(500);
	}
});

// R2.S2
test('no page loads the old stage art, and the build has none', async ({ page }) => {
	const requests: string[] = [];
	page.on('request', (r) => requests.push(r.url()));
	await page.goto('./');
	await page.getByTestId('footer').scrollIntoViewIfNeeded();
	expect(requests.filter((u) => u.includes('/stages/'))).toEqual([]);
	expect(existsSync(`${SITE}/stages`)).toBe(false);
});

// R1, R2: after a move inside the site, the home page draws its critters in the browser.
test('the critters show after a move back from a guide', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Guides' }).click();
	await page.waitForURL(/guides/);
	await page.locator('a.brand').click();
	await page.waitForURL(/\/site\/$/);
	await expect(page.getByTestId('hero-cast').locator('svg.tc')).toHaveCount(3);
	await expect(page.getByTestId('stage').locator('svg.tc')).toHaveCount(5);
	await expect(page.locator('svg.tc-placeholder')).toHaveCount(0);
});

// R8: on a phone, a move back to the home page does not move the layout while the critters draw:
// until the renderer arrives, an empty SVG of the same size holds each critter's place.
test('after a move inside the site, the critters hold their place while they draw', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./guides/');
	await page.locator('a.brand').click();
	await page.waitForURL(/\/site\/$/);
	// The rows that hold critters, and the text under them. (The critter elements themselves are
	// replaced when they draw, so the test measures what holds them.)
	const cast = page.getByTestId('hero-cast');
	const text = page.getByTestId('stage').nth(1).locator('.copy');
	// Measure as soon as the home page is drawn: the critters can still be empty boxes then.
	await expect(text).toBeVisible();
	const first = [await cast.boundingBox(), await text.boundingBox()];
	await expect(page.locator('svg.tc-placeholder')).toHaveCount(0);
	expect([await cast.boundingBox(), await text.boundingBox()]).toEqual(first);
});

// R3.S1: the values come from the app's hashes (CritterTraits, Swift), run for these names.
test('a name gives the same character and colour as in the app', () => {
	const app: [string, number, number, number, number][] = [
		['critter-spike', 3, 3, 1, 2],
		['open-count', 5, 5, 0, 1],
		['maple', 7, 1, 2, 2],
		['gizmo', 8, 4, 2, 0],
		['poppy', 9, 7, 0, 2],
		['pickle', 2, 10, 1, 0],
		['truffle', 0, 11, 0, 0],
		['dumpling', 1, 1, 0, 1],
		['waffle', 4, 6, 1, 0],
		['site-critters', 5, 1, 2, 0]
	];
	for (const [name, character, color, eyeGap, cheek] of app) {
		expect(pick(name, 10), name).toBe(character);
		expect(traits(name), name).toEqual({ color, eyeGap, cheek });
	}
});

// R3.S2
test('the eyes blink', async ({ page }) => {
	await page.goto('./');
	const open = page.getByTestId('hero-cast').locator('[data-critter=logo] .tc-open');
	const timing = await open.evaluate((el) => {
		const a = el.getAnimations()[0];
		return a ? (a.effect as KeyframeEffect).getComputedTiming().duration : 0;
	});
	expect(timing).toBe(4300);
	// Within one cycle the shut eyes show at least once.
	await expect
		.poll(() => page.getByTestId('hero-cast').locator('[data-critter=logo] .tc-shut').evaluate((el) => getComputedStyle(el).opacity), {
			timeout: 10_000,
			intervals: [50]
		})
		.toBe('1');
});

// R3.S3
test('the critters are vector drawings, not pictures', async ({ page }) => {
	await page.goto('./');
	const critters = page.locator('svg.tc');
	expect(await critters.count()).toBeGreaterThanOrEqual(9);
	for (const el of await critters.all()) expect(await el.locator('path').count()).toBeGreaterThan(3);
	await expect(page.locator('img[src*="stages/"]')).toHaveCount(0);
});

// R4.S1
test('the guide replicas draw the new critters', async ({ page }) => {
	await page.goto('./guides/get-started/');
	const crew = page.locator('[data-proto=first-open] .rp-crewmate svg');
	await expect(crew).toHaveCount(7);
	for (const el of await crew.all()) {
		await expect(el).toHaveClass(/\btc\b/);
		await expect(el).toHaveAttribute('data-character', /^c\d\d-/);
	}
	// The crew's names pick the same characters as the app (maple is c08, gizmo c09).
	await expect(crew.nth(0)).toHaveAttribute('data-character', 'c08-bean-plain');
	await expect(crew.nth(1)).toHaveAttribute('data-character', 'c09-square-stripes');
	await expect(page.locator('.proto svg.critter:not(.tc)')).toHaveCount(0);
	// The app's working critter has no laptop: only the Build stage of the home page draws one.
	await expect(page.locator('.proto svg.tc-working')).not.toHaveCount(0);
	await expect(page.locator('.proto .tc-laptop')).toHaveCount(0);
});

// R5.S1: python's http.server does not serve 404.html for a missing path; GitHub Pages does (a manual check).
test('the not-found page has a lost critter and the way back', async ({ page }) => {
	await page.goto('./404.html');
	const lost = page.getByTestId('not-found');
	await expect(lost.locator('svg.tc')).toHaveAttribute('data-mood', 'waiting');
	// It looks around: its eyes move from side to side.
	const looks = await lost.locator('.tc-look').evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));
	expect(looks).toEqual(['tc-look']);
	await expect(lost.getByRole('heading', { level: 1 })).toHaveText('This page is not here.');
	await expect(lost.getByRole('link', { name: 'Go to the start' })).toHaveAttribute('href', '/site/');
	await expect(lost.getByRole('link', { name: 'read the guides' })).toHaveAttribute('href', '/site/guides');
	// The page works at any path: its links and styles are absolute.
	const html = readFileSync(`${SITE}/404.html`, 'utf8');
	expect(html).not.toMatch(/(href|src)="\.\.?\//);
});

// R6.S1
for (const path of ['./', './guides/get-started/', './404.html']) {
	test(`a critter sleeps in the footer of ${path}`, async ({ page }) => {
		await page.goto(path);
		const sleeper = page.getByTestId('footer-critter').locator('svg.tc');
		await expect(sleeper).toHaveAttribute('data-mood', 'asleep');
		await expect(sleeper.locator('.tc-z')).toHaveCount(2);
	});
}

// R7.S1
test('a critter hops once when the pointer moves over it, and the text stays put', async ({ page }) => {
	await page.goto('./');
	const stage = page.getByTestId('stage').nth(0);
	const critter = stage.locator('svg.tc');
	await critter.scrollIntoViewIfNeeded();
	const text = await stage.locator('.copy').boundingBox();
	await critter.hover();
	const name = await critter.locator('.tc-hover').evaluate((el) => el.getAnimations().map((a) => (a as CSSAnimation).animationName));
	expect(name).toEqual(['tc-hop-once']);
	expect(await stage.locator('.copy').boundingBox()).toEqual(text);
});

// R8.S1
test('with reduced motion, nothing moves and the marks stay', async ({ browser }) => {
	const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
	const page = await context.newPage();
	await page.goto('/site/');
	const moving = await page.locator('svg.tc').evaluateAll((els) => els.flatMap((e) => e.getAnimations({ subtree: true })).length);
	expect(moving).toBe(0);
	const stages = page.getByTestId('stage');
	await expect(stages.nth(1).locator('.tc-dot').first()).toBeVisible();
	await expect(stages.nth(3).locator('.tc-bang')).toBeVisible();
	await expect(stages.nth(4).locator('.tc-confetti').first()).toBeVisible();
	await expect(page.getByTestId('footer-critter').locator('.tc-z').first()).toBeVisible();
	await context.close();
});

// R8.S2
test('the motion pauses while the page is hidden', async ({ page }) => {
	await page.goto('./');
	// Send the event until the page (once it has hydrated) marks itself hidden.
	await expect
		.poll(() =>
			page.evaluate(() => {
				Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
				document.dispatchEvent(new Event('visibilitychange'));
				return document.documentElement.hasAttribute('data-hidden');
			})
		)
		.toBe(true);
	const states = await page.locator('svg.tc').evaluateAll((els) => els.flatMap((e) => e.getAnimations({ subtree: true })).map((a) => a.playState));
	expect(states.length).toBeGreaterThan(0);
	expect(new Set(states)).toEqual(new Set(['paused']));
	await page.evaluate(() => {
		Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	const after = await page.locator('svg.tc').evaluateAll((els) => els.flatMap((e) => e.getAnimations({ subtree: true })).map((a) => a.playState));
	expect(after).toContain('running');
});

// R8.S3
test('the critters do not shift the layout', async ({ page }) => {
	await page.goto('./');
	// The web fonts can swap late when many tests run at once; that shift is not the critters'.
	await page.evaluate(() => document.fonts.ready);
	// Watch the page while the critters move, at the top and at the stages.
	const shift = await page.evaluate(
		() =>
			new Promise<number>((done) => {
				let sum = 0;
				new PerformanceObserver((list) => {
					for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) sum += e.value;
				}).observe({ type: 'layout-shift' });
				setTimeout(() => document.querySelector('.stages')!.scrollIntoView(), 1500);
				setTimeout(() => done(sum), 3500);
			})
	);
	expect(shift).toBeLessThanOrEqual(0.01);
});

// R9.S1
test('in the dark theme the critters have a light edge', async ({ browser }) => {
	const context = await browser.newContext({ colorScheme: 'dark' });
	const page = await context.newPage();
	await page.goto('/site/');
	const filter = await page.locator('svg.tc').first().evaluate((el) => getComputedStyle(el).filter);
	expect(filter).toContain('drop-shadow');
	expect(filter).toContain('rgba(243, 235, 218');
	await context.close();
});

// R9.S2
for (const path of ['./', './guides/get-started/', './404.html']) {
	test(`every critter fits a phone on ${path}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(path);
		await noHorizontalScroll(page);
		for (const box of await page.locator('svg.tc').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()))) {
			if (box.width === 0) continue;
			expect(box.left).toBeGreaterThanOrEqual(-0.5);
		}
	});
}

// R10.S1
test('screen readers do not hear the critters', async ({ page }) => {
	await page.goto('./');
	for (const el of await page.locator('svg.tc').all()) await expect(el).toHaveAttribute('aria-hidden', 'true');
	const tree = await page.locator('.stages').ariaSnapshot();
	for (const name of ['Spec', 'Plan', 'Build', 'Check', 'Review']) expect(tree.match(new RegExp(`heading "${name}"`, 'g'))).toHaveLength(1);
	expect(tree).not.toMatch(/\bimg\b/);
});

// R11.S1
test('the critter art of the home page is lighter than the old stage art', () => {
	// The inline SVG and every critter script that the page loads at start.
	const now = critterBytes(SITE);
	expect(now.script).toBe(0);
	expect(now.total).toBeLessThan(150 * 1024);
	expect(now.total).toBeLessThan(OLD_BYTES);
});

// R12.S1
test('no mockup pages ship', async ({ page }) => {
	const response = await page.goto('./mockups/');
	expect(response?.status()).toBe(404);
	expect(existsSync(`${SITE}/mockups`)).toBe(false);
	expect(existsSync(`${SITE}/mock-critters`)).toBe(false);
});
