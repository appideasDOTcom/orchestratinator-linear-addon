---
name: addon-kit
description: Run the public add-ons list's own tools (validate, pack, check, call) against an add-on folder, from a scratch copy, on the right Node. Use before saying an add-on is verified, after a change to its folder, and when making a pack to hand over.
---

# The list's tools

`validate`, `pack` and `check` were run from this repo on 2026-12-25, on the Trello
add-on and on the list's template. `call` was not.

## Node 24 first

The tools need Node 24 or later, and the default on the development Mac was 20. Put
a 24 first on `PATH` for the command, and leave the machine's default alone:

```sh
N24=$(ls -d "$HOME"/.nvm/versions/node/v24.*/bin | tail -1); export PATH="$N24:$PATH"
```

## A copy to work in

The add-ons repository is read-only for this agent. From this repo's root, with it
checked out beside this one:

```sh
mkdir -p .scratch
rsync -a --delete --exclude .git ../orchestratinator-add-ons/ .scratch/orchestratinator-add-ons/
cd .scratch/orchestratinator-add-ons
```

Without it, clone https://github.com/appideasDOTcom/orchestratinator-add-ons. Copy
again before each use, since the tools change. `cd` carries over to the next
command, so go back to the root after.

## The tools

```sh
node tools/validate.mjs <folder>   # is it well formed? Starts a connector, calls no tool
node tools/pack.mjs <folder>       # writes add-ons/<id>/ and index.json in the copy
node tools/check.mjs               # the whole list, archives included
node tools/call.mjs <folder> <tool> '<arguments as JSON>' --set key=value
```

- **Good looks like** "Trello 1.1.1 (trello): 11 tools. Nothing wrong.", then the
  tools that run without asking.
- **Bad looks like** the template itself, `validate.mjs template`: six lines and
  exit 1. Run it when you doubt the tools.
- **"Nothing wrong" means well formed.** It doesn't say that a tool works, that the
  README is true or, for an add-on that signs in, that the service has those tools
  or the arguments named in `unless`.
- **`pack` can do nothing and still end with 0.** "add-ons/trello already holds
  1.1.1." means it kept what was there. Look for the line with the size and sha256.
  `--again` packs over a version, and is never for one that is on the public list.
- **`call` is a real call** (from the list's README). It changes things at the
  service, so on a real account it needs the operator's yes each time. A real key
  goes in with `--set-env key=NAME`, never `--set`, which puts it on the command
  line. It starts a program, so it is not for an add-on that signs in.
