"use client";

import { useActionState } from "react";
import { submitContact, ContactResult } from "@/app/(public)/contact/actions";

// Client form with the original markup and inline validation messages. Submits
// to a server action that stores the message in the database (no e-mail service
// in v1). Includes a hidden honeypot field for basic spam protection.
export default function ContactForm({ submitLabel }: { submitLabel: string }) {
  const [state, formAction, pending] = useActionState<ContactResult | null, FormData>(
    submitContact,
    null,
  );

  if (state?.ok) {
    return (
      <p className="form-status" role="status">
        Bedankt voor je bericht. We hebben het ontvangen en lezen het zorgvuldig.
      </p>
    );
  }

  return (
    <form action={formAction} noValidate>
      {/* Honeypot — hidden from real users. */}
      <div style={{ position: "absolute", left: "-9999px" }} aria-hidden="true">
        <label htmlFor="website">Laat dit veld leeg</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="form-field">
        <label htmlFor="veldNaam">Naam</label>
        <input className="form-input" type="text" id="veldNaam" name="naam" autoComplete="name" required />
      </div>
      <div className="form-field">
        <label htmlFor="veldEmail">E-mailadres</label>
        <input className="form-input" type="email" id="veldEmail" name="email" autoComplete="email" required />
      </div>
      <div className="form-field">
        <label htmlFor="veldOnderwerp">Onderwerp</label>
        <select className="form-select" id="veldOnderwerp" name="onderwerp" defaultValue="">
          <option value="">Kies een onderwerp…</option>
          <option value="Vraag">Vraag</option>
          <option value="Idee">Idee</option>
          <option value="Meedenken">Meedenken</option>
          <option value="Pers">Pers</option>
          <option value="Anders">Anders</option>
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="veldBericht">Bericht</label>
        <textarea className="form-textarea" id="veldBericht" name="bericht" required></textarea>
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Versturen…" : submitLabel}
      </button>
      {state?.error && (
        <p className="form-error show" role="alert" style={{ marginTop: "var(--space-3)" }}>
          {state.error}
        </p>
      )}
    </form>
  );
}
