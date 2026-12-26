# Linear add-on: design

Written 2026-12-26 from public pages, and brought up to date the same day from the
server's own tool list and calls on a real workspace (`docs/testing.md`).

## What an agent will be asked to do

- **Find work.** "Which issues are assigned to me in this cycle?"
- **Read an issue and do it.** Description, comments, status, relations.
- **File an issue** in a named team.
- **Comment**, and **update an issue**: status, assignee, labels, priority, text.
- **Plan.** Turn a document into a project with milestones and issues.

## How a person signs in

A sign-in, no connector (`server.type` `"remote"`): `https://mcp.linear.app/mcp`,
which [Linear documents](https://linear.app/docs/mcp). Read: a program registers
itself with no secret, PKCE with S256, a way to end the sign-in, and two scopes,
`read` and `write`. Both are asked for. `coordinator-2` measured that the app can
register and that every site on the way is under `linear.app`.

There is no scope for deleting, so not naming a deleting tool is all that keeps
agents from it.

## Linear is renaming its tools

The names in most public lists (`save_issue`, `get_issue`) are being replaced by
others (`CreateIssue`, `UpdateIssue`, `RetrieveEntities`), sign-in by sign-in.
Linear's pages don't say so. Read in pull requests of 19 to 25 December:
[nightlight 200](https://github.com/c0d3ster/nightlight/pull/200),
[mono 714](https://github.com/darkdepot/mono/pull/714),
[agent-stack 207](https://github.com/lkshrk/agent-stack/pull/207) and
[208](https://github.com/lkshrk/agent-stack/pull/208),
[cdwr 1268](https://github.com/codeware-sthlm/cdwr/pull/1268).
One of them says a reconnect can flip a session back.

The server's own list, read after a sign-in on 2026-12-26, has 136 tools, all of the
new set, and the manifest names only those. Someone whose sign-in still got the old
set would find none of the named tools, and the add-on would say it isn't answering.

## Tools, and what asks

| Tools | Asks? | Why |
|---|---|---|
| The fourteen that read, images and files included | No | They change nothing |
| `CreateIssue`, `UpdateIssue` | Only with the arguments below | The daily work. Linear keeps a description's history |
| `PostComment` | Only with `addToReview` | The daily work |
| `EditComment` | Always | No page of Linear's says the old text is kept |
| `CreateIssueLabel`, and the document, project and milestone tools | Always | Other people's plans; arguments not read yet |

`unless`, with the reason for each argument, is in `test/linear-names.json`:
sharing, delegating to an agent, moving to another team, using a template (it can
set a delegated agent, says [Linear's page](https://linear.app/docs/issue-templates)),
snoozing, copying to Slack, releases and customer requests.

**What the manifest can't ask about.** `PostComment` takes a `target`, which can be
a GitHub pull request, and the comment then shows on GitHub. `unless` sees names
and not values. Comments run, and the README says where they can show up
(`coordinator-2`, 2026-12-26). The same goes for a mention in a comment, and for an
assignee, that is an agent inside Linear: the README says it can start one. That
assigning, mentioning and subscribing can notify people is there too.

## Left out

- **A window.** An agent's answer and Linear's own app cover it, and a view can't
  reach a service that is signed in to without a connector.
- Everything that deletes, restores or merges; pull requests and reviews;
  automations, teams, members, templates, views, releases, initiatives.
- Uploading files: the agent would have to send the file to another address.
- Project updates, and Linear's guides for agents (`ReadSkillGuide`).

## Linear's terms

[The terms](https://linear.app/terms), read 2026-12-26, and what the operator ruled
that day:

- **Section 1.2:** use is for the customer's own "internal business purposes and not
  for the benefit of any third party". So `shared_floors` is `false`: agents on a
  floor that guests can reach don't get Linear's tools.
- **Section 2.2 (g):** not to build or support products "competitive to the Service".
  The operator read it and decided that Linear goes on the list.

## Tests

The manifest held to a written decision for each argument, the README's promises
word for word, copies broken on purpose, the list's own tools, and then a run on a
real workspace that touches only what it made (`docs/testing.md`).

## Settled

Name "Linear", an icon of our own from `appideas-designer`, tools only, version 1.2.0
(the operator's number). License MIT and author "APP(ideas)" were carried over from
Jira and Trello, and `coordinator-2` kept them on that precedent (2026-12-26). It is
not the operator's own word for Linear: they were told, and can still say otherwise.
