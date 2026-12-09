import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";
import { createFtpAccountAction, deleteFtpAccountAction, updateFtpAccountAction } from "@/app/actions/hosting";
import { DeleteForm } from "@/components/hosting/delete-form";
import { Feedback, Field, HostingPanelShell, SectionCard, SelectField, StatusBadge } from "@/components/hosting/panel-shell";

export default async function FtpAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const prisma = getPrismaClient();
  const ownerWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };
  const [accounts, websites, users] = await Promise.all([
    prisma.ftpAccount.findMany({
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
    <HostingPanelShell user={user} active="/ftp-accounts" title="FTP Accounts" description="Kelola metadata akun FTP dan direktori akses. Akun sistem Linux/FTP belum dibuat secara otomatis pada tahap ini.">
      <Feedback success={params.success} error={params.error} />
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.6fr)]">
        <SectionCard title="Register FTP account" description="Daftarkan username dan direktori root yang direncanakan.">
          <form action={createFtpAccountAction} className="space-y-4">
            {user.role === "ADMIN" && <SelectField label="Resource owner" name="ownerId" options={[{ value: user.id, label: `Me — ${user.name}` }, ...users.filter((item) => item.id !== user.id).map((item) => ({ value: item.id, label: `${item.name} (${item.email})` }))]} />}
            <Field label="FTP username" name="username" placeholder="ftp_example" maxLength={64} />
            <Field label="Root directory" name="rootPath" placeholder="/home/example.com/public_html" maxLength={255} />
            <SelectField label="Linked website (optional)" name="websiteId" required={false} options={[{ value: "", label: "No linked website" }, ...websites.map((website) => ({ value: website.id, label: `${website.name}${user.role === "ADMIN" ? ` — ${website.owner.name}` : ""}` }))]} />
            <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3 text-[9px] leading-relaxed text-amber-800">Metadata only: password FTP tidak dikumpulkan atau disimpan. Pembuatan akun Linux, konfigurasi vsftpd, dan pembatasan filesystem memerlukan provisioning service khusus.</div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-3 text-[10px] font-bold text-white hover:bg-blue-700">Save FTP record</button>
          </form>
        </SectionCard>

        <SectionCard title={`Registered FTP accounts (${accounts.length})`} description={user.role === "ADMIN" ? "Akun FTP dari seluruh akun pengguna." : "Akun FTP yang terdaftar pada akun Anda."}>
          {accounts.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center"><div className="text-[12px] font-semibold text-slate-600">Belum ada akun FTP</div><p className="mt-1 text-[10px] text-slate-400">Tambahkan metadata akun FTP menggunakan formulir di sebelah kiri.</p></div> : (
            <div className="space-y-3">
              {accounts.map((account) => (
                <article key={account.id} className="rounded-xl border border-[#e9eef5] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-mono text-[12px] font-bold text-[#203657]">{account.username}</div><div className="mt-1 break-all text-[9px] text-slate-500">{account.rootPath}</div></div><StatusBadge value={account.status} /></div>
                  <div className="mt-3 grid gap-2 text-[9px] text-slate-500 sm:grid-cols-2"><div><span className="text-slate-400">Website: </span>{account.website?.name ?? "Not linked"}</div>{user.role === "ADMIN" && <div><span className="text-slate-400">Owner: </span>{account.owner.name}</div>}</div>
                  <details className="mt-3 border-t border-slate-100 pt-3"><summary className="cursor-pointer text-[10px] font-semibold text-blue-600">Edit FTP record</summary>
                    <form action={updateFtpAccountAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={account.id} />
                      <Field label="FTP username" name="username" defaultValue={account.username} maxLength={64} />
                      <Field label="Root directory" name="rootPath" defaultValue={account.rootPath} maxLength={255} />
                      <SelectField label="Status" name="status" defaultValue={account.status} options={[{ value: "ACTIVE", label: "Active" }, { value: "DISABLED", label: "Disabled" }]} />
                      <div className="flex items-center gap-2 sm:col-span-2"><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-700">Save changes</button><DeleteForm action={deleteFtpAccountAction} id={account.id} label={`FTP account ${account.username}`} /></div>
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
