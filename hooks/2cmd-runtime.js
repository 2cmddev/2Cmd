const fs = require('fs');
const path = require('path');
const os = require('os');
const { createHash } = require('crypto');
const { getClaudeDir, getQoderDir, normalizeMode } = require('./2cmd-config');

const STATE_FILE = '.2cmd-active';

// 2cmd: VS Code Copilot never sets COPILOT_PLUGIN_DATA — it only injects
// CLAUDE_PLUGIN_ROOT, pointed at an install path under .vscode/agent-plugins/
// (#528). Without this fallback isCopilot was false, so 2cmd assumed
// native Claude Code and emitted the statusline nudge, which VS Code Copilot
// doesn't read.
function isVsCodeCopilotRoot(pluginRoot) {
  if (!pluginRoot) return false;
  return pluginRoot.split(/[\\/]+/).includes('agent-plugins') &&
    pluginRoot.toLowerCase().includes('.vscode');
}

// Antigravity: set by hooks/2cmd-antigravity.js, which runs these hooks for it and turns their output into injectSteps.
const isAntigravity = process.env.TWOCMD_HOST === 'antigravity';
const isCopilot = !isAntigravity && (Boolean(process.env.COPILOT_PLUGIN_DATA) ||
  isVsCodeCopilotRoot(process.env.CLAUDE_PLUGIN_ROOT));
// Antigravity may also set PLUGIN_DATA, so it is ruled out before Codex.
const isCodex = !isAntigravity && !isCopilot && Boolean(process.env.PLUGIN_DATA);
const isQoder = !isAntigravity && !isCopilot && !isCodex && Boolean(process.env.QODER_SESSION_ID);
// CodeBuddy (#854) loads the Claude-format plugin and sets CLAUDE_PLUGIN_ROOT
// too, but adds CODEBUDDY_PLUGIN_ROOT only for its own plugin hook processes.
const isCodeBuddy = !isAntigravity && !isCopilot && !isCodex && !isQoder && Boolean(process.env.CODEBUDDY_PLUGIN_ROOT);
// ZCode also sets the CLAUDE_* aliases, but ZCODE_PLUGIN_ROOT only for plugin hooks.
// It reads JSON stdout only, so raw Claude-style text would be dropped.
const isZCode = !isAntigravity && !isCopilot && !isCodex && !isQoder && !isCodeBuddy && Boolean(process.env.ZCODE_PLUGIN_ROOT);
// Cursor (#817): CURSOR_VERSION is set only in the environment Cursor builds
// for hook processes (Cursor 3.20.17 assigns it in exactly one place, the hook
// env builder), so it never leaks into a Claude Code session running inside
// Cursor's terminal. Cursor also sets it when it runs a Claude-format plugin's
// hooks next to CLAUDE_PLUGIN_ROOT, and it needs Cursor-shaped JSON either
// way, so this check comes after the hosts with their own data dirs.
const isCursor = !isAntigravity && !isCopilot && !isCodex && !isQoder && !isCodeBuddy && !isZCode && Boolean(process.env.CURSOR_VERSION);

let stateDir = getClaudeDir();
if (isCodex) stateDir = process.env.PLUGIN_DATA;
// COPILOT_PLUGIN_DATA is unset under VS Code Copilot, so fall back to
// getClaudeDir() rather than building a path from undefined.
if (isCopilot) stateDir = process.env.COPILOT_PLUGIN_DATA || getClaudeDir();
if (isQoder) stateDir = getQoderDir();
// The plugin's own data folder keeps WorkBuddy's modes apart from the CodeBuddy CLI's, which shares ~/.codebuddy.
if (isCodeBuddy) stateDir = process.env.CODEBUDDY_CONFIG_DIR || process.env.CODEBUDDY_PLUGIN_DATA || path.join(os.homedir(), '.codebuddy');
if (isCursor) stateDir = path.join(os.homedir(), '.cursor');
if (isZCode) stateDir = process.env.ZCODE_PLUGIN_DATA || path.join(os.homedir(), '.zcode', '2cmd');
// Antigravity's App, CLI and IDE share ~/.gemini; its plugin folder is read-only.
const antigravityData = path.join(os.homedir(), '.gemini', '2cmd');
if (isAntigravity) stateDir = antigravityData;

const statePath = path.join(stateDir, STATE_FILE);

// Claude Code hands every hook its project dir, so the live mode is kept per
// project and concurrent sessions in different repos stop overwriting each other
// (#662, #809). Hosts without it keep the single shared flag.
// 2cmd: sessions in the SAME repo still share one mode, and the statusline
// scripts read the shared flag (last write wins); key by session_id if either matters.
const projectDir = (process.env.CLAUDE_PROJECT_DIR || '').trim();
// Replacing separators with '_' aliases e.g. /work/a/b and /work/a_b (#662).
// Do not read old sanitized keys: they cannot be assigned to one project safely.
const projectStatePath = projectDir
  ? path.join(stateDir, '2cmd-modes',
    createHash('sha256').update(path.normalize(projectDir)).digest('hex'))
  : null;

// Codex gives its hooks no project dir, so its live mode is kept per conversation. The optional desktop panel
// (codex/) reads these files and leaves its choices in `pending` next to them.
const codexData = path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), '2cmd');
// ZCode's optional panel (zcode/) works the same way, from a fixed folder it can find without the plugin's id.
const zcodeData = path.join(os.homedir(), '.zcode', '2cmd');
// WorkBuddy's panel (workbuddy/) too, in the app's own folder (~/.workbuddy-ai/2cmd for WorkBuddy AI), found from its
// config dir or from the plugin data dir inside it (<app>/plugins/data/<plugin>). The CodeBuddy CLI gets the same.
const pluginData = process.env.CODEBUDDY_PLUGIN_DATA || '';
const codebuddyHome = process.env.CODEBUDDY_CONFIG_DIR
  || (path.basename(path.dirname(pluginData)) === 'data' && path.basename(path.resolve(pluginData, '..', '..')) === 'plugins' ? path.resolve(pluginData, '..', '..', '..') : stateDir);
const codebuddyData = path.join(codebuddyHome, '2cmd');
const sessionData = isCodex ? codexData : isZCode ? zcodeData : isAntigravity ? antigravityData : isCodeBuddy ? codebuddyData : null;
let session = null; // { file, mode, transcript, cwd }

function saveSession(mode) {
  if (!session) return;
  session.mode = mode;
  const { file, ...info } = session;
  const temporary = file + '.' + process.pid + '.tmp';
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(temporary, JSON.stringify(info), { mode: 0o600 });
  fs.renameSync(temporary, file); // the panel never reads half a file
}

// Call with the hook's input before reading or changing the mode. Other hosts are unaffected.
function useSession(data) {
  if (!sessionData || !data || typeof data.session_id !== 'string' || !/^[\w-]{1,100}$/.test(data.session_id)) return;
  const file = path.join(sessionData, 'live', data.session_id + '.json');
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch (e) { /* a new conversation */ }
  session = { file, mode: saved.mode, transcript: saved.transcript, cwd: saved.cwd };
  // A subagent shares its parent's session_id but has a record of its own.
  if (data.agent_id) return;
  if (typeof data.cwd === 'string') session.cwd = data.cwd;
  if (typeof data.transcript_path === 'string') session.transcript = data.transcript_path;
  if (saved.mode && (session.transcript !== saved.transcript || session.cwd !== saved.cwd)) {
    try { saveSession(saved.mode); } catch (e) { /* only the panel needs it */ }
  }
}

// The mode saved for this conversation, including 'off'. Null when there is none.
const sessionMode = () => (session && normalizeMode(session.mode)) || null;

// The shared flag is still written, for the statusline and project-less hosts.
function setMode(mode) {
  saveSession(mode);
  for (const file of [projectStatePath, statePath]) {
    if (!file) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, mode);
  }
}

function clearMode() {
  try { saveSession('off'); } catch (e) {}
  for (const file of [projectStatePath, statePath]) {
    if (file) try { fs.unlinkSync(file); } catch (e) {}
  }
}

// Live mode written by activate/mode-tracker. Absent flag = 2cmd off.
function readMode() {
  if (sessionMode()) return sessionMode() === 'off' ? null : sessionMode();
  try {
    return fs.readFileSync(projectStatePath || statePath, 'utf8').trim() || null;
  } catch (e) {
    return null;
  }
}

// Cursor's always-on project rule (.cursor/rules/2cmd.mdc) already puts the
// ruleset in front of every prompt and no hook can switch a rule off, so while
// it is in the workspace the hooks step back instead of injecting a second,
// possibly contradicting, copy (#817). Cursor hands every hook the workspace
// root as CURSOR_PROJECT_DIR; project hooks also run from that directory.
// 2cmd: first workspace root only, a rule in a secondary folder of a
// multi-root workspace goes undetected.
function cursorRulePath() {
  const root = process.env.CURSOR_PROJECT_DIR || process.cwd();
  const rule = path.join(root, '.cursor', 'rules', '2cmd.mdc');
  return fs.existsSync(rule) ? rule : null;
}

function cursorRuleNotice(rule) {
  return 'TWOCMD: the always-on Cursor rule ' + rule + ' is active in this workspace and ' +
    'already carries the 2cmd ruleset, so the 2cmd hooks injected nothing further. ' +
    'Mode switching (/2cmd hindsight|reuse|pushback|scout|hifi|off, "stop 2cmd") is unavailable while ' +
    'that rule exists. When the user tries to switch or turn off 2cmd, tell them to ' +
    'delete that rule so hooks.json can manage the level.';
}

// Synchronous: every hook calls process.exit() right after this, and on macOS a pipe
// write is async, so a pending write died with the process (#1043).
function writeOut(text) {
  fs.writeSync(1, text);
}

function writeHookOutput(event, mode, context = '') {
  if (isCopilot) {
    // Copilot reads additionalContext on SessionStart; ignores output elsewhere.
    writeOut(JSON.stringify(
      event === 'SessionStart' && context ? { additionalContext: context } : {}));
    return;
  }
  if (isCodex) {
    // No systemMessage: Codex maps it to a yellow `warning:` entry (and de-greens the
    // completed-hook bullet), reading as an error every session (#605). The mode still
    // shows via the additionalContext "hook context:" line — active level when on,
    // "TWOCMD MODE OFF" when off (that path passes context too).
    // 2cmd: if openai/codex#16933 lands and hides additionalContext, restore a
    // non-warning mode signal here.
    const output = {};
    if (context) {
      output.hookSpecificOutput = {
        hookEventName: event,
        additionalContext: context,
      };
    }
    writeOut(JSON.stringify(output));
    return;
  }
  if (isQoder || isCodeBuddy || isZCode || isAntigravity) {
    // Qoder: hookSpecificOutput JSON, same shape as Codex minus systemMessage.
    // UserPromptSubmit additionalContext is injected into the Agent's conversation.
    // CodeBuddy would take raw stdout too, but also echoes it into the chat.
    const output = {};
    if (context) {
      output.hookSpecificOutput = {
        hookEventName: event,
        additionalContext: context,
      };
    }
    writeOut(JSON.stringify(output));
    return;
  }
  if (isCursor) {
    // Cursor parses stdout as JSON and treats empty stdout as "nothing to
    // say"; raw text would be logged as a parse error. sessionStart takes
    // additional_context into the conversation's system context;
    // beforeSubmitPrompt needs continue:true and, in Cursor 3.20.17, injects
    // additional_context into that turn (docs/cursor-hooks.md).
    if (!context) return;
    const output = { additional_context: context };
    if (event === 'UserPromptSubmit') output.continue = true;
    writeOut(JSON.stringify(output));
    return;
  }
  // Native Claude: SessionStart accepts raw stdout, but SubagentStart needs the
  // hookSpecificOutput JSON form or the context is dropped.
  if (event === 'SubagentStart') {
    writeOut(JSON.stringify(
      { hookSpecificOutput: { hookEventName: event, additionalContext: context } }));
    return;
  }
  writeOut(context);
}

module.exports = {
  clearMode,
  codexData,
  sessionData,
  cursorRuleNotice,
  cursorRulePath,
  isCodeBuddy,
  isCodex,
  isCopilot,
  isCursor,
  isAntigravity,
  isQoder,
  isZCode,
  readMode,
  sessionMode,
  setMode,
  useSession,
  writeHookOutput,
};
