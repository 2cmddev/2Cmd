import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import twoCmdExtension from "../index.js";
import { MODE_NAMES, modeNames } from "../names.js";

const packs = new URL("../../hooks/band/i18n/", import.meta.url);

test("Pi mode names match the panel's 11 language packs", () => {
  const languages = readdirSync(packs).filter((f) => f !== "index.ts").map((f) => f.replace(/\.ts$/, ""));
  assert.equal(languages.length, 11);
  assert.deepEqual(Object.keys(MODE_NAMES).sort(), languages.sort());
  for (const language of languages) {
    const pack = readFileSync(new URL(`${language}.ts`, packs), "utf8");
    for (const [mode, key] of [["off", "modeOff"], ["hindsight", "hindsight"], ["reuse", "reuse"], ["pushback", "pushback"], ["scout", "scout"]]) {
      assert.equal(MODE_NAMES[language][mode], JSON.parse(pack.match(new RegExp(`^  ${key}: (".*"),$`, "m"))[1]));
    }
  }
  for (const language of [undefined, "", "xx", "toString", 3]) assert.equal(modeNames(language), MODE_NAMES.en);
});

test("Pi shows mode names in the language from the environment or config file", async () => {
  const dir = mkdtempSync(join(tmpdir(), "2cmd-names-"));
  const saved = {};
  for (const key of ["XDG_CONFIG_HOME", "TWOCMD_LANGUAGE", "TWOCMD_DEFAULT_MODE", "TWOCMD_HIDE_STATUS", "TWOCMD_QUIET_STARTUP"]) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
  try {
    process.env.XDG_CONFIG_HOME = dir;
    mkdirSync(join(dir, "2cmd"));
    writeFileSync(join(dir, "2cmd", "config.json"), JSON.stringify({ language: "ja" }));
    const run = async () => {
      const events = {};
      let command;
      const status = [];
      const notes = [];
      twoCmdExtension({
        on: (name, handler) => { events[name] = handler; },
        registerCommand: (name, options) => { if (name === "2cmd") command = options; },
        appendEntry() {},
        sendUserMessage() { assert.fail("switching modes must not send a message"); },
      });
      const ctx = {
        sessionManager: { getBranch: () => [] },
        ui: { notify: (text) => notes.push(text), setStatus: (_key, text) => status.push(text), theme: { fg: (_color, text) => text } },
      };
      await events.session_start({}, ctx);
      await command.handler("pushback", ctx);
      return { status: status.at(-1), notes };
    };
    const ja = await run();
    assert.match(ja.status, /ツッコミ$/);
    assert.deepEqual(ja.notes, ["2Cmd: 再利用優先", "2Cmd: ツッコミ"]);
    process.env.TWOCMD_LANGUAGE = "zh-Hans";
    assert.match((await run()).status, /唱反调$/);
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    rmSync(dir, { recursive: true, force: true });
  }
});
