import { useEffect, useState, type FormEvent } from "react";

import { getAdminAccess, getAdminSupabaseClient } from "@/lib/admin/supabase";

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getAdminAccess()
      .then((access) => {
        if (active && access.status === "authorized") window.location.replace("/admin");
      })
      .catch((error: unknown) => {
        console.error("Unable to check the existing Vite admin session.", error);
        if (active) setErrorMessage("La session n’a pas pu être vérifiée. Réessayez.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const { error } = await getAdminSupabaseClient().auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Vite admin sign-in failed.", {
          code: error.code ?? null,
          status: error.status ?? null,
        });
        if (error.status === 429 || error.code?.includes("rate_limit")) {
          setErrorMessage("Trop de tentatives de connexion. Patientez avant de réessayer.");
        } else if (error.status !== undefined && error.status >= 500) {
          setErrorMessage("Le service de connexion est temporairement indisponible.");
        } else {
          setErrorMessage("Connexion impossible. Vérifiez vos identifiants et réessayez.");
        }
        return;
      }

      const access = await getAdminAccess();
      if (access.status !== "authorized") {
        setErrorMessage("Ce compte ne dispose pas des droits administrateur.");
        return;
      }
      window.location.assign("/admin");
    } catch (error) {
      console.error("Vite admin sign-in could not be completed.", error);
      setErrorMessage("La connexion n’a pas pu être vérifiée. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-8"
      >
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">COCO</h1>
          <p className="text-sm text-muted-foreground">Espace administrateur</p>
        </div>
        <div>
          <label htmlFor="admin-email" className="mb-2 block text-sm font-medium">
            Adresse e-mail
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-input bg-background px-4 py-3"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block text-sm font-medium">
            Mot de passe
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-input bg-background px-4 py-3"
          />
        </div>
        {errorMessage ? (
          <p role="alert" className="text-sm text-destructive">
            {errorMessage}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Connexion…" : "Se connecter"}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          Accès réservé aux comptes administrateurs.
        </p>
      </form>
    </main>
  );
}
