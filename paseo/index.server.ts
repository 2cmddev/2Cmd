import type { PluginServerContext } from "@getpaseo/plugin/server";
import { answer } from "./server/bridge";
import { askRpc } from "./shared/rpc";

export default function contribute(server: PluginServerContext) {
  server.handle(askRpc, (input) => answer(input) as Promise<never>);
  return () => {};
}
