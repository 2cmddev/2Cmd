import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  filterSkillBodyForMode,
  parse2CmdCommand,
  readDefaultMode,
  readQuietStartup,
  resolveSessionMode,
  writeDefaultMode,
} from "../index.js";

test("parse2CmdCommand falls back to reuse when invoked bare and default is off", () => {
  assert.deepEqual(parse2CmdCommand("", "off"), { type: "set-mode", mode: "reuse" });
  // #639: when 2cmd is already on, a bare command reports instead of resetting the level.
  assert.deepEqual(parse2CmdCommand("", "reuse", "pushback"), { type: "status" });
  assert.deepEqual(parse2CmdCommand("", "reuse", "off"), { type: "set-mode", mode: "reuse" });
});

test("parse2CmdCommand parses modes, status, and default subcommand", () => {
  assert.deepEqual(parse2CmdCommand("pushback", "reuse"), { type: "set-mode", mode: "pushback" });
  assert.deepEqual(parse2CmdCommand("scout", "reuse"), { type: "set-mode", mode: "scout" });
  assert.deepEqual(parse2CmdCommand("status", "reuse"), { type: "status" });
  assert.deepEqual(parse2CmdCommand("default hindsight", "reuse"), { type: "set-default", mode: "hindsight" });
});

test("parse2CmdCommand rejects review as a default (session-only mode, #377)", () => {
  assert.deepEqual(parse2CmdCommand("default review", "reuse"), { type: "invalid", reason: "invalid-default-mode" });
});

test("resolveSessionMode still honors review as a session mode (not a default)", () => {
  const entries = [{ type: "custom", customType: "2cmd-mode", data: { mode: "review" } }];
  assert.equal(resolveSessionMode(entries, "reuse"), "review");
});

test("resolveSessionMode prefers latest persisted session mode", () => {
  const entries = [
    { type: "custom", customType: "2cmd-mode", data: { mode: "hindsight" } },
    { type: "custom", customType: "2cmd-mode", data: { mode: "pushback" } },
  ];

  assert.equal(resolveSessionMode(entries, "reuse"), "pushback");
});

test("resolveSessionMode returns fallback when entries is not an array", () => {
  assert.equal(resolveSessionMode(null, "pushback"), "pushback");
  assert.equal(resolveSessionMode(undefined, "hindsight"), "hindsight");
  assert.equal(resolveSessionMode({}, "reuse"), "reuse");
  assert.equal(resolveSessionMode("not an array"), "reuse"); // DEFAULT_MODE fallback
});

test("readDefaultMode and writeDefaultMode use XDG config path", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "2cmd-config-"));
  const previousXdg = process.env.XDG_CONFIG_HOME;
  const previousDefault = process.env.TWOCMD_DEFAULT_MODE;
  const configPath = join(tempDir, "2cmd", "config.json");
  process.env.XDG_CONFIG_HOME = tempDir;
  delete process.env.TWOCMD_DEFAULT_MODE;

  try {
    assert.equal(readDefaultMode(), "reuse");
    assert.equal(writeDefaultMode("pushback"), "pushback");
    assert.equal(readDefaultMode(), "pushback");
    assert.ok(existsSync(configPath));
    assert.deepEqual(JSON.parse(readFileSync(configPath, "utf8")), { defaultMode: "pushback" });
  } finally {
    if (previousXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = previousXdg;
    if (previousDefault === undefined) delete process.env.TWOCMD_DEFAULT_MODE;
    else process.env.TWOCMD_DEFAULT_MODE = previousDefault;
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("readDefaultMode trims and normalizes whitespace in env and config values", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "2cmd-default-normalize-"));
  const previousXdg = process.env.XDG_CONFIG_HOME;
  const previousDefault = process.env.TWOCMD_DEFAULT_MODE;
  const configDir = join(tempDir, "2cmd");
  const configPath = join(configDir, "config.json");
  mkdirSync(configDir, { recursive: true });
  process.env.XDG_CONFIG_HOME = tempDir;
  process.env.TWOCMD_DEFAULT_MODE = "  REUSE  ";
  writeFileSync(configPath, JSON.stringify({ defaultMode: "\tpushback\n" }), "utf8");

  try {
    assert.equal(readDefaultMode(), "reuse");
    process.env.TWOCMD_DEFAULT_MODE = "\n hindsight \r\n";
    assert.equal(readDefaultMode(), "hindsight");
    delete process.env.TWOCMD_DEFAULT_MODE;
    assert.equal(readDefaultMode(), "pushback");
  } finally {
    if (previousXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = previousXdg;
    if (previousDefault === undefined) delete process.env.TWOCMD_DEFAULT_MODE;
    else process.env.TWOCMD_DEFAULT_MODE = previousDefault;
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("readQuietStartup resolves env var, config file, and default in that order", () => {
  const tempDir = mkdtempSync(join(tmpdir(), "2cmd-quiet-"));
  const previousXdg = process.env.XDG_CONFIG_HOME;
  const previousEnv = process.env.TWOCMD_QUIET_STARTUP;
  const configDir = join(tempDir, "2cmd");
  const configPath = join(configDir, "config.json");
  process.env.XDG_CONFIG_HOME = tempDir;
  delete process.env.TWOCMD_QUIET_STARTUP;

  try {
    // No env, no config -> default false (toast still shows)
    assert.equal(readQuietStartup(), false);

    // Config file true -> respected
    mkdirSync(configDir, { recursive: true });
    writeFileSync(configPath, JSON.stringify({ quietStartup: true }), "utf8");
    assert.equal(readQuietStartup(), true);

    // Env var overrides config
    process.env.TWOCMD_QUIET_STARTUP = "false";
    assert.equal(readQuietStartup(), false);
    process.env.TWOCMD_QUIET_STARTUP = "1";
    assert.equal(readQuietStartup(), true);
  } finally {
    if (previousXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = previousXdg;
    if (previousEnv === undefined) delete process.env.TWOCMD_QUIET_STARTUP;
    else process.env.TWOCMD_QUIET_STARTUP = previousEnv;
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("filterSkillBodyForMode keeps only requested intensity examples and rows", () => {
  // Examples are quoted in the real SKILL.md (`- hindsight: "..."`) — match that
  // shape here too; see the next test for why the quote is load-bearing.
  const body = `---\nname: 2cmd\n---\n| **hindsight** | keep hindsight |\n| **reuse** | keep reuse |\n| **pushback** | keep pushback |\n- hindsight: "Hindsight example"\n- reuse: "Full example"\n- pushback: "Pushback example"\nOther line`;

  const filtered = filterSkillBodyForMode(body, "pushback");

  assert.ok(!filtered.includes("keep hindsight"));
  assert.ok(!filtered.includes("keep reuse"));
  assert.ok(filtered.includes("keep pushback"));
  assert.ok(!filtered.includes("Hindsight example"));
  assert.ok(filtered.includes("Pushback example"));
  assert.ok(filtered.includes("Other line"));
});

test("filterSkillBodyForMode does not drop a rule bullet whose label matches a mode name", () => {
  // A rule bullet like "- Reuse: ..." has the same "label: text" shape as a
  // worked example, but isn't one — it must survive in every mode. Only the
  // quoted, `- hindsight: "..."`-style bullets are real per-mode examples.
  const body = `- Reuse: do not confuse this rule label with the mode name.\n- Hindsight: same risk, this is a real rule bullet.\n- hindsight: "real worked example"\n- pushback: "real worked example"`;

  const filtered = filterSkillBodyForMode(body, "pushback");

  assert.ok(filtered.includes("Reuse: do not confuse"), "an unquoted rule bullet must not be treated as a mode example");
  assert.ok(filtered.includes("Hindsight: same risk"), "an unquoted rule bullet must not be treated as a mode example");
  assert.ok(!filtered.includes("- hindsight:"), "the real quoted hindsight example must still be filtered out in pushback mode");
  assert.ok(filtered.includes('pushback: "real worked example"'));
});

test("filterSkillBodyForMode keeps rule bullets that contain a colon", () => {
  // Regression: rule bullets outside the Intensity section (e.g. the
  // "No unrequested abstractions:" rule or the `shortcut:` comment convention)
  // contain a colon and must not be mistaken for mode-example lines.
  const skillPath = new URL("../../skills/2cmd/SKILL.md", import.meta.url);
  const body = readFileSync(skillPath, "utf8");

  const filtered = filterSkillBodyForMode(body, "reuse");

  assert.ok(filtered.includes("Lazy code without its check is unfinished: new non-trivial logic"));
  assert.ok(filtered.includes("Never cut: validation at trust boundaries"));
  assert.ok(filtered.includes("code comment in this form: `shortcut: <the limit>, <when to upgrade>`"));
  // The level rows are still filtered down to the active mode.
  assert.ok(filtered.includes("| **reuse** |"));
  assert.ok(!filtered.includes("| **hindsight** |"));
});
