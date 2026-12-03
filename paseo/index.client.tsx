import type { PluginButtonContentProps, PluginButtonRegistration, PluginClientContext, PluginSidebarItemProps, PluginSurfaceProps } from "@getpaseo/plugin/client";
import { SidebarRow } from "@getpaseo/plugin/client/ui";
import icon from "./client/icon.svg";
import { Panel } from "./client/panel";
import { Settings } from "./client/settings";
import type { PanelState, Texts } from "./client/shared";
import { askRpc } from "./shared/rpc";

// The agents 2Cmd has a panel for: Claude Code and Codex, which load the 2Cmd plugin themselves.
const AGENTS = ["claude", "codex"];

export default function contribute(client: PluginClientContext) {
  const language = () => client.i18n.locale;
  client.addSettingsScreen({
    id: "settings",
    title: "2Cmd",
    icon: { svg: icon },
    Component: (props: PluginSurfaceProps) => <Settings {...props} language={language()} />,
  });
  // A row under the sidebar's top items (New workspace, History, Search, Plan) that opens the settings.
  client.addSidebarHeaderItem({
    id: "settings",
    title: "2Cmd",
    Component: (_: PluginSidebarItemProps) => <SidebarRow icon={{ svg: icon }} onPress={() => client.openSettings("settings")} />,
  });
  client.addCommandCenterItem({
    id: "settings",
    title: "2Cmd",
    icon: { svg: icon },
    context: "global",
    onSelect({ openSettings }) {
      openSettings("settings");
    },
  });

  // A pill above each Claude Code and Codex agent's message box: the mode and cost, and the whole panel on a press.
  const pills = new Map<string, PluginButtonRegistration>();
  let stopped = false;
  const lifetime = new AbortController();
  const register = (agent: { id: string; workspaceId?: string | null; provider?: string }) => {
    if (stopped || !agent.workspaceId || pills.has(agent.id)) return;
    if (!AGENTS.includes(agent.provider ?? "")) return;
    const agentId = agent.id;
    const Content = (props: PluginButtonContentProps) => <Panel {...props} agentId={agentId} language={language()} />;
    pills.set(agentId, client.addComposerPill({
      id: "panel",
      workspaceId: agent.workspaceId,
      agentId,
      button: { title: "2Cmd", icon: { svg: icon }, label: "2Cmd", behavior: { kind: "popover", Content } },
    }));
  };
  const remove = (agentId: string) => {
    pills.get(agentId)?.remove();
    pills.delete(agentId);
  };
  void client.paseo.agents
    .list({ subscribe: {}, signal: lifetime.signal })
    .then(({ subscription }) => {
      subscription.subscribe({
        snapshot: ({ entries }) => {
          for (const id of [...pills.keys()]) remove(id);
          for (const { agent } of entries) register(agent);
        },
        update: (message) => {
          if (message.type !== "agent_update") return;
          const update = message.payload;
          if (update.kind === "remove") remove(update.agentId);
          else register(update.agent);
        },
      });
      return undefined;
    })
    .catch((error) => {
      if (!stopped) console.error("2Cmd could not follow the agents", error);
    });

  // Each pill shows its agent's mode and cost, refreshed every few seconds.
  let texts: Texts | undefined;
  const label = async (agentId: string, pill: PluginButtonRegistration) => {
    texts ??= ((await client.rpc(askRpc, { op: "start", language: language() })) as { t: Texts }).t;
    let state: PanelState;
    try {
      state = (await client.rpc(askRpc, { op: "state", id: agentId, language: language() })) as PanelState;
    } catch {
      return pill.update({ visible: false }); // not an agent 2Cmd can read
    }
    const mode = state.pending ?? state.mode;
    const name = mode && mode !== "off" ? texts[mode] : texts.modeOff;
    const cost = state.cells[0]?.[1];
    pill.update({ visible: true, label: state.mode ? `${name}${cost && cost !== "–" ? ` · ${cost}` : ""}` : "2Cmd" });
  };
  const timer = setInterval(() => {
    for (const [agentId, pill] of pills) void label(agentId, pill).catch(() => {});
  }, 4000);

  return () => {
    stopped = true;
    lifetime.abort();
    clearInterval(timer);
    for (const pill of pills.values()) pill.remove();
    pills.clear();
  };
}
