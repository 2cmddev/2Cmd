#!/usr/bin/env node
// Generate the skills-only plugin for the Claude plugin directory (directory/2cmd/).
// The directory takes command hooks, mods and scripts only from Verified
// organizations, so this folder holds just the manifest, README, LICENSE and the
// canonical skills/ copied verbatim. The directory submission points at it.
// shortcut: no panel and no remembered mode; swap in the full plugin once Verified.
//
// Run:  node scripts/build-directory-plugin.js
// tests/directory-plugin.test.js fails if the committed copy is stale.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'directory', '2cmd');

function files() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const main = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  const manifest = {
    name: main.name,
    displayName: main.displayName,
    version: pkg.version,
    description: 'Your AI coding agent takes fewer detours and stops reinventing the wheel: faster, more correct and safer. Four modes, a change review and a repo audit.',
    author: main.author,
    homepage: 'https://2cmd.dev',
    repository: 'https://github.com/2cmddev/2Cmd',
    license: 'MIT',
  };
  // Agent Plugins 1.0.0 manifest: awesome-copilot's intake checks plugin.json at the
  // plugin root and refuses fields outside that schema (skills/ is found by convention).
  const agentPlugin = {
    $schema: 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json',
    ...manifest,
    keywords: ['code-review', 'yagni', 'minimalism', 'productivity'],
  };
  delete agentPlugin.displayName;
  const out = {
    '.claude-plugin/plugin.json': JSON.stringify(manifest, null, 2) + '\n',
    'plugin.json': JSON.stringify(agentPlugin, null, 2) + '\n',
    'LICENSE': fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8'),
    'README.md': README,
    // Listing icon: the directory takes it only on the first save or submission.
    '.claude-plugin/icon.png': fs.readFileSync(path.join(ROOT, 'assets', 'logo.png')),
  };
  for (const name of fs.readdirSync(path.join(ROOT, 'skills')).sort()) {
    const skill = path.join(ROOT, 'skills', name, 'SKILL.md');
    if (fs.existsSync(skill)) out[`skills/${name}/SKILL.md`] = fs.readFileSync(skill, 'utf8');
  }
  return out;
}

const README = `# 2Cmd

Your AI coding agent takes fewer detours and stops reinventing the wheel: faster, more correct and safer. It reuses what your project already has and keeps each change to the smallest one that fully solves the task.

This is the skills-only edition for the Claude plugin directory. It has the same rules and commands as the full plugin:

- \`/2cmd\` turns the rules on, with five modes: \`reuse\` (default), \`pushback\`, \`scout\`, \`hifi\` and \`hindsight\`.
- \`/2cmd-review\` reviews a change, \`/2cmd-audit\` audits the whole repository.
- \`/2cmd-debt\` lists deferred shortcuts, \`/2cmd-gain\` shows measured savings, \`/2cmd-help\` is a quick reference.

It has no hooks and runs no programs: everything here is Markdown instructions for Claude. Without hooks, a mode lasts for the conversation where you set it and is not remembered for the next one.

The full plugin adds a panel above the prompt (modes, live cost and tokens, review buttons, a task board) and remembers your mode. Install it from the repository: https://github.com/2cmddev/2Cmd#install

Website: https://2cmd.dev · Contact: hello@2cmd.dev
`;

module.exports = { OUT, files };

if (require.main === module) {
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const [rel, text] of Object.entries(files())) {
    const p = path.join(OUT, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
    console.log('wrote', path.relative(ROOT, p).replace(/\\/g, '/'));
  }
}
