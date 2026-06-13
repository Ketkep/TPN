"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoginResult } from "@/app/admin/login/actions";

// Shared login form for admin and account. `action` is a bound server action.
export default function LoginForm({
  action,
  redirectTo,
}: {
  action: (prev: LoginResult | null, formData: FormData) => Promise<LoginResult>;
  redirectTo: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginResult | null, FormData>(action, null);

  useEffect(() => {
    if (state && !state.error) {
      router.replace(redirectTo);
      router.refresh();
    }
  }, [state, router, redirectTo]);

  return (
    <form action={formAction}>
      <div className="field">
        <label htmlFor="email">E-mailadres</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div className="field">
        <label htmlFor="password">Wachtwoord</label>
        <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="flash flash-error">{state.error}</p>}
      <button className="abtn abtn-primary" type="submit" disabled={pending} style={{ width: "100%", justifyContent: "center" }}>
        {pending ? "Bezig met inloggen…" : "Inloggen"}
      </button>
    </form>
  );
}
