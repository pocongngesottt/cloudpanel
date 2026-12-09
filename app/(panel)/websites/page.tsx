import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";
import { createWebsiteAction, deleteWebsiteAction, updateWebsiteAction } from "@/app/actions/hosting";
import { DeleteForm } from "@/components/hosting/delete-form";
import { Feedback, Field, HostingPanelShell, SectionCard, SelectField, StatusBadge } from "@/components/hosting/panel-shell";

export default async function WebsitesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const prisma = getPrismaClient();
  const where = user.role === "ADMIN" ? {} : { ownerId: user.id };
  const [websites, users] = await Promise.all([
    prisma.website.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        domains: { orderBy: [{ isPrimary: "desc" }, { domain: "asc" }] },
        _count: { select: { hostingDatabases: true, ftpAccounts: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    user.role === "ADMIN"
      ? prisma.user.findMany({ where: { isActive: true }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" } })
      : Promise.resolve([]),
  ]);

  return (
    <HostingPanelShell user={user} active="/websites" title="Websites" description="Kelola website yang terdaftar pada akun hosting. Data disimpan di MySQL; provisioning web server Linux belum dijalankan pada tahap ini.">
      <Feedback success={params.success} error={params.error} />
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.6fr)]">
        <SectionCard title="Add website" description="Tambahkan metadata website dan domain utamanya.">
          <form action={createWebsiteAction} className="space-y-4">
            {user.role === "ADMIN" && <SelectField label="Resource owner" name="ownerId" options={[{ value: user.id, label: `Me — ${user.name}` }, ...users.filter((item) => item.id !== user.id).map((item) => ({ value: item.id, label: `${item.name} (${item.email})` }))]} />}
            <Field label="Website name" name="name" placeholder="Company Website" maxLength={120} />
            <Field label="Primary domain" name="domain" placeholder="example.com" maxLength={253} />
            <Field label="Document root (optional)" name="documentRoot" placeholder="/home/example.com/public_html" required={false} maxLength={255} />
            <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[9px] leading-relaxed text-blue-700">CloudPanel menyimpan konfigurasi website dan membuat domain primary berstatus Pending. Direktori, virtual host Nginx, DNS, dan SSL belum dibuat secara otomatis.</div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-3 text-[10px] font-bold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700">Create website</button>
          </form>
        </SectionCard>

        <SectionCard title={`Registered websites (${websites.length})`} description={user.role === "ADMIN" ? "Seluruh website dari semua akun pengguna." : "Website yang dimiliki akun Anda."}>
          {websites.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center"><div className="text-[12px] font-semibold text-slate-600">Belum ada website</div><p className="mt-1 text-[10px] text-slate-400">Gunakan formulir Add website untuk menambahkan website pertama.</p></div>
          ) : (
            <div className="space-y-3">
              {websites.map((website) => (
                <article key={website.id} className="rounded-xl border border-[#e9eef5] p-4 transition hover:border-blue-200">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0"><div className="truncate text-[12px] font-bold text-[#203657]">{website.name}</div><div className="mt-1 text-[10px] text-blue-600">{website.domains.find((domain) => domain.isPrimary)?.domain ?? website.domains[0]?.domain ?? "No domain"}</div><div className="mt-2 flex flex-wrap items-center gap-2"><StatusBadge value={website.status} /><StatusBadge value={website.sslStatus} /></div></div>
                    <div className="text-right text-[9px] text-slate-400"><div>{website._count.hostingDatabases} database · {website._count.ftpAccounts} FTP</div><div className="mt-1">Updated {website.updatedAt.toLocaleDateString("id-ID")}</div></div>
                  </div>
                  <div className="mt-3 grid gap-1 text-[9px] text-slate-500 sm:grid-cols-2"><div><span className="text-slate-400">Document root: </span><span className="break-all font-medium">{website.documentRoot}</span></div>{user.role === "ADMIN" && <div><span className="text-slate-400">Owner: </span>{website.owner.name} · {website.owner.email}</div>}</div>
                  <details className="mt-4 border-t border-slate-100 pt-3">
                    <summary className="cursor-pointer text-[10px] font-semibold text-blue-600">Edit website details</summary>
                    <form action={updateWebsiteAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={website.id} />
                      <Field label="Website name" name="name" defaultValue={website.name} maxLength={120} />
                      <Field label="Document root" name="documentRoot" defaultValue={website.documentRoot} maxLength={255} />
                      <SelectField label="Website status" name="status" defaultValue={website.status} options={[{ value: "PENDING", label: "Pending" }, { value: "ACTIVE", label: "Active" }, { value: "SUSPENDED", label: "Suspended" }]} />
                      <SelectField label="SSL status" name="sslStatus" defaultValue={website.sslStatus} options={[{ value: "NOT_INSTALLED", label: "Not installed" }, { value: "ACTIVE", label: "Active" }, { value: "EXPIRING", label: "Expiring" }]} />
                      <div className="flex flex-wrap items-center gap-2 sm:col-span-2"><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-700">Save changes</button><DeleteForm action={deleteWebsiteAction} id={website.id} label={`website ${website.name}`} /></div>
                    </form>
                  </details>
                </article>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </HostingPanelShell>
  );
}
