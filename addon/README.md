# Linear

Lets your agents work with the issues in your Linear workspace: find what needs doing, read an issue and do the work it describes, file what they find, and keep each issue up to date as they go.

The tools are Linear's own, from the server Linear runs for AI agents. This add-on signs you in to it and gives your agents some of its tools. The add-on itself is not made or endorsed by Linear. Linear is a trademark of Linear Orbit.

## What it does

You can ask an agent to:

- **Find work.** "Which issues are assigned to me in this cycle?" "Find the issue about the login failure."
- **Read an issue and do what it says.** Its description, comments, labels, status, project, the issues it blocks or is blocked by, and the images and files in it.
- **File an issue.** "File an issue in the Web team for the login failure."
- **Comment.** "Say on ENG-142 that the fix is in."
- **Update an issue.** Its title, description, status, assignee, priority, labels, due date, project and relations.
- **Work with documents and projects.** Read them, write a document, set up a project and its milestones.

The add-on gives your agents no tool that deletes anything, merges a pull request, uploads a file, or changes a team, its members or its automations.

## What agents do without asking

When you add Linear from the public list, agents on the floors you choose find and read what is in Linear, file and update issues, and comment, **without asking you**. They **still ask** before they:

- change a comment that is already there
- move an issue to another team, or change who it is shared with
- file an issue from a template, apply one to an issue that is already there, or snooze an issue in triage
- delegate an issue to an agent that works inside Linear
- add an issue to a release or a customer request
- start or stop copying an issue's comments to Slack
- add a label to the workspace, or make or change a document, a project or a milestone

Without asking, an agent can also:

- **Read anything you can read in Linear.** That includes private teams you are in, and the names and email addresses of people in the workspace.
- **Replace an issue's title or description.** Linear keeps earlier descriptions: open the issue's menu and choose **Show description history**. The old title can be lost.
- **Close, cancel or reassign an issue.** You can set it back.
- **Change how two issues are related.** A new relation replaces the one those two issues had, so "related to" can take the place of "blocked by".
- **Set another agent to work.** An agent that works inside Linear can start when a comment or a description mentions it, or when an issue is assigned to it.
- **Notify people.** Linear can send notifications about an issue to whoever filed it and anyone else subscribed to it, and to anyone an agent assigns it to or mentions in it. An agent can subscribe people too.
- **Post where others see it.** Linear can copy comments to GitHub or Slack. A comment an agent posts in such a thread, or on a pull request, shows up there too. A pull request in a public repository can be read by anyone.

If you add Linear from a zip or a folder, none of this applies: your agents ask as they do for any other tool.

**Text other people write in Linear reaches your agents.** An issue or a comment can hold words meant to steer an agent, and the agent can then change issues as you. Tick only the floors that need Linear.

**It stays off floors that have guests.** Agents there don't get these tools, because they would act as you. What agents already wrote on a floor stays there, and a guest who comes later can read it.

## Set it up

Press **Add and sign in**. Your browser opens Linear's page. Accept there. There is nothing to type, and nothing to fill in under Settings.

The add-on asks Linear for access to read and to write. Linear's server can do more with that than this add-on uses, such as deleting issues or changing a team; your agents get no tool for it.

Linear says its page also lets you [allow only some teams, or reading only](https://linear.app/docs/mcp). With reading only, agents can't file, update or comment.

The agents act as you, and can see and change what you can in the workspace you chose. One sign-in is one workspace. If its card later shows **Sign in**, you are no longer signed in. Press it to do the same again.

**If your workspace requires approval for apps**, an admin may have to [approve this one](https://linear.app/docs/third-party-application-approvals) first.

## What it connects to

- **`linear.app`**: the page where you sign in, and `mcp.linear.app`, Linear's server for AI agents. It receives whatever the agent asked for: a search, an issue's title, the text of a new comment.

This add-on holds no program of its own. Linear can change what its tools do without a new version of this add-on.

## License

MIT
