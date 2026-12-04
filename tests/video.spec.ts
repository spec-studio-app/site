import { readdirSync, readFileSync, statSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// R6.S2: the video plays from the site, with a poster and captions. The app
// video is on the launch page and the guides; the relay video is on the relay guide.
for (const path of ['./', './guides/', './guides/relay/']) {
	test(`the video on ${path} has a poster, captions and plays`, async ({ page, request }) => {
		await page.goto(path);
		const video = page.getByTestId('video').locator('video');
		await expect(video).toHaveCount(1);
		const poster = await video.evaluate((el: HTMLVideoElement) => el.poster);
		expect((await request.get(poster)).ok()).toBe(true);
		const track = video.locator('track[kind="captions"]');
		await expect(track).toHaveCount(1);
		const vtt = await request.get(await track.evaluate((el: HTMLTrackElement) => el.src));
		expect(vtt.ok()).toBe(true);
		expect(await vtt.text()).toMatch(/^WEBVTT/);
		// Captions are off until the visitor turns them on.
		expect(await track.getAttribute('default')).toBeNull();
		await video.evaluate(async (el: HTMLVideoElement) => {
			el.muted = true;
			await el.play();
		});
		await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.5);
	});
}

// R6.S3: no request for the MP4 before play, and the file is at most 40 MB.
test('the launch page loads no video file until play', async ({ page }) => {
	const mp4: string[] = [];
	page.on('request', (r) => {
		if (r.url().endsWith('.mp4')) mp4.push(r.url());
	});
	await page.goto('./');
	await page.waitForLoadState('networkidle');
	await page.getByTestId('video').scrollIntoViewIfNeeded();
	await page.waitForTimeout(500);
	expect(mp4).toEqual([]);
	await expect(page.getByTestId('video').locator('video')).toHaveAttribute('preload', 'none');
});

for (const file of ['spec-studio', 'spec-studio-relay']) {
	test(`the video file ${file}.mp4 is 40 MB or smaller`, () => {
		const size = statSync(new URL(`../static/video/${file}.mp4`, import.meta.url)).size;
		expect(size).toBeLessThanOrEqual(40 * 1024 * 1024);
	});
}

test('the relay guide shows the relay video, and the launch page the app video', async ({ page }) => {
	await page.goto('./guides/relay/');
	await expect(page.getByTestId('video')).toHaveAttribute('data-video', 'relay');
	await page.goto('./');
	await expect(page.getByTestId('video')).toHaveAttribute('data-video', 'app');
});

// specs/areas-and-projects-media R5.S2: the size in src/lib/videos.ts is the
// file's size in MB (1024 × 1024 bytes), rounded. videos.ts needs SvelteKit's
// $app/paths, so the test reads it as text.
const videosSource = readFileSync(new URL('../src/lib/videos.ts', import.meta.url), 'utf8');
for (const [name, file] of [['app', 'spec-studio'], ['relay', 'spec-studio-relay']]) {
	test(`the size of the ${name} video in videos.ts matches ${file}.mp4`, () => {
		const entry = new RegExp(`${name}: \\{[^}]*file: '${file}'[^}]*size: '(\\d+) MB'`).exec(videosSource);
		expect(entry, name).not.toBeNull();
		const size = statSync(new URL(`../static/video/${file}.mp4`, import.meta.url)).size;
		expect(Number(entry![1])).toBe(Math.round(size / 1024 / 1024));
	});
}

// specs/video-0-8 R3.S2: the caption names the five stages.
test('the caption of the app video names the five stages', () => {
	const caption = /app: \{[^}]*caption: '([^']*)'/.exec(videosSource)![1];
	expect(caption).toMatch(/five stages/i);
	expect(caption).not.toMatch(/areas and projects/i);
});

// specs/video-0-8: the app video for 0.11. project.mjs runs only in the video
// tool, so the tests read it as text.
const project = readFileSync(new URL('../video/project.mjs', import.meta.url), 'utf8');
const sceneNames = [...project.matchAll(/name: '(\d\d-[a-z-]+)'/g)].map((m) => m[1]);
const scene = (name: string) => {
	const start = project.indexOf(`name: '${name}'`);
	const next = project.indexOf("name: '", start + 1);
	return project.slice(start, next === -1 ? undefined : next);
};

// R3.S1: the core flow, in order.
test('the app video has the scenes of the core flow, in order', () => {
	expect(sceneNames).toEqual(['00-intro', '01-window', '02-new', '03-spec', '04-plan', '05-build', '06-check', '07-review', '08-outro', '09-end']);
});

// R2.S1: Autopilot stops at the Spec gate.
test('the narration of 02-new says that Autopilot stops at the Spec gate', () => {
	expect(scene('02-new')).toContain('stops at the Spec gate');
});

// R2.S2: no name that 0.11 does not have.
test('no narration, title or subtitle of the app video names an old feature', () => {
	const texts = [...project.matchAll(/(?:narration|title|subtitle): '((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
	expect(texts.length).toBeGreaterThan(20);
	for (const text of texts) {
		for (const old of ['Priority panel', 'project', 'plugin', 'Merge', 'three verifiers']) {
			expect(text, text).not.toContain(old);
		}
	}
});

// R3.S2: at most 2:30.
test('the app video is 150 seconds or shorter', () => {
	const vtt = readFileSync(new URL('../static/video/spec-studio.vtt', import.meta.url), 'utf8');
	const ends = [...vtt.matchAll(/--> (\d+):(\d+):(\d+(?:\.\d+)?)/g)].map((m) => Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]));
	expect(ends.length).toBeGreaterThan(0);
	expect(Math.max(...ends)).toBeLessThanOrEqual(150);
});

// R1.S3: each still that project.mjs uses is in video/stills/, and no other still.
test('video/stills has each still of the app video, and no other', () => {
	const used = new Set([...project.matchAll(/still\('([^']+)'/g)].flatMap((m) => m[1].split(',')));
	const files = readdirSync(new URL('../video/stills/', import.meta.url)).filter((f) => f.endsWith('.webp')).map((f) => f.replace(/\.webp$/, ''));
	expect(files.sort()).toEqual([...used].sort());
});
