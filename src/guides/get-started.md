---
title: Get started
summary: Install Spec Studio, add a repo and make your first spec.
order: 1
---

Spec Studio is a Mac app for spec-driven development with your coding agent. You describe a change. The agent writes a spec and a plan, builds the change, opens draft pull requests and reviews them. Spec Studio shows each step, and you approve where it matters. Spec Studio runs the agent in a harness: Claude Code is the first.

## Requirements

- A Mac with Apple silicon and macOS 26 or later.
- [Claude Code](https://docs.anthropic.com/en/docs/claude-code), signed in. Spec Studio runs `claude` in its own terminals.
- The [GitHub CLI](https://cli.github.com), signed in with `gh auth login`. Spec Studio uses it to open pull requests and to read their checks.
- A git repo with a GitHub remote.

## Install

{{install}}

## First open

Open Spec Studio from Applications. The first time, the window is empty: there is no repo yet.

![Spec Studio with no repo: the window says "Nobody's home yet", and the pointer clicks Add a Repo](proto:first-open)

## Add a repo

Click **Add a Repo…** (in **⋯** at the top of the sidebar), or choose **File > Add Repository…** (⌘O), and choose the folder of a git repo. Spec Studio keeps the specs of a repo in its `specs/` folder, one folder for each spec. You can add as many repos as you like.

![The sidebar: after Add a Repo… in ⋯, the All view folds the new repo, which has no spec yet, into the line "+ 1 quiet repo"](proto:repo-added)

## Your first spec

1. Choose **File > New Spec…** (⌘N).
2. Leave the mode on **Autopilot**.
3. Give the spec a title of a few words, and describe the change in a few sentences: what a user sees when it is done. The slug, the name of the spec's folder, follows the title; you can make it shorter, as `open-count` here.
4. Click **Create**.

![The New Spec sheet in Autopilot: the title and the description are typed in, the slug follows the title, and the pointer clicks Create](proto:new-spec)

Spec Studio starts an agent session for the spec. In Autopilot, the agent writes the spec and shows you its concept: a walkthrough with a clickable prototype, a command transcript, or before and after. Spec Studio notifies you, and the agent asks you each open decision, then asks you to approve the spec. After that, the agent writes the plan, builds the change on a new branch in a worktree, opens a draft pull request, and runs a self review that fixes what it finds. You can read each document in the reader while the agent writes it.

![The header of a spec in Autopilot: the spec stops at the Spec gate with Waiting for you, to review the concept and answer the decisions, then Plan and Build get their checks as the agent works, and the spec stops in Check with Over to you](proto:autopilot)

When the work is ready, Spec Studio notifies you. The agent sums up the pull requests, the fixes and the decisions, and asks: mark the pull requests ready for review, or ask for changes. The spec then goes to Review: the agent shows you the Result, the built feature beside each scene of the concept, and merges when you say so. You can also type to the agent at any time, for example to change the spec while it builds.
