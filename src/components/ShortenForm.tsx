"use client";

import { useState, FormEvent } from "react";
import { signIn, useSession } from "next-auth/react";

export default function ShortenForm() {
  const { status } = useSession();
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setCopied(false);

    if (status !== "authenticated") {
      setError("Please sign in with Google to shorten links.");
      signIn("google", { callbackUrl: "/" });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setResult(data.shortUrl);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/50 sm:flex-row"
      >
        <input
          type="url"
          required
          placeholder="Paste a long link here…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 rounded-xl border-0 bg-slate-50 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Shortening…"
            : status === "authenticated"
              ? "Shorten"
              : "Sign in to shorten"}
        </button>
      </form>

      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 sm:flex-row">
          <a
            href={result}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all font-semibold text-brand-700 hover:underline"
          >
            {result}
          </a>
          <button
            onClick={handleCopy}
            className="shrink-0 rounded-lg bg-white px-4 py-2 text-sm font-medium text-brand-700 shadow-sm ring-1 ring-brand-200 transition hover:bg-brand-100"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
        </div>
      )}

      {status !== "authenticated" && (
        <p className="mt-4 text-center text-sm text-slate-500">
          Sign in with Google to start shortening links and manage them from
          your dashboard.
        </p>
      )}
    </div>
  );
}
