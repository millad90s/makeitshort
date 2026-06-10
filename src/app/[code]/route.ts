import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  const link = await prisma.link.findUnique({ where: { code: params.code } });

  if (!link) {
    return NextResponse.redirect(new URL("/?notfound=1", request.url));
  }

  // Fire-and-forget click increment so the redirect isn't delayed.
  prisma.link
    .update({ where: { id: link.id }, data: { clicks: { increment: 1 } } })
    .catch(() => {});

  return NextResponse.redirect(link.url);
}
