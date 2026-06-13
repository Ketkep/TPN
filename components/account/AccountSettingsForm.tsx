"use client";

import { useState, useTransition } from "react";
import {
  updateName,
  changePassword,
  changeEmail,
  deleteAccount,
  type ActionResult,
} from "@/lib/actions/account";

interface Props {
  user: { name: string; email: string };
}

type Status = { ok?: boolean; error?: string } | null;

function StatusMessage({ status }: { status: Status }) {
  if (!status) return null;
  if (status.error) {
    return (
      <p className="form-error show" role="alert" style={{ marginTop: "var(--space-3)" }}>
        {status.error}
      </p>
    );
  }
  if (status.ok) {
    return (
      <p className="form-status" role="status" style={{ marginTop: "var(--space-3)" }}>
        Opgeslagen.
      </p>
    );
  }
  return null;
}

export default function AccountSettingsForm({ user }: Props) {
  const [isPending, startTransition] = useTransition();

  const [nameStatus, setNameStatus] = useState<Status>(null);
  const [pwStatus, setPwStatus] = useState<Status>(null);
  const [emailStatus, setEmailStatus] = useState<Status>(null);
  const [deleteStatus, setDeleteStatus] = useState<Status>(null);

  const run = (
    action: (fd: FormData) => Promise<ActionResult>,
    formData: FormData,
    setStatus: (s: Status) => void,
    resetForm?: HTMLFormElement,
  ) => {
    startTransition(async () => {
      const result = await action(formData);
      setStatus(result);
      if (result.ok && resetForm) resetForm.reset();
    });
  };

  return (
    <div className="account-settings">
      {/* Naam wijzigen */}
      <section className="contact-aside reveal" style={{ marginBottom: "var(--space-5)" }}>
        <h2>Naam wijzigen</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(updateName, new FormData(e.currentTarget), setNameStatus, e.currentTarget);
          }}
        >
          <div className="form-field">
            <label htmlFor="set-name">Naam</label>
            <input
              className="form-input"
              id="set-name"
              name="name"
              type="text"
              autoComplete="name"
              defaultValue={user.name}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={isPending}>
            Naam opslaan
          </button>
          <StatusMessage status={nameStatus} />
        </form>
      </section>

      {/* Wachtwoord wijzigen */}
      <section className="contact-aside reveal" style={{ marginBottom: "var(--space-5)" }}>
        <h2>Wachtwoord wijzigen</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(changePassword, new FormData(e.currentTarget), setPwStatus, e.currentTarget);
          }}
        >
          <div className="form-field">
            <label htmlFor="set-current">Huidig wachtwoord</label>
            <input
              className="form-input"
              id="set-current"
              name="current"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="set-next">Nieuw wachtwoord</label>
            <input
              className="form-input"
              id="set-next"
              name="next"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={isPending}>
            Wachtwoord opslaan
          </button>
          <StatusMessage status={pwStatus} />
        </form>
      </section>

      {/* E-mail wijzigen */}
      <section className="contact-aside reveal" style={{ marginBottom: "var(--space-5)" }}>
        <h2>E-mailadres wijzigen</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(changeEmail, new FormData(e.currentTarget), setEmailStatus, e.currentTarget);
          }}
        >
          <div className="form-field">
            <label htmlFor="set-email">Nieuw e-mailadres</label>
            <input
              className="form-input"
              id="set-email"
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={user.email}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="set-email-pw">Huidig wachtwoord</label>
            <input
              className="form-input"
              id="set-email-pw"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={isPending}>
            E-mailadres opslaan
          </button>
          <StatusMessage status={emailStatus} />
        </form>
      </section>

      {/* Account verwijderen */}
      <section className="contact-aside reveal">
        <h2>Account verwijderen</h2>
        <p>
          Dit verwijdert je account definitief. Deze actie kan niet ongedaan worden gemaakt.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (!window.confirm("Weet je zeker dat je je account definitief wilt verwijderen?")) {
              return;
            }
            // deleteAccount redirects on success; only errors return.
            run(deleteAccount, new FormData(form), setDeleteStatus);
          }}
        >
          <div className="form-field">
            <label htmlFor="del-password">Bevestig met je wachtwoord</label>
            <input
              className="form-input"
              id="del-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <button className="btn btn-secondary" type="submit" disabled={isPending}>
            Account definitief verwijderen
          </button>
          <StatusMessage status={deleteStatus} />
        </form>
      </section>
    </div>
  );
}
