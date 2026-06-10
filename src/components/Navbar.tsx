"use client";

import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-50">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
            ⚡
          </span>
          MakeItShorter
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-brand-600">
            Home
          </Link>
          <Link href="/pricing" className="hover:text-brand-600">
            Pricing
          </Link>

          {status === "authenticated" && (
            <Link href="/dashboard" className="hover:text-brand-600">
              Dashboard
            </Link>
          )}

          {status === "loading" && (
            <span className="h-8 w-20 animate-pulse rounded-full bg-slate-100" />
          )}

          {status === "unauthenticated" && (
            <button
              onClick={() => signIn("google")}
              className="rounded-full bg-brand-600 px-4 py-2 text-white shadow-sm transition hover:bg-brand-700"
            >
              Sign in
            </button>
          )}

          {status === "authenticated" && (
            <div className="flex items-center gap-3">
              {session.user?.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.user.image}
                  alt={session.user.name ?? "User avatar"}
                  className="h-8 w-8 rounded-full border border-slate-200"
                />
              )}
              <button
                onClick={() => signOut()}
                className="rounded-full border border-slate-200 px-4 py-2 text-slate-600 transition hover:bg-slate-100"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
