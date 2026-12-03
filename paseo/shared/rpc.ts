import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

/** One request to 2Cmd's answers (codex/answer.mjs): start, state, mode, copy, settings, change or board. */
export const askRpc = defineRpc({
  name: "twocmd.ask",
  input: z.object({
    op: z.enum(["start", "state", "mode", "copy", "settings", "change", "board"]),
    id: z.string().optional(),
    mode: z.string().optional(),
    language: z.string().optional(),
    change: z.record(z.string(), z.unknown()).optional(),
  }),
  output: z.unknown(),
});
