import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getPrismaClient } from "@/lib/prisma";
import { createDomainAction, deleteDomainAction, updateDomainAction } from "@/app/actions/hosting";
import { DeleteForm } from "@/components/hosting/delete-form";
import { Feedback, Field, HostingPanelShell, SectionCard, SelectField, StatusBadge } from "@/components/hosting/panel-shell";

export default async function DomainsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/login");

  const prisma = getPrismaClient();
  const websiteWhere = user.role === "ADMIN" ? {} : { ownerId: user.id };
  const [domains, websites] = await Promise.all([
    prisma.domain.findMany({
      where: user.role === "ADMIN" ? {} : { website: { is: { ownerId: user.id } } },
      include: { website: { include: { owner: { select: { name: true, email: true } } } } },
      orderBy: [{ isPrimary: "desc" }, { domain: "asc" }],
    }),
    prisma.website.findMany({ where: websiteWhere, include: { owner: { select: { name: true } } }, orderBy: { name: "asc" } }),
  ]);

  const websiteOptions = websites.map((website) => ({
    value: website.id,
    label: `${website.name}${user.role === "ADMIN" ? ` — ${website.owner.name}` : ""}`,
  }));

  return (
    <HostingPanelShell user={user} active="/domains" title="Domains" description="Kelola domain dan relasinya dengan website di CloudPanel. Perubahan DNS registrar belum dilakukan otomatis.">
      <Feedback success={params.success} error={params.error} />
      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.6fr)]">
        <SectionCard title="Add domain" description="Hubungkan domain tambahan ke salah satu website.">
          {websites.length === 0 ? <p className="rounded-xl bg-amber-50 p-4 text-[10px] leading-relaxed text-amber-700">Buat website terlebih dahulu sebelum menambahkan domain.</p> : (
            <form action={createDomainAction} className="space-y-4">
              <SelectField label="Website" name="websiteId" options={websiteOptions} />
              <Field label="Domain name" name="domain" placeholder="example.net" maxLength={253} />
              <SelectField label="Domain status" name="status" options={[{ value: "PENDING", label: "Pending" }, { value: "ACTIVE", label: "Active" }, { value: "EXPIRED", label: "Expired" }]} />
              <label className="flex items-center gap-2 text-[10px] font-medium text-slate-600"><input type="checkbox" name="isPrimary" className="h-4 w-4 accent-blue-600" /> Set as primary domain</label>
              <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-3 text-[10px] font-bold text-white hover:bg-blue-700">Add domain</button>
            </form>
          )}
        </SectionCard>

        <SectionCard title={`Registered domains (${domains.length})`} description="Domain yang tersimpan pada database CloudPanel.">
          {domains.length === 0 ? <div className="rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center"><div className="text-[12px] font-semibold text-slate-600">Belum ada domain</div><p className="mt-1 text-[10px] text-slate-400">Domain primary akan dibuat saat Anda menambahkan website.</p></div> : (
            <div className="space-y-3">
              {domains.map((domain) => (
                <article key={domain.id} className="rounded-xl border border-[#e9eef5] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><div className="break-all text-[12px] font-bold text-[#203657]">{domain.domain}</div><div className="mt-1 text-[9px] text-slate-400">Website: {domain.website.name}{user.role === "ADMIN" ? ` · Owner: ${domain.website.owner.name}` : ""}</div></div><div className="flex items-center gap-2">{domain.isPrimary && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[9px] font-semibold text-blue-700">Primary</span>}<StatusBadge value={domain.status} /></div></div>
                  <details className="mt-3 border-t border-slate-100 pt-3"><summary className="cursor-pointer text-[10px] font-semibold text-blue-600">Edit domain</summary>
                    <form action={updateDomainAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={domain.id} />
                      <div className="sm:col-span-2"><Field label="Domain name" name="domain" defaultValue={domain.domain} maxLength={253} /></div>
                      <SelectField label="Status" name="status" defaultValue={domain.status} options={[{ value: "PENDING", label: "Pending" }, { value: "ACTIVE", label: "Active" }, { value: "EXPIRED", label: "Expired" }]} />
                      <label className="flex items-center gap-2 self-end pb-3 text-[10px] font-medium text-slate-600"><input type="checkbox" name="isPrimary" defaultChecked={domain.isPrimary} className="h-4 w-4 accent-blue-600" /> Primary domain</label>
                      <div className="flex items-center gap-2 sm:col-span-2"><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-700">Save changes</button><DeleteForm action={deleteDomainAction} id={domain.id} label={`domain ${domain.domain}`} /></div>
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
