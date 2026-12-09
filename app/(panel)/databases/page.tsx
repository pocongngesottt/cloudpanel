import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";
import { createHostingDatabaseAction, deleteHostingDatabaseAction, updateHostingDatabaseAction } from "@/app/actions/hosting";
import { DeleteForm } from "@/components/hosting/delete-form";
import { Feedback, Field, HostingPanelShell, SectionCard, SelectField, StatusBadge } from "@/components/hosting/panel-shell";

export default async function DatabasesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const prisma = getPrismaClient();
  const ownerWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };
  const [databases, websites, users] = await Promise.all([
    prisma.hostingDatabase.findMany({
      where: ownerWhere,
      include: { owner: { select: { name: true, email: true } }, website: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.website.findMany({ where: ownerWhere, include: { owner: { select: { name: true } } }, orderBy: { name: "asc" } }),
    user.role === "ADMIN"
      ? prisma.user.findMany({ where: { isActive: true }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" } })
      : Promise.resolve([]),
  ]);

  return (
    <HostingPanelShell user={user} active="/databases" title="Databases" description="Kelola metadata database hosting dan relasinya dengan website. Tahap ini belum membuat database atau user MySQL secara fisik di server.">
      <Feedback success={params.success} error={params.error} />
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.6fr)]">
        <SectionCard title="Register hosting database" description="Daftarkan nama database dan user yang akan diprovisikan pada tahap integrasi server.">
          <form action={createHostingDatabaseAction} className="space-y-4">
            {user.role === "ADMIN" && <SelectField label="Resource owner" name="ownerId" options={[{ value: user.id, label: `Me — ${user.name}` }, ...users.filter((item) => item.id !== user.id).map((item) => ({ value: item.id, label: `${item.name} (${item.email})` }))]} />}
            <Field label="Display name" name="name" placeholder="Main application database" maxLength={120} />
            <Field label="Database name" name="databaseName" placeholder="cp_example_db" maxLength={64} />
            <Field label="Database username" name="databaseUser" placeholder="cp_example_user" maxLength={32} />
            <Field label="Database host" name="databaseHost" defaultValue="localhost" maxLength={191} />
            <SelectField label="Linked website (optional)" name="websiteId" required={false} options={[{ value: "", label: "No linked website" }, ...websites.map((website) => ({ value: website.id, label: `${website.name}${user.role === "ADMIN" ? ` — ${website.owner.name}` : ""}` }))]} />
            <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-[9px] leading-relaxed text-amber-800">Metadata only: belum menjalankan CREATE DATABASE, CREATE USER, GRANT, atau menyimpan password database eksternal.</div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-3 text-[10px] font-bold text-white hover:bg-blue-700">Save database record</button>
          </form>
        </SectionCard>

        <SectionCard title={`Registered databases (${databases.length})`} description={user.role === "ADMIN" ? "Database hosting dari seluruh akun pengguna." : "Database hosting yang terdaftar pada akun Anda."}>
          {databases.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center"><div className="text-[12px] font-semibold text-slate-600">Belum ada database hosting</div><p className="mt-1 text-[10px] text-slate-400">Tambahkan metadata database menggunakan formulir di sebelah kiri.</p></div> : (
            <div className="space-y-3">
              {databases.map((database) => (
                <article key={database.id} className="rounded-xl border border-[#e9eef5] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[12px] font-bold text-[#203657]">{database.name}</div><div className="mt-1 break-all font-mono text-[10px] text-blue-600">{database.databaseName}</div></div><StatusBadge value={database.status} /></div>
                  <div className="mt-3 grid gap-2 text-[9px] text-slate-500 sm:grid-cols-2"><div><span className="text-slate-400">Username: </span><span className="font-mono">{database.databaseUser}</span></div><div><span className="text-slate-400">Host: </span>{database.databaseHost}</div><div><span className="text-slate-400">Website: </span>{database.website?.name ?? "Not linked"}</div>{user.role === "ADMIN" && <div><span className="text-slate-400">Owner: </span>{database.owner.name}</div>}</div>
                  <details className="mt-3 border-t border-slate-100 pt-3"><summary className="cursor-pointer text-[10px] font-semibold text-blue-600">Edit database record</summary>
                    <form action={updateHostingDatabaseAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={database.id} />
                      <Field label="Display name" name="name" defaultValue={database.name} maxLength={120} />
                      <Field label="Database name" name="databaseName" defaultValue={database.databaseName} maxLength={64} />
                      <Field label="Database username" name="databaseUser" defaultValue={database.databaseUser} maxLength={32} />
                      <Field label="Database host" name="databaseHost" defaultValue={database.databaseHost} maxLength={191} />
                      <SelectField label="Status" name="status" defaultValue={database.status} options={[{ value: "ACTIVE", label: "Active" }, { value: "SUSPENDED", label: "Suspended" }]} />
                      <div className="flex items-center gap-2 sm:col-span-2"><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-700">Save changes</button><DeleteForm action={deleteHostingDatabaseAction} id={database.id} label={`database ${database.databaseName}`} /></div>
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
