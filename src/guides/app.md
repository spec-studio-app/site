---
title: The app
summary: The five stages, the three modes, the self review, the sidebar's views, areas and collections, pause and archive, and the studio command.
order: 2
---

## The window

The window has four parts:

- **The sidebar** on the left: your specs, in the view that you choose. The rail of pinned views is at its left edge.
- **The Claude session** of the selected spec, a real terminal that runs `claude`. You talk to Claude here.
- **The reader**: the spec and its concept, the plan, the build, the check, the result and the review, the changes and the activity of the spec. A stage with two documents shows them as tabs in the reader's header: **Spec · Concept**, **Check · CI** and **Result · Review**. ⌃Tab switches the tab. Claude points the reader at what is new.
- **The status strip** at the top: the stage, whose turn it is, and the note that Claude sets, for example "Ready for your review."

![The Spec Studio window with its four parts: 1 the sidebar, 2 the status strip, 3 the reader, 4 the Claude session](proto:window)

Hide or show each part from the **View** menu: the spec list (⌃⌘S), the reader (⌃⌘R), Claude (⌃⌘C) and the shell (⌃⌘T). ⌘1 to ⌘8 open the sections of the reader. **Help > Keyboard Shortcuts** (⌘/) lists every shortcut.

## The five stages

Each spec goes through five stages, in order. Each stage ends at a gate.

1. **Spec.** Claude writes `spec.md`: a summary, the scope, and requirements with Given/When/Then scenarios. It also writes the concept, in `concept.md`: the finished feature in use, as a walkthrough with a clickable prototype that opens in the browser, a command transcript, or before and after. Each choice that you will see goes into the Decisions section of the concept, and Claude asks you each open decision before the gate. The reader shows the concept at the Concept tab of the Spec stage. At the gate you approve what the change does.
2. **Plan.** Claude studies the code and writes `plan.md`: the approach, the repos that change and their merge order, the steps and the test for each scenario. At the gate you approve how it is built.
3. **Build.** Claude builds each step in a worktree on the branch `spec/<slug>`, commits, pushes and opens a draft pull request in each repo. At the gate you approve the build for review.
4. **Check.** Claude runs the self review on each pull request and checks each scenario of the spec. The Check tab shows the newest round of the self review at the top, then its findings. When a CI check failed, the header shows the tabs "Check · CI": the CI tab lists the failed checks, and a yellow dot follows "CI" while one is open. At the gate you approve the build, and the pull requests become ready for review.
5. **Review.** Claude writes the Result, in `result.md`: the built feature, with a screenshot or the real output for each scene of the concept, the tests that ran, and each difference from the concept. Click "Open the build" in the Result to try a test copy of the build, when the repo supports it. Then Claude asks whether to get outside reviews. You can skip them, or skip them in this repo from now on (turn them back on in Settings > Repos). Claude works through the reviewers' comments with you, merges the pull requests in merge order when you say so, and offers the deploy step when the repo needs one: then the spec stays in Review, with the note "Merged. The deploy waits for …", until the deploy is done. Then the spec is Shipped.

![The reader on a plan while Claude writes it: the approach, the steps and the tests come in](proto:plan)

A spec can go back to an earlier stage, for example when the self review finds a change that the plan missed. The data of a later stage stays visible, under a line that says the build changed since then.

## The three modes

Choose the mode in the New Spec sheet. Change it later with **Spec > Mode**.

### Autopilot

Claude goes from your description to reviewed draft pull requests. It stops for you twice. First at the Spec gate: you see the concept of the spec, answer each open decision, and approve. Then at the end of Check: you mark the pull requests ready for review, or ask for changes. The spec then goes to Review, where Claude shows you the Result. Between these two stops, Claude asks only when it is blocked, or when it finds a new choice that you will see. It makes the technical choices itself. Choose Autopilot for most changes, when you can describe the result in a few sentences.

### Guided

Claude interviews you one question at a time, writes the spec with you, and stops for your approval at each gate. Choose Guided for a large or unclear change, where the decisions are yours to make.

### Loop

No interview and no plan. You ask for one small change at a time, and each change gets its commit and its proof. When you leave the loop, the spec goes to Check. Choose Loop to polish something with quick turns, for example the details of a screen. You can also start a loop from any stage: tell Claude "let's loop".

## The self review

In Check, the self review reads each pull request with parallel finder agents. A second group of agents votes on each candidate, and a finding needs two of three votes. Confirmed findings go to the triage list of the spec, with their file and their severity. A failed CI check is a finding too.

In Guided, Claude asks you about each finding: fix it, or leave it. In Autopilot, Claude fixes the important findings itself, reviews the new commits again, and lists each finding it left in its summary.

![A self review round: gather context, find, vote, filter and rank, report; two findings come in and are fixed, and round 2 finds no issues](proto:review)

## The shell panel

Each spec has a shell beside its Claude session, in the spec's worktree. Use it to run the app, the tests or `git`, without leaving the window. Show it with **View > Show Shell** (⌃⌘T).

## The sidebar: views

A **view** is a named rule over your specs. The sidebar shows one view at a time. Its header shows the view's name, and its rule as one dim line under it, for example "Paused · Website".

- **The rule.** Each view chooses values in four rows: **Status** (Active, Paused, Shipped, Archived), **Areas**, **Collections**, and **More** (needs you, the mode and the stage). A spec matches when it matches any value inside a row, and every row that has a choice. For example, "Shipped or Paused" and "Website" shows the shipped and the paused specs of the Website area. In **More**, needs you, the modes and the stages are three separate choices: "Needs you" and "Build" shows only the specs that need you and are in Build.
- **The status of a spec.** A spec is Shipped after Review: its pull requests merged, and deployed when the repo needs a deploy step. A merged spec that waits for its deploy is still Active. A spec of an archived repo is Archived. A paused spec is Paused. All the other specs are Active.
- **Built-in views.** **Active** (the default) shows the active specs of all areas. **Priority** shows the active specs that need you first, as the Priority panel did. **Shipped** shows the shipped specs, newest first. You can move and unpin a built-in view, but you cannot delete it.
- **The rail.** The pinned views are a slim rail at the left edge of the sidebar: the built-in views, a line, your views, then **＋**. Each button has a badge with the number of its specs that need you. The Priority badge is yellow. ⌃⌘1 to ⌃⌘9 choose the first nine pins. The rail scrolls when it holds more views than fit.
- **Edit the rule.** Press ⌘E, or choose **⋯ › Edit Rule**. The editor opens over the list, with each value as a token. Click a token to turn it on or off: the list under the editor changes at once, with a count such as "2 specs match". **Save** keeps the change. **Done** or Esc closes the editor, and asks first when you changed the rule. **Save as…** makes a new view with the rule.
- **A new view.** Click **＋** at the end of the rail. The editor starts with the rule of the current view, and has a name, an icon and **Pin to the sidebar** (on by default).
- **The menu of a pin.** Right-click a rail button for **Edit Rule**, **Rename**, **Icon and Color**, **Duplicate**, **Move Up**, **Move Down**, **Unpin**, **Manage Views…** and **Delete View**. Drag a button to change the order.
- **Manage Views.** **Manage Views…** (in **⋯**, in the menu of a pin, and in the **Go** menu) lists every view, with its icon, its rule, when you last opened it, and a pin. Make folders, for example Mine or Collections, and drag views between them. The rail follows the folder order, with a thin line between the folders. Click views to select them, then pin, unpin, move or delete them together. **Unused 30 d+** shows only the views that you did not open for 30 days.
- **Quiet rows.** A spec's row has one line (its critter, its slug, and its stage at the right) while Claude is idle or asleep. It has a second line only while Claude works, or when the spec needs you: that line is yellow, with the reason. Point to a row to see its title, its turn and the spec that it waits for.
- **Calm areas.** In a view that groups by area, the repos with no matching spec fold into one line at the end of their area, for example "+ 4 repos with no open specs". Click it to show them, to start a spec or a desk. An area with no matching spec starts folded. An area with a spec that needs you is always open.

`studio view list`, `studio view new "Hot" --needs-you`, `studio view show "Hot"` and `studio specs --view "Hot"` work with the views in a terminal. Run `studio view --help` for all the options.

## The usage ring

The ring at the foot of the sidebar's rail shows how much of your weekly Claude budget is used, with the percent beside it.

- The ring is your theme's accent color below 75%, the theme's yellow from 75%, and the theme's red from 90%.
- Point at the ring to see the percent used, the percent left, the reset time (for example "resets Tue 9:00 AM, in 2 d 4 h") and the time of the last read.
- Click the ring for the details: the week, the current 5-hour session, and each per-model weekly limit (for example Opus), when Claude gives them.
- A dim, empty ring has no value. Its tooltip says why: for example, Claude Code is not signed in with a Claude account, or Claude Code uses an API key, which has no weekly budget. When a read fails because of the network or the server, the ring keeps the last value, with the time of that read, until the weekly reset. An expired login or a login that cannot read the usage makes the ring dim at once, with the reason.

**Where the data comes from.** Spec Studio asks Anthropic's API for the same numbers that `/usage` shows in Claude Code. For this, it reads the Claude Code login from the keychain, in the same way that Claude Code does. It sends the login only to Anthropic's API, and never stores, changes or logs it. Before the first read, the ring's popover asks you: click **Allow**, or **Not now**. After **Not now**, click the dim ring and choose **Ask again** to see the request again. Spec Studio reads at most every 5 minutes, and soon after a session finishes a turn.

To hide the ring and stop the reads, turn off **Show the usage ring** in Settings > General.

## Areas and collections

An **area** is a group of repos, for example all the repos of one client. A repo is in one area, or in none.

- Make an area with **New Area…** in **⋯** at the top of the sidebar, or in the context menu of the list. Rename it, pick its color or delete it from the context menu of its header. When you delete an area, its repos stay in Spec Studio.
- Drag a repo into an area, between areas, or below the last area to remove it from all areas. Drag an area header to change the order.
- Click a header to fold the area. Option-click a header to fold all the other areas. A folded area shows how many of its specs need you. A fold is the area's own, in every view. A view also opens an area that has no matching spec only when you click it, and only in that view; if you had folded that area, the click unfolds it in every view.
- When you add a repo, Spec Studio can suggest an area: an area with the same GitHub owner, the same parent folder, or shared specs. Click **Add** or **Dismiss**. Spec Studio never moves a repo by itself.
- A view can show one or more areas only: choose them in the **Areas** row of its rule. A notification names the area of its spec.

![The sidebar with the Active view: the rail of pinned views at the left edge with badges, the header "Active" with the rule "Active · all areas", then three areas. Each area shows its repos with matching specs, one line per idle spec, a second line while Claude works or when the spec needs you, and a line such as "+ 2 repos with no open specs". An area with no match shows "none".](shot:areas-sidebar "The Active view: the rail at the left edge, then the areas with their repos and specs.")

A **collection** is a set of specs from any repo and any area, open or shipped. A spec can be in many collections. A collection has a name, a color, an optional description and an optional link, for example to a Linear project. It has no status and no dates: it is not a second tracker.

- **Each collection is a view.** It is pinned to the rail with the collection's name and color, and its list groups the specs by collection. A view can mix a collection with other values, for example the collection and Status Active. In the rule editor, **These specs…** under Collections makes a hand-picked collection for the view.
- Make a collection with **New Collection…** in **⋯** at the top of the sidebar. It gets its pinned view.
- The header of a spec shows a small chip for each of its collections. Click a chip to show the collection's view.
- Add a spec to a collection, or take it out, with **Collections ▸** in the context menu of the spec. You can also drag a spec onto the rail button of a collection view, check collections in the New Spec sheet, or pick **Add Specs…** in **Collection ▸** of the view's menu. A spec that you make while a collection view shows goes into that collection.
- **Collection ▸** in the menu of a collection view has **Rename**, **Color**, **Description and Link…**, **Add Specs…**, **Archive** and **Delete**. Delete keeps the specs.

A spec can **wait for** another spec in any repo, in a collection or not. The header of a waiting spec, and the tooltip of its row, show a line such as "waits for sync-lists". Spec Studio does not start a spec by itself.

Areas and collections are personal. They are in the backend plugin, not in your repos. With the JSON plugin they are on your Mac. With the Temporal plugin they are in Temporal. See [Backend plugins](/guides/backend-plugins/). The `studio collection` and `studio wait` commands change them from any terminal, and Claude AI reads them through the relay:

```sh
studio specs --area Acme
studio collection new "Backend plugins" --description "Plugins for the backend."
studio collection add "Backend plugins" plugin-json --repo ~/code/plugin-json
studio specs --collection "Backend plugins"
studio wait plugin-json --on plugin-protocol
```

The first time it starts with views, Spec Studio makes a pinned view of each collection, and opens on the view of the panel that you used last: Priority, Shipped, or Active for Repos. A second start changes nothing.

If you used projects before, Spec Studio makes a collection of each project the first time it starts, with the same specs and the color of its area. The status, the dates, the milestones and the updates go to a backup in the backend plugin. For one release, `studio project` still works as `studio collection`.

### Pause a spec

Pause a spec when it must wait, for example for an API that is not ready. A pause deletes nothing.

- Pick **Pause…** in the context menu of the spec, or in its header. You can type a reason. In a terminal, run `studio pause --note "Waiting for the API"`. Add `--spec <slug>` outside the session of the spec.
- The session of the spec stops at the next safe point. The worktree, the branch, the pull requests, the documents and the history stay. The spec keeps its stage and its status.
- A paused spec never counts as "needs you". It is not in the Priority view, the badges of the rail, the area badge, the Dock badge or a notification. Autopilot does not move it, and it does not start when you open the app.
- A paused spec leaves the Active view. It shows dimmed, with a pause mark, in a view whose rule has **Paused**. You can still open it and read it. Its terminal shows the last screen and a **Resume** button.
- Messages from the relay wait in the inbox of the spec. Claude AI gets the answer "The spec is paused", with the reason.
- Choose **Resume** in the menu, in the header or in the terminal, or run `studio resume`. The session starts again, and the app types the messages that came while the spec was paused.

### Archive a repo

Archive a repo that you do not use now. Archive never deletes a file.

- Choose **Archive…** in the context menu of the repo. If the repo has open specs that are not paused, the confirmation offers to pause them first. In a terminal, run `studio repo archive <path>`. Add `--pause-specs` to pause the open specs. Run `studio repo unarchive <path>` to undo it.
- The specs of an archived repo leave the Active view, and show in a view whose rule has **Archived**. The repo has no session, and its specs never count as "needs you".
- The relay leaves an archived repo out of its lists, unless the call has `archived: true`. The relay keeps what it has already.
- **Unarchive** puts the repo back in its place in the area. Its paused specs stay paused.
- When a repo has had no open spec and no event for 30 days, Spec Studio shows a quiet "Archive this repo?" suggestion once. Spec Studio never archives a repo by itself.

### Archive a collection

- Choose **Archive** in the context menu of the collection. A collection whose open specs are all paused, or all shipped, archives at once. Else Spec Studio asks you to pause the open specs first, or to cancel.
- An archived collection is read-only until you choose **Unarchive**. Its specs keep their chips. Its view leaves the rail and moves to the **Archived** folder of Manage Views. **Unarchive** pins the view again.
- In a terminal, run `studio collection archive <name>` (add `--pause-specs` to pause the open specs) or `studio collection unarchive <name>`. `studio collection list --archived` lists the archived collections.

## Settings

**Spec Studio > Settings…** (⌘,) has the **Remote Relay** pane, where you pair this Mac with your relay. See [The relay](/guides/relay/). Choose the colors of the app and its terminals with **View > Theme…**.

## The studio command

Spec Studio includes the `studio` command, and its Claude sessions use it to change the state of a spec. You can use it in any terminal too. These are the commands that you type most:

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

Inside a spec's session, `studio status` sets the stage's status and the note that the status strip shows. Claude runs it; you rarely need it:

```sh
studio status waiting --note "Paused."
```

`studio --help` lists every command.
