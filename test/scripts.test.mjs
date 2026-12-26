// make-submission.sh, run as a person runs it, up to the point where it would
// need the add-ons list. Packing itself is seen when a submission is made.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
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
