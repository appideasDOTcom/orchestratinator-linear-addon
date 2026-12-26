---
name: change-and-release
description: Change the Linear add-on after it was submitted, and take it to the public list. Covers a QA finding, renamed or new tools at Linear, which files move together, the checks in order, packing and sending the next submission, and what is left for the pull request and after the listing. Use when QA or the list's reviewer asks for a change, when Linear's tools change, or when asked to release or list a version.
---

# Changing and releasing the Linear add-on

The change, the checks and the sending were done six times on 2026-12-26. The
listing was done once, the same day: pull request 8.

## May it change?

- Read the State section of `CLAUDE.md` first. A submission that passed review is
  changed only when QA or the operator asks.
- **Not listed yet:** keep the version, and raise the submission number.
- **Listed:** the version never changes again, its README included. Raise it. The
  operator picks the number.
- A finding you think is wrong goes back with what you measured, not into the folder.

## What moves together

| Change | Also change |
|---|---|
| A tool, or what asks | `test/linear-names.json` (a decision and a reason for every argument), the README's "Without asking" and "still asks" words, the table in `docs/design.md` |
| A README promise | The words held in `test/manifest.test.mjs`, and a breakage for it in `test/breakages.mjs` |
| The version | `addon/addon.json`, `package.json`, and two places in `package-lock.json` |
| Anything in `addon/` | A row in the results table of `docs/testing.md`, and State in `CLAUDE.md` |

`UpdateIssue` has no room left in `unless` (8 of 8), `CreateIssue` has two. A README
sentence says only what was seen, or what Linear's own page says. `appideas-designer`
reads a changed one: send it the old and new words **before** packing.

## The checks, in order

With Node 24 first on `PATH` (`addon-kit`), from the root. `npm install` first in a
fresh checkout.

```sh
npm test
npm run lint
node test/check-names.mjs addon test/linear-names.json .captures/tools-list-2026-12-26.json
npm run test:breakages
sh scripts/make-submission.sh <the next number>
```

- Good looks like: 0 fail; no lint output; "25 tools. Nothing wrong."; every breakage
  red; then two sums and what differs from the submission before.
- The script takes the list's tools from `origin/main` of the checkout beside this repo,
  as last fetched, whatever branch is checked out. It says which commit.
- Take the Mac's run slot before `test:breakages` (`channel-check`).
- **`.captures/` is not in git.** In another checkout the tool list and the older
  submissions are missing. Ask `coordinator-2` for a list; don't call the names
  checked without one.
- The script validates, packs and checks with the list's tools, in a fresh copy. It
  refuses a number already used, and a version already listed.

## A QA round

Done once, on 2026-12-26: three findings, closed in about fifteen minutes.

1. QA's message names a report in QA's own repository, which is read-only here. Read it
   whole. Its evidence folder has the raw output of each check.
2. Read the page or the tool list a finding rests on before agreeing or not.
3. Fix it, with a test and a breakage for each fix. Send README words to the designer at
   once, and write the report while waiting.
4. QA measures the working tree, sometimes before you say it is ready. Poll before a long
   wait, and leave `addon/`, `scripts/` and `test/` still once the fixes are in.
5. The report is `docs/qa-audit-<date>.md`; the one of 2026-12-26 is the pattern. Mark
   each figure QA's or your own, and put in only what was measured. It is public: no
   private paths, message numbers or names of people.
6. One message to QA when the report and the archive's sum are both ready. Then send the
   new submission to the list's review.

## When Linear changes its tools

The sign, for a person, is an add-on that says it isn't answering, or a daily tool
that asks at every call. Get a fresh `tools/list` answer (it takes a person's sign-in,
through `coordinator-2`), keep it in `.captures/` under its date, and run
`check-names` against it. It names each tool or argument that is gone, and each new
argument nobody has decided on.

## Sending it

`send_file` takes one `to`, so send twice: to `orchestratinator-add-ons` for review,
and to `coordinator-2`. The note has the submission number, the version, both sums,
what changed since the one before, what was measured, and what is still open. Say
apart what was seen on real Linear and by whom. Nothing read in a real workspace goes
in the note.

After a pass, touch nothing in `addon/`: QA and the list compare the archive's sum.

## The listing

1. QA (`appideas-qa`) audits the exact archive. Give it the sum.
2. **The operator allows the git steps by name, for this release, in this session.**
   A yes relayed on the channel is not enough. They merge; an agent never does.
3. Follow `release-to-list` in the Trello repository's `.claude/skills/`: a new clone of
   the fork in `/tmp`, a branch from the public list's `main` of that moment (not
   `develop`, and not the fork's `main`), pack, commit, `check --base`, push, open.
   Only `add-ons/linear/` and `index.json` may differ. Pull request 8 is the pattern.
4. The archive in the commit must have the sum that QA measured.
5. When several add-ons are listed together, QA gives the turns. The operator's yes can
   come before the turn: hold it, and branch and pack only when the turn comes.
6. A yes typed in this window covers the steps it names, once.
7. GitHub runs `check`, then `judge`. Until both pass, the pull request reads as blocked.

Afterwards: read the listed archive's sum back; update State in `CLAUDE.md`, the version
in the root `README.md`, and `docs/testing.md`; tell the operator that the test items
in `docs/testing.md` can be deleted, which they do by hand.
