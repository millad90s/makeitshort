import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/shortcode";
import { getLinkLimit } from "@/lib/plans";

function normalizeUrl(input: string): string | null {
  try {
    const url = new URL(input);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: { url?: string; title?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawUrl = body.url?.trim();
  if (!rawUrl) {
    return NextResponse.json({ error: "Please provide a URL." }, { status: 400 });
  }

  const url = normalizeUrl(rawUrl);
  if (!url) {
    return NextResponse.json(
      { error: "Please provide a valid http(s) URL." },
      { status: 400 }
    );
  }

  const title = body.title?.trim().slice(0, 200) || null;

  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Please sign in with Google to shorten links." },
      { status: 401 }
    );
  }

  const userId = session.user.id;

  const limit = getLinkLimit(session.user.plan);
  if (Number.isFinite(limit)) {
    const count = await prisma.link.count({ where: { userId } });
    if (count >= limit) {
      return NextResponse.json(
        {
          error: `You've reached your free plan limit of ${limit.toLocaleString()} links. Upgrade to Pro for unlimited links.`,
        },
        { status: 403 }
      );
    }
  }

  // Generate a unique short code, retrying on the rare collision.
  let code = generateCode();
  for (let attempts = 0; attempts < 5; attempts++) {
    const existing = await prisma.link.findUnique({ where: { code } });
    if (!existing) break;
    code = generateCode();
  }

  const link = await prisma.link.create({
    data: {
      code,
      url,
      title,
      userId,
    },
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? new URL(request.url).origin;

  return NextResponse.json({
    code: link.code,
    shortUrl: `${baseUrl}/${link.code}`,
    originalUrl: link.url,
    link: {
      id: link.id,
      code: link.code,
      url: link.url,
      title: link.title,
      clicks: link.clicks,
      createdAt: link.createdAt,
    },
  });
}
