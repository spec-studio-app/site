---
title: The built-in store
summary: Spec Studio keeps the state and the history of each spec in a store inside the app, in a data folder on your Mac. No plugin to install or choose.
order: 5
---

## What the store keeps

Spec Studio keeps its state in a store inside the app and the `studio` command. No plugin process starts, so the app cannot freeze or lose its connection while it waits for one.

The store keeps these items:

- The state of each spec, and its activity: one event for each line.
- The review rounds, the benches, the inbox of each session, the areas, the collections and the waits.

The spec documents (`spec.md`, `concept.md`, `plan.md`, `result.md`) stay in git, in your repos. Only the state and the history are in the store.

## The data folder

The store keeps its files in the data folder: `~/Library/Application Support/Spec Studio/backend/json`. The folder holds the specs of all your repos.

The app, the `studio` command and the relay agent each read and write the data folder directly. A change from a Claude session shows in the app within one second.

A damaged file affects only its own data. The app and the `studio` command name the file, and the other specs keep working:

```
studio: the file <path> is damaged: <reason>. Correct or remove it, then run the command again.
```

When the data folder is not available, a change fails, and nothing is saved in another place. The `studio` command says what to do:

```
studio: the backend (json) is not available: <cause>. Check the data folder in Spec Studio, Settings > Backend: it must exist on a local disk, with write access for your user. Then run the command again.
```

When the store is slow, the app shows a waiting state, and the `studio` command writes `Waiting for the data folder…` once. The command stops after its deadline (30 seconds, or `--timeout`).

## Settings > Backend

Open **Spec Studio > Settings…** (⌘,) and go to the **Backend** pane. It shows:

- The path of the data folder, with **Reveal in Finder**. The pane does not change the data folder.
- **Record sessions**: the app records the output of each terminal of a spec and a snapshot of each document when it changes, for the History scrubber. It is on by default. `studio record off` turns it off for one spec.
- **Keep local copies**: how long the app keeps the local files of the recordings after the store takes them: 1 day, 7 days (the default), 30 days, or until they are sent.

There is no plugin to install and no backend to choose.

## History

Click **History** in the strip of a spec (or press ⇧⌘H) to replay it from its start: its terminals, its documents and its token spend, stage by stage. See [Token spend](/guides/app/#token-spend).

## From a build with plugins

Spec Studio 0.6 and later use the same data folder as the JSON plugin of older builds, with the same files. There is no migration, and an older build can still open the folder.

If an older build used the Temporal plugin or another plugin, the app says once that the other backend is no longer used. Its data stays where it was. The app copies nothing from it.

## The relay

The relay has its own store, in a backend plugin that you choose for the relay. See [Relay backends](/guides/backends/). The relay's store is a different setting from the data folder on your Mac.
