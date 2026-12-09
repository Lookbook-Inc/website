"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { FormState } from "./recovery-actions";
import styles from "./recovery.module.css";

type Step = "request" | "verify" | "update";

const labels = { request: "Send reset link", verify: "Continue", update: "Save new password" };

export function RecoveryForm({
  project, step, hasRecovery,
}: {
  project: string;
  step: Step;
  hasRecovery?: boolean;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [state, setState] = useState<FormState>({});
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    setPending(true);
    setState({});
    try {
      const response = await fetch(`/account/${project}/actions/${step}`, {
        method: "POST",
        body: new FormData(form),
      });
      const result: FormState = await response.json();
      if (result.next) {
        window.location.assign(result.next);
        return;
      }
      setState(result);
      if (result.success) form.reset();
    } catch {
      setState({ error: "We couldn’t complete the request. Please try again." });
    } finally {
      setPending(false);
    }
  }

  useEffect(() => {
    if (step !== "verify") return;
    const fragment = window.location.hash;
    const candidate = new URLSearchParams(fragment.slice(1)).get("token_hash");
    setToken((current) => candidate ?? current ?? "");
    // Keep the credential in memory for form submission and clear it from browser history.
    if (fragment) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [step]);

  if (state.success) return <p role="status">{state.success}</p>;
  if ((step === "verify" && token === "") || (step === "update" && !hasRecovery)) {
    return <p>Open the reset link from your email or request a fresh one.</p>;
  }

  return (
    <form
      method="post"
      action={`/account/${project}/actions/${step}`}
      onSubmit={submit}
      className={styles.form}
    >
      {step === "request" && (
        <label>
          Email
          <input name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
      )}
      {step === "verify" && <input type="hidden" name="token" value={token ?? ""} />}
      {step === "update" && (
        <>
          <label>
            New password
            <input name="password" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <label>
            Confirm new password
            <input name="confirmation" type="password" autoComplete="new-password" minLength={8} required />
          </label>
        </>
      )}
      {state.error && <p role="alert" className={styles.error}>{state.error}</p>}
      <button type="submit" disabled={pending || (step === "verify" && token === null)}>
        {pending ? "One moment…" : labels[step]}
      </button>
    </form>
  );
}

export function StripLegacyAuthFragment() {
  useEffect(() => {
    if (window.location.hash || window.location.search) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);
  return null;
}
