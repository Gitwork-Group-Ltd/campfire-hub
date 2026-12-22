"use client";

import { X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AlertTone } from "./ui";

/**
 * The interactive half of the component library: anything that needs client
 * state (tabs, modal, toasts). Keep static presentational pieces in ui.tsx so
 * pages stay server components where they can.
 */

// --- Tabs ------------------------------------------------------------------

export type TabItem = { id: string; label: string; content: React.ReactNode };

export function Tabs({ tabs }: { tabs: TabItem[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="hub-tabs">
      <div className="hub-tablist" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === current?.id}
            className={`hub-tab${t.id === current?.id ? " is-active" : ""}`}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="hub-tabpanel" role="tabpanel">
        {current?.content}
      </div>
    </div>
  );
}

// --- Filter chips (interactive) --------------------------------------------

export type ChipOption = { value: string; label: string; count?: number };

/**
 * A clickable row of filter chips, one active at a time. Controlled: pass the
 * `active` value and handle `onChange`. Same look as the static FilterChips in
 * ui.tsx, so a presentational chip row can be swapped for a working filter
 * without the page changing shape.
 */
export function BrandFilter({
  options,
  active,
  onChange,
  label = "Filter",
}: {
  options: ChipOption[];
  active: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  return (
    <div className="hub-chiprow" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`hub-fchip${o.value === active ? " is-active" : ""}`}
          aria-pressed={o.value === active}
          onClick={() => onChange(o.value)}
        >
          {o.label}
          {o.count !== undefined ? <span className="hub-fchip-count">{o.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

// --- Segmented toggle ------------------------------------------------------

/** A pill segmented control that swaps between panels (Delivered / Live, List / Board). */
export function Segmented({ options, align = "start" }: { options: TabItem[]; align?: "start" | "end" }) {
  const [active, setActive] = useState(options[0]?.id);
  const current = options.find((o) => o.id === active) ?? options[0];
  return (
    <div className="hub-seg-wrap">
      <div className={`hub-seg${align === "end" ? " is-end" : ""}`} role="tablist">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={o.id === current?.id}
            className={`hub-seg-btn${o.id === current?.id ? " is-active" : ""}`}
            onClick={() => setActive(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current?.content}</div>
    </div>
  );
}

// --- Modal -----------------------------------------------------------------

export function Modal({
  open,
  onClose,
  title,
  size = "md",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  /**
   * "md" for short dialogs, "lg" for two-column forms, "full" for an immersive
   * near-full-screen takeover. "full" is chromeless: it drops the header bar, so
   * the content owns the whole surface and provides its own close control.
   */
  size?: "md" | "lg" | "full";
  children: React.ReactNode;
}) {
  // Close on Escape while open. Subscribing to a DOM event, not setting state in render.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const full = size === "full";
  return (
    <div className={`hub-modal-overlay${full ? " hub-modal-overlay-full" : ""}`} onClick={onClose}>
      <div
        className={`hub-modal${size === "lg" ? " hub-modal-lg" : ""}${full ? " hub-modal-full" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        {full ? null : (
          <div className="hub-modal-head">
            <h2 className="hub-modal-title">{title}</h2>
            <button type="button" className="hub-menu-btn" aria-label="Close" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        )}
        <div className="hub-modal-body">{children}</div>
      </div>
    </div>
  );
}

// --- Toasts ----------------------------------------------------------------

type Toast = { id: number; tone: AlertTone; message: string };
type ToastApi = (tone: AlertTone, message: string) => void;

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback<ToastApi>((tone, message) => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts, { id, tone, message }]);
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="hub-toaster" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`hub-toast hub-alert-${t.tone}`}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Returns show(tone, message). Must be used under ToastProvider (mounted in the hub layout). */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
