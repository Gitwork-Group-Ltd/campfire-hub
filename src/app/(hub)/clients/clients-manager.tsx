"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Palette,
  Pencil,
  Plus,
  UserCog,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { type CSSProperties, useState, useTransition } from "react";
import { Alert, Button, Field, Input, PageHeader, Select } from "@/components/hub/ui";
import { Modal } from "@/components/hub/ui-client";
import { accentTheme, contrastRatio } from "@/lib/clients/accent";
import type { AdminClient, AdminStaff } from "@/lib/clients/admin";
import { FEATURES, type FeatureKey } from "@/lib/clients/features";
import { CLIENT_NAME_MAX, type NewClientErrors, validateNewClient } from "@/lib/clients/validation";
import { createClientAction, updateClientAction } from "./actions";

type CatalogueItem = { key: FeatureKey; label: string };
type Notice = { tone: "success" | "error"; text: string } | null;
type WizardTarget = { mode: "create" } | { mode: "edit"; client: AdminClient };
type ClientInput = { name: string; features: string[]; managerId?: string | null; accent?: string };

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
          size="lg"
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
  const [managerId, setManagerId] = useState(existing?.lead?.userId ?? "");
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);

  const errors = validateNewClient({ name, workspaceLabel: "", accent, features });
  const show = (field: keyof NewClientErrors) => (submitted || touched.has(field) ? errors[field] : undefined);
  const markTouched = (field: string) => setTouched((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));

  function toggle(key: FeatureKey) {
    markTouched("features");
    setFeatures((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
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
      managerId: managerId || (existing ? "" : undefined),
      accent: accent.trim().toUpperCase() || undefined,
    });
  }

  const ordered = (catalogue.map((c) => c.key) as FeatureKey[]).filter((k) => features.has(k));
  const seen = seenLabels(ordered);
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

  return (
    <div className="cw" style={accentVars(accent)}>
      <ol className="cw-steps" aria-label="Onboarding steps">
        {STEP_TITLES.map((t, i) => (
          <li
            key={t}
            className={`cw-step${i === step ? " is-current" : ""}${i < step ? " is-done" : ""}`}
            aria-current={i === step ? "step" : undefined}
          >
            <span className="cw-step-dot">{i < step ? <Check size={13} strokeWidth={2.5} /> : i + 1}</span>
            <span className="cw-step-label">{t}</span>
          </li>
        ))}
      </ol>

      <div key={step} className="cw-panel cf-animate-rise">
        {step === 0 ? (
          <>
            <div className="cw-lead">
              <h3 className="cw-h">Who are we onboarding?</h3>
              <p className="cw-sub">This is the brand name your client sees across their hub.</p>
            </div>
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
            <div className="cw-brandpreview" style={accentVars(accent)}>
              <span className="hub-avatar cw-bp-avatar" aria-hidden="true">
                {initialsOf(name || "·")}
              </span>
              <span className="cw-bp-id">
                <span className="cw-bp-name">{name || "Brand name"}</span>
                <span className="cw-bp-sub">Client hub</span>
              </span>
            </div>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <div className="cw-lead">
              <h3 className="cw-h">Pick their colour</h3>
              <p className="cw-sub">The hub retints to the brand. We keep text legible for you, and show the contrast.</p>
            </div>
            <div className="cw-theme">
              <div className="cw-theme-controls">
                <Field
                  label="Accent colour"
                  error={show("accent")}
                  hint="A 6-digit hex. Blank uses Campfire amber."
                >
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

              <div className="cw-pv" style={previewVars} aria-hidden="true">
                <div className="cw-pv-side">
                  <div className="cw-pv-brand">
                    <span className="cw-pv-mark">{initialsOf(name || "B")}</span>
                    <span className="cw-pv-brandname">{name || "Brand"}</span>
                  </div>
                  <div className="cw-pv-nav">
                    <span className="is-active">Home</span>
                    <span>Campaigns</span>
                    <span>Reports</span>
                  </div>
                </div>
                <div className="cw-pv-main">
                  <div className="cw-pv-row">
                    <span className="cw-pv-h">December campaign</span>
                    <span className="cw-pv-badge">Live</span>
                  </div>
                  <div className="cw-pv-meter">
                    <span style={{ width: "68%" }} />
                  </div>
                  <div className="cw-pv-actions">
                    <span className="cw-pv-btn">Approve</span>
                    <span className="cw-pv-link">View report</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <div className="cw-lead">
              <h3 className="cw-h">What do they get?</h3>
              <p className="cw-sub">Turn on the products for this client. You can change this any time.</p>
            </div>
            <Field label={`Features · ${features.size} on`} error={show("features")}>
              <div className="hub-feature-grid cw-feature-grid">
                {catalogue.map((feature) => {
                  const on = features.has(feature.key);
                  return (
                    <button
                      key={feature.key}
                      type="button"
                      className="hub-feature-toggle"
                      aria-pressed={on}
                      onClick={() => toggle(feature.key)}
                    >
                      <span className="hub-feature-check">{on ? <Check size={14} /> : null}</span>
                      <span className="hub-feature-name">{feature.label}</span>
                    </button>
                  );
                })}
              </div>
            </Field>
            <div className="cw-sees">
              <span className="hub-field-label">Client sees</span>
              <div className="hub-preview-chips">
                {seen.length === 0 ? (
                  <span className="hub-muted">Nothing yet. Turn on a feature.</span>
                ) : (
                  seen.map((labelText) => (
                    <span key={labelText} className="hub-chip cw-minichip cf-animate-pop">
                      {labelText}
                    </span>
                  ))
                )}
              </div>
            </div>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <div className="cw-lead">
              <h3 className="cw-h">Assign and review</h3>
              <p className="cw-sub">Set the Campfire lead, then create the hub.</p>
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

            <div className="cw-review" style={accentVars(accent)}>
              <div className="cw-review-head">
                <span className="hub-avatar cw-bp-avatar" aria-hidden="true">
                  {initialsOf(name || "·")}
                </span>
                <div className="cw-review-id">
                  <div className="cw-review-name">{name || "Brand name"}</div>
                  <div className="cw-review-meta">
                    {features.size} feature{features.size === 1 ? "" : "s"} · {managerName ?? "no manager"}
                  </div>
                </div>
                <span className="cw-swatch" style={{ background: previewAccent }} aria-hidden="true" />
              </div>
              <div className="hub-preview-chips">
                {seen.map((labelText) => (
                  <span key={labelText} className="hub-chip cw-minichip">
                    {labelText}
                  </span>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>

      <div className="cw-foot">
        {step > 0 ? (
          <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft size={16} /> Back
          </Button>
        ) : (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {step < lastStep ? (
          <Button variant="solid" onClick={goNext}>
            Next <ChevronRight size={16} />
          </Button>
        ) : (
          <Button variant="solid" onClick={submit}>
            <Palette size={16} /> {existing ? "Save changes" : "Create client"}
          </Button>
        )}
      </div>
    </div>
  );
}
