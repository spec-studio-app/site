import { expect, test } from '@playwright/test';

// R1.S1: the newest release first; a heading row with the version and the
// date, the version stronger than the date, and the summary below the row.
test('the changelog shows the releases newest first, each with a heading row', async ({ page }) => {
	await page.goto('./');
	const releases = page.getByTestId('release');
	await expect(releases).toHaveCount(3);
	const expected = [
		['0.2.0', 'Dec 3, 2026', 'Adds the Merge stage'],
		['0.1.1', 'Nov 28, 2026', 'Fixes the relay sync'],
		['0.1.0', 'Nov 24, 2026', 'First public release']
	];
	for (const [i, [version, date, summary]] of expected.entries()) {
		const release = releases.nth(i);
		await expect(release.locator('.version')).toHaveText(version);
		await expect(release.locator('time')).toHaveText(date);
		await expect(release.locator('.notes')).toContainText(summary);
		const row = (await release.locator('.version').boundingBox())!;
		const time = (await release.locator('time').boundingBox())!;
		const notes = (await release.locator('.notes').boundingBox())!;
		expect(Math.abs(time.y + time.height - (row.y + row.height))).toBeLessThan(6);
		expect(notes.y).toBeGreaterThanOrEqual(row.y + row.height - 1);
		const weights = await release.evaluate((el) => [
			Number(getComputedStyle(el.querySelector('.version')!).fontWeight),
			Number(getComputedStyle(el.querySelector('time')!).fontWeight)
		]);
		expect(weights[0]).toBeGreaterThan(weights[1]);
	}
});

// R2.S1, R2.S2 and the edge case of HTML in the notes.
test('the notes show as paragraphs and a real list, with HTML as text', async ({ page }) => {
	await page.goto('./');
	const release = page.getByTestId('release').nth(2);
	await release.locator('summary').click();
	const more = release.getByTestId('release-more');
	await expect(more).toBeVisible();
	// Each plain line is its own paragraph, in order, also right after a list item.
	await expect(more.locator(':scope > p')).toHaveText([
		'The Merge stage follows in a later release.',
		'Built for macOS 26 on Apple silicon.',
		'Needs relay 0.3.0 or later.'
	]);
	const items = more.locator('li');
	await expect(items).toHaveCount(3);
	await expect(items.nth(0)).toHaveText('Run a spec through four stages.');
	for (const text of await items.allTextContents()) expect(text.trimStart().startsWith('- ')).toBe(false);
	// HTML after an inline tag such as <kbd> stays text, too.
	await expect(items.nth(2)).toHaveText('Press <kbd> then <img src=x onerror="window.__notesXss=1"> & more shows as text.');
	await expect(page.getByTestId('changelog').locator('kbd, img')).toHaveCount(0);
	expect(await page.evaluate(() => (window as unknown as { __notesXss?: number }).__notesXss)).toBeUndefined();
	// The paragraphs come before the list, and the last one after it.
	const ps = more.locator(':scope > p');
	expect((await ps.nth(1).boundingBox())!.y).toBeLessThan((await items.nth(0).boundingBox())!.y);
	expect((await ps.nth(2).boundingBox())!.y).toBeGreaterThan((await items.nth(2).boundingBox())!.y);
	await expect(more.locator('pre')).toContainText('studio project new --area');
});

// R5: the notes render at build time; the Markdown parser is not in the page's scripts.
test('the home page loads no Markdown parser', async ({ page }) => {
	const scripts: Promise<string>[] = [];
	page.on('response', (response) => {
		if (response.url().endsWith('.js')) scripts.push(response.text());
	});
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	expect(scripts.length).toBeGreaterThan(0);
	for (const body of await Promise.all(scripts)) expect(body).not.toContain('inRawBlock');
});

// R2.S3: one-line notes give a heading row and the summary, and no control.
test('a release with one-line notes shows no notes block and no control', async ({ page }) => {
	await page.goto('./');
	const release = page.getByTestId('release').nth(1);
	await expect(release.locator('.notes')).toHaveText('Fixes the relay sync');
	await expect(release.getByTestId('release-more')).toHaveCount(0);
	await expect(release.locator('details, summary')).toHaveCount(0);
});

// R3.S1: only the newest release is open.
test('only the newest release is open', async ({ page }) => {
	await page.goto('./');
	const releases = page.getByTestId('release');
	await expect(releases.nth(0).locator('details')).toHaveAttribute('open', '');
	await expect(releases.nth(0).getByTestId('release-more')).toBeVisible();
	await expect(releases.nth(2).locator('details')).not.toHaveAttribute('open');
	await expect(releases.nth(2).getByTestId('release-more')).toBeHidden();
});

// R3.S2: a click or Enter opens an older release; a second click closes it.
test('a reader opens and closes an older release with a click or the keyboard', async ({ page }) => {
	await page.goto('./');
	const release = page.getByTestId('release').nth(2);
	const summary = release.locator('summary');
	const more = release.getByTestId('release-more');
	await summary.click();
	await expect(more).toBeVisible();
	await summary.click();
	await expect(more).toBeHidden();
	await summary.focus();
	await page.keyboard.press('Enter');
	await expect(more).toBeVisible();
});

// R4.S1: nothing runs out of the column, also a long word, at both widths.
for (const width of [1440, 390]) {
	test(`the changelog fits its column at ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('./');
		await page.getByTestId('release').nth(2).locator('summary').click();
		const overflow = await page.getByTestId('changelog').evaluate((column) => {
			const right = column.getBoundingClientRect().right;
			return [...column.querySelectorAll('*')]
				.filter((el) => el.getBoundingClientRect().right > right + 1)
				.map((el) => el.outerHTML.slice(0, 80));
		});
		expect(overflow).toEqual([]);
		const scroll = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(scroll).toBeLessThanOrEqual(0);
	});
}

// R5.S1: the changelog needs no GitHub API call.
test('the changelog shows all releases when api.github.com is blocked', async ({ page }) => {
	const apiCalls: string[] = [];
	page.on('request', (request) => {
		if (new URL(request.url()).hostname === 'api.github.com') apiCalls.push(request.url());
	});
	await page.route('https://api.github.com/**', (route) => route.abort());
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	await expect(page.getByTestId('release')).toHaveCount(3);
	expect(apiCalls).toEqual([]);
});
