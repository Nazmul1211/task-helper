"use client";

import { useState, type FormEvent } from "react";

export function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not sign in.");
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setPending(false);
    }
  }

  const inputClass = "w-full rounded-md border border-[#e5e7eb] px-3 py-2 outline-none focus:border-[#5b4ff0]";

  return (
    <main className="grid min-h-screen place-items-center bg-[#fafbfc] p-5 text-[#1f2937]">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5 rounded-xl border border-[#e5e7eb] bg-white p-7 shadow-sm">
        <h1 className="text-xl font-semibold">Sign in to Task Helper</h1>
        <label className="block space-y-1 text-sm font-medium">
          <span>Email</span>
          <input name="email" type="email" autoComplete="username" required className={inputClass} />
        </label>
        <label className="block space-y-1 text-sm font-medium">
          <span>Password</span>
          <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="w-full rounded-md bg-[#5b4ff0] px-3 py-2 text-sm font-medium text-white hover:bg-[#4c3fe2] disabled:opacity-50">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
