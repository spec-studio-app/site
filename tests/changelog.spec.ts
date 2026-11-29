import { expect, test, type Locator } from '@playwright/test';

// The fixture (tests/fixtures/two.json) has six releases: 0.2.0, 0.1.1, 0.1.0,
// 0.0.3, 0.0.2 and 0.0.1.
const all = [
	['0.2.0', 'Dec 3, 2026', 'Adds the Merge stage'],
	['0.1.1', 'Nov 28, 2026', 'Fixes the relay sync'],
	['0.1.0', 'Nov 24, 2026', 'First public release'],
	['0.0.3', 'Nov 20, 2026', 'A preview for testers'],
	['0.0.2', 'Nov 18, 2026', 'The second preview'],
	['0.0.1', 'Nov 15, 2026', 'The first preview']
];

/** R1.S1: a heading row with the version and the date, the version stronger, the summary below. */
async function expectHeading(release: Locator, [version, date, summary]: string[]) {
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

// R1.S1 and R6.S1: the home page lists the five newest releases by title only.
test('the home page lists the five newest releases by title, with no notes', async ({ page }) => {
	await page.goto('./');
	const releases = page.getByTestId('changelog').getByTestId('release');
	await expect(releases).toHaveCount(5);
	for (const [i, expected] of all.slice(0, 5).entries()) await expectHeading(releases.nth(i), expected);
	await expect(page.getByTestId('changelog')).not.toContainText('The Merge stage follows in a later release.');
	await expect(page.getByTestId('changelog').locator('li li, p:not(.all):not(.empty)')).toHaveCount(0);
});

// R6.S2: a title opens its release on the changelog page.
test('a release title on the home page opens that release on the changelog page', async ({ page }) => {
	await page.goto('./');
	await page.getByTestId('changelog').getByTestId('release').nth(0).getByRole('link').click();
	await expect(page).toHaveURL(/\/site\/changelog\/#v0\.2\.0$/);
	const target = page.locator('[id="v0.2.0"]');
	await expect(target).toBeInViewport();
	await expect(target.getByTestId('release-more')).toContainText('Merge the PRs in merge order.');
});

// R6.S3: a link to all releases.
test('the home page links to all releases', async ({ page }) => {
	await page.goto('./');
	const link = page.getByTestId('all-releases');
	await expect(link).toHaveText('All 6 releases');
	await link.click();
	await expect(page).toHaveURL(/\/site\/changelog\/$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Changelog');
});

// R1.S1 and R7.S1: the changelog page shows every release, newest first, with its notes.
test('the changelog page shows every release with its heading row', async ({ page }) => {
	await page.goto('./changelog/');
	const releases = page.getByTestId('release');
	await expect(releases).toHaveCount(6);
	for (const [i, expected] of all.entries()) {
		await expectHeading(releases.nth(i), expected);
		await expect(releases.nth(i)).toHaveAttribute('id', `v${expected[0]}`);
	}
	await expect(releases.nth(0).getByTestId('release-more')).toBeVisible();
	await expect(releases.nth(2).getByTestId('release-more')).toBeVisible();
	// Each release row is a heading, so a screen reader can move from release to release.
	await expect(page.getByRole('heading', { level: 2 })).toHaveText(all.map(([v, d]) => new RegExp(`^${v.replace(/\./g, '\\.')}\\s*${d}$`)));
});

// R7.S2: the footer links to the changelog page.
for (const path of ['./', './guides/']) {
	test(`the footer of ${path} links to the changelog page`, async ({ page }) => {
		await page.goto(path);
		await page.getByTestId('footer').getByRole('link', { name: 'Changelog' }).click();
		await expect(page).toHaveURL(/\/site\/changelog\/$/);
	});
}

// R2.S1, R2.S2 and the edge case of HTML in the notes.
test('the notes show as paragraphs and a real list, with HTML as text', async ({ page }) => {
	await page.goto('./changelog/');
	const more = page.getByTestId('release').nth(2).getByTestId('release-more');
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

// R2.S3: one-line notes give a heading row and the summary, and no empty block.
test('a release with one-line notes shows no notes block', async ({ page }) => {
	await page.goto('./changelog/');
	const release = page.getByTestId('release').nth(1);
	await expect(release.locator('.notes')).toHaveText('Fixes the relay sync');
	await expect(release.getByTestId('release-more')).toHaveCount(0);
});

// R4.S1: nothing runs out of the column, also a long word and a code block, at both widths.
for (const path of ['./', './changelog/']) {
	for (const width of [1440, 390]) {
		test(`the changelog of ${path} fits its column at ${width} px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(path);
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
}

// R5.S1: no GitHub API call, and the Markdown parser is not in the pages' scripts.
for (const [path, count] of [['./', 5], ['./changelog/', 6]] as const) {
	test(`${path} needs no GitHub API call and loads no Markdown parser`, async ({ page }) => {
		const apiCalls: string[] = [];
		const scripts: Promise<string>[] = [];
		page.on('request', (request) => {
			if (new URL(request.url()).hostname === 'api.github.com') apiCalls.push(request.url());
		});
		page.on('response', (response) => {
			if (response.url().endsWith('.js')) scripts.push(response.text());
		});
		await page.route('https://api.github.com/**', (route) => route.abort());
		await page.goto(path);
		await page.waitForLoadState('networkidle');
		await expect(page.getByTestId('changelog').getByTestId('release')).toHaveCount(count);
		expect(apiCalls).toEqual([]);
		expect(scripts.length).toBeGreaterThan(0);
		for (const body of await Promise.all(scripts)) expect(body).not.toContain('inRawBlock');
	});
}
