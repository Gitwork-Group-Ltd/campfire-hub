"use client";

import { Check, ChevronLeft, ChevronRight, LayoutGrid, Palette, Pencil, Plus, UserCog, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type CSSProperties, useState, useTransition } from "react";
import { Alert, Button, Field, Input, PageHeader, Select } from "@/components/hub/ui";
import { Modal } from "@/components/hub/ui-client";
import { accentTheme, contrastRatio } from "@/lib/clients/accent";
import type { AdminClient, AdminStaff } from "@/lib/clients/admin";
import { FEATURE_ICONS } from "@/lib/clients/feature-icons";
import { FEATURES, type FeatureKey } from "@/lib/clients/features";
import { CLIENT_NAME_MAX, NAV_LABEL_MAX, type NewClientErrors, validateNewClient } from "@/lib/clients/validation";
import { createClientAction, updateClientAction } from "./actions";

type CatalogueItem = { key: FeatureKey; label: string };
type Notice = { tone: "success" | "error"; text: string } | null;
type WizardTarget = { mode: "create" } | { mode: "edit"; client: AdminClient };
type ClientInput = {
  name: string;
  features: string[];
  navLabels?: Record<string, string>;
  managerId?: string | null;
  accent?: string;
};

const CAMPFIRE_AMBER = "#FFA11A";
const PAPER = "#F6F3F0";
const DEFAULT_FEATURES: FeatureKey[] = ["home", "work", "organic-social", "campaigns", "reports", "approvers"];
const STEP_TITLES = ["Brand", "Theme", "Features", "Review"];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length >= 2 ? parts[0][0] + parts[1][0] : name.trim().slice(0, 2);
  return (letters || "·").toUpperCase();
}

/** A client's accent as inline CSS variables, so a card or preview retints itself. */
function accentVars(accent?: string | null): CSSProperties {
  const tokens = accent ? accentTheme(accent) : null;
  return tokens ? (tokens as CSSProperties) : {};
}

/** The sidebar labels a client would see, in feature order. */
function seenLabels(features: FeatureKey[], navLabels: Record<string, string> = {}): string[] {
  return features.map((key) => navLabels[key] ?? FEATURES[key].label);
}

// A skeleton bar: the building block of every preview-page illustration.
function Bar({ w, className = "" }: { w: string; className?: string }) {
  return <span className={`cw-pv-skel ${className}`} style={{ width: w }} />;
}

// The hub preview's nav. Every product is always in the DOM; CSS collapses the
// ones that are off, so a product animates in when turned on and out when turned
// off, both ways, with no mount/unmount gymnastics. Clicking an enabled item
// selects which page the preview body illustrates; off items are inert.
function PreviewNav({
  catalogue,
  enabled,
  labels = {},
  active,
  onSelect,
}: {
  catalogue: CatalogueItem[];
  enabled: Set<FeatureKey>;
  labels?: Record<string, string>;
  active: FeatureKey | undefined;
  onSelect: (key: FeatureKey) => void;
}) {
  return (
    <div className="cw-pv-nav" aria-label="Preview the hub pages">
      {catalogue.map((c) => {
        const on = enabled.has(c.key);
        const label = labels[c.key]?.trim() || c.label;
        return (
          <button
            key={c.key}
            type="button"
            className={`cw-pv-navitem${on ? " is-on" : ""}${c.key === active ? " is-active" : ""}`}
            aria-pressed={c.key === active}
            aria-label={`Preview the ${label} page`}
            aria-hidden={on ? undefined : true}
            tabIndex={on ? 0 : -1}
            disabled={!on}
            onClick={() => onSelect(c.key)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// A small, abstract illustration standing in for each page's content, so the
// preview shows what kind of thing the client lands on rather than a blank
// panel. Shapes only, no data: a representation of the page.
function PreviewContent({ page, label }: { page: FeatureKey | undefined; label: string }) {
  const head = (title: string, badge?: string) => (
    <div className="cw-pv-row">
      <span className="cw-pv-h">{title}</span>
      {badge ? <span className="cw-pv-badge">{badge}</span> : null}
    </div>
  );

  switch (page) {
    case undefined:
      return (
        <div className="cw-pv-blank">
          <Bar w="55%" className="is-num" />
          <Bar w="80%" />
          <Bar w="68%" />
        </div>
      );

    case "campaigns":
      return (
        <>
          {head("December campaign", "Live")}
          <div className="cw-pv-meter">
            <span style={{ width: "68%" }} />
          </div>
          <div className="cw-pv-tiles is-2">
            <div className="cw-pv-tile">
              <Bar w="60%" className="is-cap" />
              <Bar w="75%" className="is-num" />
            </div>
            <div className="cw-pv-tile">
              <Bar w="55%" className="is-cap" />
              <Bar w="65%" className="is-num" />
            </div>
          </div>
          <div className="cw-pv-actions">
            <span className="cw-pv-btn">Approve</span>
            <span className="cw-pv-link">View report</span>
          </div>
        </>
      );

    case "home":
      return (
        <>
          {head(label || "Overview")}
          <div className="cw-pv-tiles">
            {[0, 1, 2].map((i) => (
              <div key={i} className="cw-pv-tile">
                <Bar w="70%" className="is-cap" />
                <Bar w="55%" className="is-num" />
              </div>
            ))}
          </div>
          <div className="cw-pv-meter">
            <span style={{ width: "72%" }} />
          </div>
          <div className="cw-pv-list">
            {["80%", "66%"].map((w) => (
              <div key={w} className="cw-pv-li">
                <span className="cw-pv-dot" />
                <Bar w={w} />
              </div>
            ))}
          </div>
        </>
      );

    case "work":
      return (
        <>
          {head(label || "Work")}
          <div className="cw-pv-list">
            {[
              { w: "86%", pill: true },
              { w: "72%", pill: false },
              { w: "78%", pill: false },
              { w: "64%", pill: true },
            ].map((r) => (
              <div key={r.w} className="cw-pv-li">
                <span className="cw-pv-dot" />
                <Bar w={r.w} />
                {r.pill ? <span className="cw-pv-pill" /> : null}
              </div>
            ))}
          </div>
        </>
      );

    case "organic-social":
      return (
        <>
          {head(label || "Organic social")}
          <div className="cw-pv-cal">
            {Array.from({ length: 28 }).map((_, i) => (
              <span key={i} className={`cw-pv-cell${[3, 5, 10, 14, 19, 23].includes(i) ? " is-on" : ""}`} />
            ))}
          </div>
        </>
      );

    case "community":
      return (
        <>
          {head(label || "Community")}
          <div className="cw-pv-list">
            {["82%", "70%", "76%"].map((w) => (
              <div key={w} className="cw-pv-li">
                <span className="cw-pv-pill is-wide" />
                <Bar w={w} />
                <span className="cw-pv-dot" />
              </div>
            ))}
          </div>
        </>
      );

    case "creators":
      return (
        <>
          {head(label || "Creators")}
          <div className="cw-pv-avs">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="cw-pv-avwrap">
                <span className="cw-pv-av" />
                <Bar w="80%" />
              </div>
            ))}
          </div>
        </>
      );

    case "reports":
      return (
        <>
          {head(label || "Performance")}
          <div className="cw-pv-bars">
            {["40%", "62%", "48%", "80%", "58%", "72%"].map((h) => (
              <span key={h} className="cw-pv-bar" style={{ height: h }} />
            ))}
          </div>
          <div className="cw-pv-tiles is-2">
            <div className="cw-pv-tile">
              <Bar w="60%" className="is-cap" />
              <Bar w="70%" className="is-num" />
            </div>
            <div className="cw-pv-tile">
              <Bar w="55%" className="is-cap" />
              <Bar w="62%" className="is-num" />
            </div>
          </div>
        </>
      );

    case "scope":
      return (
        <>
          {head(label || "Scope & delivery")}
          <div className="cw-pv-list">
            {["84%", "72%", "78%", "66%"].map((w) => (
              <div key={w} className="cw-pv-li">
                <span className="cw-pv-check" />
                <Bar w={w} />
              </div>
            ))}
          </div>
        </>
      );

    case "invoices":
      return (
        <>
          {head(label || "Invoices")}
          <div className="cw-pv-list">
            {["70%", "64%", "76%"].map((w) => (
              <div key={w} className="cw-pv-li">
                <Bar w={w} />
                <Bar w="18%" className="is-amt" />
                <span className="cw-pv-dot" />
              </div>
            ))}
          </div>
        </>
      );

    case "tools":
      return (
        <>
          {head(label || "Tools")}
          <div className="cw-pv-cards">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="cw-pv-toolcard">
                <span className="cw-pv-toolicon" />
                <Bar w="70%" />
              </div>
            ))}
          </div>
        </>
      );

    case "settings":
      return (
        <>
          {head(label || "Settings")}
          <div className="cw-pv-form">
            {[0, 1, 2].map((i) => (
              <div key={i} className="cw-pv-formrow">
                <Bar w="30%" className="is-cap" />
                <span className="cw-pv-input" />
              </div>
            ))}
          </div>
        </>
      );

    default:
      // team, people, approvers: a roster of people.
      return (
        <>
          {head(label || "People")}
          <div className="cw-pv-list">
            {["74%", "68%", "80%"].map((w) => (
              <div key={w} className="cw-pv-li">
                <span className="cw-pv-av is-sm" />
                <Bar w={w} />
                <span className="cw-pv-pill" />
              </div>
            ))}
          </div>
        </>
      );
  }
}

export function ClientsManager({
  clients,
  staff,
  catalogue,
}: {
  clients: AdminClient[];
  staff: AdminStaff[];
  catalogue: CatalogueItem[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>(null);
  const [wizard, setWizard] = useState<WizardTarget | null>(null);

  function run(action: () => Promise<{ ok: true } | { ok: false; error: string }>, okText: string) {
    setNotice(null);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        setNotice({ tone: "success", text: okText });
        router.refresh();
      } else {
        setNotice({ tone: "error", text: result.error });
      }
    });
  }

  function handleSave(input: ClientInput) {
    if (!wizard) return;
    if (wizard.mode === "create") {
      run(() => createClientAction(input), `${input.name} is on Campfire Hub.`);
    } else {
      const label = wizard.client.workspaceLabel ?? wizard.client.name;
      run(() => updateClientAction(wizard.client.accountId, input), `${label} updated.`);
    }
    setWizard(null);
  }

  return (
    <div className="hub-section-gap">
      <PageHeader
        title="Clients"
        subtitle="Onboard a brand, set its theme and features, and assign an account manager. Changes take effect straight away."
        action={
          <Button variant="solid" onClick={() => setWizard({ mode: "create" })}>
            <Plus size={16} /> New client
          </Button>
        }
      />

      {notice ? (
        <Alert tone={notice.tone === "success" ? "success" : "danger"}>{notice.text}</Alert>
      ) : null}

      {clients.length === 0 ? (
        <div className="hub-card">
          <p className="hub-muted">No clients yet. Add the first one to set up their hub.</p>
        </div>
      ) : (
        <div className="hub-cardgrid cw-cardgrid">
          {clients.map((client) => (
            <ClientCard key={client.accountId} client={client} onEdit={() => setWizard({ mode: "edit", client })} />
          ))}
        </div>
      )}

      {wizard ? (
        <Modal
          open
          onClose={() => setWizard(null)}
          title={wizard.mode === "create" ? "New client" : (wizard.client.workspaceLabel ?? wizard.client.name)}
          size="full"
        >
          <ClientWizard
            key={wizard.mode === "create" ? "new" : wizard.client.accountId}
            target={wizard}
            staff={staff}
            catalogue={catalogue}
            pending={pending}
            onCancel={() => setWizard(null)}
            onSave={handleSave}
          />
        </Modal>
      ) : null}
    </div>
  );
}

function ClientCard({ client, onEdit }: { client: AdminClient; onEdit: () => void }) {
  const label = client.workspaceLabel ?? client.name;
  const sees = seenLabels(client.features, client.navLabels);
  const shown = sees.slice(0, 4);
  const extra = sees.length - shown.length;

  return (
    <button type="button" className="cw-card" style={accentVars(client.accent)} onClick={onEdit}>
      <span className="cw-card-accent" aria-hidden="true" />
      <span className="cw-card-top">
        <span className="hub-avatar cw-card-avatar" aria-hidden="true">
          {initialsOf(label)}
        </span>
        <span className="cw-card-id">
          <span className="cw-card-name">{label}</span>
          <span className="cw-card-meta">
            {client.features.length} feature{client.features.length === 1 ? "" : "s"} · {client.memberCount} member
            {client.memberCount === 1 ? "" : "s"}
          </span>
        </span>
        <span className={`hub-chip${client.isDemo ? "" : " cw-chip-live"}`}>{client.isDemo ? "Demo" : "Live"}</span>
      </span>

      <span className="cw-card-sees">
        {shown.length === 0 ? (
          <span className="hub-muted">No features on yet</span>
        ) : (
          <>
            {shown.map((name) => (
              <span key={name} className="hub-chip cw-minichip">
                {name}
              </span>
            ))}
            {extra > 0 ? <span className="cw-more">+{extra}</span> : null}
          </>
        )}
      </span>

      <span className="cw-card-foot">
        <span className="cw-card-manager">
          <UserCog size={14} />
          {client.lead ? client.lead.name : "No manager yet"}
        </span>
        <span className="cw-card-edit">
          <Pencil size={14} /> Edit
        </span>
      </span>
    </button>
  );
}

const PRESETS = [
  { name: "Campfire", accent: CAMPFIRE_AMBER },
  { name: "Wella", accent: "#BB0C2F" },
  { name: "Azure", accent: "#2361CE" },
  { name: "Forest", accent: "#237649" },
  { name: "Grape", accent: "#8B2CE2" },
  { name: "Mono", accent: "#1B0D02" },
];

function ClientWizard({
  target,
  staff,
  catalogue,
  pending,
  onCancel,
  onSave,
}: {
  target: WizardTarget;
  staff: AdminStaff[];
  catalogue: CatalogueItem[];
  pending: boolean;
  onCancel: () => void;
  onSave: (input: ClientInput) => void;
}) {
  const existing = target.mode === "edit" ? target.client : null;
  const [step, setStep] = useState(0);
  const [name, setName] = useState(existing ? (existing.workspaceLabel ?? existing.name) : "");
  const [accent, setAccent] = useState(existing?.accent ?? "");
  const [features, setFeatures] = useState<Set<FeatureKey>>(
    () => new Set<FeatureKey>(existing ? existing.features : DEFAULT_FEATURES),
  );
  const [labels, setLabels] = useState<Record<string, string>>(() => ({ ...(existing?.navLabels ?? {}) }));
  const [managerId, setManagerId] = useState(existing?.lead?.userId ?? "");
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  // Which page the hub preview is illustrating. Clicking the preview sidebar
  // sets it; if that feature is later turned off we fall back to the first on.
  const [previewPage, setPreviewPage] = useState<FeatureKey>("home");

  const errors = validateNewClient({ name, workspaceLabel: "", accent, features });
  const show = (field: keyof NewClientErrors) => (submitted || touched.has(field) ? errors[field] : undefined);
  const markTouched = (field: string) => setTouched((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));

  function toggle(key: FeatureKey) {
    markTouched("features");
    setFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
        // A label override is meaningless once the feature is off: drop it so it
        // is not carried back when the feature is turned on again.
        setLabels((prevLabels) => {
          if (!(key in prevLabels)) return prevLabels;
          const rest = { ...prevLabels };
          delete rest[key];
          return rest;
        });
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function renameFeature(key: FeatureKey, value: string) {
    setLabels((prev) => ({ ...prev, [key]: value.slice(0, NAV_LABEL_MAX) }));
  }

  // Which field gates leaving each step. Reveal its error instead of advancing.
  const gate: Record<number, keyof NewClientErrors | undefined> = { 0: "name", 1: "accent", 2: "features" };

  function goNext() {
    const field = gate[step];
    if (field && errors[field]) {
      markTouched(field);
      setSubmitted(true);
      return;
    }
    setStep((s) => Math.min(s + 1, STEP_TITLES.length - 1));
  }

  // Jump straight to a step (the rail, or "Skip to review"). Going back is free;
  // going forward still clears each gate on the way, landing on the first one
  // that fails with its error shown rather than skipping past it.
  function goTo(target: number) {
    if (target <= step) {
      setStep(target);
      return;
    }
    for (let s = step; s < target; s++) {
      const field = gate[s];
      if (field && errors[field]) {
        markTouched(field);
        setSubmitted(true);
        setStep(s);
        return;
      }
    }
    setStep(target);
  }

  function firstErrorStep(): number {
    if (errors.name) return 0;
    if (errors.accent) return 1;
    if (errors.features) return 2;
    return STEP_TITLES.length - 1;
  }

  function submit() {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      setStep(firstErrorStep());
      return;
    }
    if (pending) return;
    onSave({
      name: name.trim(),
      features: [...features],
      navLabels: labels,
      managerId: managerId || (existing ? "" : undefined),
      accent: accent.trim().toUpperCase() || undefined,
    });
  }

  const ordered = (catalogue.map((c) => c.key) as FeatureKey[]).filter((k) => features.has(k));
  const activePage: FeatureKey | undefined = features.has(previewPage) ? previewPage : ordered[0];
  const activeLabel = activePage ? labels[activePage]?.trim() || FEATURES[activePage].label : "";
  const managerName = staff.find((s) => s.userId === managerId)?.name;

  // Theme preview: real derivation, so the accessibility floor and on-accent
  // colour match exactly what the live hub would render.
  const previewAccent = accent.trim() || CAMPFIRE_AMBER;
  const tokens = accentTheme(previewAccent) ?? accentTheme(CAMPFIRE_AMBER)!;
  const previewVars = tokens as CSSProperties;
  const checks = [
    { label: "Button & badge text", ratio: contrastRatio(tokens["--cf-on-accent"], tokens["--cf-orange"]), need: 3 },
    { label: "Links & big figures", ratio: contrastRatio(tokens["--cf-orange-text"], PAPER), need: 4.5 },
  ];

  const lastStep = STEP_TITLES.length - 1;

  // One live hub preview, shared by the Theme and Features steps. On Features
  // the nav reflects the enabled products, so toggling a tile adds or removes a
  // nav item in real time.
  const hubPreview = (
    <div className="cw-pv cw-pv-lg" style={previewVars}>
      <div className="cw-pv-side">
        <div className="cw-pv-brand" aria-hidden="true">
          <span className="cw-pv-mark">{initialsOf(name || "B")}</span>
          <span className="cw-pv-brandname">{name || "Brand"}</span>
        </div>
        <PreviewNav
          catalogue={catalogue}
          enabled={features}
          labels={labels}
          active={activePage}
          onSelect={setPreviewPage}
        />
      </div>
      <div className="cw-pv-main" aria-hidden="true">
        <PreviewContent page={activePage} label={activeLabel} />
      </div>
    </div>
  );

  return (
    <div className="cw" style={accentVars(accent)}>
      <header className="cw-top">
        <div className="cw-top-meta">
          <span className="cw-top-kicker">Step {step + 1} of {STEP_TITLES.length}</span>
          <span className="cw-top-name">{STEP_TITLES[step]}</span>
        </div>
        <ol className="cw-rail" aria-label="Onboarding progress">
          {STEP_TITLES.map((t, i) => (
            <li
              key={t}
              className={`cw-rail-step${i === step ? " is-current" : ""}${i < step ? " is-done" : ""}`}
              aria-current={i === step ? "step" : undefined}
            >
              <button
                type="button"
                className="cw-rail-btn"
                onClick={() => goTo(i)}
                title={`${STEP_TITLES[i]} (step ${i + 1})`}
                aria-label={`Go to step ${i + 1}: ${STEP_TITLES[i]}`}
              >
                <span className="cw-rail-dot" />
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="cw-close" aria-label="Close" onClick={onCancel}>
          <X size={20} />
        </button>
      </header>

      <div key={step} className="cw-body cf-animate-rise">
        {step === 0 ? (
          <section className="cw-screen cw-screen-split">
            <div className="cw-screen-lead">
              <p className="cw-kicker">New client</p>
              <h2 className="cw-title">Who are we onboarding?</h2>
              <p className="cw-lede">Start with the brand name. It is what your client sees across their hub.</p>
              <div className="cw-bigfield">
                <Field label="Brand name" error={show("name")} count={{ value: name.length, max: CLIENT_NAME_MAX }}>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => markTouched("name")}
                    placeholder="L'Oréal"
                    maxLength={CLIENT_NAME_MAX}
                    aria-invalid={show("name") ? true : undefined}
                    autoFocus
                  />
                </Field>
              </div>
            </div>
            <div className="cw-screen-aside">
              <div className="cw-lockup">
                <span className="cw-lockup-mark" aria-hidden="true">
                  {initialsOf(name || "·")}
                </span>
                <span className="cw-lockup-name">{name || "Brand name"}</span>
                <span className="cw-lockup-sub">Client hub</span>
              </div>
            </div>
          </section>
        ) : null}

        {step === 1 ? (
          <section className="cw-screen cw-screen-split">
            <div className="cw-screen-lead">
              <p className="cw-kicker">Theme</p>
              <h2 className="cw-title">Pick their colour</h2>
              <p className="cw-lede">The hub retints to the brand. We keep text legible for you, and show the contrast as you go.</p>
              <Field label="Accent colour" error={show("accent")} hint="A 6-digit hex. Blank uses Campfire amber.">
                <div className="cw-pick">
                  <input
                    type="color"
                    className="cw-swatch-input"
                    aria-label="Accent colour picker"
                    value={previewAccent}
                    onChange={(e) => {
                      markTouched("accent");
                      setAccent(e.target.value.toUpperCase());
                    }}
                  />
                  <Input
                    value={accent}
                    onChange={(e) => setAccent(e.target.value)}
                    onBlur={() => markTouched("accent")}
                    placeholder={CAMPFIRE_AMBER}
                    maxLength={7}
                    spellCheck={false}
                    aria-invalid={show("accent") ? true : undefined}
                  />
                </div>
              </Field>
              <div className="cw-presets">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    className={`cw-preset${accent.trim().toUpperCase() === p.accent ? " is-active" : ""}`}
                    onClick={() => {
                      markTouched("accent");
                      setAccent(p.accent);
                    }}
                    aria-pressed={accent.trim().toUpperCase() === p.accent}
                  >
                    <span className="cw-preset-dot" style={{ background: p.accent }} aria-hidden="true" />
                    {p.name}
                  </button>
                ))}
              </div>
              <ul className="cw-contrast">
                {checks.map((c) => {
                  const pass = c.ratio >= c.need;
                  return (
                    <li key={c.label} className="cw-contrast-row">
                      <span className="cw-cc-label">{c.label}</span>
                      <span className="cw-cc-ratio hub-tabular">{c.ratio.toFixed(2)}:1</span>
                      <span className={`cw-verdict is-${pass ? "pass" : "fail"}`}>
                        {pass ? <Check size={12} strokeWidth={2.5} /> : "!"} AA
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="cw-screen-aside">{hubPreview}</div>
          </section>
        ) : null}

        {step === 2 ? (
          <section className="cw-screen cw-screen-split cw-split-feats">
            <div className="cw-screen-lead">
              <div>
                <p className="cw-kicker">Features</p>
                <h2 className="cw-title">What do they get?</h2>
              </div>
              <p className="cw-lede">Turn products on and off. The preview updates live.</p>
              {show("features") ? <p className="cw-fielderror">{show("features")}</p> : null}
              <div className="cw-feats">
                {catalogue.map((feature) => {
                  const on = features.has(feature.key);
                  const Icon = FEATURE_ICONS[feature.key] ?? LayoutGrid;
                  return (
                    <button
                      key={feature.key}
                      type="button"
                      className={`cw-feat${on ? " is-on" : ""}`}
                      aria-pressed={on}
                      onClick={() => toggle(feature.key)}
                    >
                      <span className="cw-feat-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.75} />
                      </span>
                      <span className="cw-feat-name">{labels[feature.key]?.trim() || feature.label}</span>
                      <span className="cw-feat-mark" aria-hidden="true">
                        <Check size={13} strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>
              {ordered.length > 0 ? (
                <details className="cw-rename">
                  <summary className="cw-rename-summary">
                    <Pencil size={13} /> Rename for this client
                    <span className="cw-rename-hint">optional</span>
                  </summary>
                  <div className="cw-rename-list">
                    {ordered.map((key) => (
                      <label key={key} className="cw-rename-row">
                        <span className="cw-rename-default">{FEATURES[key].label}</span>
                        <input
                          type="text"
                          className="hub-input cw-rename-input"
                          value={labels[key] ?? ""}
                          placeholder={FEATURES[key].label}
                          maxLength={NAV_LABEL_MAX}
                          onChange={(e) => renameFeature(key, e.target.value)}
                          aria-label={`Rename ${FEATURES[key].label} for this client`}
                        />
                      </label>
                    ))}
                  </div>
                </details>
              ) : null}
            </div>
            <div className="cw-screen-aside">{hubPreview}</div>
          </section>
        ) : null}

        {step === 3 ? (
          <section className="cw-screen cw-screen-review">
            <div className="cw-screen-head">
              <div>
                <p className="cw-kicker">Review</p>
                <h2 className="cw-title">Assign and launch</h2>
              </div>
              <p className="cw-lede">Set the Campfire lead, then {existing ? "save the changes" : "create the hub"}.</p>
            </div>
            <div className="cw-reviewgrid">
              <div className="cw-review-brand cw-review-previewcard">
                {hubPreview}
                <p className="cw-review-hint">
                  This is {name || "the brand"}&rsquo;s hub. Click the sidebar to preview each page.
                </p>
              </div>
              <div className="cw-review-side">
                <div className="cw-review-summary">
                  <span className="cw-review-chipmark" aria-hidden="true">
                    {initialsOf(name || "·")}
                  </span>
                  <div className="cw-review-id">
                    <div className="cw-review-name">{name || "Brand name"}</div>
                    <div className="cw-review-meta">
                      {features.size} feature{features.size === 1 ? "" : "s"} · {managerName ?? "no manager yet"}
                    </div>
                  </div>
                  <span className="cw-swatch" style={{ background: previewAccent }} aria-hidden="true" />
                </div>
                <Field label="Account manager" optional hint="The Campfire lead for this client.">
                  <Select value={managerId} onChange={(e) => setManagerId(e.target.value)}>
                    <option value="">{existing ? "Unassigned" : "Assign later"}</option>
                    {staff.map((s) => (
                      <option key={s.userId} value={s.userId}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <p className="cw-review-note">
                  {existing
                    ? "Saving updates their hub straight away."
                    : "Creating sets up their hub. No invite email goes out yet."}
                </p>
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <div className="cw-foot">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft size={16} /> Back
          </Button>
        ) : (
          <span className="cw-foot-hint">
            Step {step + 1} of {STEP_TITLES.length}
          </span>
        )}
        {step < lastStep ? (
          <div className="cw-foot-next">
            {step < lastStep - 1 ? (
              <Button variant="ghost" onClick={() => goTo(lastStep)}>
                Skip to review
              </Button>
            ) : null}
            <Button variant="solid" onClick={goNext}>
              Next <ChevronRight size={16} />
            </Button>
          </div>
        ) : (
          <Button variant="solid" onClick={submit}>
            <Palette size={16} /> {existing ? "Save changes" : "Create client"}
          </Button>
        )}
      </div>
    </div>
  );
}
