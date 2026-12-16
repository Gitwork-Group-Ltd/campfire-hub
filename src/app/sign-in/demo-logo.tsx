"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { enterDemo } from "./actions";

/**
 * The Campfire Hub wordmark on the sign-in page. For everyone it is just the
 * logo. When demo entry is enabled, clicking it signs in the demo user. There
 * is no label or hint, by design: see src/lib/auth/demo.ts.
 *
 * `enabled` is read on the server and passed in, so the client bundle never
 * says whether the hidden entry exists.
 */
export function DemoLogo({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  if (!enabled) {
    return <span className="wordmark">Campfire Hub</span>;
  }

  async function onClick() {
    if (busy) return;
    setBusy(true);
    const result = await enterDemo();
    if (result.ok) {
      router.replace("/");
      router.refresh();
    } else {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="wordmark wordmark-button"
      aria-label="Campfire Hub"
      aria-busy={busy || undefined}
    >
      Campfire Hub
    </button>
  );
}
