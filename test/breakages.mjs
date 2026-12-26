// Breaks a copy of this repository in one way at a time, and expects npm test's
// rows to go red each time. A breakage that stays green is a check that does
// not check.
//
//   npm run test:breakages
//
// It works in a temporary folder, several copies at once, and changes nothing here.
// It ends with 1 when a breakage stays green or its text is no longer there.
// Add a line for each new check.
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST = 'test/manifest.test.mjs';
const SCRIPTS = 'test/scripts.test.mjs';
const TOGETHER = Math.max(2, availableParallelism() - 2);

// For each file: the tests that hold it, then [text there now, text instead].
const breakages = {
  'addon/addon.json': [MANIFEST, [
    ['https://mcp.linear.app/mcp', 'https://mcp.linear.app/sse'],
    ['"type": "remote"', '"type": "node"'],
    ['"linear.app"', '"mcp.linear.app"'],
    [',\n      "write"\n', '\n'],
    ['>=0.20.0', '>=0.1.0'],
    ['"shared_floors": false', '"shared_floors": true'],
    ['  "shared_floors": false,\n', ''],
    ['"version": "', '"version": "9'],
    ['"sharedWith", ', ''],
    ['"delegate", ', ''],
    ['"team", ', ''],
    ['"template", ', ''],
    [', "template"]', ']'],
    ['"snoozedUntil", ', ''],
    [', "shouldUnsyncSlackThread"', ''],
    ['{ "tool": "PostComment", "unless": ["addToReview"] }', '"PostComment"'],
    ['{ "tool": "PostComment", "unless": ["addToReview"] }', '{ "tool": "PostComment", "unless": ["addToReview"] },\n      "EditComment"'],
    ['"unless"', '"unles"'],
    ['"UpdateProjectMilestone"', '"DeleteIssue"'],
    ['"everyday": [\n      "GetCurrentUser",', '"everyday": ['],
    ['"everyday": [', '"everyday": [\n      "CreateIssue",'],
  ]],
  'addon/README.md': [MANIFEST, [
    ['They **still ask** before', 'They **do not ask** before'],
    ['no tool that deletes anything', 'a tool that deletes issues'],
    ['- change a comment that is already there\n', ''],
    ['move an issue to another team, or', 'or'],
    ['- **Set another agent to work.**', '- **Work.**'],
    ['- **Change how two issues are related.**', '- **Relate issues.**'],
    [' A pull request in a public repository can be read by anyone.', ''],
    ['- **Post where others see it.**', '- **Post.**'],
    ['- **Notify people.**', '- **People.**'],
    ['- file an issue from a template, apply one', '- apply one'],
    ['- **Read anything you can read in Linear.**', '- **Read issues.**'],
    ['- add an issue to a release or a customer request\n', ''],
    ['The old title can be lost.', ''],
    ['The agents act as you, and can see', 'The agents see'],
    ['none of this applies', 'this applies too'],
    ['**Text other people write in Linear reaches your agents.**', ''],
    ['**It stays off floors that have guests.**', ''],
    [' What agents already wrote on a floor stays there, and a guest who comes later can read it.', ''],
    ['not made or endorsed by Linear', 'made by Linear'],
  ]],
  'package-lock.json': [MANIFEST, [['"version": "', '"version": "9']]],
  'test/linear-names.json': [MANIFEST, [
    ['"EditComment", "writes": true, "everyday": false', '"EditComment", "writes": true'],
    ['{ "name": "ListUsers" }', '{ "name": "DeleteUsers" }'],
  ]],
  'test/check-names.mjs': [MANIFEST, [
    ['for (const name of twice(server.tools)) fault', 'for (const name of []) fault'],
    ['for (const name of twice(entries.map(({ tool }) => tool))) fault', 'for (const name of []) fault'],
    ['if (!Array.isArray(unless)) fault', 'if (false) fault'],
    ['if (!server.tools.includes(name)) fault', 'if (false) fault'],
    ['if (differ.length) fault', 'if (false) fault'],
    ['if (unless.length && !told.length) fault', 'if (false) fault'],
    ['if (!unless.includes(argument)) fault', 'if (false) fault'],
    ['!takes.includes(argument))) fault', 'false)) fault'],
    ['required.includes(argument))) fault', 'false)) fault'],
    ['process.exit(2)', 'process.exit(0)'],
    ['wrong ? 1 : 0', '0'],
  ]],
  'scripts/make-submission.sh': [SCRIPTS, [
    ['\'\' | 0* | *[!0-9]*)', '\'\')'],
    ['0* | ', ''],
    ['archive origin/main', 'archive HEAD'],
    ['if [ -e "$list/.git" ] && main=$(', 'if false && main=$('],
    ['if [ -e "$list/.git" ] && main=$(', 'if main=$('],
  ]],
};

const work = mkdtempSync(path.join(tmpdir(), 'linear-breakages-'));
const queue = Object.entries(breakages).flatMap(([file, [tests, changes]]) => changes.map(([now, instead]) => ({ file, tests, now, instead })));
const total = queue.length;
const say = (line) => process.stdout.write(`${line}\n`);
let wrong = 0;

async function one({ file, tests, now, instead }, number) {
  const copy = path.join(work, String(number));
  mkdirSync(copy);
  for (const part of ['addon', 'scripts', 'test', 'package.json', 'package-lock.json']) {
    cpSync(path.join(root, part), path.join(copy, part), { recursive: true });
  }
  const text = readFileSync(path.join(copy, file), 'utf8');
  if (!text.includes(now)) {
    wrong += 1;
    say(`NOT THERE  ${file}: ${now.trim()}`);
    return;
  }
  writeFileSync(path.join(copy, file), text.replace(now, () => instead));
  const status = await new Promise((resolve, reject) => {
    spawn(process.execPath, ['--test', tests], { cwd: copy, stdio: 'ignore' }).on('error', reject).on('close', resolve);
  });
  if (status === 0) {
    wrong += 1;
    say(`GREEN      ${file}: ${now.trim()}`);
  }
}

try {
  await Promise.all(Array.from({ length: TOGETHER }, async () => {
    while (queue.length) await one(queue.shift(), queue.length);
  }));
} finally {
  rmSync(work, { recursive: true, force: true });
}
say(`${total} breakages, ${total - wrong} red.`);
process.exitCode = wrong ? 1 : 0;
