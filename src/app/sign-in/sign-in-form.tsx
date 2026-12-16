"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/browser";

type Step = { kind: "email" } | { kind: "code"; email: string };

/**
 * Work email, then a 6-digit code. No passwords, and no sign-up: Hub is
 * invite only, so an email that was never invited gets no code.
 */
export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState<Step>({ kind: "email" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim().toLowerCase();
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    setBusy(false);
    // Same message whether or not the email is invited, so the form does not reveal who has access.
    if (error && error.status !== 400 && error.status !== 422) {
      setError("We couldn't send a code just now. Wait a minute and try again.");
      return;
    }
    setStep({ kind: "code", email });
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step.kind !== "code") return;
    const token = String(new FormData(event.currentTarget).get("code") ?? "").replace(/\s/g, "");
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({ email: step.email, token, type: "email" });
    if (error) {
      setBusy(false);
      setError("That code didn't work. Check it, or ask for a new one.");
      return;
    }
    router.replace(safeNext(searchParams.get("next")));
    router.refresh();
  }

  if (step.kind === "email") {
    return (
      <form onSubmit={sendCode} className="stack" noValidate>
        <div className="field">
          <label htmlFor="email" className="label">
            Work email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        {error ? (
          <p role="alert" className="alert alert-error">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Sending…" : "Send me a code"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="stack" noValidate>
      <p className="body-large">
        If {step.email} has access to Hub, we&apos;ve sent it a 6-digit code. It expires in 10 minutes.
      </p>
      <div className="field">
        <label htmlFor="code" className="label">
          6-digit code
        </label>
        <input
          id="code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          className="input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
        />
      </div>
      {error ? (
        <p id="code-error" role="alert" className="alert alert-error">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "Checking…" : "Sign in"}
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          setStep({ kind: "email" });
          setError(null);
        }}
      >
        Use a different email
      </button>
    </form>
  );
}
