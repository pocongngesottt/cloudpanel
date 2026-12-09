import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import type { SessionUser } from "@/lib/session";
import { Activity, Cloud, Database, FileText, Globe2, LayoutDashboard, LogOut, Network, Server, Settings2, ShieldCheck, Users } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/websites", label: "Websites", icon: Globe2 },
  { href: "/domains", label: "Domains", icon: Network },
  { href: "/databases", label: "Databases", icon: Database },
  { href: "/ftp-accounts", label: "FTP Accounts", icon: Server },
];

export function HostingPanelShell({
  user,
  active,
  title,
  description,
  children,
}: {
  user: SessionUser;
  active: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[254px] flex-col border-r border-[#e8edf4] bg-white lg:flex">
        <Link href="/dashboard" className="flex h-[78px] items-center gap-3 border-b border-[#edf1f6] px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-900/15"><Cloud size={22} /></span>
          <span><span className="block text-[17px] font-bold tracking-[-0.6px] text-[#172b4d]">Cloud<span className="text-blue-600">Panel</span></span><span className="mt-0.5 block text-[8px] font-bold tracking-[1.5px] text-slate-400">SERVER CONTROL CENTER</span></span>
        </Link>
        <nav className="flex-1 space-y-1 px-4 py-6">
          <div className="mb-3 px-3 text-[9px] font-bold tracking-[1.5px] text-slate-400">HOSTING MANAGEMENT</div>
          {links.map((item) => {
            const selected = active === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-semibold transition ${selected ? "bg-[#edf4ff] text-[#245fda]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}>
                <item.icon size={17} strokeWidth={selected ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {user.role === "ADMIN" && (
            <>
              <div className="mb-3 mt-8 px-3 text-[9px] font-bold tracking-[1.5px] text-slate-400">ADMINISTRATION</div>
              <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-medium text-slate-400"><Users size={17} /> User Management <span className="ml-auto text-[8px]">LATER</span></div>
              <div className="flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] font-medium text-slate-400"><Activity size={17} /> Activity Logs <span className="ml-auto text-[8px]">LATER</span></div>
            </>
          )}
        </nav>
        <div className="border-t border-[#edf1f6] p-4">
          <div className="rounded-xl bg-[#f5f8fd] p-3 text-[10px] leading-relaxed text-slate-500"><div className="mb-1 flex items-center gap-2 font-semibold text-[#203657]"><ShieldCheck size={14} className="text-blue-600" /> Resource access</div>{user.role === "ADMIN" ? "Administrator access: all customer resources." : "User access: resources assigned to your account."}</div>
          <div className="mt-4 flex items-center justify-between text-[9px] text-slate-400"><span>CloudPanel v0.4.0</span><span>© 2026</span></div>
        </div>
      </aside>

      <main className="min-h-screen lg:pl-[254px]">
        <header className="sticky top-0 z-20 border-b border-[#e8edf4] bg-white/95 px-4 py-3 backdrop-blur sm:px-7">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0"><div className="text-[9px] font-semibold uppercase tracking-[1.3px] text-blue-600">CloudPanel / Hosting</div><div className="mt-1 truncate text-[14px] font-bold text-[#1c3151]">{title}</div></div>
            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8efff] text-[10px] font-bold text-blue-700">{initials}</div>
              <div className="hidden sm:block"><div className="text-[10px] font-bold text-[#263b5b]">{user.name}</div><div className="text-[8px] text-slate-400">{user.role === "ADMIN" ? "Administrator" : "Hosting user"}</div></div>
              <form action={logoutAction}><button type="submit" title="Sign out" className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"><LogOut size={16} /></button></form>
            </div>
          </div>
          <nav className="mt-3 flex gap-1 overflow-x-auto pb-0.5 lg:hidden">
            {links.map((item) => <Link key={item.href} href={item.href} className={`whitespace-nowrap rounded-lg px-3 py-2 text-[10px] font-semibold ${active === item.href ? "bg-blue-50 text-blue-700" : "text-slate-500 hover:bg-slate-50"}`}>{item.label}</Link>)}
          </nav>
        </header>

        <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8">
          <div className="mb-6"><div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[1.3px] text-blue-600"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Resource management</div><h1 className="text-[24px] font-bold tracking-[-1px] text-[#172d4e] sm:text-[27px]">{title}</h1><p className="mt-1.5 text-[11px] text-slate-400">{description}</p></div>
          {children}
          <footer className="mt-8 border-t border-[#e8edf4] py-5 text-[9px] text-slate-400">© 2026 CloudPanel · Hosting workspace</footer>
        </div>
      </main>
    </div>
  );
}

export function Feedback({ success, error }: { success?: string; error?: string }) {
  if (!success && !error) return null;
  return (
    <div className={`mb-5 rounded-xl border px-4 py-3 text-[11px] ${error ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`} role="status">
      {error || success}
    </div>
  );
}

export function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return <section className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5 sm:p-6"><div className="mb-5"><h2 className="text-[13px] font-bold text-[#1c3151]">{title}</h2>{description && <p className="mt-1 text-[10px] text-slate-400">{description}</p>}</div>{children}</section>;
}

export function Field({ label, name, placeholder, defaultValue, required = true, type = "text", maxLength }: { label: string; name: string; placeholder?: string; defaultValue?: string; required?: boolean; type?: string; maxLength?: number }) {
  return <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-slate-600">{label}</span><input name={name} type={type} required={required} maxLength={maxLength} defaultValue={defaultValue} placeholder={placeholder} className="h-10 w-full rounded-lg border border-[#e5eaf1] bg-[#fbfcfe] px-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-300 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-50" /></label>;
}

export function SelectField({ label, name, options, defaultValue, required = true }: { label: string; name: string; options: { value: string; label: string }[]; defaultValue?: string; required?: boolean }) {
  return <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-slate-600">{label}</span><select name={name} required={required} defaultValue={defaultValue ?? options[0]?.value} className="h-10 w-full rounded-lg border border-[#e5eaf1] bg-[#fbfcfe] px-3 text-[11px] text-slate-700 outline-none focus:border-blue-400 focus:bg-white">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}

export function StatusBadge({ value }: { value: string }) {
  const positive = ["ACTIVE"].includes(value);
  const warning = ["PENDING", "EXPIRING"].includes(value);
  const label = value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold ${positive ? "bg-emerald-50 text-emerald-700" : warning ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>{label}</span>;
}
