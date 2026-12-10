import type { PluginComposer } from "@getpaseo/plugin/client";

/** 2Cmd's texts for one language, from codex/answer.mjs `start`. */
export type Texts = Record<string, string>;

/** One agent's panel, from codex/answer.mjs `state`. */
export interface PanelState {
  mode: string | null; // null: 2Cmd has not run with this agent yet
  pending: string | null;
  resume: string;
  model: string | null;
  cells: [string, string, string][];
  buttons: { kind: string; label?: string; text?: string }[];
}

export const MODES = ["hindsight", "reuse", "pushback", "scout", "hifi"] as const;

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

/**
 * Puts a button's text in the box without sending it. Another 2Cmd command at the start is replaced, so pressing
 * Fix then Push leaves one command; the longest match wins, so "review fix" is not read as "review".
 */
export function put(composer: PluginComposer, text: string, commands: string[]) {
  if (!"/$".includes(text[0] ?? "")) return composer.insertText(text);
  const prompt = composer.prompt;
  const old = [...commands]
    .sort((a, b) => b.length - a.length)
    .find((command) => prompt.startsWith(command) && !/^\S/.test(prompt.slice(command.length)));
  composer.setPrompt(old ? text + prompt.slice(old.length) : `${text} ${prompt}`);
}
