import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// specs/home-claude-tools: the home section "What Spec Studio gives Claude".
const data = JSON.parse(readFileSync(fileURLToPath(new URL('../src/lib/claude-tools.json', import.meta.url)), 'utf8')) as {
	app: string;
	relay: string;
	commands: string[];
	hooks: string[];
	mcp: string[];
};
const waitsFor = readFileSync(fileURLToPath(new URL('../waits-for', import.meta.url)), 'utf8');

/** -1, 0 or 1, for two versions such as 0.11.7. */
function compare(a: string, b: string): number {
	const x = a.split('.').map(Number);
	const y = b.split('.').map(Number);
	for (let i = 0; i < Math.max(x.length, y.length); i++) {
		const d = (x[i] ?? 0) - (y[i] ?? 0);
		if (d) return Math.sign(d);
	}
	return 0;
}

/** The products of waits-for that are newer than the data file. */
function stale(waits: string, file: { app: string; relay: string }): string[] {
	const out: string[] = [];
	for (const line of waits.split('\n')) {
		const match = /^(app|relay)\s+(\d+(?:\.\d+)*)\s*$/.exec(line.trim());
		if (match && compare(match[2], file[match[1] as 'app' | 'relay']) > 0) out.push(`${match[1]} ${match[2]}`);
	}
	return out;
}

/** The same rule as exists() in src/lib/claude-tools.ts. */
function exists(name: string): boolean {
	if (/^[a-z]+_[a-z_]+$/.test(name)) return data.mcp.includes(name);
	return data.commands.includes(name.split(/[\s/]/)[0]) || data.hooks.includes(name);
}

// R3.S2
test('the tool data is not older than the releases in waits-for', () => {
	expect(stale('app 0.12.0\nrelay 0.10.0', { app: '0.11.7', relay: '0.10.0' })).toEqual(['app 0.12.0']);
	expect(stale('# a comment\napp 0.11.7\nrelay 0.9.0', { app: '0.11.7', relay: '0.10.0' })).toEqual([]);
	const newer = stale(waitsFor, data);
	expect(newer, `waits-for names ${newer.join(', ')}: run npm run claude-tools again and commit src/lib/claude-tools.json`).toEqual([]);
});

// R1.S1
test('the section comes after the stages and before the requirements', async ({ page }) => {
	await page.goto('./');
	const order = await page.evaluate(() => {
		const at = (el: Element | null) => (el ? [...document.querySelectorAll('*')].indexOf(el) : -1);
		return {
			stages: at(document.querySelector('#stages-title')),
			tools: at(document.querySelector('#tools-title')),
			requirements: at(document.querySelector('[data-testid="requirements"]'))
		};
	});
	await expect(page.getByRole('heading', { level: 2, name: 'What Spec Studio gives Claude' })).toBeVisible();
	expect(order.stages).toBeGreaterThan(-1);
	expect(order.tools).toBeGreaterThan(order.stages);
	expect(order.requirements).toBeGreaterThan(order.tools);
});

// R1.S2
test('the section follows the dark theme', async ({ browser }) => {
	const context = await browser.newContext({ colorScheme: 'dark', baseURL: test.info().project.use.baseURL });
	const page = await context.newPage();
	await page.goto('./');
	const section = page.getByTestId('claude-tools');
	await expect(section).toHaveCSS('color', 'rgb(243, 235, 218)');
	await expect(section.locator('[data-testid="tool-hub"] h3')).toHaveCSS('color', 'rgb(243, 235, 218)');
	await context.close();
});

// R2.S1, R2.S3
test('a wide window shows the session between the four channels, joined by lines', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await page.goto('./');
	const board = page.getByTestId('tool-board');
	await board.scrollIntoViewIfNeeded();
	const hub = await page.getByTestId('tool-hub').boundingBox();
	const channels = page.getByTestId('channel');
	await expect(channels).toHaveCount(4);
	const boxes = await Promise.all([0, 1, 2, 3].map((i) => channels.nth(i).boundingBox()));
	const left = boxes.filter((b) => b!.x + b!.width <= hub!.x);
	const right = boxes.filter((b) => b!.x >= hub!.x + hub!.width);
	expect(left).toHaveLength(2);
	expect(right).toHaveLength(2);
	await expect(board.locator('svg.wires path')).toHaveCount(4);
	await expect(board.locator('svg.wires')).toHaveAttribute('aria-hidden', 'true');
	for (const title of ['Command line', 'Remote MCP', 'Hooks', 'Session mail']) {
		await expect(channels.getByRole('heading', { name: title })).toHaveCount(1);
	}
	await expect(board.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'One Claude session' }) })).toHaveCount(1);
});

// R2.S2
test('a phone stacks the session first, then the four channels, within the window', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('./');
	const hub = await page.getByTestId('tool-hub').boundingBox();
	const channels = page.getByTestId('channel');
	const boxes = await Promise.all([0, 1, 2, 3].map((i) => channels.nth(i).boundingBox()));
	for (const box of boxes) {
		expect(box!.y).toBeGreaterThan(hub!.y + hub!.height - 1);
		expect(Math.round(box!.x)).toBe(Math.round(boxes[0]!.x));
	}
	await expect(page.getByTestId('tool-board').locator('svg.wires')).toBeHidden();
	const width = await page.evaluate(() => ({
		page: document.documentElement.scrollWidth,
		section: document.querySelector('[data-testid="claude-tools"]')!.getBoundingClientRect().right,
		window: innerWidth
	}));
	expect(width.page).toBeLessThanOrEqual(width.window);
	expect(width.section).toBeLessThanOrEqual(width.window);
});

// R3.S1
test('the counts match the data file and name its versions', async ({ page }) => {
	await page.goto('./');
	const counts = page.getByTestId('tool-counts');
	await expect(counts.locator('[data-count="commands"] dd .num')).toHaveText(String(data.commands.length));
	await expect(counts.locator('[data-count="mcp"] dd .num')).toHaveText(String(data.mcp.length));
	await expect(counts.locator('[data-count="hooks"] dd .num')).toHaveText(String(data.hooks.length));
	await expect(counts.locator('[data-count="commands"] dd .sr-only')).toHaveText(String(data.commands.length));
	await expect(counts.locator('[data-count="commands"] dt')).toHaveText('studio commands');
	await expect(page.getByTestId('tool-versions')).toHaveText(`From Spec Studio ${data.app} and relay ${data.relay}.`);
});

// R4.S1, R4.S2
test('the catalogue has six groups in order, and each name exists', async ({ page }) => {
	await page.goto('./');
	const groups = page.getByTestId('tool-group');
	await expect(groups.getByRole('heading', { level: 4 })).toHaveText(['Run the spec', 'Show the user', 'Talk', 'Ship', 'Organize', 'Remote MCP']);
	for (let i = 0; i < 6; i++) expect(await groups.nth(i).locator('dt').count()).toBeGreaterThanOrEqual(3);
	await expect(groups.nth(5).locator('dt')).toHaveCount(data.mcp.length);
	const names = await page.getByTestId('claude-tools').locator('[data-tool], [data-testid="tool-point"] code').allTextContents();
	expect(names.length).toBeGreaterThan(40);
	const missing = names.filter((name) => !name.startsWith('--') && !exists(name.trim()));
	expect(missing).toEqual([]);
});

// R5.S1
test('Why it is flexible shows eight points with a title and a text', async ({ page }) => {
	await page.goto('./');
	await expect(page.getByRole('heading', { level: 3, name: 'Why it is flexible' })).toBeVisible();
	const points = page.getByTestId('tool-point');
	await expect(points).toHaveCount(8);
	for (let i = 0; i < 8; i++) {
		await expect(points.nth(i).locator('b')).not.toBeEmpty();
		await expect(points.nth(i).locator('span')).not.toBeEmpty();
	}
});

// R6.S1
test('the example has six steps, each with a sender, and names no person', async ({ page }) => {
	await page.goto('./');
	const steps = page.getByTestId('tool-step');
	await expect(steps).toHaveCount(6);
	for (let i = 0; i < 6; i++) await expect(steps.nth(i).locator('.who')).not.toBeEmpty();
	const text = await page.getByTestId('claude-tools').innerText();
	expect(text).toContain('the user');
	expect(text).not.toMatch(/\bRoss\b/);
});

// R7.S1
test('the section links to the relay guide and the app guide', async ({ page }) => {
	await page.goto('./');
	const section = page.getByTestId('claude-tools');
	await section.getByRole('link', { name: 'The relay guide' }).click();
	await expect(page).toHaveURL(/\/site\/guides\/relay\/$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('The relay');
	await page.goBack();
	await section.getByRole('link', { name: 'The app guide' }).click();
	await expect(page).toHaveURL(/\/site\/guides\/app\/$/);
});
