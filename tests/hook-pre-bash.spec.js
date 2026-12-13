const { test, expect } = require('@playwright/test');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const hook = path.join(__dirname, '..', '.claude', 'hooks', 'pre-bash.sh');
const pregunta = (command) => {
  const r = spawnSync(hook, { input: JSON.stringify({ tool_input: { command } }), encoding: 'utf8' });
  expect(r.status, r.stderr).toBe(0);
  if (!r.stdout.trim()) return false;
  return JSON.parse(r.stdout).hookSpecificOutput.permissionDecision === 'ask';
};

const DEBE_SALTAR = [
  'git push origin main',
  'git push',
  'git status && git push',
  'git add . || git push origin main',
  'git log; git push',
  'git status | git push',
  'echo hola && git push',
  'FOO=1 git push',
  'git -C /tmp/x push origin main',
  'git status\ngit push',
  'echo "ok" && git push',
];
const NO_DEBE_SALTAR = [
  'git status',
  'echo git push',
  'echo "git push"',
  'git commit -m "no git push"',
  "git commit -m 'a && git push'",
  'echo "x; git push"',
  'git status && echo "git push"',
  'git pull',
  'git pushd',
];

for (const c of DEBE_SALTAR) test(`salta: ${JSON.stringify(c)}`, () => expect(pregunta(c)).toBe(true));
for (const c of NO_DEBE_SALTAR) test(`no salta: ${JSON.stringify(c)}`, () => expect(pregunta(c)).toBe(false));
