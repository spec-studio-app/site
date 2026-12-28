---
title: The app
summary: The five stages, the three modes, the self review, the sidebar, areas and collections, pause and archive, and the studio command.
order: 2
---

## The window

The window has four parts:

- **The sidebar** on the left: your specs, your chats and your reviews. The rail at its left edge has five places: Priority, Specs, Chats, Reviews and Ideas. At its foot are the [terminal](#the-terminal) and the [usage ring](#the-usage-ring).
- **The agent session** of the selected spec, a real terminal that runs the agent (`claude` in Claude Code). You talk to the agent here. Its header shows the harness name.
- **The reader**: the spec and its concept, the plan, the build, the check, the result and the review, the changes and the activity of the spec. A stage with two documents shows them as tabs in the reader's header: **Spec · Concept**, **Check · CI** and **Result · Review**. ⌃Tab switches the tab. The agent points the reader at what is new.
- **The status strip** at the top: the stage, whose turn it is, and the note that the agent sets, for example "Ready for your review."

![The Spec Studio window with its four parts: 1 the sidebar, 2 the status strip, 3 the reader, 4 the agent session](proto:window)

Hide or show each part from the **View** menu: the spec list (⌃⌘S), the reader (⌃⌘R), the agent session (⌃⌘C, named by its harness: **Show Claude** in Claude Code) and the shell (⌃⌘T). ⌘1 to ⌘8 open the sections of the reader. **Help > Keyboard Shortcuts** (⌘/) lists every shortcut.

## The five stages

Each spec goes through five stages, in order. Each stage ends at a gate.

1. **Spec.** The agent writes `spec.md`: a summary, the scope, and requirements with Given/When/Then scenarios. It also writes the concept, in `concept.md`: the finished feature in use, as a walkthrough with a clickable prototype that opens in the browser, a command transcript, or before and after. Each choice that you will see goes into the Decisions section of the concept, and the agent asks you each open decision before the gate. The reader shows the concept at the Concept tab of the Spec stage. At the gate you approve what the change does.
2. **Plan.** The agent studies the code and writes `plan.md`: the approach, the repos that change and their merge order, the steps and the test for each scenario. At the gate you approve how it is built.
3. **Build.** The agent builds each step in a worktree on the branch `spec/<slug>`, commits, pushes and opens a draft pull request in each repo. At the gate you approve the build for review.
4. **Check.** The agent runs the self review on each pull request and checks each scenario of the spec. The Check tab shows the newest round of the self review at the top, then its findings. When a CI check failed, the header shows the tabs "Check · CI": the CI tab lists the failed checks, and a yellow dot follows "CI" while one is open. At the gate you approve the build, and the pull requests become ready for review.
5. **Review.** The agent writes the Result, in `result.md`: the built feature, with a screenshot or the real output for each scene of the concept, the tests that ran, and each difference from the concept. Click "Open the build" in the Result to try a test copy of the build, when the repo supports it. Then the agent asks whether to get outside reviews. You can skip them, or skip them in this repo from now on (turn them back on in Settings > Repos). The agent works through the reviewers' comments with you, merges the pull requests in merge order when you say so, and offers the deploy step when the repo needs one: then the spec stays in Review, with the note "Merged. The deploy waits for …", until the deploy is done. Then the spec is Shipped.

![The reader on a plan while the agent writes it: the approach, the steps and the tests come in](proto:plan)

A spec can go back to an earlier stage, for example when the self review finds a change that the plan missed. The data of a later stage stays visible, under a line that says the build changed since then.

## The three modes

Choose the mode in the New Spec sheet. Change it later with **Spec > Mode**.

### Autopilot

The agent goes from your description to reviewed draft pull requests. It stops for you twice. First at the Spec gate: you see the concept of the spec, answer each open decision, and approve. Then at the end of Check: you mark the pull requests ready for review, or ask for changes. The spec then goes to Review, where the agent shows you the Result. Between these two stops, the agent asks only when it is blocked, or when it finds a new choice that you will see. It makes the technical choices itself. Choose Autopilot for most changes, when you can describe the result in a few sentences.

### Guided

The agent interviews you one question at a time, writes the spec with you, and stops for your approval at each gate. Choose Guided for a large or unclear change, where the decisions are yours to make.

### Loop

No interview and no plan. You ask for one small change at a time, and each change gets its commit and its proof. When you leave the loop, the spec goes to Check. Choose Loop to polish something with quick turns, for example the details of a screen. You can also start a loop from any stage: tell the agent "let's loop".

## The self review

In Check, the self review reads each pull request with parallel finder agents. A second group of agents votes on each candidate, and a finding needs two of three votes. Confirmed findings go to the triage list of the spec, with their file and their severity. A failed CI check is a finding too.

In Guided, the agent asks you about each finding: fix it, or leave it. In Autopilot, the agent fixes the important findings itself, reviews the new commits again, and lists each finding it left in its summary.

**One full pass, then re-checks.** Each pull request gets one full pass. The finders of the pass follow the change: a small change with no risk gets the correctness and intent finders; a larger change adds consistency and regressions; a large change, or a change that touches a risky path, gets every finder. After the fixes, a re-check reads only the fixed findings and the lines that the fixes changed. A second full pass runs only when the fixes are large or touch files that the first pass did not read, and at most once. The review stops when a run finds nothing important. After 4 runs, the agent asks you before one more.

**A model for each agent.** The finders run on Sonnet. A finder runs on Opus when the change touches a risky path or is large, and its focus needs it: correctness, regressions, security or concurrency. A large change of docs, styles or tests only stays on Sonnet. The re-check finder runs on Opus when its lines touch a risky path. The UAT agent and the contract pass always run on Opus. After a fix that did not hold, every finder and verifier of the run runs on Opus. The verifiers follow the severity. An important finding on a risky path gets verifiers A, B and C on Opus. Another important finding gets A and B on Sonnet and C on Opus: with the default vote (`split`), C votes only when A and B disagree. A nit gets A, B and C on Sonnet. Each agent row of the round card shows its model and the reason. A preset in `studio review settings` (for example `thorough`) still decides for all agents.

**Risky paths.** Spec Studio knows common risky paths: SQL and migrations, money and stock, auth, concurrency and the wire protocol. Docs, styles and changes to tests only count as low risk. A repo can name its own risky paths in a file `.spec-studio/risk`, one glob and one kind on each line:

```
app/services/vend/** money
lib/sync/**          concurrency
```

The kind is one of these words, in lowercase: `sql`, `money`, `auth`, `concurrency` or `wire` for a risky path, and `docs`, `styles` or `tests` for a low-risk path. Spec Studio skips a line with another word or with more than two words, and writes a warning in the round log.

![A self review: a full pass with the roster of a small change (correctness and intent) runs gather context, find, vote, filter and rank, report; two findings come in and are fixed, and the re-check of the fixes finds no issues](proto:review)

## The shell panel

Each spec has a shell beside its agent session, in the spec's worktree. Use it to run the app, the tests or `git`, without leaving the window. Show it with **View > Show Shell** (⌃⌘T).

## The terminal

Click **Terminal** at the foot of the rail when you need a plain terminal. It is your own login shell, with no spec, no chat and no agent. It opens in the space beside the list, and you can type at once.

- **Go back.** Click **Terminal** again, or click a row in the list. **Go > Terminal** (⌥⌘T) switches both ways, and ⌘K finds it too.
- **It keeps running.** There is one terminal. A command continues while you work in a spec, and the same terminal comes back with its output.
- **The folder.** It starts in the `working-directory` of your Ghostty config. With no such line, it starts in your home folder.
- **Close it.** Type `exit`, or press ⌘W while the keyboard is in the terminal. When a command still runs, ⌘W asks first. The next click starts a new shell. The shell also ends when you quit the app.

The terminal is not in the recording of a spec.

## The sidebar

The rail at the left edge has five places. They are always there, in this order:

- **Priority** (⌃⌘1): everything that is open, in one list: specs, chats and pull request reviews. The rows that need you are at the top, then Working, Idle and [Napping](#priority). The app opens on Priority. The yellow badge is the number of rows that need you, and the header of the window shows the same number.
- **Specs** (⌃⌘2): all your specs, in three tabs. It opens on the tab or the view that you used last.
- **Chats** (⌃⌘3): your [chats](#chats).
- **Reviews** (⌃⌘4): the pull requests of teammates that you review.
- **Ideas** (⌃⌘5): the [suggestions from shipped specs](#suggestions-from-shipped-specs). The gray badge counts the new ones. A suggestion never needs you, so it is not in Priority.

Each row has the same form: a critter with a dot for its turn, the name, the time, and a status line. The line is yellow when the row needs you. The line of a spec starts with its stage, for example "Check · Over to you". A chat has a bubble at the start of its line, a review has glasses, and a suggestion has a light bulb. Point to a spec's row to see its title, its turn and the spec that it waits for.

### Priority

A row moves to another group when its state changes, and it stays in the list until its work ends. While the pointer is over the list, the rows hold still.

- **Needs you**: a session that waits for you, a spec or a chat with a finished answer that you did not see, a review on your turn, or a pull request that changed after you posted your review.
- **Working**: the agent works.
- **Idle**: the agent finished, and you saw it, or the session waits for a command that still runs. A review that you posted is here while it waits for the author.
- **Napping**: no session runs, for example a chat after you start the app again. This group starts closed, as one line with its count. Click the line to open it.

A spec leaves the list when you pause it, it ships, or you archive its repo. A chat leaves when you archive it. A review leaves when its pull request is merged or closed, or when you ask its session to close the review.

### The tabs of Specs

- **Active** and **Paused** show the specs by area, in one list for each area. In **Active**, an area with no active spec says "Nothing active here". In **Paused**, an area with no paused spec starts folded: click its header to open it.
- **Shipped** shows the shipped specs, newest first.

At the end of each area is a line such as "7 repos". Click it to show the repos of the area: start a spec with **＋**, or drag a repo to another area. A dot on the closed line means that Spec Studio has a suggestion about one of the repos. An area with a spec that needs you is always open.

A spec is Shipped after Review: its pull requests merged, and deployed when the repo needs a deploy step. A merged spec that waits for its deploy is still Active. A spec of an archived repo is Archived, and shows under its repo in the line of repos.

### Views

A **view** is a named rule over your specs, for example the paused specs of one client. Your pinned views are the icons under the tabs. Click an icon to show its specs: the header then shows the view's name, and its rule as one dim line. Click a tab to leave the view. Point to an icon to see its name, its shortcut, and how many of its specs need you. ⌃⌘6 to ⌃⌘9 choose the first four, and ⌃⌘0 the fifth.

- **The rule.** Each view chooses values in four rows: **Status** (Active, Paused, Shipped, Archived), **Areas**, **Collections**, and **More** (needs you, the mode and the stage). A spec matches when it matches any value inside a row, and every row that has a choice. For example, "Shipped or Paused" and "Website" shows the shipped and the paused specs of the Website area. In **More**, needs you, the modes and the stages are three separate choices: "Needs you" and "Build" shows only the specs that need you and are in Build.
- **An empty view.** A view of your own with no matching spec says why it is empty, with **Add Specs…**, **Show Shipped** (for this visit only) or **Edit Rule**.
- **The icons.** Many icons wrap to a second line. A thin line separates the folders of Manage Views. Drag an icon to change the order, or drop a spec on the icon of a collection view to add it.
- **Edit the rule.** Press ⌘E, or choose **⋯ › Edit Rule**. The editor opens over the list, with each value as a token. Click a token to turn it on or off: the list under the editor changes at once, with a count such as "2 specs match". **Save** keeps the change. **Done** or Esc closes the editor, and asks first when you changed the rule. **Save as…** makes a new view with the rule.
- **A new view.** Click **＋** after the icons. The editor starts with the rule of the view that shows, or of the tab **Paused** or **Shipped**. Else it starts with "Active or Paused". It has a name, an icon and **Pin to the sidebar** (on by default).
- **The menu of a view.** Right-click an icon, or click **⋯** while the view shows, for **Edit Rule**, **Rename…**, **Icon and Color**, **Duplicate**, **Move Left**, **Move Right**, **Unpin**, **Manage Views…** and **Delete View…**.
- **Manage Views.** **Manage Views…** (in **⋯**, in the menu of a view, and in the **Go** menu) lists every view of yours, with its icon, its rule, when you last opened it, and a pin. Make folders, for example Mine or Collections, and drag views between them. The icons follow the folder order. Click views to select them, then pin, unpin, move or delete them together. **Unused 30 d+** shows only the views that you did not open for 30 days.
- **Areas in a view.** An area with no matching spec starts folded in a view. Click it to open it.

`studio view list`, `studio view new "Hot" --needs-you`, `studio view show "Hot"` and `studio specs --view "Hot"` work with the views in a terminal. `studio view` works with your own views only; the places and the tabs are not views. Run `studio view --help` for all the options.

## Suggestions from shipped specs

After a spec ships, Spec Studio looks at its sessions in the background: the commands that failed, the findings, and what you corrected. When the same problem can cost the next session time, it makes a suggestion. The spec itself shows nothing new, and a spec that shipped before you had this version is not analyzed.

Click **Ideas** in the rail, or press ⌃⌘5. The problem that occurred in the most specs is first. Each row shows the kind of the solution, its level and the number of specs:

- **New skill** or **New hook**: a file that an agent session reads or runs.
- **Change a skill**, **Change a hook** or **Change a rule**: a better text in a file that is there already. A rule is in a file such as `AGENTS.md`.
- **Remove a skill** or **Remove a hook**: one that does harm now.
- **For you**: a setting on your Mac that only you can change. The page names the file and the line.
- **The level** is one repo, or all your repos. The agent decides it, and the page shows the reason.

Click a row to read the full text of the solution, the evidence with a link to each spec, and where the files go. A hook also shows its test: which commands it refuses and which it lets through, in Claude Code, Codex and Antigravity. A hook whose test fails cannot be added.

You only read in the list. To act on a suggestion, use the session at the right of the page. It is one session for all suggestions, and it starts or continues when you open Ideas. When there are new suggestions, it asks which ones get a spec. When nothing is new, it asks nothing.

- **One repo.** For each suggestion that you choose, the session starts a spec in that repo, with the problem, the evidence and the solution in its description. It is a normal spec: it stops for your approval and opens its own pull request. The row shows **In a spec**, and the page links to it. When the spec ships, the suggestion moves to **Added**. When you delete the spec, the suggestion is open again.
- **All your repos.** There is no pull request to review, so the session asks **Add** or **Dismiss**. After **Add** it writes the files into your home folder.
- **For you.** The session explains the setting, and only you change it.

You can also type what you want, for example "make the hook a warning", "dismiss the last one", "put it in all my repos" or "try the failed analysis again". A dismissed suggestion does not come back by itself: tell the session to restore it. If the problem of an added suggestion occurs in a later spec, it is open again, with the mark **Came back**.

In Codex, a new hook runs only after you trust it with `/hooks`.

The analysis uses tokens of your default agent, and it waits while the review budget is used. To stop it, turn off **Look for suggestions when a spec ships** in Settings > General.

## The usage ring

The ring at the foot of the sidebar's rail shows how much of your weekly Claude budget is used.

- The ring is your theme's accent color below 75%, the theme's yellow from 75%, and the theme's red from 90%.
- Point at the ring to see the percent used, the percent left, the reset time (for example "resets Tue 9:00 AM, in 2 d 4 h") and the time of the last read.
- Click the ring for the details: the week, the current 5-hour session, and each per-model weekly limit (for example Opus), when Claude Code gives them.
- A dim, empty ring has no value. Its tooltip says why: for example, Claude Code is not signed in with a Claude account, or Claude Code uses an API key, which has no weekly budget. When a read fails because of the network or the server, the ring keeps the last value, with the time of that read, until the weekly reset. An expired login or a login that cannot read the usage makes the ring dim at once, with the reason.

**Where the data comes from.** Spec Studio asks Anthropic's API for the same numbers that `/usage` shows in Claude Code. For this, it reads the Claude Code login from the keychain, in the same way that Claude Code does. It sends the login only to Anthropic's API, and never stores, changes or logs it. Before the first read, the ring's popover asks you: click **Allow**, or **Not now**. After **Not now**, click the dim ring and choose **Ask again** to see the request again. Spec Studio reads at most every 5 minutes, and soon after a session finishes a turn.

To hide the ring and stop the reads, turn off **Show the usage ring** in Settings > General.

**The review budget.** The ring also keeps a budget for autopilot reviews. Set it in Settings > General, under **Review budget**: **A day** (20% of the week by default) and **Stop at** (90% of the week). Today's use is the weekly percent now, minus the weekly percent at the first read of the day. When the week resets during the day, today's use is the use since the reset: the weekly percent now. When today's use reaches the daily share, or the week reaches the stop level, autopilot starts no new review run, and a new autopilot spec does not start. The spec waits, with a note such as "Waiting for the review budget: today used 21% of the week (budget 20%). The review continues after midnight." When the budget opens again (after midnight, after the weekly reset, or when you raise the budget), each spec continues by itself. A run that already runs finishes. Guided specs, a spec that you open, and a review that you ask for are not stopped: write "review now" in a spec's chat to run its next review at once. The popover of the ring shows today's use and the budget, and how many specs wait. With the ring off, there is no budget.

## Areas and collections

An **area** is a group of repos, for example all the repos of one client. A repo is in one area, or in none.

- Make an area with **New Area…** in **⋯** at the top of Specs, or in the context menu of the list. Rename it, pick its color or delete it from the context menu of its header. When you delete an area, its repos stay in Spec Studio.
- Drag a repo into an area, between areas, or below the last area to remove it from all areas. Drag an area header to change the order.
- Click a header to fold the area. Option-click a header to fold all the other areas. A folded area shows how many of its specs need you. A fold is the area's own, in every tab and view. A view also opens an area that has no matching spec only when you click it, and only in that view; if you had folded that area, the click unfolds it in every view.
- When you add a repo, Spec Studio can suggest an area: an area with the same GitHub owner, the same parent folder, or shared specs. The suggestion is under the repo. A repo with no area is in the last line of repos, below the areas: click that line (it has a dot), then **Add** or **Dismiss**. Spec Studio never moves a repo by itself.
- A view can show one or more areas only: choose them in the **Areas** row of its rule. A notification names the area of its spec.

![The sidebar on Specs: the rail with Priority, its badge, Specs, Chats, Reviews and Ideas, and Terminal and the usage ring at its foot, the header "Specs" with "Active, by area", the tabs Active, Paused and Shipped, a row of view icons, then three areas. Each spec has a critter, its repo, the time and a status line such as "Check · Over to you". Each area ends with a line such as "5 repos".](shot:areas-sidebar "Specs: the three tabs, the icons of your views, then the specs of each area.")

A **collection** is a set of specs from any repo and any area, open or shipped. A spec can be in many collections. A collection has a name, a color, an optional description and an optional link, for example to a Linear project. It has no status and no dates: it is not a second tracker.

- **The view of a collection.** A view with one collection in its rule shows the collection's name, color and count once, and its list groups the specs by collection. Spec Studio made a pinned view of each collection that you had when views came. A view can mix a collection with other values, for example the collection and Status Active. In the rule editor, **These specs…** under Collections makes a hand-picked collection for the view.
- Make a collection with **New Collection…** in **⋯** at the top of Specs. A new collection gets no view of its own: click its chip, or use **New View…**, to make a view with the collection in its rule.
- The header of a spec shows a small chip for each of its collections. Click a chip to show the collection's view, or to make one when the collection has none.
- Add a spec to a collection, or take it out, with **Collections ▸** in the context menu of the spec. You can also drag a spec onto the icon of a collection view, check collections in the New Spec sheet, or pick **Add Specs…** in **Collection ▸** of the view's menu. A spec that you make while a collection view shows goes into that collection.
- **Collection ▸** in the menu of a collection view has **Rename**, **Color**, **Description and Link…**, **Add Specs…**, **Archive** and **Delete**. Delete keeps the specs.

A spec can **wait for** another spec in any repo, in a collection or not. The header of a waiting spec, and the tooltip of its row, show a line such as "waits for sync-lists". Spec Studio does not start a spec by itself.

Areas and collections are personal. They are in the built-in store on your Mac, not in your repos. See [The built-in store](/guides/backend-plugins/). The `studio collection` and `studio wait` commands change them from any terminal, and an MCP client reads them through the relay:

```sh
studio specs --area Acme
studio collection new "Shared lists" --description "Lists that more people edit."
studio collection add "Shared lists" share-a-list --repo ~/code/notes-web
studio specs --collection "Shared lists"
studio wait share-a-list --on sync-lists
```

**When you update from an older version,** your own views keep their icons, their folders and their order. The lists that Spec Studio made for you are places and tabs now, not views. When you changed the rule of such a list, it stays as a view of yours.

If you used projects before, Spec Studio makes a collection of each project the first time it starts, with the same specs and the color of its area. The status, the dates, the milestones and the updates go to a backup in the built-in store. For one release, `studio project` still works as `studio collection`.

### Nap a row

Nap stops the session of a row that you do not need now, and keeps the row open. Each running session uses memory, and a spec at a gate stays in **Needs you** until you answer. A nap changes both.

- Pick **Nap** in the context menu of a spec, a chat or a review, or in the **Spec** menu for the selected row. In ⌘K, type "nap".
- A quiet session stops at once. When the agent works, the app asks before it stops the turn.
- The row moves to **Napping** and leaves **Needs you** and its count. The spec keeps its stage, its status, its worktree and its pull requests.
- Select the row to wake it. The same conversation continues. Until then the row naps, also after you open the app again. A new message to a chat also wakes it.
- In a terminal, run `studio nap --spec <slug>` or `studio nap --chat <id>`. A session that works naps at the end of its turn. When a background command still runs, the nap waits for it, at most 30 minutes. Add `--now` to stop it at once. In a spec or a chat, you can also tell the agent: "Push it, then take a nap."

Use a pause in place of a nap when a spec must wait for something: a paused spec does not start when you select it.

### Pause a spec

Pause a spec when it must wait, for example for an API that is not ready. A pause deletes nothing.

- Pick **Pause…** in the context menu of the spec, or in its header. You can type a reason. In a terminal, run `studio pause --note "Waiting for the API"`. Add `--spec <slug>` outside the session of the spec.
- The session of the spec stops at the next safe point. The worktree, the branch, the pull requests, the documents and the history stay. The spec keeps its stage and its status.
- A paused spec never counts as "needs you". It is not in Priority, in its badge, in the area badge, the Dock badge or a notification. Autopilot does not move it, and it does not start when you open the app.
- A paused spec shows dimmed in the tab **Paused** and in a view whose rule has **Paused**. You can still open it and read it. Its terminal shows the last screen and a **Resume** button.
- Messages from the relay wait in the inbox of the spec. The MCP client gets the answer "The spec is paused", with the reason.
- Choose **Resume** in the menu, in the header or in the terminal, or run `studio resume`. The session starts again, and the app types the messages that came while the spec was paused.

### Archive a repo

Archive a repo that you do not use now. Archive never deletes a file.

- Choose **Archive…** in the context menu of the repo. If the repo has open specs that are not paused, the confirmation offers to pause them first. In a terminal, run `studio repo archive <path>`. Add `--pause-specs` to pause the open specs. Run `studio repo unarchive <path>` to undo it.
- The specs of an archived repo show under the repo in the line of repos of its area, and in a view whose rule has **Archived**. The repo has no session, and its specs never count as "needs you".
- The relay leaves an archived repo out of its lists, unless the call has `archived: true`. The relay keeps what it has already.
- **Unarchive** puts the repo back in its place in the area. Its paused specs stay paused.
- When a repo has had no open spec and no event for 30 days, Spec Studio shows a quiet "Archive this repo?" suggestion once, under the repo in the line of repos of its area. Spec Studio never archives a repo by itself.

### Archive a collection

- Choose **Archive** in the context menu of the collection. A collection whose open specs are all paused, or all shipped, archives at once. Else Spec Studio asks you to pause the open specs first, or to cancel.
- An archived collection is read-only until you choose **Unarchive**. Its specs keep their chips. Its view loses its icon and moves to the **Archived** folder of Manage Views. **Unarchive** pins the view again.
- In a terminal, run `studio collection archive <name>` (add `--pause-specs` to pause the open specs) or `studio collection unarchive <name>`. `studio collection list --archived` lists the archived collections.

## Chats

A **chat** is an agent session with no spec, no stage and no skill. Use it to chat about your code, find things, run a one-off task, or manage specs.

- Click **Chats** in the rail, or press ⌃⌘3.
- Click **New chat** in the header, or press ⌥⌘N (**Session > New Chat**).
- A chat has no owner. It can work in every repo, and it starts with each repo that is not archived.
- A row shows the critter of the chat, the title, the state, and the repos that the chat touched, for example "Asked you a question · notes". The agent gives the title from the topic. Right-click a chat to **Rename** it.
- A chat that needs you is on top. Each chat that you did not archive is also in **Priority**. The other chats group by day: Today, Yesterday, This week and Earlier. The oldest chats stay behind "N more".
- Right-click a chat and choose **Archive**. Archived chats fold at the bottom of the list. Spec Studio keeps their data.
- The tabs of Specs and your own views show only specs.
- While a chat is selected, each repo that it touched has a short bar in the color of its area. You see it in the open line of repos in Specs.
- In a chat, `studio new` needs `--home <repo>`, because a chat has more than one repo.
- The old benches became chats, with their history and their old names.

Each chat has a mailbox. `studio send --to chat-<id>` reaches a chat, and `studio sessions` lists the address of each running session, chats included. An old bench address goes to the chat that Spec Studio made from that bench. See [Messages between sessions](/guides/relay/#messages-between-sessions).

### Link more repos

A spec can change more than one repo. Any session can link another repo to its spec:

```sh
studio repo link ~/code/notes-web --merge-order 2
```

Spec Studio makes a worktree of that repo on the spec's branch, and prints its path. The stage skills say when to link a repo, how to set the merge order (a repo that others depend on merges first), and how to keep the Repos section of `spec.md` current. You can also pick repos under **Linked repos (optional)** in the New Spec sheet. Run `studio repo --help` for the other commands.

## References

A spec can record its outside sources: a ticket, a Slack thread, an artifact, a doc or a pull request. Spec Studio only stores the link. It never reads or writes the source.

```sh
studio reference add https://linear.app/acme/issue/NOTES-12 --title "NOTES-12" --status source
studio reference update "NOTES-12" --status done
studio reference list
```

- The status strip of the spec shows up to three references as chips, with a mark for the source (claude.ai, Linear, Slack, GitHub, Google Docs or a plain link), the title and the status. Click a chip to open the link.
- With more references, "+N references" opens the **References** section of the reader (⌘9).
- The app has no edit control. The spec's session and an MCP client through the relay add and change the references. The agent records a source when you give it one.
- A merged spec keeps its references, and they can still change.

## Token spend

**History** (⇧⌘H) shows what each spec cost in tokens. Each stage and each loop band shows its total: the input, the output and the cache writes, with the cache reads apart. Click a band for its breakdown by session, review round and agent. Under the bands, a cost band shows when the spend happened.

The summary of each self-review round also ends with its minutes and tokens, for example "2 important · 4 min, 1.9M tokens".

## The harness

A **harness** is the coding agent that a session runs in. Spec Studio 0.11 has one harness: Claude Code.

Open **Spec Studio > Settings…** (⌘,) and go to the **Agent** pane:

- **Default harness for new specs and chats.** A new spec or chat runs in this harness. The New Spec sheet and the **Harness** item of a spec's or a chat's menu change it for one spec or chat. The change applies at the next start of the session.
- **Review finders** and **Review voters.** The harness of the finder agents and of the verifiers of a self-review round. **Same as the session** is the default. A harness that is not installed when a round runs falls back to the session's harness, and the round's card says so.

When the harness of a spec or a chat is not installed, no session starts, and the strip says so, with its install command.

## Settings

**Spec Studio > Settings…** (⌘,) has the panes **General**, **Appearance**, **Agent** (see [The harness](#the-harness)), **Backend** (see [The built-in store](/guides/backend-plugins/)), **Repos** and **Remote Relay**, where you pair this Mac with your relay (see [The relay](/guides/relay/)). Choose the colors of the app and its terminals with **View > Theme…**.

## The studio command

Spec Studio includes the `studio` command, and its agent sessions use it to change the state of a spec. You can use it in any terminal too. These are the commands that you type most:

Make a spec in the repo of the current folder, and start its session:

```sh
studio new "Count the open notes" --slug open-count --description "Show how many notes are still open, next to the heading." --start
```

List the open specs of your repos, with the stage and the turn of each:

```sh
studio specs
```

Print the state of one spec. `--home` names its repo, here the current folder:

```sh
studio --home . --spec open-count show
```

Start or show the session of a spec. Spec Studio adds the repo when it is not in its list:

```sh
studio start open-count
```

Change the mode of a spec:

```sh
studio --home . --spec open-count mode guided
```

Inside a spec's session, `studio status` sets the stage's status and the note that the status strip shows. The agent runs it; you rarely need it:

```sh
studio status waiting --note "Paused."
```

`studio --help` lists every command.
