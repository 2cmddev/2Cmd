#!/usr/bin/env node
// 2cmd — Claude Code SessionStart activation hook (also Codex, Copilot,
// Grok, CodeBuddy and Cursor sessionStart)
//
// Runs on every session start:
//   1. Writes flag file at $CLAUDE_CONFIG_DIR/.2cmd-active (defaults to ~/.claude; statusline reads this)
//   2. Emits 2cmd ruleset as hidden SessionStart context
//   3. Detects missing statusline config and emits setup nudge

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { getConfigDir, getDefaultMode, getClaudeDir, isShellSafe } = require('./2cmd-config');
const { get2CmdInstructions } = require('./2cmd-instructions');
const {
  clearMode,
  cursorRuleNotice,
  cursorRulePath,
  isAntigravity,
  isCodeBuddy,
  isCodex,
  isCopilot,
  isCursor,
  isZCode,
  readMode,
  sessionMode,
  setMode,
  useSession,
  writeHookOutput,
} = require('./2cmd-runtime');

const claudeDir = getClaudeDir();
const settingsPath = path.join(claudeDir, 'settings.json');

function activate(mode) {
  // "off" mode — skip activation entirely, don't write flag or emit rules
  if (mode === 'off') {
    clearMode();
    process.exit(0);
  }

  // Cursor with the always-on rule in the workspace: the rule already carries the
  // ruleset and would contradict any other level, so leave the flag alone and
  // hand the model a one-line notice instead of a second copy (#817).
  if (isCursor) {
    const rule = cursorRulePath();
    if (rule) {
      try {
        writeHookOutput('SessionStart', mode, cursorRuleNotice(rule));
      } catch (e) {
        // Silent fail — stdout closed/EPIPE at hook exit must not surface as a hook failure
      }
      process.exit(0);
    }
  }

  // 1. Write flag file
  try {
    setMode(mode);
  } catch (e) {
    // Silent fail -- flag is best-effort, don't block the hook
  }

  // 2. Emit the 2cmd ruleset, filtered to the active intensity level.
  let output = get2CmdInstructions(mode);

  // 2a. The person's own additions, kept outside the plugin folder so an update never overwrites them.
  // shortcut: 16 KB at most, so a stray big file cannot flood the context.
  try {
    const own = fs.readFileSync(path.join(getConfigDir(), 'rules.md'), 'utf8').slice(0, 16384).trim();
    if (own) output += '\n\n## Your own rules (2cmd/rules.md, next to config.json)\n\n' + own;
  } catch (e) { /* none */ }

  // 2b. Opening snapshot (2cmd-map.js): branch and uncommitted files, check commands, top-level folders
  // and the codebase map, so the opening `git status`, `ls` and searches are not needed. Fail open: the map
  // gets 3 s, well inside the 15 s hook limit, so a stalled map never costs the rules (#1079, #1157).
  // shortcut: a map slower than 3 s is still dropped; a cached per-repo map would lift that if it shows up.
  // hindsight leaves the work alone, and the map tells the AI to reuse code, so it gets no map.
  if (mode !== 'review' && mode !== 'hindsight' && process.env.TWOCMD_MAP !== '0') try {
    const map = execFileSync(process.execPath, [path.join(__dirname, '2cmd-map.js')], {
      encoding: 'utf8', timeout: 3000, maxBuffer: 64 * 1024, stdio: ['ignore', 'pipe', 'ignore'],
    }).trimEnd();
    if (map) output += '\n\n' + map;
  } catch (e) { /* no map */ }

  // 3. Detect missing statusline config — nudge Claude to help set it up
  if (!isCodex && !isCopilot && !isCursor && !isCodeBuddy && !isZCode && !isAntigravity) try {
    const isWindows = process.platform === 'win32';
    let statusCommand = null;
    if (fs.existsSync(settingsPath)) {
      // Strip UTF-8 BOM some editors prepend on Windows (breaks JSON.parse)
      const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
      const settings = JSON.parse(raw);
      if (settings.statusLine) {
        statusCommand = String(settings.statusLine.command || '');
      }
    }

    // A statusLine already set up before #1032 can still run a script from a
    // plugin version that has since been deleted. Only absolute paths are checked,
    // so ~ or $HOME forms are never mistaken for missing files.
    const ref = statusCommand &&
      statusCommand.match(/"([^"]*2cmd-statusline\.(?:sh|ps1))"|(\S*2cmd-statusline\.(?:sh|ps1))/);
    const refPath = ref ? (ref[1] || ref[2]) : null;
    // isShellSafe keeps quotes, newlines and shell metacharacters from
    // settings.json out of the model context.
    // On Windows only drive-letter or UNC paths count: a Git Bash path such as
    // /c/Users/... is absolute to Node but does not resolve, so it would be
    // flagged as broken while it works.
    const checkable = refPath && isShellSafe(refPath) && path.isAbsolute(refPath) &&
      (!isWindows || /^([A-Za-z]:[\\/]|\\\\)/.test(refPath));
    const stalePath = checkable && !fs.existsSync(refPath) ? refPath : null;

    // The plugin root is a versioned cache dir (.../2cmd/4.12.0/) that Claude
    // Code deletes on update, so a statusLine pointing into it goes blank after the
    // next update (#1032). Point it at a copy in the config dir instead. A statusLine
    // that already runs 2cmd keeps its script type, so its copy stays fresh.
    const usePs1 = refPath ? refPath.endsWith('.ps1') : isWindows;
    const scriptName = usePs1 ? '2cmd-statusline.ps1' : '2cmd-statusline.sh';
    const scriptPath = path.join(claudeDir, scriptName);

    // Nudge at most once — the flag file marks that the user has already seen
    // (and implicitly declined) the statusline setup offer. Repeating it every
    // session start turns a helpful hint into a nag. A broken path is nudged once
    // per path: the flag records it.
    const nudgeFlagPath = path.join(claudeDir, '.2cmd-statusline-nudged');
    let nudged = null;
    try { nudged = fs.readFileSync(nudgeFlagPath, 'utf8'); } catch (e) { /* not nudged yet */ }
    const nudge = stalePath ? nudged !== stalePath : statusCommand === null && nudged === null;

    // Refresh the copy every session so script fixes ship with plugin updates.
    // Copy to a new temp file, then rename: the rename replaces a symlink at
    // scriptPath instead of writing through it, and a concurrent session never
    // runs a half-written script.
    if (nudge || fs.existsSync(scriptPath)) {
      const tmpPath = scriptPath + '.' + process.pid + '.tmp';
      try {
        fs.copyFileSync(path.join(__dirname, scriptName), tmpPath, fs.constants.COPYFILE_EXCL);
        fs.chmodSync(tmpPath, 0o644);
        fs.renameSync(tmpPath, scriptPath);
      } finally {
        try { fs.unlinkSync(tmpPath); } catch (e) { /* renamed */ }
      }
    }

    if (nudge) {
      try { fs.writeFileSync(nudgeFlagPath, stalePath || ''); } catch (e) { /* best-effort */ }
      if (stalePath) {
        output += "\n\n" +
          "STATUSLINE BROKEN: The statusLine in " + settingsPath + " runs " + stalePath +
          ", which no longer exists (the 2cmd plugin was updated and its old version removed), " +
          "so the 2cmd badge is blank. Replace that path with " + scriptPath + ", which survives updates, " +
          "quoting it for your shell. Keep the rest of the command. " +
          "Proactively offer to fix this for the user on first interaction.";
      } else if (isShellSafe(scriptPath)) {
        const command = isWindows
          ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`
          : `bash "${scriptPath}"`;
        const statusLineSnippet =
          '"statusLine": { "type": "command", "command": ' + JSON.stringify(command) + ' }';
        output += "\n\n" +
          "STATUSLINE SETUP NEEDED: The 2cmd plugin includes a statusline badge showing active mode " +
          "(e.g. [2CMD], [2CMD:PUSHBACK]). It is not configured yet. " +
          "To enable, add this to " + settingsPath + ": " +
          statusLineSnippet + " " +
          "Proactively offer to set this up for the user on first interaction.";
      } else {
        // 2cmd: config dir path has shell metacharacters; don't embed it in a
        // command snippet; have the agent wire it up by hand instead.
        output += "\n\n" +
          "STATUSLINE SETUP NEEDED: The 2cmd plugin includes a statusline badge showing active mode. " +
          "Its path contains characters unsafe to embed in a shell command, so configure it manually: " +
          "add a statusLine command of type \"command\" that runs " + scriptName +
          " from " + claudeDir + " to " + settingsPath + ", quoting/escaping the path for your shell. " +
          "Proactively offer to set this up for the user on first interaction.";
      }
    }
  } catch (e) {
    // Silent fail — don't block session start over statusline detection
  }

  try {
    writeHookOutput('SessionStart', mode, output);
  } catch (e) {
    // Silent fail — stdout closed/EPIPE at hook exit must not surface as a hook failure
  }
}

// Compaction re-runs SessionStart inside the same conversation, so it keeps the
// live level (or stays off after "stop 2cmd") instead of resetting to the
// default. Claude Code and Codex pass the trigger as `source` on stdin; reading
// it there keeps the hook entry, and the trust Codex gave it, unchanged.
let input = '';
let done = false;

function finish() {
  if (done) return;
  done = true;
  let source = '';
  try {
    // Strip UTF-8 BOM some shells prepend when piping (breaks JSON.parse)
    const data = JSON.parse(input.replace(/^\uFEFF/, ''));
    source = data.source;
    useSession(data);
  } catch (e) {
    // No payload, or an unparseable one: treat it as a fresh session
  }
  // A Codex conversation opened again keeps the mode it was left in. Other hosts have no saved mode here.
  if (source === 'resume' && sessionMode()) return activate(sessionMode());
  activate(source === 'compact' ? (readMode() || 'off') : getDefaultMode());
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
// Never hang the session start (#443, #790): like the mode tracker, recover on a
// stdin error or after a short ref'd fallback, and start at the default level.
process.stdin.on('end', () => { finish(); process.exit(0); });
process.stdin.on('error', () => { finish(); process.exit(0); });
setTimeout(() => { finish(); process.exit(0); }, 1000);
