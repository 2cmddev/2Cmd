// Daemon code only: the client typechecks without Node.
/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

type Answer = (request: unknown) => Promise<unknown>;

// Paseo's compiler only takes files inside the plugin, and the running plugin is not told where it lives, so the
// shared 2Cmd modules are loaded at run time from the folder Paseo installed it from.
// shortcut: a directory install only; a Git or npm install needs these modules bundled into the plugin first.
function pluginFolder(): string | undefined {
  const home = process.env.PASEO_HOME || join(homedir(), ".paseo");
  try {
    const config = JSON.parse(readFileSync(join(home, "config.json"), "utf8"));
    for (const entry of Object.values(config?.plugins ?? {}) as { path?: unknown }[]) {
      if (typeof entry?.path !== "string") continue;
      const manifest = join(entry.path, "paseo-plugin.json");
      if (existsSync(manifest) && JSON.parse(readFileSync(manifest, "utf8")).id === "twocmd") return entry.path;
    }
  } catch {}
  return undefined;
}

let loaded: Promise<Answer> | undefined;
export function answer(request: unknown): Promise<unknown> {
  loaded ??= (async () => {
    const folder = pluginFolder();
    if (!folder) throw new Error("2Cmd's files were not found");
    const url = pathToFileURL(join(folder, "server", "data.mjs")).href;
    const module: { answer: Answer } = await import(/* @vite-ignore */ url);
    return module.answer;
  })();
  loaded.catch(() => { loaded = undefined; });
  return loaded.then((run) => run(request));
}
