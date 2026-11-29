import { Marked, type Tokens } from 'marked';
import { releases, splitNotes } from '../releases';

/*
 * The release notes as HTML. Only the server build imports this module
 * (src/routes/+page.server.ts), so marked never ships to the browser: the
 * prerendered page carries the HTML.
 */

function escapeHtml(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const notesMarked = new Marked({ gfm: true, breaks: false });
notesMarked.use({
	// After an inline <code>, <kbd>, <pre> or <script> tag, marked marks the
	// following text as already escaped and emits it raw. The notes never hold
	// HTML, so every text token is escaped.
	walkTokens(token) {
		if (token.type === 'text' && 'escaped' in token) token.escaped = false;
	},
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

/**
 * Each line keeps its place: a "- " line is a list item, any other line is
 * its own paragraph, also right after another line or after a list item.
 * Indented lines (a list item's continuation) and fenced code stay as written.
 */
export function separateLines(markdown: string): string {
	const out: string[] = [];
	let fenced = false;
	for (const line of markdown.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) {
			if (!fenced && out.length && out[out.length - 1] !== '') out.push('');
			fenced = !fenced;
			out.push(line);
			continue;
		}
		const plain = !fenced && line.trim() !== '' && !/^\s/.test(line) && !/^[-*+] /.test(line);
		if (plain && out.length && out[out.length - 1] !== '') out.push('');
		out.push(line);
		if (plain) out.push('');
	}
	return out.join('\n');
}

/** The notes after the first line, as HTML; "" when there is nothing. */
export function renderNotes(rest: string): string {
	if (!rest.trim()) return '';
	return notesMarked.parse(separateLines(rest), { async: false }) as string;
}

/** The HTML of each release's notes, by version. */
export function notesByVersion(): Record<string, string> {
	return Object.fromEntries(releases.map((r) => [r.version, renderNotes(splitNotes(r.notes).rest)]));
}
