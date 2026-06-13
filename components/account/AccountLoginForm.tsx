"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { accountLogin } from "@/lib/actions/account";
import type { LoginResult } from "@/app/admin/login/actions";

// Public-styled login form (uses form-field/form-input/btn classes) so the
// account login matches the public house style instead of the admin chrome.
export default function AccountLoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginResult | null, FormData>(
    accountLogin,
    null,
  );

  useEffect(() => {
    if (state && !state.error) {
      router.replace("/account");
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} noValidate>
      <div className="form-field">
        <label htmlFor="email">E-mailadres</label>
        <input
          className="form-input"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div className="form-field">
        <label htmlFor="password">Wachtwoord</label>
        <input
          className="form-input"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {state?.error && (
        <p className="form-error show" role="alert" style={{ marginBottom: "var(--space-3)" }}>
          {state.error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending} style={{ width: "100%", justifyContent: "center" }}>
        {pending ? "Bezig met inloggen…" : "Inloggen"}
      </button>
    </form>
  );
}
