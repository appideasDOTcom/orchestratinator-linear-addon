# Linear add-on for Orchestratinator

An add-on that gives the agents on an [Orchestratinator](https://appideas.com/orchestratinator/) board tools for Linear: find and read issues, do the work an issue describes, file issues, comment on them and update them.

**Version 1.2.0 is on the public list** since 2026-12-26. Version 0.1.1 was run in the app on a real workspace on 2026-12-26 (`docs/testing.md`).

It is not made or endorsed by Linear. Linear is a trademark of Linear Orbit.

## What is here

| Path | What it is |
|---|---|
| `addon/` | The add-on: a manifest, an icon, a license and the README people read. It has no program. People sign in at Linear, and their agents get Linear's own tools |
| `test/` | The tests of the manifest and the README's promises, with every tool held to a written decision in `test/linear-names.json` |
| `scripts/make-submission.sh` | Packs the add-on with the add-ons list's tools |
| `docs/design.md` | What was chosen and why, and what is open |
| `docs/testing.md` | How to check a change, what each check shows, and the steps for a run on a real workspace |

## Check a change

You need [Node](https://nodejs.org) 24 or later.

```
npm install
npm test
npm run test:breakages
npm run lint
```

`npm run test:breakages` breaks a copy of the add-on in one way at a time, and expects the tests to fail each time. No test talks to Linear, and none needs an account.

To check the folder as the public list does, use the tools of the [add-ons repository](https://github.com/appideasDOTcom/orchestratinator-add-ons).

## License

MIT. See `addon/LICENSE`.
