/**
 * The content of the home section "What Spec Studio gives your coding agent"
 * (sections/Tools.svelte). The names come from claude-tools.json, which
 * scripts/claude-tools.ts writes from `studio help`, the plugin's hooks and
 * the relay's tools (npm run claude-tools).
 *
 * At import, in the prerender, every name of this file is checked against the
 * data file: a name that does not exist, or an empty list, fails the build.
 */
import data from './claude-tools.json';

export type ToolData = { app: string; relay: string; commands: string[]; hooks: string[]; mcp: string[] };
export type Entry = [name: string, line: string];

export const tools: ToolData = data;

export const counts = [
	{ id: 'commands', value: tools.commands.length, label: 'studio commands' },
	{ id: 'mcp', value: tools.mcp.length, label: 'remote MCP tools' },
	{ id: 'hooks', value: tools.hooks.length, label: 'hook commands' }
];

export const channels = [
	{
		id: 'cli',
		title: 'Command line',
		job: 'The session drives its spec',
		text: 'The studio command in each terminal moves the spec through Spec, Plan, Build, Check and Review.',
		names: ['new', 'status', 'approve --auto', 'focus', 'push', 'pr refresh']
	},
	{
		id: 'mcp',
		title: 'Remote MCP',
		job: 'Your studio, from any MCP client',
		text: 'The relay is a remote MCP server into your studio. Any MCP client, on a phone, the web or another computer, can make, start and talk to specs.',
		names: ['make_spec', 'start_spec', 'read_spec', 'send_message']
	},
	{
		id: 'hooks',
		title: 'Hooks',
		job: 'The app sees what the agent does',
		text: "The harness reports each turn and its token use through hooks. The sidebar shows them live.",
		names: ['turn', 'usage record', 'local-answer']
	},
	{
		id: 'messaging',
		title: 'Messaging between sessions',
		job: 'Your sessions work as a team',
		text: 'Each running spec and chat has an address. A message reaches the other session, also while the agent works.',
		names: ['sessions', 'send --to', 'send --reply-to', 'inbox']
	}
];

export const groups: { title: string; why: string; entries: Entry[] }[] = [
	{
		title: 'Run the spec',
		why: 'Move through the stages and pass the gates.',
		entries: [
			['new', 'make a spec, with its mode and harness'],
			['start', 'open its session in the app'],
			['status', 'working, waiting or awaiting approval, with a note'],
			['approve', 'pass a gate; `--auto` in autopilot'],
			['back', 'go back to an earlier stage'],
			['pause / resume', 'stop at a safe point, then continue'],
			['mode', 'switch between autopilot and guided']
		]
	},
	{
		title: 'Show the user',
		why: 'Put the right part of the work in front of you.',
		entries: [
			['focus', 'open a section of the spec in the reader'],
			['note', 'add a line to the activity log'],
			['reference', 'link a ticket, a thread or an artifact'],
			['check', 'check the documents of the stage'],
			['record', 'record the terminals for History']
		]
	},
	{
		title: 'Talk',
		why: 'Reach other sessions and the MCP clients of the relay.',
		entries: [
			['sessions', 'the running specs and chats, with addresses'],
			['send', 'message a session; `--urgent`, `--fyi`, `--ack`'],
			['inbox', 'read the new messages'],
			['message', 'answer a message from the relay, with files'],
			['wait', 'make one spec wait for another']
		]
	},
	{
		title: 'Ship',
		why: 'From the worktree to a merged PR.',
		entries: [
			['worktree', 'make the worktrees on the spec branch'],
			['repo link', 'add another repo to the spec'],
			['push', 'push the spec branch, never forced'],
			['pr set / refresh', 'record the PRs and read their state'],
			['deploy wait', 'hold Shipped until a deploy step'],
			['review', 'the self review by a team of agents'],
			['triage', 'decide and close review items']
		]
	},
	{
		title: 'Organize',
		why: 'Find work across every repo.',
		entries: [
			['repos', 'the repos by area'],
			['specs', 'the open specs, with stage and turn'],
			['view', 'named rules over the specs'],
			['collection', 'sets of specs across repos'],
			['repo archive', 'put a repo and its specs away']
		]
	},
	{
		title: 'Remote MCP',
		why: 'What any MCP client can do through the relay.',
		entries: [
			['list_specs', 'the specs and their state'],
			['list_repos', 'the repos'],
			['list_chats', 'the running chats'],
			['list_benches', 'an older name of list_chats'],
			['list_collections', 'the collections'],
			['read_spec', 'the documents of one spec'],
			['make_spec', 'make a spec'],
			['start_spec', 'start its session'],
			['send_message', 'talk to a session'],
			['read_messages', 'read the answers'],
			['set_reference', 'link a source to a spec'],
			['upload_attachment', 'send a file']
		]
	}
];

/** The points of "Why it is flexible". `code` marks the names that show in mono type. */
export const points: { title: string; text: string }[] = [
	{ title: 'Any harness', text: 'Spec Studio talks to the agent through a harness adapter. `--harness` sets the harness of each spec, and a change applies at its next start. Claude Code is the first harness.' },
	{ title: 'Three ways to work', text: 'Autopilot passes its own gates. Guided waits for you. Loop skips the interview and iterates in Build.' },
	{ title: 'Many repos, one spec', text: '`repo link` adds a worktree on the spec branch, and each repo gets a merge order.' },
	{ title: 'One set of rules', text: 'The app, the command line and the relay agent use the same rules, so they cannot disagree.' },
	{ title: 'From anywhere', text: 'The relay lets you start or steer a spec from a phone, the web or another computer.' },
	{ title: 'Safe by default', text: '`push` never forces. `clean` deletes only what the spec owns. `delete` first shows what it would lose.' },
	{ title: 'Clear exit codes', text: 'Exit 3: nothing changed. Exit 4: another writer, so run it again. Exit 5: the change may be in, so read first.' },
	{ title: 'You stay in the loop', text: '`status --note` and `focus` put the one thing you must see in front of you.' }
];

/**
 * The story at the end of the section: an invented day, with no real spec, version,
 * date or person. The person is "the user". `who` is the sender line: each item is
 * one stop of the message (joined by an arrow), and each stop can have several
 * senders (joined by " · "). src/lib/story-scene.ts draws the diagram of each beat.
 */
export type Beat = { who: string[][]; text: string };

export const story: { title: string; intro: string; beats: Beat[]; outcome: string } = {
	title: 'Two specs, one release',
	intro: 'An invented day in one shop, with three Claude sessions: two spec sessions and one release chat. Without messages, their releases collide. With a few messages, one release ships.',
	beats: [
		{ who: [['checkout-redesign', 'billing-fix']], text: 'Neither session knows of the other, so each one starts its own release and the two releases collide.' },
		{ who: [['release chat']], text: 'The release chat reads the state of both sessions and sees that one release can carry both changes.' },
		{ who: [['release chat'], ['both']], text: '“checkout-redesign, make the one release; billing-fix, wait until it ships.”' },
		{ who: [['checkout-redesign'], ['release chat'], ['the user']], text: '“A release is hard to undo, so I ask the user first.”' },
		{ who: [['the user'], ['release chat'], ['checkout-redesign']], text: 'The user says yes once, and the release chat passes it on.' },
		{ who: [['checkout-redesign', 'billing-fix'], ['release chat']], text: 'checkout-redesign makes one release with the fix of billing-fix in it, and both report back.' }
	],
	outcome: 'One release, no collision, and the user said yes once.'
};

/** The sender line as plain words, for screen readers: "the user to release chat". */
export function whoText(who: string[][]): string {
	return who.map((stop) => stop.join(' and ')).join(' to ');
}

/** Splits a text at `code` marks: odd parts are code. */
export function codeParts(text: string): { code: boolean; text: string }[] {
	return text.split('`').map((part, i) => ({ code: i % 2 === 1, text: part }));
}

/** Is a name of the section real? A studio name is checked by its first word; a relay tool exactly. */
export function exists(name: string, data: ToolData = tools): boolean {
	if (/^[a-z]+_[a-z_]+$/.test(name)) return data.mcp.includes(name);
	const first = name.split(/[\s/]/)[0];
	return data.commands.includes(first) || data.hooks.includes(name);
}

/** Every studio name or relay tool that the section shows. */
export function shownNames(): string[] {
	const fromPoints = points.flatMap((p) => codeParts(p.text).filter((x) => x.code).map((x) => x.text));
	return [
		...channels.flatMap((c) => c.names),
		...groups.flatMap((g) => g.entries.map(([name]) => name)),
		...fromPoints.filter((n) => !n.startsWith('--'))
	];
}

/** Fails the build when the data file is empty or a name of the section does not exist. */
export function validate(data: ToolData = tools): void {
	for (const key of ['commands', 'hooks', 'mcp'] as const) {
		if (data[key].length === 0) throw new Error(`claude-tools.json has no ${key}: run npm run claude-tools`);
	}
	const missing = shownNames().filter((name) => !exists(name, data));
	if (missing.length) throw new Error(`The home section names what claude-tools.json does not have: ${missing.join(', ')}`);
	// "pause / resume" and "pr set / refresh": each word after the slash is a command or a subcommand.
	for (const [name] of groups.flatMap((g) => g.entries)) {
		const [, after] = name.split(' / ');
		if (after && !name.startsWith('pr ') && !data.commands.includes(after)) throw new Error(`No studio command "${after}" (in "${name}")`);
	}
}

validate();
