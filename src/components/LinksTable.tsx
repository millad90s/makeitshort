"use client";

import { useState } from "react";

type LinkItem = {
  id: string;
  code: string;
  url: string;
  clicks: number;
  createdAt: string | Date;
};

export default function LinksTable({
  links,
  baseUrl,
}: {
  links: LinkItem[];
  baseUrl: string;
}) {
  const [items, setItems] = useState(links);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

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

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
        You haven&apos;t shortened any links yet. Paste one above to get
        started.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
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
                <td className="px-4 py-3 font-medium text-brand-700">
                  <a href={shortUrl} target="_blank" rel="noopener noreferrer">
                    {shortUrl.replace(/^https?:\/\//, "")}
                  </a>
                </td>
                <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                  {link.url}
                </td>
                <td className="px-4 py-3 text-slate-600">{link.clicks}</td>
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
  );
}
