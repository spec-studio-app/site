import { Marked, type Tokens } from 'marked';
import data from '$releases';

/** One public release. The release pipeline (scripts/release.sh in the app repo) writes these. */
export type Release = {
	version: string;
	/** ISO date, for example 2026-12-03. */
	date: string;
	notes: string;
	/** The .dmg file name in the GitHub Release. */
	dmg: string;
};

export const releases: Release[] = data;
export const latest: Release | undefined = releases[0];

export const repo = 'spec-studio-app/site';
export const releasesUrl = `https://github.com/${repo}/releases`;
export const installCommand = 'brew install --cask spec-studio-app/tap/spec-studio';

export function downloadUrl(release: Release): string {
	return `https://github.com/${repo}/releases/download/v${release.version}/${release.dmg}`;
}

/** "Dec 3, 2026". UTC, so the date never moves a day with the build machine's time zone. */
export function formatDate(iso: string): string {
	return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

/**
 * The notes are the whole tag message. The first line is the release's
 * summary; the rest is Markdown (paragraphs and "- " lists).
 */
export function splitNotes(notes: string): { first: string; rest: string } {
	const [first, ...rest] = notes.split('\n');
	return { first: first.trim(), rest: rest.join('\n').trim() };
}

function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const notesMarked = new Marked({ gfm: true, breaks: false });
notesMarked.use({
	renderer: {
		// HTML in a tag message shows as text, never as markup.
		html({ text }: Tokens.HTML | Tokens.Tag) {
			return escapeHtml(text);
		},
		// Only web links; anything else shows as its text.
		link({ href, tokens }: Tokens.Link) {
			const text = this.parser.parseInline(tokens);
			if (!/^https?:\/\//.test(href)) return text;
			return `<a href="${escapeHtml(href)}" rel="noopener">${text}</a>`;
		},
		image({ text }: Tokens.Image) {
			return escapeHtml(text);
		}
	}
});

/** The notes after the first line, as HTML. Built at build time; "" when there is nothing. */
export function renderNotes(rest: string): string {
	if (!rest.trim()) return '';
	return notesMarked.parse(rest, { async: false }) as string;
}
