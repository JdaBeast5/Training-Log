# Team setup review (Duet assistant, 2026-12-28)

This is the Duet assistant's review of the team setup. It was read-only, from release-next d50a598 and Branch-1 b6c21d4. Soft-launch status comes from the planning files, which may lag reality. Changes 2 and 4 need the owner's decision. Each item ends with the coordinator's status.

## What the goal needs that nobody owns
- **Release QA:** the Dec 22 and Dec 24 QA, engineering and design reviews were one-off runs, with no agent file or schedule. *Status: carded as ENG-22.*
- **Tester support:** feedback goes to a group chat and the owner's phone notes, and is typed into the backlog by hand. Nobody owns intake. *Status: see tester-intake.md. The Duet assistant drafts the Sunday digest.*
- **Launch dates:** the soft launch was due Dec 14, and launch-checklist.md still says "not started". The Jan 11 exit review and the Jan 19 launch haven't been re-dated. *Status: owner decision.*
- **Saved-data safety:** since Dec 28 the builder builds saved-data changes without a typed Go. The checks are now the "Changes saved data:" PR line, a load-old-data test, and the owner's merge. *Status: ENG-22 checks each such PR at release.*
- **Analytics:** none, by design. Nobody is named to tally the exit counts.

## Overlap and drift
- **Stale agent files:** build-automator.md, CLAUDE.md, toolchain §6 and the roadmap's "Release shape" still say PRs go into Branch-1, one item per run, one open PR and 3 runs a day. automation.md says release-next, batch mode, no cap and 5 runs. *Status: only the owner edits .claude/agents and CLAUDE.md; owner decision.*
- **The coordinator's job isn't written down:** project-manager.md says that agent only writes planning docs. The foldable session has no agent file, although §4b needs its device-check lines.
- **Overlaps:** business and marketing overlap on positioning, launch and store copy; design and marketing overlap on visual identity and screenshots.
- **backlog.md:** 11,200 lines, 1.5 MB, 479 items, 313 of them done. ENG-2, ENG-3 and ENG-4 have headers that say done while their Status says ready, and 4 Status lines are blank. *Status: an archive pass, proposed.*
- **Idle roles:** research and toolchain are unchanged since Nov 7.

## Slow handoffs
- **Builder to coordinator:** reports arrive at the end of a run, in batches.
- **Coordinator to owner:** about 25 PRs on Dec 27–28 (#601–#625), each needing his merge.
- **Owner to builder:** relayed answers wait for the next run's inbox step.
- **Device checks** (VoiceOver, a full Duo workout, the share sheet with an image) have no dates.

## Proposed changes, with their trade-offs
1. **A release QA run before each release PR.** It costs more usage, but catches breakage before the owner's 5-minute check. *Carded as ENG-22.*
2. **Cap the stack at about 6 open PRs,** with the builder posting one line per PR. Fewer builds a day, but a queue the owner can clear. The owner removed the cap on 2026-12-28, so this is his call.
3. **Move done items to planning/backlog-done.md.** One large planning PR, and old item links break.
4. **Bring the agent files in line with automation.md,** add release duties to project-manager.md, and add a foldable agent file. About 20 minutes of owner review, since only he edits .claude/agents.
5. **Make the Duet assistant the tester-intake owner,** with a Sunday digest of anonymous issues and a re-dated soft-launch plan.
