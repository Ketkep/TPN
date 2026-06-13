"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { register } from "@/lib/actions/account";
import type { LoginResult } from "@/app/admin/login/actions";

// Public-styled registration form. On success (empty result) it redirects to
// the account overview.
export default function RegisterForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginResult | null, FormData>(
    register,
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
        <label htmlFor="name">Naam</label>
        <input
          className="form-input"
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
        />
      </div>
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
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>
      {state?.error && (
        <p className="form-error show" role="alert" style={{ marginBottom: "var(--space-3)" }}>
          {state.error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={pending} style={{ width: "100%", justifyContent: "center" }}>
        {pending ? "Bezig met registreren…" : "Account aanmaken"}
      </button>
    </form>
  );
}
