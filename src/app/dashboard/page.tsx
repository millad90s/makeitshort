import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLinkLimit } from "@/lib/plans";
import LinksManager from "@/components/LinksManager";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const links = await prisma.link.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const limit = getLinkLimit(session.user.plan);
  const isUnlimited = !Number.isFinite(limit);
  const planLabel = session.user.plan === "PRO" ? "Pro plan" : "Free plan";

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome{session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}
        </h1>
        <p className="text-slate-600">
          Manage your shortened links and keep an eye on your usage.
        </p>
      </div>

      <div className="mt-8">
        <LinksManager
          links={links}
          baseUrl={baseUrl}
          limit={isUnlimited ? 0 : limit}
          isUnlimited={isUnlimited}
          planLabel={planLabel}
        />
      </div>
    </div>
  );
}
