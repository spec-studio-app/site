import { Replica, crit, esc, icon, stages, tick, titlebar, todo } from './replica';

/**
 * The guide replicas of the app. A guide shows one with
 * `![<label>](proto:<name>)`: the label is what a screen reader says.
 * Each draws one part of the Spec Studio window as version 0.1 shows it,
 * with the demo repo `notes` and its spec `open-count`. The creatures are
 * the specs' own (src/lib/critters/critter.ts), so they look as they do in the app.
 */

const SPEC = 'open-count';
/** The crew of the empty window, as in CritterParty.swift. */
const CREW = ['maple', 'gizmo', 'poppy', 'pickle', 'truffle', 'dumpling', 'waffle'];

/** The rail at the left edge of the sidebar: Priority with its badge, Specs, Chats, Reviews and Ideas, and at its foot Terminal and the usage ring. */
function rail(badge = 0, selected: 'priority' | 'specs' = 'specs', used = true): string {
	// Before the first read of the usage, the ring is dim and empty.
	const fill = used
		? `<circle cx="7" cy="7" r="5.75" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="13.7 36.2" transform="rotate(-90 7 7)"/>`
		: '';
	const place = (name: string, svg: string, on = false, count = 0) =>
		`<div class="rp-place${on ? ' on' : ''}"><span>${svg}${count ? `<sup>${count}</sup>` : ''}</span>${name}</div>`;
	return (
		`<div class="rp-rail">${place('Priority', icon.clock, selected === 'priority', badge)}${place('Specs', icon.doc, selected === 'specs')}` +
		`${place('Chats', icon.chat)}${place('Reviews', icon.glasses)}${place('Ideas', icon.bulb)}` +
		`<div class="rp-railfoot">${place('Terminal', icon.terminal)}</div>` +
		`<div class="rp-usage"><svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5.75" fill="none" stroke="var(--border)" stroke-width="2.5"/>${fill}</svg></div></div>`
	);
}

/** The head of the sidebar, as in the app: the name of the place, a dim line under it, and "⋯" in Specs. */
const viewHead = (moreClass = '', name = 'Specs', rule = 'Active, by area', action = '⋯') =>
	`<div class="rp-viewhead"><div><div class="rp-viewname">${name}</div><div class="rp-viewrule">${rule}</div></div>` +
	`<span class="rp-more ${moreClass}">${action}</span></div>`;

/** The tabs of Specs, with Active on, and the row of view icons: only ＋ with no view. */
const specsTabs = () =>
	`<div class="rp-tabs"><span class="on">Active</span><span>Paused</span><span>Shipped</span></div>` +
	`<div class="rp-views">${icon.plus}</div>`;

/** A spec row of the sidebar: the critter with the dot of its turn, the name, the repo, the time and the status line. */
function specRow(name: string, mood: Parameters<typeof crit>[1], line: string, repo: string, time: string, selected = true): string {
	return (
		`<div class="rp-specrow${selected ? ' selected' : ''}"><span class="rp-face">${crit(name, mood, 26)}<i class="${mood === 'yours' ? 'yellow' : ''}"></i></span>` +
		`<div style="flex:1;min-width:0"><div class="rp-specname"><span class="mono">${esc(name)}</span><span class="rp-chip">${esc(repo)}</span><span class="rp-time">${time}</span></div>` +
		`<div class="rp-specline">${line}</div></div></div>`
	);
}

/** The empty window of the first open: the crew waits, and the pointer clicks Add a Repo. */
function firstOpen(label: string): string {
	const r = new Replica('first-open', 8);
	const press = r.press(0.5);
	const hello = r.at(0.08, 0.4);
	// As in CritterParty.swift: the napper sleeps, the one with the laptop works, the rest look up at you.
	const moods = ['yours', 'working', 'yours', 'yours', 'asleep', 'yours', 'yours'] as const;
	const crew = CREW.map((name, i) => `<span class="rp-crewmate">${crit(name, moods[i], 40)}</span>`).join('');
	const html =
		titlebar('Spec Studio') +
		`<div class="rp-row" style="height:372px">` +
		`<aside class="rp-sidebar rp-withrail" style="width:236px">${rail(0, 'priority', false)}<div class="rp-sidebody">${viewHead('', 'Priority', 'Specs, chats and reviews', '')}<div class="rp-viewrule" style="padding:10px 12px">Add a repo to start.</div><div style="flex:1"></div></div></aside>` +
		`<main class="rp-empty">` +
		`<div class="rp-crew"><div class="rp-bubble transient ${hello}">Hello?</div>${crew}</div>` +
		`<div class="rp-empty-title">Nobody's home yet</div>` +
		`<div class="rp-empty-text">Add a repo. Spec Studio shows the specs in its specs/ folder, and the crew moves in.</div>` +
		`<div class="rp-button ${press}">${icon.folderAdd}<span>Add a Repo…</span></div>` +
		`</main></div>` +
		r.pointer([
			[0, 640, 380],
			[0.36, 475, 300],
			[0.5, 475, 300],
			[0.6, 475, 300],
			[0.82, 640, 380]
		]);
	return r.svg(720, 400, label, html, 'rp-window');
}

/** Specs after Add a Repo: the repo is in the line of repos, with no spec yet. */
function repoAdded(label: string): string {
	const r = new Replica('repo-added', 9);
	const repo = r.at(0.22);
	const press = r.press(0.12);
	const html =
		titlebar('Spec Studio') +
		`<aside class="rp-sidebar rp-withrail" style="height:302px">${rail()}<div class="rp-sidebody">` +
		viewHead(press) +
		specsTabs() +
		`<div class="${repo}"><div class="rp-none">Nothing active here</div><div class="rp-none">1 repo&nbsp; ›</div></div>` +
		`<div style="flex:1"></div></div></aside>`;
	return r.svg(320, 330, label, html, 'rp-window');
}

/** The New Spec sheet: Autopilot, the title and the description typed in, the slug shortened to open-count, then Create. */
function newSpec(label: string): string {
	const r = new Replica('new-spec', 12);
	const title = r.typed(0.06, 0.2);
	const slugAuto = r.at(0.2, 0.64);
	const slugTyped = r.typed(0.66, 0.72);
	const d1 = r.typed(0.3, 0.48);
	const d2 = r.typed(0.48, 0.62);
	const create = r.press(0.78);
	const html =
		`<div class="rp-sheet">` +
		`<div class="rp-sheet-title">New spec in notes</div>` +
		`<label>Mode</label>` +
		`<div class="rp-segmented"><span class="on">Autopilot</span><span>Guided</span><span>Loop</span></div>` +
		`<p class="rp-help">Claude writes the spec and shows you its concept and its decisions. After you approve the spec, Claude plans, builds, opens draft PRs and reviews them. You approve again at the end.</p>` +
		`<label>Title</label>` +
		`<div class="rp-field"><span class="${title}">Count the open notes</span></div>` +
		`<p class="rp-help">A few words. They become the spec's title.</p>` +
		`<label>Describe the change</label>` +
		`<div class="rp-field rp-area"><span class="${d1}">Show how many notes are still open: a small badge</span><br/>` +
		`<span class="${d2}">next to the Notes heading, and the count in the page title.</span></div>` +
		`<p class="rp-help">Claude writes the spec and shows you its concept, with no interview. You answer its decisions, then Claude continues to reviewed draft PRs.</p>` +
		`<label>Slug</label>` +
		`<div class="rp-field mono rp-swap"><span class="transient ${slugAuto}">count-the-open-notes</span><span class="${slugTyped}">open-count</span></div>` +
		`<p class="rp-help rp-swap"><span class="transient ${slugAuto}">The folder name: specs/count-the-open-notes. Lowercase letters, digits and hyphens.</span><span class="${r.at(0.72)}">The folder name: specs/open-count. Lowercase letters, digits and hyphens.</span></p>` +
		`<div class="rp-sheet-buttons"><span class="rp-btn">Cancel</span><span class="rp-btn primary ${create}">Create</span></div>` +
		`</div>` +
		r.pointer([
			[0, 560, 560],
			[0.68, 560, 560],
			[0.76, 470, 494],
			[0.86, 470, 494],
			[0.97, 560, 560]
		]);
	return r.svg(540, 540, label, html, 'rp-backdrop');
}

/** The hourglass of a turn that waits for the user (the app's "Waiting for you"). */
const hourglass = `<svg class="rp-icon" width="12" height="15" viewBox="0 0 12 15"><path d="M1.5 1h9M1.5 14h9M2.5 1c0 4 7 4.5 7 6.5S2.5 10 2.5 14M9.5 1c0 4-7 4.5-7 6.5s7 2.5 7 6.5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`;

/** The header of a spec in Autopilot: your turn at the Spec gate, then the stages fill in while Claude works, then your turn again. */
function autopilot(label: string): string {
	const r = new Replica('autopilot', 14);
	const phases: Array<[number, number, number, string, string, 'working' | 'waiting' | 'yours']> = [
		[0, 0.14, 0, 'Claude is working', 'Writing the spec from your description.', 'working'],
		[0.14, 0.3, 0, 'Waiting for you', 'Review the concept and answer the decisions.', 'waiting'],
		[0.3, 0.42, 1, 'Claude is working', 'Planning.', 'working'],
		[0.42, 0.57, 2, 'Claude is working', 'Building step 2 of 3.', 'working'],
		[0.57, 0.72, 3, 'Claude is working', 'Self review: round 1 on notes.', 'working'],
		[0.72, 0.97, 3, 'Over to you', 'Ready for your review.', 'yours']
	];
	const layers = phases
		.map(([from, to, stage, head, note, mood], i) => {
			const last = i === phases.length - 1;
			return (
				`<div class="rp-layer ${r.at(from, to)}${last ? '' : ' transient'}">` +
				`<div class="rp-header">${icon.sidebar}${crit(SPEC, mood, 34)}<span class="rp-spectitle">Count the open notes</span>` +
				`<span class="mono faint">${SPEC}</span><span class="rp-chip">Autopilot</span><span style="flex:1"></span>${stages(stage)}</div>` +
				`<div class="rp-banner">${mood === 'yours' ? `<span class="yellow">${icon.person}</span>` : mood === 'waiting' ? `<span class="yellow">${hourglass}</span>` : `<span class="rp-spinner"></span>`}` +
				`<div><div class="rp-banner-head ${mood === 'working' ? 'accent' : 'yellow'}">${head}</div><div class="rp-banner-note">${note}</div></div></div>` +
				`</div>`
			);
		})
		.join('');
	const chips =
		`<div class="rp-chips"><span class="rp-chip big ${r.at(0.55)}">notes #1 draft ${icon.link}</span>` +
		`<span class="rp-chip big ${r.at(0.72)}">Self review round 2: No issues found.</span></div>`;
	return r.svg(860, 168, label, `<div class="rp-stack">${layers}</div>${chips}`, 'rp-window');
}

/** A run card of the self review: "Full pass" or "Re-check", with the chip "run N" and, when given, its roster or re-check line. */
function reviewRound(title: string, n: number, done: number, summary: string, line = ''): string {
	const steps = ['Gather context', 'Find', 'Vote', 'Filter and rank', 'Report'];
	return (
		`<div class="rp-card"><div class="rp-cardhead"><b>${title}</b><span class="dim">notes #1</span><span class="rp-chip">run ${n}</span><span style="flex:1"></span><span class="rp-done">done</span></div>` +
		`<div class="rp-steps">${steps.map((s, i) => `${i ? '<i>›</i>' : ''}<span>${i < done ? tick() : todo()}${s}</span>`).join('')}</div>` +
		(line ? `<div class="rp-cardtext dim" style="font-size:11px">${line}</div>` : '') +
		`<div class="rp-cardtext">${summary}</div></div>`
	);
}

/** The whole window, with its four parts named in turn. */
function windowParts(label: string): string {
	const r = new Replica('window', 12);
	// A glow and a name tag inside each part, so they always match its box.
	const mark = (i: number, name: string, tagStyle = '') =>
		`<div class="rp-glow transient ${r.at(i * 0.25, i * 0.25 + 0.24)}"></div><div class="rp-tag" style="${tagStyle}">${i + 1}&nbsp; ${name}</div>`;
	const html =
		titlebar('Spec Studio') +
		`<div class="rp-row" style="height:452px">` +
		`<aside class="rp-sidebar rp-part rp-withrail" style="width:264px">${rail(1)}<div class="rp-sidebody">${viewHead()}${specsTabs()}` +
		specRow(SPEC, 'yours', '<span class="yellow">Check · Over to you</span>', 'notes', '2m') +
		`<div class="rp-none">1 repo&nbsp; ›</div>` +
		`<div style="flex:1"></div></div>${mark(0, 'Sidebar', 'bottom:56px')}</aside>` +
		`<div class="rp-col" style="flex:1">` +
		`<div class="rp-part">` +
		`<div class="rp-header">${icon.sidebar}${crit(SPEC, 'yours', 32)}<span class="rp-spectitle">Count the open notes</span><span class="mono faint">${SPEC}</span>` +
		`<span class="rp-chip">Autopilot</span><span style="flex:1"></span>${stages(3)}</div>` +
		`<div class="rp-banner"><span class="yellow">${icon.person}</span><div><div class="rp-banner-head yellow">Over to you</div><div class="rp-banner-note">Ready for your review.</div></div></div>` +
		`${mark(1, 'Status strip', 'left:auto;right:30px;bottom:22px;transform:none')}</div>` +
		`<div class="rp-row" style="flex:1;min-height:0;border-top:1px solid var(--border)">` +
		`<section class="rp-reader rp-part" style="width:410px"><div class="rp-panehead">${icon.expand}<b>Check</b><span style="flex:1"></span>${icon.lines}</div>` +
		`<div class="rp-pad"><div class="rp-subhead">Self review</div>` +
		reviewRound('Re-check', 2, 5, 'No issues found.') +
		reviewRound('Full pass', 1, 5, '2 findings: 1 important, 1 nit. No candidate was ignored.') +
		`</div>${mark(2, 'Reader')}</section>` +
		`<section class="rp-term rp-part" style="flex:1"><div class="rp-panehead">${icon.expand}<span class="rp-dot yellow"></span><b>Claude</b><span class="dim">Over to you</span><span style="flex:1"></span><span class="mono faint">${SPEC}</span></div>` +
		`<div class="rp-termbody">` +
		`<p>● I added the test command to the PR body and sent the answer back to Claude AI with <span class="accent">studio message</span>.</p>` +
		`<p><b>PR:</b> <span class="accent">github.com/spec-studio-app/notes-demo/pull/1</span></p>` +
		`<p class="dim">✻ Worked for 11s · done 4:20 PM</p>` +
		`<div style="flex:1"></div><div class="rp-prompt">❯ <span class="rp-caret"></span></div></div>${mark(3, 'Agent session')}</section>` +
		`</div></div></div>`;
	return r.svg(1100, 480, label, html, 'rp-window');
}

/** The reader on the plan, as Claude writes it. */
function plan(label: string): string {
	const r = new Replica('plan', 12);
	const c = (code: string) => `<span class="rp-code">${esc(code)}</span>`;
	const html =
		`<section class="rp-reader" style="height:100%"><div class="rp-panehead">${icon.expand}<b>Plan</b><span style="flex:1"></span>${icon.lines}</div>` +
		`<div class="rp-doc"><div class="rp-h1">Plan: Count the open notes</div>` +
		`<div class="rp-h2 ${r.at(0.04)}">Approach</div>` +
		`<div class="rp-para ${r.at(0.1)}">The app draws the whole list in one function, ${c('render()')} in ${c('app.js')}. Every change (page load, a new note, Done, Undo) ends with a ${c('render()')} call. So the count goes into ${c('render()')}: it counts the notes with ${c('done === false')}, writes the number into a badge element, hides the badge when the count is 0, and sets ${c('document.title')} to ${c('Notes (N)')} or ${c('Notes')}.</div>` +
		`<div class="rp-h2 ${r.at(0.32)}">Steps</div>` +
		`<div class="rp-ol"><div class="rp-li ${r.at(0.38)}"><span>notes: Add the badge element to the heading in ${c('index.html')} and its style in ${c('style.css')}. Covers R1.</span></div>` +
		`<div class="rp-li ${r.at(0.48)}"><span>notes: In ${c('app.js')}, add ${c('openCount(notes)')} and call a new ${c('updateCount()')} from ${c('render()')}. Covers R1, R2.</span></div>` +
		`<div class="rp-li ${r.at(0.58)}"><span>notes: Add ${c('test/open-count.test.js')}, a ${c('node --test')} script with a stub DOM, for each scenario. Covers R1, R2.</span></div></div>` +
		`</div></section>`;
	return r.svg(460, 420, label, html, 'rp-window');
}

/** The Check section: the full pass runs its steps with the roster of a small change, finds two problems, they get fixed, and the re-check of the fixes is clean. */
function review(label: string): string {
	const r = new Replica('review', 14);
	const steps = ['Gather context', 'Find', 'Vote', 'Filter and rank', 'Report'];
	const stepAt = [0.06, 0.2, 0.3, 0.36, 0.42];
	// The notes change is small and has no risky path: its roster is correctness and intent (ReviewRisk.assess).
	const finders = ['correctness', 'intent'];
	const round1 =
		`<div class="rp-card"><div class="rp-cardhead"><b>Full pass</b><span class="dim">notes #1</span><span class="rp-chip">run 1</span><span style="flex:1"></span>` +
		`<span class="rp-swap"><span class="rp-running transient ${r.at(0, 0.43)}">running</span><span class="rp-done ${r.at(0.43)}">done</span></span></div>` +
		`<div class="rp-steps">${steps
			.map(
				(s, i) =>
					`${i ? '<i>›</i>' : ''}<span><span class="rp-swap"><span class="transient ${r.at(0, stepAt[i])}">${todo()}</span><span class="${r.at(stepAt[i])}">${tick()}</span></span>${s}</span>`
			)
			.join('')}</div>` +
		`<div class="rp-cardtext dim" style="font-size:11px">roster · small change, no risky path: correctness, intent (regressions, security, consistency skipped)</div>` +
		`<div class="rp-swap rp-below"><div class="rp-finders transient ${r.at(0.07, 0.2)}">${finders.map((f) => `<span class="rp-chip accent">${f}</span>`).join('')}</div>` +
		`<div class="rp-cardtext ${r.at(0.43)}">2 findings: 1 important, 1 nit. No candidate was ignored.</div></div></div>`;
	const finding = (id: string, sev: string, title: string, sha: string, file: string, body: string, t: number) =>
		`<div class="rp-finding ${r.at(t)}"><div class="rp-cardhead"><b class="dim">${id}</b><span class="rp-sev ${sev}">${sev}</span>` +
		`<span class="rp-chip yellow ${r.at(t + 0.1)}">fix</span><b>${title}</b></div>` +
		`<div class="rp-findmeta">self review round 1 · notes #1 · <span class="green ${r.at(t + 0.18)}">done in ${sha}</span> · <span class="mono">${file}</span></div>` +
		`<div class="rp-findbody">${body}</div></div>`;
	const html =
		`<section class="rp-reader" style="height:100%"><div class="rp-panehead">${icon.expand}<b>Check</b><span style="flex:1"></span>${icon.lines}</div>` +
		`<div class="rp-pad"><div class="rp-subhead">Self review</div>` +
		`<div class="${r.at(0.8)}">${reviewRound('Re-check', 2, 5, 'No issues found.', 're-check: 2 fixes, 1 file, 6 lines')}</div>` +
		round1 +
		`<div class="rp-subhead ${r.at(0.46)}">Done or ignored (2)</div>` +
		finding('T1', 'important', 'Screen readers ignore the badge’s aria-label', 'a92bf94', 'app.js:21', 'aria-label on a plain span (no role) is not supported by most screen readers, so they read only the bare number after Notes.', 0.48) +
		finding('T2', 'nit', 'openCount(notes) hides the global notes', 'a62925b', 'app.js:13', 'The parameter has the same name as the module-level notes array.', 0.54) +
		`</div></section>`;
	return r.svg(520, 560, label, html, 'rp-window');
}

/** Settings > Remote Relay: the relay URL and the code go in, Pair, and it connects (RemoteRelayPane.swift). */
function settingsRelay(label: string): string {
	const r = new Replica('settings-relay', 11);
	const url = r.typed(0.06, 0.24);
	const code = r.typed(0.28, 0.38);
	const pair = r.press(0.46);
	const paired = 0.58;
	const html =
		`<div class="rp-settings-top">${titlebar('')}<span class="rp-tab">Remote Relay</span></div>` +
		`<div class="rp-pad">` +
		`<p>Connect Spec Studio to your relay. Then Claude AI can read your specs and send messages to their sessions, also when this Mac is off.</p>` +
		`<p class="accent small">Deploy your own relay ↗</p>` +
		`<div class="rp-caps">STATUS</div>` +
		`<div class="rp-card rp-status rp-swap">` +
		`<div class="transient ${r.at(0, paired)}"><span class="rp-dot faint"></span><b>Not paired</b></div>` +
		`<div class="${r.at(paired)}"><span class="rp-dot green"></span><b>Connected</b><div class="mono dim small">wss://relay.example.com/agent</div><div class="dim small">Relay version: 0.2.1.</div></div>` +
		`</div>` +
		`<div class="rp-caps rp-swap"><span class="transient ${r.at(0, paired)}">PAIR</span><span class="${r.at(paired)}">PAIR AGAIN</span></div>` +
		`<div class="rp-card">` +
		`<label>Relay URL</label><div class="rp-field mono"><span class="${url}">wss://relay.example.com/agent</span></div>` +
		`<label>Pairing code</label><div class="rp-field mono"><span class="${code}">K7QM-2XRD-9VHP</span></div>` +
		`<div class="rp-pairrow"><span class="rp-btn primary small ${pair}">Pair</span><span class="rp-spinner transient ${r.at(0.46, paired)}"></span></div></div>` +
		`<div class="${r.at(paired)}"><div class="rp-caps">MCP URL FOR CLAUDE AI</div>` +
		`<div class="rp-card rp-mcp"><div><span class="mono">https://relay.example.com/mcp</span><span class="rp-btn small">Copy</span></div>` +
		`<div class="dim small">Add this URL as a custom connector in Claude AI.</div></div></div>` +
		`</div>`;
	return r.svg(480, 570, label, html, 'rp-window');
}

export const protos: Record<string, (label: string) => string> = {
	'first-open': firstOpen,
	'repo-added': repoAdded,
	'new-spec': newSpec,
	autopilot,
	window: windowParts,
	plan,
	review,
	'settings-relay': settingsRelay
};

/** The replica with this name, as an SVG string, or undefined. */
export function proto(name: string, label: string): string | undefined {
	const draw = protos[name];
	return draw ? draw(label) : undefined;
}
