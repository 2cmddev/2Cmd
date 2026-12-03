import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRpc, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsCard,
  SettingsInput,
  SettingsRow,
  SettingsSection,
  SettingsSelect,
  type SettingsInputHandle,
} from "@getpaseo/plugin/client/ui";
import { createRef, useMemo, useRef, useState } from "react";
import { Text } from "react-native";
import { askRpc } from "../shared/rpc";
import { useTexts } from "./panel";
import { fill, type Texts } from "./shared";

interface SettingsData {
  currency: string;
  currencies: string[];
  shown: string;
  ratesUpdated: number | null;
  models: number;
  pricesUpdated: number;
  buttons: { kind: string; label?: string; text?: string }[];
  texts?: Record<string, string>;
  failed?: boolean;
}
type Button = SettingsData["buttons"][number];
interface Tool { id: string; name: string; found: boolean; installed: boolean | null }
type ToolTexts = Record<"tools" | "hasIt" | "install" | "notFound" | "installTip" | "sub" | "started" | "failed", string>;
const KINDS = ["fix", "commit", "push", "copy", "review", "audit", "prompt", "none"];

/** 2Cmd's settings, the same as in its other apps: currency, prices, and the panel's three buttons. */
export function Settings({ theme, language }: PluginSurfaceProps & { language: string }) {
  const ask = useRpc(askRpc);
  const queries = useQueryClient();
  const { data: t } = useTexts(language);
  const { data, error } = useQuery({
    queryKey: ["twocmd", "settings"],
    queryFn: async () => (await ask({ op: "settings", language })) as SettingsData,
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const muted = useMemo(() => ({ color: theme.colors.foregroundMuted, fontSize: 12 }), [theme]);
  if (!t) return null;
  if (!data) return <Text style={muted}>{error ? t.settingsFailed : "…"}</Text>;

  const date = (ms: number | null) => (ms ? new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(ms) : "–");
  const currencyName = (code: string) => {
    try { return `${new Intl.DisplayNames([language], { type: "currency" }).of(code)} (${code})`; } catch { return code; }
  };
  const change = async (body: Record<string, unknown>) => {
    setBusy(true);
    setStatus(body.refresh ? t.updating : "");
    try {
      const next = (await ask({ op: "change", change: body, language })) as SettingsData;
      queries.setQueryData(["twocmd", "settings"], next);
      void queries.invalidateQueries({ queryKey: ["twocmd", "state"] }); // the panels' buttons
      setStatus(body.refresh ? (next.failed ? t.updateFailed : t.updateDone) : body.buttons ? t.btnApplied : "");
    } catch {
      setStatus(t.settingsFailed);
    }
    setBusy(false);
  };
  const currencyHint = data.shown !== data.currency ? t.noRate : data.currency === "USD" ? t.currencyNote : fill(t.rateDate, { d: date(data.ratesUpdated) });

  return (
    <>
      <Tools language={language} muted={muted} />
      <Update t={t} language={language} />
      <SettingsSection title={t.currency}>
        <SettingsCard>
          <SettingsSelect
            label={t.currency}
            hint={data.currency !== "USD" ? `${currencyHint} · Rates By Exchange Rate API` : currencyHint}
            value={data.currency}
            options={data.currencies.map((code) => ({ value: code, label: currencyName(code) }))}
            disabled={busy}
            onValueChange={(currency) => void change({ currency })}
          />
          <SettingsAction
            label={t.priceTitle}
            hint={fill(t.priceNote, { n: data.models, d: date(data.pricesUpdated) })}
            actionLabel={t.updateNow}
            disabled={busy}
            onPress={() => void change({ refresh: true })}
          />
        </SettingsCard>
      </SettingsSection>
      <ButtonSettings key={JSON.stringify(data.buttons)} t={t} data={data} busy={busy} status={status} setStatus={setStatus} save={(buttons) => void change({ buttons })} />
    </>
  );
}

/**
 * Check for updates, only when asked. A newer version, or no answer, leads to 2Cmd's site, opened on this Mac, where
 * the install command is copied and run again.
 */
function Update({ t, language }: { t: Texts; language: string }) {
  const ask = useRpc(askRpc);
  const [state, setState] = useState<"checking" | { current?: string; latest?: string; newer?: boolean }>();
  const check = async () => {
    setState("checking");
    setState(((await ask({ op: "update", language }).catch(() => ({}))) ?? {}) as { current?: string; latest?: string; newer?: boolean });
  };
  const done = state && state !== "checking" ? state : undefined;
  const latest = !!done?.latest && !done.newer;
  const say = (text: string) => fill(text, { v: done?.latest ?? "", c: done?.current ?? "" });
  const hint = state === "checking" ? t.siteChecking : !done ? t.siteNote : latest ? say(t.siteLatest) : done.latest ? say(t.siteNewer) : t.siteFailed;
  const open = !!done && !latest;
  return (
    <SettingsSection title={t.siteTitle}>
      <SettingsCard>
        <SettingsAction
          label={t.siteTitle}
          hint={hint}
          actionLabel={open ? t.siteOpen : t.siteCheck}
          disabled={state === "checking"}
          onPress={() => void (open ? ask({ op: "site", language }).catch(() => {}) : check())}
        />
      </SettingsCard>
    </SettingsSection>
  );
}

/**
 * The three panel buttons. Choosing a kind fills in its name and text; editing either makes it a custom button.
 * Nothing is saved until Save.
 */
function ButtonSettings({ t, data, busy, status, setStatus, save }: { t: Texts; data: SettingsData; busy: boolean; status: string; setStatus(text: string): void; save(buttons: Button[]): void }) {
  const names: Texts = { fix: t.btnFix, commit: t.btnCommit, push: t.btnPush, copy: t.btnCopy, review: t.btnReview, audit: t.btnAudit, prompt: t.btnCustom, none: t.btnNone };
  const shown: Texts = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit }; // the panel's own labels
  const nameOf = (kind: string) => shown[kind] ?? "";
  const textOf = (kind: string) => data.texts?.[kind] ?? "";
  const [kinds, setKinds] = useState(() => data.buttons.map((item) => item.kind));
  const values = useRef(data.buttons.map((item) => (item.kind === "prompt" ? { label: item.label ?? "", text: item.text ?? "" } : { label: nameOf(item.kind), text: textOf(item.kind) })));
  const refs = useRef(data.buttons.map(() => ({ name: createRef<SettingsInputHandle>(), text: createRef<SettingsInputHandle>() })));

  const choose = (index: number, kind: string) => {
    setKinds((now) => now.map((old, i) => (i === index ? kind : old)));
    if (kind === "prompt") return;
    values.current[index] = { label: nameOf(kind), text: textOf(kind) };
    refs.current[index].name.current?.replaceText(nameOf(kind));
    refs.current[index].text.current?.replaceText(textOf(kind));
  };
  const edit = (index: number, field: "label" | "text", value: string) => {
    values.current[index] = { ...values.current[index], [field]: value };
    const kind = kinds[index];
    const { label, text } = values.current[index];
    if (kind !== "prompt" && (label !== nameOf(kind) || text !== textOf(kind))) setKinds((now) => now.map((old, i) => (i === index ? "prompt" : old)));
  };
  const onSave = () => {
    const buttons = kinds.map((kind, i) => (kind === "prompt" ? { kind, label: values.current[i].label.trim().slice(0, 8), text: values.current[i].text.trim() } : { kind }));
    if (buttons.some((item) => item.kind === "prompt" && (!item.label || !item.text))) setStatus(t.btnInvalid);
    else save(buttons);
  };

  return (
    <SettingsSection title={t.btnTitle} info={t.btnNote}>
      {kinds.map((kind, index) => {
        const label = fill(t.btnSlot, { n: index + 1 });
        return (
          <SettingsCard key={label}>
            <SettingsSelect label={label} value={kind} options={KINDS.map((id) => ({ value: id, label: names[id] }))} disabled={busy} onValueChange={(next) => choose(index, next)} />
            <SettingsInput ref={refs.current[index].name} label={t.btnName} initialValue={values.current[index].label} placeholder={t.btnName} disabled={busy || kind === "none"} onChangeText={(value) => edit(index, "label", value)} />
            <SettingsInput ref={refs.current[index].text} label={t.btnText} initialValue={values.current[index].text} placeholder={t.btnText} disabled={busy || kind === "none" || kind === "copy"} onChangeText={(value) => edit(index, "text", value)} />
          </SettingsCard>
        );
      })}
      <SettingsCard>
        <SettingsAction label={status || " "} actionLabel={t.btnSave} disabled={busy} onPress={onSave} />
      </SettingsCard>
    </SettingsSection>
  );
}

/**
 * The coding agents on the daemon's Mac and whether 2Cmd is in them. Install opens the tool's own install commands
 * in a new Terminal window there (codex/install.mjs), where the person sees them and can answer.
 */
function Tools({ language, muted }: { language: string; muted: { color: string; fontSize: number } }) {
  const ask = useRpc(askRpc);
  const { data } = useQuery({
    queryKey: ["twocmd", "tools", language],
    queryFn: async () => (await ask({ op: "tools", language })) as { tools: Tool[]; t: ToolTexts },
  });
  const [note, setNote] = useState("");
  if (!data) return null;
  const { tools, t } = data;
  const install = async (tool: Tool) => {
    const answer = (await ask({ op: "install", tool: tool.id }).catch(() => undefined)) as { ok?: boolean } | undefined;
    setNote(answer?.ok ? t.started : t.failed);
  };
  return (
    <SettingsSection title={t.tools} info={t.sub}>
      <SettingsCard>
        {tools.map((tool) =>
          tool.found && !tool.installed ? (
            <SettingsAction key={tool.id} label={tool.name} hint={t.installTip} actionLabel={t.install} onPress={() => void install(tool)} />
          ) : (
            <SettingsRow key={tool.id} label={tool.name}>
              <Text style={muted}>{tool.installed ? t.hasIt : t.notFound}</Text>
            </SettingsRow>
          ),
        )}
      </SettingsCard>
      {note ? <Text style={muted}>{note}</Text> : null}
    </SettingsSection>
  );
}
