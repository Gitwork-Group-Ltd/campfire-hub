"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enterDemo } from "@/app/sign-in/actions";
import type { DemoPersonaKey } from "@/lib/auth/demo";

type PersonaOption = {
  key: DemoPersonaKey;
  label: string;
  sublabel: string;
};

/**
 * The persona switcher, shown only in demo mode (see DemoBanner). Each button
 * signs in as a different real demo user, so the whole screen re-renders under
 * that user's real role and row-level security. It is not a front-end mask: the
 * view you get is the view that user would get.
 */
export function DemoSwitcher({
  personas,
  activeKey,
}: {
  personas: PersonaOption[];
  activeKey: DemoPersonaKey | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [switching, setSwitching] = useState<DemoPersonaKey | null>(null);

  function switchTo(key: DemoPersonaKey) {
    if (key === activeKey || pending) return;
    setSwitching(key);
    startTransition(async () => {
      const result = await enterDemo(key);
      if (result.ok) {
        // Land on home so the new role never sits on a page it cannot see.
        router.replace("/");
        router.refresh();
      } else {
        setSwitching(null);
      }
    });
  }

  return (
    <div className="demo-switcher" role="group" aria-label="Demo view">
      <span className="demo-switcher-label">Demo · view as</span>
      <div className="demo-switcher-options">
        {personas.map((p) => {
          const active = p.key === activeKey;
          return (
            <button
              key={p.key}
              type="button"
              className="demo-switcher-option"
              aria-pressed={active}
              aria-busy={switching === p.key || undefined}
              disabled={pending}
              onClick={() => switchTo(p.key)}
            >
              <span className="demo-switcher-option-label">{p.label}</span>
              <span className="demo-switcher-option-sub">{p.sublabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
