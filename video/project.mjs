// The Spec Studio demo video: the app and its features. The relay has its own
// video, in relay/. Build it with demo-video-tool:
//
//   MUSIC=<bed.mp3> <demo-video-tool>/bin/demo all video
//
// `demo all` makes a new voice: then measure the still times of 03-spec and
// 05-build again, and build with `demo build` (video/README.md, Build).
//
// video/README.md says how the stills and clips were made.
import { root, serve, show, spoken, stage, stopServers } from './stage.mjs';

/** A still, or stills in turn (comma-separated), with a slow move in on one point. */
const still = (names, zoom) => `still=${names.split(',').map((n) => `stills/${n}.webp`).join(',')}${zoom ? `&zoom=${zoom}` : ''}`;

export default {
  name: 'spec-studio',
  title: 'Spec Studio',
  subtitle: 'Spec-driven development with Claude Code',
  url: 'spec-studio-app.github.io/site',
  keys: [],
  // The Spec Studio critter theme (video/theme/). base: where the recorded page finds it.
  theme: { name: './theme', options: { base: 'http://127.0.0.1:4210/video/theme/' } },
  open: 'card',
  music: { path: process.env.MUSIC ?? null },
  browser: { profile: null, headless: true, viewport: { width: 1920, height: 1080 } },
  video: { background: '#16161e' },
  timing: { cardBeats: 5, holdBeats: 4, gap: 0.3, endBars: 3 },

  async setup({ settle }) {
    serve(root, 4210);
    await new Promise((r) => setTimeout(r, 800));
    await settle(`${stage}?${still('window')}`);
  },
  async teardown() {
    stopServers();
  },

  scenes: [
    {
      name: '00-intro', card: { critter: 'wave' }, kind: 'intro',
      narration: 'Spec Studio is a Mac app for spec-driven development with Claude Code. Each spec gets its own Claude session, and goes through five stages, from a spec to reviewed pull requests.',
    },
    {
      name: '01-window', card: { critter: 'window' }, step: '01', title: 'One window', subtitle: 'Your repos, the reader and Claude',
      narration: 'Add a repo, and its specs show in the sidebar, each with its stage and whose turn it is. Views at the left edge show the specs you choose. Beside them are the reader and the spec\'s Claude session, a real terminal.',
      before: (api) => show(api, still('window', '10,14,1.45')),
      async run({ page, plan }) { await page.evaluate((s) => window.play(s), spoken(plan, '01-window')); },
    },
    {
      name: '02-new', card: { critter: 'describe' }, step: '02', title: 'Describe the change', subtitle: 'A title, a few sentences and a mode',
      narration: 'Make a spec with a title and a few sentences about the change. Then choose a mode. Autopilot writes the spec, stops at the Spec gate for your approval, then goes on to reviewed draft pull requests. Guided interviews you, and stops at each stage. Loop takes one small change at a time.',
      // One still: the New Spec sheet of 0.11, with the three modes in its Mode picker.
      // It zooms in on the picker. (The sheet takes no input in 0.11.0, so there is no
      // still of each mode: reported to the Studio bench.)
      before: (api) => show(api, still('new', '40,20,1.4')),
      async run({ page, plan }) { await page.evaluate((s) => window.play(s), spoken(plan, '02-new')); },
    },
    {
      name: '03-spec', card: { critter: 'spec' }, step: '03', title: 'Spec', subtitle: 'Requirements and the concept',
      narration: 'In Spec, Claude writes requirements with Given, When, Then scenarios, and the concept: what you will see when the change is done, and each open decision for you to answer.',
      before: (api) => show(api, still('spec,concept')),
      // The word times of build/audio/03-spec.mp3 (whisper --word_timestamps, base.en): "and the
      // concept" starts at 4.78 s, with no pause before it. Less the 0.6 s crossfade: the concept
      // still comes in at 4.18 s. Measure again after each `demo narrate` or `demo all`: each makes a new voice. Then run `demo build` and `demo splash`, which keep it.
      async run({ page }) { await page.evaluate((t) => window.play(t), [4.18]); },
    },
    {
      name: '04-plan', card: { critter: 'plan' }, step: '04', title: 'Plan', subtitle: 'The approach, the steps and the tests',
      narration: 'In Plan, Claude studies the code. It writes the approach, the repos that change, the steps, and a test for each scenario.',
      before: (api) => show(api, still('plan', '22,40,1.3')),
      async run({ page, plan }) { await page.evaluate((s) => window.play(s), spoken(plan, '04-plan')); },
    },
    {
      name: '05-build', card: { critter: 'build' }, step: '05', title: 'Build', subtitle: 'A worktree, a branch, a draft pull request',
      narration: 'In Build, Claude works in its own worktree and branch. It commits each step, pushes, and opens a draft pull request. The Changes section shows each file and its diff.',
      before: (api) => show(api, still('build,changes')),
      // build/audio/05-build.mp3: "The Changes section" starts at 7.74 s, the end of a pause
      // (silencedetect n=-35dB d=0.15; whisper gives 7.76 s). Less the 0.6 s crossfade: the
      // changes still comes in at 7.14 s. Measure again after each `demo narrate` or `demo all`: each makes a new voice. Then run `demo build` and `demo splash`, which keep it.
      async run({ page }) { await page.evaluate((t) => window.play(t), [7.14]); },
    },
    {
      name: '06-check', card: { critter: 'check' }, step: '06', title: 'Check', subtitle: 'A review before yours',
      narration: 'In Check, a self review reads each pull request with parallel finders. Two verifiers vote on each finding, and a third breaks a tie. Round one found two problems. Claude fixed both, and round two found nothing.',
      before: (api) => show(api, still('check', '28,42,1.3')),
      async run({ page, plan }) { await page.evaluate((s) => window.play(s), spoken(plan, '06-check')); },
    },
    {
      name: '07-review', card: { critter: 'handover' }, step: '07', title: 'Review', subtitle: 'The result, then the merge',
      narration: 'In Review, Claude shows the built feature beside each scene of the concept. It works through the reviewers\' comments with you, and merges when you say so.',
      before: (api) => show(api, still('result', '30,30,1.3')),
      async run({ page, plan }) { await page.evaluate((s) => window.play(s), spoken(plan, '07-review')); },
    },
    {
      name: '08-outro', card: { critter: 'thumbsup' }, kind: 'outro', subtitle: 'The guides show the rest',
      narration: 'Install Spec Studio with Homebrew. The guides show the rest: views, benches, references and more.',
    },
    {
      name: '09-end', card: { critter: 'merge' }, kind: 'end',
      lines: ['brew install --cask spec-studio-app/tap/spec-studio', 'Guides: spec-studio-app.github.io/site/guides'],
    },
  ],
};
