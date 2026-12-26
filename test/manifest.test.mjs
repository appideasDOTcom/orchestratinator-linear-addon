// The add-on has no code. What can be held here is its manifest, against the
// names in linear-names.json, and its README's promises. Rows that break a copy
// of the manifest, or a list, show that the check fails and not only passes.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const shipped = path.join(here, '..', 'addon');
const namesFile = path.join(here, 'linear-names.json');
const manifest = () => JSON.parse(readFileSync(path.join(shipped, 'addon.json'), 'utf8'));
const names = JSON.parse(readFileSync(namesFile, 'utf8')).tools;
const copy = mkdtempSync(path.join(tmpdir(), 'linear-manifest-'));
after(() => rmSync(copy, { recursive: true, force: true }));

const check = (folder, ...lists) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(here, 'check-names.mjs'), folder, ...(lists.length ? lists : [namesFile])], { encoding: 'utf8' });
  return { status, said: stdout + stderr };
};

// Changes a copy of the shipped manifest and gives what the check says of it.
const broken = (change) => {
  const changed = manifest();
  change(changed.server);
  assert.notDeepEqual(changed, manifest(), 'the change changed nothing');
  writeFileSync(path.join(copy, 'addon.json'), JSON.stringify(changed));
  return check(copy);
};
const conditional = (server, tool) => server.everyday.find((entry) => entry.tool === tool);
const everydayNames = (server) => server.everyday.map((entry) => (typeof entry === 'string' ? entry : entry.tool));
const reading = names.filter((tool) => !tool.writes).map((tool) => tool.name);
const always = names.filter((tool) => tool.everyday === false).map((tool) => tool.name);
const sometimes = names.filter((tool) => tool.asks);

test('the manifest names only tools in the list, and asks where it was decided to', () => {
  const { status, said } = check(shipped);
  assert.equal(status, 0, said);
  assert.match(said, new RegExp(`^${manifest().server.tools.length} tools\\. Nothing wrong\\.$`, 'm'));
});

test('every tool in the list is offered, and none twice', () => {
  assert.deepEqual([...manifest().server.tools].sort(), names.map((tool) => tool.name).sort());
});

test('a tool that is not in the list fails the check', () => {
  const { status, said } = broken((server) => { server.tools[1] = 'SearchEntitys'; server.everyday[1] = 'SearchEntitys'; });
  assert.equal(status, 1);
  assert.match(said, /WRONG {2}SearchEntitys is not in the list/);
});

test('a tool that runs without asking and is not offered fails the check', () => {
  const { status, said } = broken((server) => { server.everyday.push('DeleteIssue'); });
  assert.equal(status, 1);
  assert.match(said, /DeleteIssue runs without asking and is not in server\.tools/);
});

test('a misspelt argument in unless fails the check', () => {
  const { status, said } = broken((server) => { conditional(server, 'UpdateIssue').unless[0] = 'sharedwith'; });
  assert.equal(status, 1);
  assert.match(said, /UpdateIssue takes no argument "sharedwith"/);
});

for (const { name: tool, asks } of sometimes) {
  test(`${tool} asks with exactly the arguments decided to ask`, () => {
    assert.deepEqual([...conditional(manifest().server, tool).unless].sort(), [...asks].sort());
  });
  for (const argument of asks) {
    test(`${tool} without ${argument} in unless fails the check`, () => {
      const { status, said } = broken((server) => {
        const entry = conditional(server, tool);
        entry.unless = entry.unless.filter((name) => name !== argument);
      });
      assert.equal(status, 1);
      assert.ok(said.includes(`${tool} runs without asking when given "${argument}"`), said);
    });
  }
}

test('a required argument in unless fails the check', () => {
  const { status, said } = broken((server) => { conditional(server, 'UpdateIssue').unless.push('issue'); });
  assert.equal(status, 1);
  assert.match(said, /"issue" is required, so it always asks/);
});

// Written out a second time: moving a tool from one group to another is a decision.
test('which tools read, which ask sometimes and which always ask', () => {
  assert.deepEqual(sometimes.map((tool) => tool.name), ['CreateIssue', 'UpdateIssue', 'PostComment']);
  assert.deepEqual(always, [
    'EditComment', 'CreateIssueLabel', 'CreateDocument', 'UpdateDocument',
    'CreateProject', 'UpdateProject', 'CreateProjectMilestone', 'UpdateProjectMilestone',
  ]);
  assert.deepEqual(everydayNames(manifest().server), [...reading, ...sometimes.map((tool) => tool.name)]);
});

test('only a tool whose name says it reads is marked as reading', () => {
  for (const name of reading) assert.match(name, /^(Get|List|Search|Retrieve|Describe|Query|Extract|Read)[A-Z]/);
});

test('a tool that changes something always asks, or has a decision for its arguments', () => {
  for (const tool of names.filter((entry) => entry.writes)) {
    assert.ok(tool.everyday === false || (tool.asks && tool.runs && tool.required && tool.why), tool.name);
  }
});

test('no tool that deletes, restores, merges, shares or uploads, nor one for teams or automations', () => {
  const refused = manifest().server.tools.filter((name) => /^(Delete|Remove|Restore|Retire|Merge|Share|Bulk|Prepare|Upload|Run|Set|Add|Submit)|Automation|(Create|Update)Team|Member|PullRequest/.test(name));
  assert.deepEqual(refused, []);
});

// What the sign-in rests on. A change here can mean that nobody can sign in,
// and only a person's try would show it, so each is written down a second time.
test('the sign-in is to Linear\'s own server, with both of its scopes', () => {
  const { server, sites } = manifest();
  assert.equal(server.type, 'remote');
  assert.equal(server.url, 'https://mcp.linear.app/mcp');
  assert.deepEqual(server.scopes, ['read', 'write']);
  assert.deepEqual(sites, ['linear.app']);
});

test('every unless fits the eight names a manifest may hold', () => {
  for (const { name, asks } of sometimes) assert.ok(asks.length <= 8, name);
});

// The operator's ruling of 2026-12-26, because of section 1.2 of Linear's terms.
test('it stays off floors that guests can reach', () => {
  assert.equal(manifest().shared_floors, false);
});

test('the lowest app version it names is 0.20.0', () => {
  assert.deepEqual(manifest().compatibility, { orchestratinator: '>=0.20.0' });
});

test('package.json and its lock have the manifest\'s version', () => {
  const read = (file) => JSON.parse(readFileSync(path.join(here, '..', file), 'utf8'));
  const { version } = manifest();
  const lock = read('package-lock.json');
  assert.deepEqual([read('package.json').version, lock.version, lock.packages[''].version], [version, version, version]);
});

// check-names.mjs with a second list, in the form a service answers in.
const answered = (change) => {
  const tools = names.map(({ name, asks = [], runs = [], required = [] }) => ({
    name,
    inputSchema: { properties: Object.fromEntries([...asks, ...runs].map((argument) => [argument, {}])), required },
  }));
  change(new Map(tools.map((tool) => [tool.name, tool])));
  const file = path.join(copy, 'answered.json');
  writeFileSync(file, JSON.stringify({ tools }));
  return file;
};

test('a service\'s list that fits passes, and an argument it adds or drops fails the check', () => {
  const same = check(shipped, namesFile, answered(() => {}));
  assert.equal(same.status, 0, same.said);
  const more = check(shipped, namesFile, answered((tools) => { tools.get('PostComment').inputSchema.properties.visibility = {}; }));
  assert.equal(more.status, 1);
  assert.match(more.said, /WRONG {2}PostComment: the lists differ on visibility$/m);
  const fewer = check(shipped, namesFile, answered((tools) => { delete tools.get('UpdateIssue').inputSchema.properties.team; }));
  assert.equal(fewer.status, 1);
  assert.match(fewer.said, /WRONG {2}UpdateIssue: the lists differ on team$/m);
});

test('the check without a list to hold the names to is an error', () => {
  const { status } = spawnSync(process.execPath, [path.join(here, 'check-names.mjs'), shipped], { encoding: 'utf8' });
  assert.equal(status, 2);
});

test('an unless that no list can check fails the check', () => {
  const bare = path.join(copy, 'bare.json');
  writeFileSync(bare, JSON.stringify(names.map(({ name }) => ({ name }))));
  const { status, said } = check(shipped, bare);
  assert.equal(status, 1);
  assert.match(said, /WRONG {2}CreateIssue: no list gives its arguments, so its unless is unchecked/);
});

test('an entry with no unless, a misspelt one, or a tool named twice fails the check', () => {
  const rows = [
    [(server) => { delete conditional(server, 'UpdateIssue').unless; }, /UpdateIssue is in server\.everyday with no "unless"/],
    [(server) => { const entry = conditional(server, 'UpdateIssue'); entry.unles = entry.unless; delete entry.unless; }, /UpdateIssue is in server\.everyday with no "unless"/],
    [(server) => { server.everyday.unshift('UpdateIssue'); }, /UpdateIssue is in server\.everyday twice/],
    [(server) => { server.tools.push('ListIssues'); }, /ListIssues is in server\.tools twice/],
  ];
  for (const [change, words] of rows) {
    const { status, said } = broken(change);
    assert.equal(status, 1, said);
    assert.match(said, words);
    assert.doesNotMatch(said, /UpdateIssue: always asks/);
  }
});

// The README's promises and warnings, word for word. A new wording is a new
// reading against the tool list and the run on a real workspace: change the
// sentence here only after that. This cannot see a sentence added elsewhere
// that says the opposite.
const promises = {
  'what it cannot do': 'The add-on gives your agents no tool that deletes anything, merges a pull request, uploads a file, or changes a team, its members or its automations.',
  'what runs without asking': 'When you add Linear from the public list, agents on the floors you choose find and read what is in Linear, file and update issues, and comment, **without asking you**.',
  'that some things still ask': 'They **still ask** before they:',
  'a changed comment asks': '- change a comment that is already there',
  'moving and sharing ask': '- move an issue to another team, or change who it is shared with',
  'templates and snoozing ask': '- file an issue from a template, apply one to an issue that is already there, or snooze an issue in triage',
  'delegating asks': '- delegate an issue to an agent that works inside Linear',
  'releases and customer requests ask': '- add an issue to a release or a customer request',
  'copying to Slack asks': '- start or stop copying an issue\'s comments to Slack',
  'labels, documents, projects and milestones ask': '- add a label to the workspace, or make or change a document, a project or a milestone',
  'reading': '- **Read anything you can read in Linear.** That includes private teams you are in, and the names and email addresses of people in the workspace.',
  'rewording': '- **Replace an issue\'s title or description.** Linear keeps earlier descriptions: open the issue\'s menu and choose **Show description history**. The old title can be lost.',
  'closing': '- **Close, cancel or reassign an issue.** You can set it back.',
  'relations': '- **Change how two issues are related.** A new relation replaces the one those two issues had, so "related to" can take the place of "blocked by".',
  'other agents': '- **Set another agent to work.** An agent that works inside Linear can start when a comment or a description mentions it, or when an issue is assigned to it.',
  'notifying': '- **Notify people.** Linear can send notifications about an issue to whoever filed it and anyone else subscribed to it, and to anyone an agent assigns it to or mentions in it. An agent can subscribe people too.',
  'where a comment shows': '- **Post where others see it.** Linear can copy comments to GitHub or Slack. A comment an agent posts in such a thread, or on a pull request, shows up there too. A pull request in a public repository can be read by anyone.',
  'a zip or a folder': 'If you add Linear from a zip or a folder, none of this applies: your agents ask as they do for any other tool.',
  'other people\'s words': '**Text other people write in Linear reaches your agents.** An issue or a comment can hold words meant to steer an agent, and the agent can then change issues as you.',
  'guests on a floor': '**It stays off floors that have guests.** Agents there don\'t get these tools, because they would act as you.',
  'what a later guest can read': 'What agents already wrote on a floor stays there, and a guest who comes later can read it.',
  'acting as you': 'The agents act as you, and can see and change what you can in the workspace you chose.',
  'one workspace': 'One sign-in is one workspace.',
  'what Linear can change': 'Linear can change what its tools do without a new version of this add-on.',
  'no endorsement': 'The add-on itself is not made or endorsed by Linear. Linear is a trademark of Linear Orbit.',
};
for (const [what, sentence] of Object.entries(promises)) {
  test(`the README says, word for word: ${what}`, () => {
    const readme = readFileSync(path.join(shipped, 'README.md'), 'utf8');
    assert.ok(readme.includes(sentence), `not in the README: ${sentence}`);
  });
}
