"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "../../_lib/supabase/browser";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      console.error(
        JSON.stringify({
          code: error.code ?? null,
          status: error.status ?? null,
          message: error.message,
        }),
      );

      if (error.status === 429 || error.code?.includes("rate_limit")) {
        setError("Trop de tentatives de connexion. Patientez avant de réessayer.");
      } else if (error.status !== undefined && error.status >= 500) {
        setError("Le service de connexion est temporairement indisponible. Réessayez plus tard.");
      } else if (error.status === 0 || (!error.status && !error.code)) {
        setError("Impossible de joindre le service de connexion. Vérifiez votre connexion.");
      } else {
        setError("Connexion impossible. Vérifiez vos identifiants et réessayez.");
      }
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md space-y-5 rounded-2xl border border-gray-200 dark:border-gray-700 p-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">COCO</h1>
          <p className="text-sm text-gray-500">Espace administrateur</p>
        </div>

        <div>
          <label htmlFor="email" className="block mb-2 text-sm font-medium">
            Adresse e-mail
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            placeholder="Votre adresse e-mail"
          />
        </div>

        <div>
          <label htmlFor="password" className="block mb-2 text-sm font-medium">
            Mot de passe
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3"
            placeholder="Votre mot de passe"
          />
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>

        <p className="text-center text-xs text-gray-500">Accès réservé à l’administrateur.</p>
      </form>
    </main>
  );
}
