import { redirect } from "next/navigation";
import Dashboard from "@/components/dashboard";
import { getCurrentUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";

const tones = ["bg-blue-50 text-blue-700", "bg-violet-50 text-violet-700", "bg-amber-50 text-amber-700", "bg-emerald-50 text-emerald-700"];

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const prisma = getPrismaClient();
  const where = user.role === "ADMIN" ? {} : { ownerId: user.id };
  const [records, websiteCount, databaseCount] = await Promise.all([
    prisma.website.findMany({
      where,
      include: { domains: { orderBy: [{ isPrimary: "desc" }, { domain: "asc" }], take: 1 } },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
    prisma.website.count({ where }),
    prisma.hostingDatabase.count({ where: user.role === "ADMIN" ? {} : { ownerId: user.id } }),
  ]);

  const websites = records.map((record, index) => {
    const domain = record.domains[0]?.domain ?? record.name;
    return {
      domain,
      folder: record.documentRoot,
      status: record.status === "ACTIVE" ? "Active" : record.status === "SUSPENDED" ? "Suspended" : "Pending",
      ssl: record.sslStatus === "ACTIVE" ? "Secured" : record.sslStatus === "EXPIRING" ? "Expiring" : "Not installed",
      updated: record.updatedAt.toLocaleDateString("id-ID"),
      initials: domain.split(".")[0].slice(0, 2).toUpperCase(),
      tone: tones[index % tones.length],
    };
  });

  return <Dashboard user={user} websites={websites} websiteCount={websiteCount} databaseCount={databaseCount} />;
}
