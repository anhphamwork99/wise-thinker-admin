"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/overview";
  const enabled = hasSupabaseEnv();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const client = getSupabaseBrowserClient();
    if (!client) {
      setError("Supabase auth is not configured for the admin app.");
      setSubmitting(false);
      return;
    }

    const result = await client.auth.signInWithPassword({ email, password });
    if (result.error) {
      setError(result.error.message);
      setSubmitting(false);
      return;
    }

    router.replace(nextPath);
    router.refresh();
  };

  return (
    <main className="sign-page">
      <section className="sign-card">
        <p className="eyebrow">Wise Thinker Admin</p>
        <h1 className="page-title">Sign In</h1>
        <p className="page-subtitle">
          Platform operators use the same identity provider, but admin access is
          enforced by platform roles on the backend.
        </p>

        {!enabled ? (
          <div className="info-callout">
            Supabase variables are missing. In local mode, start the backend with
            `AUTH_ENABLED=false` and open the dashboard directly.
          </div>
        ) : null}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              className="input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
            />
          </div>

          {error ? <p className="empty-note">{error}</p> : null}

          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Signing In..." : "Continue"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}
