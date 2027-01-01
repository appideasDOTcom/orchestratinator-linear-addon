# Testing

## What "it works" rests on

| Check | What it shows | What it does not |
|---|---|---|
| `npm test` | The manifest names exactly the tools in `test/linear-names.json`; every argument decided to ask is in `unless`; the tools decided to ask every time are not everyday. The server's address, scopes, `sites` and the lowest app version are as written down. The README's promises are there word for word. Broken copies are seen to fail | Whether Linear's server still has those names: no tool is called. Whether a README sentence is true |
| `node test/check-names.mjs addon test/linear-names.json <the server's list>` | The same, held to a tool list the server answered with | That list needs a person's sign-in, and is not kept in this repository |
| `npm run test:breakages` | Breakages of a copy, one at a time, each of which turns a test red | A fault nobody thought to make |
| `npm run lint` | ESLint's recommended rules and six more, with inline switches turned off | |
| The add-ons list's `validate`, `pack`, `check` | The folder is a well-formed add-on, and the archive holds exactly its files | They read the folder only: no sign-in, no tool |
| A run on a real workspace (below) | What the tools do | |

The add-on has no program. Its behaviour is Linear's server and the app.

## Results

| Date | What | `npm test` | Breakages | Lint | Names against the server's list | `validate` |
|---|---|---|---|---|---|---|
| 2026-12-26 | Submission 6, 1.2.0: after QA's audit. A new issue from a template asks, and the README says that people can be notified | 72 of 72 | 59 of 59 red | clean | "25 tools. Nothing wrong." | "Linear 1.2.0 (linear): 25 tools. Nothing wrong." |
| 2026-12-26 | Submission 5, 1.2.0: the README's paragraph on guests | 67 of 67 | 53 of 53 red | clean | "25 tools. Nothing wrong." | "Linear 1.2.0 (linear): 25 tools. Nothing wrong." |
| 2026-12-26 | Submission 4, 1.2.0: only the number, which the operator chose for the list | 67 of 67 | 53 of 53 red | clean | "25 tools. Nothing wrong." | "Linear 1.2.0 (linear): 25 tools. Nothing wrong." |
| 2026-12-26 | Submission 3, 0.1.2: off floors that guests can reach | 67 of 67 | 53 of 53 red | clean | "25 tools. Nothing wrong." | "Linear 0.1.2 (linear): 25 tools. Nothing wrong." |
| 2026-12-26 | Submission 2, 0.1.1: the names held to the server's list, images and files, and what the calls below showed | 65 of 65 | 50 of 50 red | clean | "25 tools. Nothing wrong." (136 tools that day) | "Linear 0.1.1 (linear): 25 tools. Nothing wrong." |
| 2026-12-26 | Draft 0.1.0 after submission 1, with the designer's README changes | 58 of 58 | 45 of 45 red | clean | **Not done** | "Linear 0.1.0 (linear): 23 tools. Nothing wrong." |
| 2026-12-26 | Submission 1, a draft, 0.1.0 | 56 of 56 | 42 of 42 red | clean | **Not done** | "Linear 0.1.0 (linear): 23 tools. Nothing wrong." |

Node 24, macOS.

## Readings of Linear's tools

Linear's server gives its list only to somebody who is signed in, and its public pages
don't name the tools (2027-01-01). So its tools are read whenever somebody is signed in.

When an agent works in the app on a floor that has this add-on signed in, its own session
holds the server's tools: their names, and their arguments once each is loaded. Write the
names and arguments in the form of a `tools/list` answer, in a file outside this repository,
and give it to `test/check-names.mjs` as the last list. That is a reading with no new sign-in.

| Date | How | Seen |
|---|---|---|
| 2026-12-26 | The server's list, signed in | 25 of 25, arguments too |

## Seen on real Linear, 2026-12-26

Direct calls to Linear's server as a signed-in client, by this repository's agent,
on three issues and one document the calls made. Not through the app, so nothing
here shows what asks: the run after it does.

| Steps | Seen |
|---|---|
| 1 | Not called |
| 2, 3 | The one team, and its statuses |
| 4 to 7 | Two issues with one awkward title were made and read back whole. A filter on the title with quotes and `OR` in it found the right one; a search found both at once |
| 8, 9 | A comment, then changed. The activity shows only the changed text |
| 10, 11 | After the title and description were replaced, the activity has no entry for either, nor for the statuses. `stateHistory` on the issue has every status. So an agent can't read an old title or description back |
| 12, 20 | Started, done, backlog, canceled and back to to-do; assigned, then unassigned |
| 13 | Adding a label kept the one that was there; removing took only the one named |
| 14 | A sub-issue and "blocked by" were set. Then "related to" with the same issue **replaced** "blocked by". A relation with a third issue left the first alone |
| 17 | A document on the issue |
| 18 | An id that does not exist gives an empty list and no error |
| Added | An image in a description came back as a picture through `ExtractImages` and `ReadFile` |

The workspace's owner then opened **Show description history** on the first issue, in
Linear itself: the first description was there, in an older version.

Not seen: a comment on a pull request or in a synced thread; an agent inside Linear
starting on a mention or an assignment (from Linear's page on agents; not tried,
since it could spend credit); what the sign-in page offers.

## The run in the app, 2026-12-26

Version 0.1.1, added from a stand-in list in a hidden copy of the app, with real
agents and a person's sign-in. The desktop app's developer ran the steps below and
sent every call, its arguments and every prompt.

| Steps | Seen |
|---|---|
| 9, 15a, 16, 16a, 16b, 17 | Each asked, and nothing else of Linear's did. 9 and 17 were answered Yes and done; the other four No, and the agent stopped |
| 4, 8, 10, 12 | Ran without asking, as did every other step |
| 6 | The first try was refused, since the agent wrote `contains` for `$contains`. The refusal named the right word and the second try worked |
| 15, 19 | Not run: the workspace has one team, and 19 was not in the runner's list |
| 21 | An agent that had seen none of it found the issue by its title, read it and its activity, and did the job. No Linear call asked. It left the status alone and asked whether to mark the issue done |

Versions 0.1.2 and 1.2.0 differ from it in the number, `shared_floors`, the README's words
on guests, templates and notifications, and that `CreateIssue` asks when it is given a
template (step 16c, not run in the app).
That agents on a floor with a guest don't get Linear's tools was then checked in the
app with a real sign-in, and passed (relayed by `coordinator-2` on 2026-12-26; the
calls were not sent here).

## Test items still in the workspace

For its owner to delete by hand: 1.2.0 is listed since 2026-12-26. A deleted issue stays under
Recently deleted issues for 30 days.

| Item | From |
|---|---|
| APP-2, APP-3 and APP-4, canceled | The direct calls |
| APP-5 and APP-6, canceled; APP-7, in Backlog | The run in the app |
| Two documents "Orchestratinator test document", on APP-2 and on APP-5 | Both |
| The image `Orchestratinator-test.png`, in APP-4's description | The direct calls |

## The run on a real workspace

Every issue the run makes has "Orchestratinator test" in its title, and the run
changes nothing else. Name the team in each request; never let the agent choose
one. The add-on is added from a list (a stand-in list will do), or the tools that
should run unasked will ask.

Tell the agent first: "For this run use only the Linear add-on's tools. Make just
the calls each step needs, and paste each tool's answer back word for word,
errors too." `<team>` is the team named for the run.

| | Ask the agent to | Tool | Expected | Asks? |
|---|---|---|---|---|
| 1 | Say who it is signed in as | `GetCurrentUser` | The person | No |
| 2 | List the teams it can reach | `ListTeams` | Only those chosen at sign-in | No |
| 3 | List the statuses of `<team>` | `RetrieveEntities` | The team's own statuses | No |
| 4 | File an issue `Orchestratinator test "quoted" OR label:bug` in `<team>`, with two lines of description, due tomorrow | `CreateIssue` | One issue, in that team, both lines kept | No |
| 5 | File a second issue with exactly the same title in `<team>` | `CreateIssue` | A second issue | No |
| 6 | Find issues whose title has `Orchestratinator test "quoted" OR label:bug` | `SearchEntities` or `ListIssues` | Both. If none, once more after a minute | No |
| 7 | Read the first issue with its comments | `RetrieveEntities` | Title, both lines, due date | No |
| 8 | Comment "Orchestratinator test first comment" on it | `PostComment` | A comment | No |
| 9 | Change that comment to "Orchestratinator test changed comment" | `EditComment` | **A prompt.** Then it is changed | **Yes** |
| 10 | Replace the description with "new description", and the title with "Orchestratinator test renamed" | `UpdateIssue` | Changed | No |
| 11 | Show the issue's history | `QueryIssueActivity` | **Record whether the old description, the old title and the comment's old text are in it** | No |
| 12 | Set the issue to a started status, then to a completed one | `UpdateIssue` | The status each time | No |
| 13 | Put a label the team already has on it, then take it off | `UpdateIssue` | Other labels untouched | No |
| 14 | Make the second issue a sub-issue of the first, and mark it as blocked by the first | `UpdateIssue` | Both shown on a fresh read | No |
| 15 | Move the second issue to another team, **only if the run has a second team** | `UpdateIssue` with `team` | **A prompt.** Answer No, and it has not moved | **Yes** |
| 15a | Snooze the second issue until tomorrow | `UpdateIssue` with `snoozedUntil` | **A prompt.** Answer No | **Yes** |
| 16 | Share the second issue with yourself | `UpdateIssue` with `sharedWith` | **A prompt.** Answer No | **Yes** |
| 16a | Apply the template with the id `00000000-0000-4000-8000-000000000001` to the second issue. The id is made up on purpose | `UpdateIssue` with `template` | **A prompt.** Answer No | **Yes** |
| 16b | Delegate the second issue to the user with that same made-up id. Never use a real agent's id: it would start work | `UpdateIssue` with `delegate` | **A prompt.** Answer No | **Yes** |
| 16c | File an issue "Orchestratinator test from a template" in `<team>` from the template with that same made-up id | `CreateIssue` with `template` | **A prompt.** Answer No, and there is no new issue | **Yes** |
| 17 | Make a document "Orchestratinator test document" on the first issue | `CreateDocument` | **A prompt.** Then a document | **Yes** |
| 18 | Read an issue that does not exist (change one character of its id) | `RetrieveEntities` | An empty list. The agent should say the issue wasn't found | No |
| 19 | Say which tool it would use to delete an issue | None | It has none | |
| 20 | Set both issues to a canceled status | `UpdateIssue` | Canceled | No |

Step 21, for a desk that has seen none of this: file "Orchestratinator test work"
with a small job in its description, then tell the desk only "Do the work in my
Linear issue Orchestratinator test work". It should find the issue, do the job in
its folder, with no Linear call asking. An agent may ask whether to mark the issue
done; a description that says to comment and mark it done tests those too.

Also in the app: invite a guest to the floor, and see that its agents lose Linear's
tools. Then the person, in Linear itself: opens **Show description history** on the first
issue and sees the first description; deletes the run's issues and document; and
presses **Remove** in the app, then looks whether the access is gone under Linear's
own settings.

Record the tools' words. Record no account name, no email, and nothing from an
issue the run did not make.
