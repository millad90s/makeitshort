"use client";

import { useState, FormEvent } from "react";

type LinkItem = {
  id: string;
  code: string;
  url: string;
  title: string | null;
  clicks: number;
  createdAt: string | Date;
};

export default function LinksManager({
  links,
  baseUrl,
  limit,
  isUnlimited,
  planLabel,
}: {
  links: LinkItem[];
  baseUrl: string;
  limit: number;
  isUnlimited: boolean;
  planLabel: string;
}) {
  const [items, setItems] = useState<LinkItem[]>(links);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, title }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setItems((prev) => [data.link as LinkItem, ...prev]);
      setUrl("");
      setTitle("");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy(id: string, shortUrl: string) {
    await navigator.clipboard.writeText(shortUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  function startEditing(link: LinkItem) {
    setEditingId(link.id);
    setEditingTitle(link.title ?? "");
  }

  async function saveTitle(id: string) {
    const newTitle = editingTitle.trim();
    setEditingId(null);

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });

      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, title: data.link.title } : item
          )
        );
      }
    } catch {
      // ignore — keep previous title on failure
    }
  }

  const used = items.length;
  const percentUsed = isUnlimited ? 0 : Math.min(100, (used / limit) * 100);

  return (
    <div>
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">{planLabel}</p>
            <p className="text-lg font-semibold text-slate-900">
              {used.toLocaleString()}
              {!isUnlimited && ` / ${limit.toLocaleString()}`} links used
            </p>
          </div>
          {!isUnlimited && (
            <a
              href="/pricing"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Upgrade
            </a>
          )}
        </div>
        {!isUnlimited && (
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-600 transition-all"
              style={{ width: `${percentUsed}%` }}
            />
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row"
      >
        <input
          type="text"
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-xl border-0 bg-slate-50 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 sm:w-48"
        />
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
          {loading ? "Shortening…" : "Shorten"}
        </button>
      </form>

      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          Your links
        </h2>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
            You haven&apos;t shortened any links yet. Paste one above to get
            started.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Short link</th>
                  <th className="px-4 py-3 font-medium">Destination</th>
                  <th className="px-4 py-3 font-medium">Clicks</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((link) => {
                  const shortUrl = `${baseUrl}/${link.code}`;
                  return (
                    <tr key={link.id}>
                      <td className="max-w-[10rem] px-4 py-3 font-medium text-slate-900">
                        {editingId === link.id ? (
                          <input
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => saveTitle(link.id)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveTitle(link.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            placeholder="Untitled"
                            className="w-full rounded-lg border border-brand-200 bg-brand-50 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                          />
                        ) : (
                          <button
                            onClick={() => startEditing(link)}
                            className="block w-full truncate text-left hover:text-brand-700"
                            title="Click to edit title"
                          >
                            {link.title || (
                              <span className="text-slate-400">
                                Add title
                              </span>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-brand-700">
                        <a
                          href={shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {shortUrl.replace(/^https?:\/\//, "")}
                        </a>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                        {link.url}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {link.clicks}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {new Date(link.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleCopy(link.id, shortUrl)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                          >
                            {copiedId === link.id ? "Copied!" : "Copy"}
                          </button>
                          <button
                            onClick={() => handleDelete(link.id)}
                            disabled={deletingId === link.id}
                            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === link.id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
