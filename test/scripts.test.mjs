// make-submission.sh, run as a person runs it: first up to the point where it
// needs the add-ons list, then in a copy, with a stand-in for the list and for git.
// Packing with the list's real tools is seen when a submission is made.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'make-submission.sh');
const run = (...args) => {
  const { status, stdout, stderr } = spawnSync('sh', [script, ...args], { encoding: 'utf8' });
  return { status, said: stdout + stderr };
};

for (const number of ['five', '5a', '0', '08', '-1', '']) {
  test(`make-submission refuses "${number}" as a number before it does anything`, () => {
    // The folder does not exist, so a number that got past the check says so.
    const { status, said } = run(number, '/no-such-folder');
    assert.equal(status, 2, said);
    assert.match(said, /Give the submission number/);
  });
}

test('make-submission takes a number, and then looks for the list', () => {
  const { status, said } = run('10', '/no-such-folder');
  assert.equal(status, 2, said);
  assert.match(said, /No add-ons repository at \/no-such-folder/);
});

// Two lists whose tools differ: the files of the checkout, and what is on its
// origin/main. The stand-in for git answers for origin/main only, or not at all.
const work = mkdtempSync(path.join(tmpdir(), 'linear-submission-'));
after(() => rmSync(work, { recursive: true, force: true }));

function pack(name, { isCheckout, gitKnowsMain }) {
  const at = path.join(work, name);
  const root = path.join(at, 'repo');
  for (const part of ['addon', 'scripts']) cpSync(path.join(path.dirname(script), '..', part), path.join(root, part), { recursive: true });
  const { id, version } = JSON.parse(readFileSync(path.join(root, 'addon', 'addon.json'), 'utf8'));
  for (const from of ['checkout', 'main']) {
    const tools = path.join(at, from, 'tools');
    mkdirSync(tools, { recursive: true });
    writeFileSync(path.join(tools, 'validate.mjs'), `console.log('validated by ${from}');`);
    writeFileSync(path.join(tools, 'check.mjs'), '');
    writeFileSync(path.join(tools, 'pack.mjs'), `import { mkdirSync, writeFileSync } from 'node:fs';
mkdirSync('add-ons/${id}', { recursive: true });
writeFileSync('index.json', '{}');
writeFileSync('add-ons/${id}/${id}-${version}.tgz', '${from}');
console.log('${id}-${version}.tgz, 1 bytes, sha256 0');`);
  }
  if (isCheckout) mkdirSync(path.join(at, 'checkout', '.git'));
  const bin = path.join(at, 'bin');
  mkdirSync(bin);
  writeFileSync(path.join(bin, 'git'), `#!/bin/sh
${gitKnowsMain ? '' : 'exit 128'}
case "$*" in
  *"rev-parse"*"origin/main"*) echo abc1234 ;;
  *"archive origin/main") tar c -C '${path.join(at, 'main')}' . ;;
  *) exit 128 ;;
esac
`);
  chmodSync(path.join(bin, 'git'), 0o755);
  const { status, stdout, stderr } = spawnSync('sh', [path.join(root, 'scripts', 'make-submission.sh'), '1', path.join(at, 'checkout')], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}` },
  });
  return { status, said: stdout + stderr };
}

test('make-submission packs with the tools on the list\'s origin/main, not those checked out', () => {
  const { status, said } = pack('checkout', { isCheckout: true, gitKnowsMain: true });
  assert.equal(status, 0, said);
  assert.match(said, /The list's tools: origin\/main, abc1234/);
  assert.match(said, /validated by main/);
  assert.doesNotMatch(said, /validated by checkout/);
});

// In a plain folder inside another repository, git answers for that repository.
for (const [name, is] of [['no-main', { isCheckout: true, gitKnowsMain: false }], ['plain-folder', { isCheckout: false, gitKnowsMain: true }]]) {
  test(`make-submission takes the files as they are: ${name}`, () => {
    const { status, said } = pack(name, is);
    assert.equal(status, 0, said);
    assert.match(said, /The list's tools: the files in /);
    assert.match(said, /validated by checkout/);
  });
}
