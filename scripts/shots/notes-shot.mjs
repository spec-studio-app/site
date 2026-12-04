// notes-shot.mjs <index.html> <out.png>: a screenshot of the notes demo page with
// three open notes and two done notes in localStorage. demo-review runs it.
import { chromium } from '@playwright/test';

const [page_, out] = process.argv.slice(2);
const notes = [
	{ text: 'Plan the week', done: false },
	{ text: 'Call the plumber', done: false },
	{ text: 'Book the train', done: false },
	{ text: 'Water the plants', done: true },
	{ text: 'Pay the rent', done: true }
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 560 } });
await page.addInitScript((n) => localStorage.setItem('notes', JSON.stringify(n)), notes);
await page.goto(`file://${page_}`);
await page.waitForSelector('#open-count:not([hidden])');
await page.screenshot({ path: out });
console.log(out, await page.title());
await browser.close();
