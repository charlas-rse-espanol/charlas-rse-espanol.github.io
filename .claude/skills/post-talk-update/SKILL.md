---
name: post-talk-update
description: Archive the current next speaker into the past sessions and set up the next-speaker slot.
argument-hint: "[slides-url]"
disable-model-invocation: true
allowed-tools:
  - Bash(node .claude/skills/post-talk-update/scripts/post-talk-update.mjs)
  - Bash(node .claude/skills/post-talk-update/scripts/post-talk-update.mjs *)
  - Bash(node .claude/skills/post-talk-update/scripts/find-next-speaker-issue.mjs *)
  - Bash(git status *)
  - Bash(git branch *)
  - Bash(git add src/data/*)
  - Bash(git commit *)
  - Bash(git push -u origin post-talk-update-*)
  - Bash(gh pr create --draft *)
  - Bash(code src/data/*)
  - Bash(npm run dev)
  - Edit(src/data/**)
---

# Post-talk update workflow

The mechanical parts are scripts. Your job is the parts they can't do: choosing the `skills`
tags, reading the planning issue to prefill the next speaker, and writing the PR.

## Step 1 — Run the script

```bash
node .claude/skills/post-talk-update/scripts/post-talk-update.mjs $ARGUMENTS
```

`$ARGUMENTS`, if non-empty, is the slides URL (it becomes a "View slides" button). Pass
nothing if there are no slides yet.

The script archives `src/data/next-speaker.json` into `src/data/sessions/YYYYMMDD.json`,
resets the next-speaker slot, and creates a `post-talk-update-YYYYMMDD` branch. It refuses
to run on a dirty working tree — if that happens, report it and stop rather than stashing.

## Step 2 — Add the skills tags

Read the session file the script just wrote. Fill its empty `skills` array with 2–4 short,
lowercase Spanish topic phrases derived from the `title` and `abstract` — matching the style
of the other files in `src/data/sessions/` (e.g. `"machine learning"`, `"ciencia abierta"`,
`"LLMs"`, `"bioinformática"`). Edit only that field.

## Step 3 — Prefill the next speaker (optional, best effort)

Planning issues live in `charlas-rse-espanol/charlas-automation`. Talks that have a date are
titled `<Mes> <AAAA>: <Nombre> (<afiliación/tema>)`, e.g. `Diciembre 2026: Carla … (SEH2Bioinfo)`.
Find the issue for the next talk with the archived session's date:

```bash
node .claude/skills/post-talk-update/scripts/find-next-speaker-issue.mjs YYYY-MM-DD
```

It prints `{ "month": "YYYY-MM", "issues": [...] }`, with the body and comments of every open
issue for the earliest month after that date.

- If it exits non-zero (e.g. `gh` isn't authenticated) or `issues` is empty, skip this step and
  say so in the report.
- If `issues` has more than one entry, pick the one that is clearly the talk, e.g. not one marked
  "pendiente de confirmar". If it's still unclear, skip this step and list the candidates in the report.

Fill `src/data/next-speaker.json` from the chosen issue, keeping its `$schema` line:

- `name` comes from the issue title.
- `affiliation` comes from the title's parenthetical or the body. Use a markdown link if the
  issue gives a URL.
- `date` is ISO `YYYY-MM-DD`, taken from the body or comments (e.g. "Mando placeholder para el 14").
  Talks are usually on Mondays.
- Add `title`, `abstract`, `bio`, `time`, `location` or `calendarLink` only if the issue
  actually contains them. Never invent content.

Note in the report anything uncertain, e.g. a placeholder date the speaker hasn't confirmed.

## Step 4 — Commit, push and open a draft PR

Make sure you are on the `post-talk-update-YYYYMMDD` branch, never `main`. Stage only the content
files: the new session file and `src/data/next-speaker.json`. Don't use `git add -A`.

```bash
git add src/data/sessions/YYYYMMDD.json src/data/next-speaker.json
git commit -m "Archive <speaker> session and update next speaker"
git push -u origin post-talk-update-YYYYMMDD
gh pr create --draft --base main --title "Post-talk update: <speaker> (YYYY-MM-DD)" --body "..."
```

The PR body should list the archived session file, the `skills` tags, whether slides were
added, and the next speaker that was prefilled, with a link to its planning issue. Flag anything
the user still needs to check, e.g. an unconfirmed date. The PR stays a draft so the user can
review it before marking it ready.

## Step 5 — Visual verification

1. Open the two files the user needs to review: `code src/data/next-speaker.json src/data/sessions/YYYYMMDD.json`
2. Start the dev server in the background: `npm run dev` (run_in_background: true)

## Final report

Two clear sections for the two pieces of work: (1) archiving the old next speaker, and (2) updating the next speaker with whatever information is available.

Some information to include:
- The branch name and the session file that was written.
- The `skills` tags you chose.
- Whether a slides button was added.
- The next-speaker issue used (link) and the fields prefilled, or why that step was skipped.
- `http://localhost:4321`
- The draft PR URL.
- Next steps for the user:
  - [ ] Review the `skills` tags — edit if needed
  - [ ] Review/complete `src/data/next-speaker.json` (confirm the date, add title/abstract/bio when available)
  - [ ] Push any fixes to the branch, then mark the draft PR as ready for review
