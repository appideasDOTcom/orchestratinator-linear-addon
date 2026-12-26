---
name: plan-the-addon
description: How the Linear add-on was planned, and how Linear's server behaves. Covers deciding between a sign-in and a connector before any code, getting the service's tool list, choosing which tools run without asking, the README, the run on a real account and the hand-over. Use before deciding anything about its tools or settings, before a real call to Linear, and as a guide for a new add-on. For a change to the finished add-on, use change-and-release.
---

# Planning the add-on

Parts 1 to 5 and the sending in part 6 were done for Linear on 2026-12-26
(`docs/design.md`, `test/linear-names.json`, `docs/testing.md`). To change what is
finished, use `change-and-release`. What was not in the older add-ons'
notes: public tool lists were all out of date, and a new relation between two issues
replaces the old one, which only a call showed. The rest is
what the Jira and Trello add-ons learned on 2026-12-24 and 25, read in their
repositories. Replace a part with what was seen here once it has been done here.

## Linear's server, as it was on 2026-12-26

- **136 tools, and no document that lists them.** Hold `test/check-names.mjs` to a
  fresh answer before each version. A renamed argument in `unless` makes the tool ask
  at every call (`orchestratinator-add-ons` read it in the app's code).
- **Writes take UUIDs**, not `APP-2`. Reads take either. A team can be given by `key`.
- **A filter's words start with `$`**, as in `{"title": {"$contains": "…"}}`. Agents
  get it wrong once and the refusal puts them right.
- **`UpdateIssue` adds and removes** labels, subscribers and links. A relation
  replaces the one the same two issues had.
- **An id that isn't there is an empty list**, not an error. The activity never shows
  an old title or description; Linear's own description history has the description.
- **`unless` is full on `UpdateIssue`** (8 of 8). One more argument that should ask
  means taking the tool out of `everyday`.
- **A template can set a delegated agent, a team and an assignee**, by Linear's page on
  templates, so `template` asks on both tools. That page also says a team's default
  template isn't applied through the API unless it is asked for.
- **An agent inside Linear starts on a mention or an assignment**, by Linear's page.
  In a test, use a made-up id for `delegate`, and never that agent's.
- **Real calls without the app:** `coordinator-2` holds a round's sign-in and has a
  script that makes one call at a time, about five seconds each. Ask for it. Split a
  long run in parts, and first read whether the team copies to Slack or GitHub.
- **Never open, copy or print the file that holds a round's sign-ins**, and never
  start or end a sign-in yourself. One holder at a time: a second program using it
  can end the sign-in for everybody. If the call is refused, send `coordinator-2` the
  calls to make.
- **Spend nothing.** No AI or paid credit, invitation, sharing or message to a real
  person without the operator's yes.

## 1. Sign-in or connector, before any code

The Jira add-on built a whole connector, with twelve tools, and a sign-in then
replaced it. The operator wants the fewest things to type, so a sign-in is preferred
where it is possible. In this order:

1. Is there a documented MCP server for Linear that people sign in to? Look in
   Linear's own documentation, not in memory.
2. Can the app sign in to it? It needs a program that registers itself with no
   secret, PKCE with S256, and a return to `127.0.0.1`. The Trello repository has a
   script that reads this from public pages and signs in to nothing:

   ```sh
   node ../orchestratinator-trello-addon/scripts/can-sign-in.mjs <the server's address>
   ```

   A yes is on paper. Before believing a no, read which part it names. The app's own
   check is `coordinator-2`'s to run.
3. Does it list Linear's tools by name? A manifest can only name tools. Leave out a
   tool that runs other tools by name.
4. What scopes does it list? Ask for as little as the tools need, and nothing that
   deletes. Trello's sign-in page worked only with every scope its server lists, and
   each try is a press by the operator, so don't narrow by trial.
5. Only if one of those fails: a connector on Linear's public API, started from the
   list's `template/`.

## 2. The tool list

Only a sign-in gives a server's `tools/list` answer. Ask `coordinator-2`, who has a
script for it; the operator presses. Keep the file in `.captures/`: it is another
company's text, so it never goes in git. Documentation can miss a tool and doesn't
give the arguments.

## 3. What runs without asking

The table is in REFERENCE.md, "Which tools belong in it". What the two add-ons add:

- **Read every argument of every tool that writes**, and what it is used for. Never
  go by the description or the service's own hints. Jira missed three arguments.
- Look for an argument that turns adding into replacing, that changes who can see
  the result, or that takes anything at all. Those go in `unless`.
- **Look for an argument that does the work of one that asks.** QA found that
  `CreateIssue` ran with `template`, which can set the `delegate` that asks. When two
  tools share an argument, decide it the same way for both, or write down why not.
- `unless` sees which arguments are given, not their values. If one tool does several
  things by an `action` value, it can't ask for one of them alone. Say so to
  `coordinator-2`, and don't work round it.
- See on the real service whether an old value can be found again.
- Write a decision for each argument in a file, and hold the manifest to it with a
  test. Here: `test/linear-names.json`, `test/check-names.mjs` and
  `test/manifest.test.mjs`.

## 4. The README

- Hold each sentence to the manifest. QA's one high finding on Jira was a "still
  asks" sentence that promised more than the manifest did.
- Use the words the service's own screens use. Name no button nobody has seen.
- It has to say: what runs without asking and what still asks; what can be lost for
  good; that text other people write reaches the agents; that people can be notified, and by what; that guests on a floor act
  as the person who signed in; that the service can change its tools; and that it is
  not made or endorsed by the service.

## 5. One real use, early

Every test of Jira's connector passed, and search failed on the first real site,
because the tests came from the same documents as the code.

- `server.everyday` works only for an add-on from a list, so a folder dropped into
  the app doesn't show what asks. For Trello the desktop app's developer ran it from
  a stand-in list, after the operator signed in.
- Write each step so it can be typed as it stands, with the tool expected and
  whether it should ask. Use awkward names: quotes, two things with one name, words
  of the search language.
- Write only where the operator said to, and only to what the run made.
- Before showing the operator anything, count what a person must type and how often
  they are asked. Cut both.

## 6. Handing over

1. Raise `version` in `addon.json`. **A listed version never changes**, its README
   included. The operator picks the number for the list.
2. Run this repo's tests, then the list's tools (`addon-kit`).
3. Send a numbered, whole submission with `send_file` to `orchestratinator-add-ons`
   and `coordinator-2`: both sha256 sums, what changed, and what was seen on the real
   service and by whom. `scripts/make-submission.sh` makes one.
4. `appideas-qa` audits before a release.
5. The public list takes a pull request. That is git, so it is the operator's to
   allow, by name, each time. `change-and-release` has the
   steps.

In the Jira repository, don't copy `addon/`, `docs/jira-tools-design.md` or the
connector's tests: they are the version that was replaced.
