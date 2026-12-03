import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useComposers,
  useRpc,
  type PluginButtonContentProps,
} from "@getpaseo/plugin/client";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { askRpc } from "../shared/rpc";
import { MODES, put, type PanelState, type Texts } from "./shared";

/** 2Cmd's texts in the app's language; one copy for the whole plugin. */
export function useTexts(language: string) {
  const ask = useRpc(askRpc);
  return useQuery({
    queryKey: ["twocmd", "texts", language],
    queryFn: async () => ((await ask({ op: "start", language })) as { t: Texts }).t,
    staleTime: Infinity,
  });
}

/** One agent's panel while it is open; it follows the agent every two seconds. */
export function usePanel(agentId: string, language: string, live = true) {
  const ask = useRpc(askRpc);
  return useQuery({
    queryKey: ["twocmd", "state", agentId],
    queryFn: async () => (await ask({ op: "state", id: agentId, language })) as PanelState,
    refetchInterval: live ? 2000 : false,
  });
}

/** The panel, opened from the 2Cmd pill above an agent's message box. */
export function Panel({ theme, layout, agentId, close, language }: PluginButtonContentProps & { agentId: string; language: string }) {
  const ask = useRpc(askRpc);
  const queries = useQueryClient();
  const { data: t } = useTexts(language);
  const { data: state, error } = usePanel(agentId, language);
  const [note, setNote] = useState("");
  const [composer] = useComposers({ agentId });
  const c = theme.colors;
  const styles = useMemo(
    () => ({
      root: { gap: 12, padding: layout.compact ? 4 : 2 },
      row: { flexDirection: "row" as const, flexWrap: "wrap" as const, alignItems: "center" as const, gap: 6 },
      chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface2 },
      on: { backgroundColor: c.accent, borderColor: c.accent },
      next: { borderStyle: "dashed" as const, borderColor: c.accent },
      chipText: { color: c.foreground, fontSize: 13 },
      onText: { color: c.accentForeground, fontSize: 13 },
      cells: { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: 8 },
      cell: { flexGrow: 1, flexBasis: "45%" as const, minWidth: 120, padding: 8, borderRadius: 8, backgroundColor: c.surface1, gap: 2 },
      label: { color: c.foregroundMuted, fontSize: 12 },
      value: { color: c.foreground, fontSize: 16, fontWeight: "600" as const },
      sub: { color: c.foregroundMuted, fontSize: 11 },
      note: { color: c.foregroundMuted, fontSize: 12 },
      error: { color: c.statusDanger, fontSize: 12 },
    }),
    [c, layout.compact],
  );
  if (!t) return null;
  if (!state) return <Text style={error ? styles.error : styles.note}>{error ? t.settingsFailed : "…"}</Text>;

  const mode = state.pending ?? state.mode;
  const live = !state.pending;
  const say = (text: string) => {
    setNote(text);
    setTimeout(() => setNote(""), 3000);
  };
  const pick = async (next: string) => {
    try {
      queries.setQueryData(["twocmd", "state", agentId], await ask({ op: "mode", id: agentId, mode: next, language }));
    } catch {
      say(t.saveFail);
    }
  };
  const labels: Texts = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit };
  const commands = state.buttons.flatMap((item) => (item.text && "/$".includes(item.text[0]) ? [item.text] : []));
  const use = async (item: PanelState["buttons"][number]) => {
    if (item.kind === "copy") {
      await ask({ op: "copy", id: agentId }).then(() => say(t.copied), () => say(t.settingsFailed));
      return;
    }
    if (!composer || !item.text) return say(t.voiceInsert);
    put(composer, item.text, commands);
    close();
    await composer.focus();
  };
  const chip = (title: string, active: boolean, onPress: () => void, dashed = false) => (
    <Pressable key={title} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={onPress} style={[styles.chip, active && styles.on, active && dashed && styles.next]}>
      <Text style={active ? styles.onText : styles.chipText}>{title}</Text>
    </Pressable>
  );
  const status = note || (state.mode ? (live ? "" : t.pending) : t.waiting);

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {mode === "off" || !mode
          ? chip(t.turnOn, false, () => void pick(state.resume))
          : chip(t.turnOff, false, () => void pick("off"))}
        {MODES.map((m) => chip(t[m], m === mode, () => void (m !== mode && pick(m)), !live))}
      </View>
      {status ? <Text style={styles.note}>{status}</Text> : null}
      <View style={styles.cells}>
        {state.cells.map(([label, value, sub]) => (
          <View key={label} style={styles.cell}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
            {sub ? <Text style={styles.sub}>{sub}</Text> : null}
          </View>
        ))}
      </View>
      <View style={styles.row}>
        {state.buttons.flatMap((item, i) =>
          item.kind === "none" ? [] : [chip(item.kind === "prompt" ? item.label ?? "" : labels[item.kind] ?? item.kind, false, () => void use(item))].map((node) => <View key={`b${i}`}>{node}</View>),
        )}
        {chip(t.board, false, () => void ask({ op: "board", language }).catch(() => say(t.boardFail)))}
      </View>
    </View>
  );
}
