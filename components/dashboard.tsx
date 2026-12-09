"use client";

import { useMemo, useState, type ComponentType, type FormEvent } from "react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  Clock3,
  Cloud,
  Code2,
  Database,
  Download,
  ExternalLink,
  FileText,
  FolderClosed,
  Globe2,
  HardDrive,
  LayoutDashboard,
  LifeBuoy,
  LockKeyhole,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Server,
  Settings2,
  ShieldCheck,
  X,
  Zap,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import type { SessionUser } from "@/lib/session";

type NavItem = {
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number }>;
  badge?: string;
  disabled?: boolean;
};

type Website = {
  domain: string;
  folder: string;
  status: "Active" | "Pending";
  ssl: "Secured" | "Expiring";
  updated: string;
  initials: string;
  tone: string;
};

const navGroups: { title: string; items: NavItem[] }[] = [
  { title: "OVERVIEW", items: [{ label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "HOSTING",
    items: [
      { label: "Websites", icon: Globe2, badge: "12" },
      { label: "Domains", icon: Code2 },
      { label: "Databases", icon: Database },
      { label: "File Manager", icon: FolderClosed },
      { label: "FTP Accounts", icon: Download },
    ],
  },
  {
    title: "SECURITY & BACKUP",
    items: [
      { label: "SSL / TLS", icon: LockKeyhole },
      { label: "Backups", icon: HardDrive },
      { label: "Firewall", icon: ShieldCheck },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { label: "Resource Usage", icon: Activity },
      { label: "Activity Logs", icon: FileText },
    ],
  },
  { title: "ADMINISTRATION", items: [{ label: "User Management", icon: Users }] },
];

const userNavGroups = navGroups
  .map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      !["Firewall", "Resource Usage", "User Management"].includes(item.label),
    ),
  }))
  .filter((group) => group.items.length > 0);

const initialWebsites: Website[] = [
  { domain: "acme-studio.com", folder: "/public_html/acme", status: "Active", ssl: "Secured", updated: "2 min ago", initials: "AS", tone: "bg-blue-50 text-blue-700" },
  { domain: "northernlabs.id", folder: "/public_html/northern", status: "Active", ssl: "Secured", updated: "18 min ago", initials: "NL", tone: "bg-violet-50 text-violet-700" },
  { domain: "kreatifspace.co", folder: "/public_html/kreatif", status: "Active", ssl: "Expiring", updated: "1 hour ago", initials: "KS", tone: "bg-amber-50 text-amber-700" },
  { domain: "myportfolio.dev", folder: "/public_html/portfolio", status: "Pending", ssl: "Secured", updated: "Yesterday", initials: "MP", tone: "bg-emerald-50 text-emerald-700" },
];

const userWebsites: Website[] = [
  { domain: "mybusiness.id", folder: "/home/user/public_html/mybusiness", status: "Active", ssl: "Secured", updated: "12 min ago", initials: "MB", tone: "bg-blue-50 text-blue-700" },
  { domain: "portfolio-user.dev", folder: "/home/user/public_html/portfolio", status: "Pending", ssl: "Expiring", updated: "Yesterday", initials: "PU", tone: "bg-violet-50 text-violet-700" },
];

const adminActivities = [
  { title: "SSL certificate renewed", detail: "acme-studio.com", time: "10 minutes ago", icon: LockKeyhole, color: "bg-emerald-50 text-emerald-600" },
  { title: "New database created", detail: "northern_store", time: "34 minutes ago", icon: Database, color: "bg-blue-50 text-blue-600" },
  { title: "Backup completed", detail: "Daily backup · 2.4 GB", time: "2 hours ago", icon: HardDrive, color: "bg-violet-50 text-violet-600" },
  { title: "Website deployed", detail: "kreatifspace.co", time: "Yesterday, 16:42", icon: Globe2, color: "bg-amber-50 text-amber-600" },
];

const userActivities = [
  { title: "Website deployment queued", detail: "portfolio-user.dev", time: "25 minutes ago", icon: Globe2, color: "bg-blue-50 text-blue-600" },
  { title: "SSL certificate checked", detail: "mybusiness.id", time: "2 hours ago", icon: LockKeyhole, color: "bg-emerald-50 text-emerald-600" },
  { title: "Storage usage updated", detail: "6.4 GB of 10 GB", time: "Yesterday", icon: HardDrive, color: "bg-violet-50 text-violet-600" },
];

function BrandMark() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-900/15">
      <Cloud size={23} strokeWidth={2.2} />
    </div>
  );
}

function Sidebar({ mobileOpen, onClose, user }: { mobileOpen: boolean; onClose: () => void; user: SessionUser }) {
  const visibleGroups = user.role === "ADMIN" ? navGroups : userNavGroups;
  return (
    <>
      {mobileOpen && <button aria-label="Close navigation overlay" onClick={onClose} className="fixed inset-0 z-40 bg-slate-950/35 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#e8edf4] bg-white transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[82px] items-center justify-between border-b border-[#edf1f6] px-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="text-[17px] font-bold tracking-[-0.6px] text-[#172b4d]">Cloud<span className="text-blue-600">Panel</span></div>
              <div className="mt-0.5 text-[9px] font-bold tracking-[1.65px] text-slate-400">SERVER CONTROL CENTER</div>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden"><X size={18} /></button>
        </div>

        <div className="scrollbar-thin flex-1 overflow-y-auto px-4 py-5">
          {visibleGroups.map((group) => (
            <div key={group.title} className="mb-6">
              <div className="mb-2 px-3 text-[9px] font-bold tracking-[1.55px] text-slate-400">{group.title}</div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = item.label === "Dashboard";
                  return (
                    <button key={item.label} disabled={item.disabled || !active} title={!active ? "Coming soon" : item.label} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-[10px] text-left text-[12px] font-medium transition ${active ? "bg-[#edf4ff] text-[#245fda]" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"} ${item.disabled || !active ? "cursor-not-allowed opacity-65" : ""}`}>
                      <item.icon size={17} strokeWidth={active ? 2.25 : 1.8} />
                      <span className="flex-1">{item.label}</span>
                      {item.badge && <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${active ? "bg-white text-blue-600" : "bg-slate-100 text-slate-500"}`}>{item.badge}</span>}
                      {item.label !== "Dashboard" && <span className="text-[9px] font-medium text-slate-300">SOON</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="mb-2 px-3 text-[9px] font-bold tracking-[1.55px] text-slate-400">PREFERENCES</div>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-[10px] text-left text-[12px] font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800">
            <Settings2 size={17} strokeWidth={1.8} /><span className="flex-1">Settings</span><span className="text-[9px] text-slate-300">SOON</span>
          </button>
        </div>

        <div className="border-t border-[#edf1f6] p-4">
          <div className="rounded-2xl bg-[#f5f8fd] p-3.5">
            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-[#203657]"><LifeBuoy size={15} className="text-blue-600" /> Need a hand?</div>
            <p className="mb-3 text-[10px] leading-[1.65] text-slate-500">Check the documentation or get help with your server.</p>
            <button className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#e0e8f4] bg-white py-2 text-[10px] font-semibold text-[#31588e] shadow-sm hover:bg-blue-50">Visit help center <ExternalLink size={12} /></button>
          </div>
          <div className="mt-4 flex items-center justify-between px-1 text-[9px] text-slate-400"><span>CloudPanel v0.2.0</span><span>© 2026</span></div>
        </div>
      </aside>
    </>
  );
}

function MetricCard({ label, value, unit, note, change, icon: Icon, accent, progress }: {
  label: string; value: string; unit?: string; note: string; change?: string; icon: ComponentType<{ size?: number; strokeWidth?: number }>; accent: string; progress?: number;
}) {
  return (
    <div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-medium text-slate-500">{label}</div>
          <div className="mt-2 flex items-baseline gap-1.5"><span className="text-[25px] font-bold tracking-[-1.1px] text-[#192d4c]">{value}</span>{unit && <span className="text-[11px] font-medium text-slate-400">{unit}</span>}</div>
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}><Icon size={17} strokeWidth={1.9} /></div>
      </div>
      {typeof progress === "number" ? <div className="mt-3"><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-500" style={{ width: `${progress}%` }} /></div><div className="mt-2 flex justify-between text-[9px] text-slate-400"><span>{note}</span><span>{progress}%</span></div></div> : <div className="mt-3 flex items-center gap-1.5 text-[9px] text-slate-400"><span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600"><ArrowUpRight size={11} />{change}</span><span>{note}</span></div>}
    </div>
  );
}

function ServerPerformance({ period, setPeriod }: { period: string; setPeriod: (period: string) => void }) {
  const points = period === "24 hours"
    ? "0,80 35,68 70,73 105,40 140,52 175,30 210,43 245,22 280,36 315,18 350,30 385,12"
    : "0,74 35,64 70,69 105,53 140,61 175,42 210,51 245,34 280,45 315,25 350,31 385,19";
  return (
    <div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-[13px] font-bold text-[#1c3151]">Server performance</h2><p className="mt-1 text-[10px] text-slate-400">Resource activity over time <span className="text-slate-300">· Demo data</span></p></div>
        <div className="flex items-center rounded-lg bg-slate-50 p-1">
          {["24 hours", "7 days"].map((item) => <button key={item} onClick={() => setPeriod(item)} className={`rounded-md px-2.5 py-1.5 text-[9px] font-semibold transition ${period === item ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-700"}`}>{item}</button>)}
        </div>
      </div>
      <div className="mb-3 flex items-center gap-5">
        <div><div className="text-[9px] text-slate-400">CPU usage</div><div className="mt-1 text-[18px] font-bold text-[#1c3151]">24<span className="ml-0.5 text-[10px] font-medium text-slate-400">%</span></div></div>
        <div className="h-7 w-px bg-slate-100" />
        <div><div className="text-[9px] text-slate-400">Memory usage</div><div className="mt-1 text-[18px] font-bold text-[#1c3151]">6.2<span className="ml-1 text-[10px] font-medium text-slate-400">GB</span></div></div>
        <div className="ml-auto hidden items-center gap-3 text-[9px] text-slate-400 sm:flex"><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-blue-500" />CPU</span><span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-violet-400" />Memory</span></div>
      </div>
      <div className="h-[142px] w-full">
        <svg viewBox="0 0 400 110" preserveAspectRatio="none" className="h-full w-full overflow-visible" role="img" aria-label="Illustrative server performance trend chart">
          <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#4b83ef" stopOpacity="0.16" /><stop offset="100%" stopColor="#4b83ef" stopOpacity="0" /></linearGradient></defs>
          <g className="chart-grid"><line x1="0" y1="12" x2="400" y2="12" /><line x1="0" y1="42" x2="400" y2="42" /><line x1="0" y1="72" x2="400" y2="72" /><line x1="0" y1="102" x2="400" y2="102" /></g>
          <polygon className="chart-area" points={`0,110 ${points} 385,110`} />
          <polyline className="chart-line" points={points} />
          <polyline points="0,91 35,84 70,87 105,74 140,80 175,66 210,72 245,59 280,64 315,51 350,57 385,47" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" />
        </svg>
      </div>
      <div className="mt-1 flex justify-between text-[9px] text-slate-400"><span>{period === "24 hours" ? "00:00" : "Mon"}</span><span>{period === "24 hours" ? "06:00" : "Tue"}</span><span>{period === "24 hours" ? "12:00" : "Wed"}</span><span>{period === "24 hours" ? "18:00" : "Thu"}</span><span>{period === "24 hours" ? "Now" : "Today"}</span></div>
    </div>
  );
}

function UsageCard({ isAdmin }: { isAdmin: boolean }) {
  const items = isAdmin
    ? [
        { label: "CPU", used: "24%", detail: "4 vCPU", percent: 24, color: "bg-blue-500" },
        { label: "Memory", used: "6.2 GB", detail: "16 GB", percent: 39, color: "bg-violet-400" },
        { label: "Storage", used: "128 GB", detail: "200 GB", percent: 64, color: "bg-cyan-500" },
        { label: "Bandwidth", used: "720 GB", detail: "1 TB", percent: 72, color: "bg-amber-400" },
      ]
    : [
        { label: "CPU share", used: "12%", detail: "1 vCPU", percent: 12, color: "bg-blue-500" },
        { label: "Memory", used: "1.2 GB", detail: "2 GB", percent: 60, color: "bg-violet-400" },
        { label: "Storage", used: "6.4 GB", detail: "10 GB", percent: 64, color: "bg-cyan-500" },
        { label: "Bandwidth", used: "72 GB", detail: "100 GB", percent: 72, color: "bg-amber-400" },
      ];
  return (
    <div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5">
      <div className="mb-5 flex items-center justify-between"><div><h2 className="text-[13px] font-bold text-[#1c3151]">Resource usage</h2><p className="mt-1 text-[10px] text-slate-400">{isAdmin ? "Current server allocation" : "Your account resource quota"} · Demo data</p></div><button aria-label="Resource details" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50"><MoreHorizontal size={18} /></button></div>
      <div className="space-y-[17px]">{items.map((item) => <div key={item.label}><div className="mb-2 flex items-center justify-between"><div className="text-[10px] font-semibold text-slate-600">{item.label}</div><div className="text-[10px] font-bold text-[#203657]">{item.used}<span className="ml-1 font-normal text-slate-400">/ {item.detail}</span></div></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.percent}%` }} /></div></div>)}</div>
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#f4f8ff] p-3"><Zap size={14} className="mt-0.5 shrink-0 text-blue-600" /><p className="text-[9px] leading-relaxed text-slate-500">{isAdmin ? "Server resources are within normal limits." : "Your account usage is within its assigned quota."} <span className="font-semibold text-blue-600">No action needed.</span></p></div>
    </div>
  );
}

function WebsitesTable({ websites, onAdd }: { websites: Website[]; onAdd: () => void }) {
  return (
    <div className="panel-shadow overflow-hidden rounded-2xl border border-[#e9eef5] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf1f6] px-5 py-4">
        <div><div className="text-[13px] font-bold text-[#1c3151]">Your websites</div><div className="mt-1 text-[10px] text-slate-400">Manage websites hosted on this server</div></div>
        <button onClick={onAdd} className="inline-flex items-center gap-1.5 rounded-lg bg-[#2864e8] px-3 py-2 text-[10px] font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"><Plus size={13} /> Add website</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead><tr className="bg-[#fafbfd] text-[9px] font-semibold uppercase tracking-[0.8px] text-slate-400"><th className="px-5 py-3">Website</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">SSL certificate</th><th className="px-4 py-3">Last updated</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
          <tbody>{websites.map((site) => <tr key={site.domain} className="border-t border-[#f0f3f7] transition hover:bg-[#fbfcfe]"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><div className={`flex h-8 w-8 items-center justify-center rounded-[10px] text-[9px] font-bold ${site.tone}`}>{site.initials}</div><div><div className="text-[11px] font-semibold text-[#203657]">{site.domain}</div><div className="mt-0.5 text-[9px] text-slate-400">{site.folder}</div></div></div></td><td className="px-4 py-3.5"><span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] font-semibold ${site.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}><i className={`h-1.5 w-1.5 rounded-full ${site.status === "Active" ? "bg-emerald-500" : "bg-amber-500"}`} />{site.status}</span></td><td className="px-4 py-3.5"><span className={`inline-flex items-center gap-1.5 text-[9px] font-medium ${site.ssl === "Secured" ? "text-emerald-600" : "text-amber-600"}`}>{site.ssl === "Secured" ? <LockKeyhole size={11} /> : <Clock3 size={11} />}{site.ssl}</span></td><td className="px-4 py-3.5 text-[9px] text-slate-400">{site.updated}</td><td className="px-4 py-3.5 text-right"><button aria-label={`More actions for ${site.domain}`} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><MoreHorizontal size={16} /></button></td></tr>)}</tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#edf1f6] px-5 py-3"><span className="text-[9px] text-slate-400">Showing {websites.length} of 12 websites · Demo data</span><button className="inline-flex items-center gap-1 text-[9px] font-semibold text-blue-600 hover:text-blue-800">View all websites <ChevronRight size={12} /></button></div>
    </div>
  );
}

function ActivityPanel({ isAdmin }: { isAdmin: boolean }) {
  const visibleActivities = isAdmin ? adminActivities : userActivities;
  return (
    <div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-[13px] font-bold text-[#1c3151]">Recent activity</h2><button className="text-[9px] font-semibold text-blue-600 hover:text-blue-800">View logs</button></div>
      <div className="space-y-4">{visibleActivities.map((activity) => <div key={activity.title} className="flex gap-3"><div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${activity.color}`}><activity.icon size={14} /></div><div className="min-w-0 flex-1 border-b border-[#f0f3f7] pb-3 last:border-0 last:pb-0"><div className="text-[10px] font-semibold text-[#263b5b]">{activity.title}</div><div className="mt-1 truncate text-[9px] text-slate-400">{activity.detail}</div><div className="mt-1.5 text-[8px] text-slate-400">{activity.time}</div></div></div>)}</div>
    </div>
  );
}

function ServerInfo() {
  return (
    <div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-[13px] font-bold text-[#1c3151]">Server information</h2><span className="rounded-md bg-slate-50 px-2 py-1 text-[8px] font-semibold text-slate-400">DEMO</span></div>
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#f7f9fc] p-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f0ff] text-blue-600"><Server size={17} /></div><div><div className="text-[10px] font-bold text-[#203657]">cloud-vps-01</div><div className="mt-0.5 text-[9px] text-slate-400">Ubuntu Server 24.04 LTS</div></div></div>
      <div className="space-y-3">{[{ label: "Public IP", value: "103.•••.•••.24" }, { label: "Region", value: "Jakarta, Indonesia" }, { label: "Uptime", value: "18 days, 06:42:11" }, { label: "Plan", value: "Cloud VPS · 4 vCPU" }].map((item) => <div key={item.label} className="flex items-center justify-between gap-3"><span className="text-[9px] text-slate-400">{item.label}</span><span className="text-right text-[9px] font-semibold text-slate-600">{item.value}</span></div>)}</div>
      <div className="mt-4 border-t border-[#f0f3f7] pt-3"><div className="flex items-center gap-1.5 text-[9px] font-semibold text-emerald-600"><Check size={12} /> All systems operational</div></div>
    </div>
  );
}

function AddWebsiteModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (domain: string) => void }) {
  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");
  if (!open) return null;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
    if (!/^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(normalized)) {
      setError("Enter a valid domain, for example example.com.");
      return;
    }
    onCreate(normalized);
    setDomain("");
    setError("");
  };
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="soft-enter w-full max-w-[430px] rounded-2xl border border-white/70 bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-start justify-between"><div><div className="text-[16px] font-bold text-[#1b3152]">Add a website</div><p className="mt-1 text-[10px] text-slate-400">Add a domain to your hosting account.</p></div><button onClick={onClose} aria-label="Close modal" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={17} /></button></div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="domain" className="mb-2 block text-[10px] font-semibold text-slate-600">Domain name</label>
          <div className="flex items-center rounded-xl border border-slate-200 px-3 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100"><Globe2 size={15} className="shrink-0 text-slate-400" /><input id="domain" autoFocus value={domain} onChange={(event) => { setDomain(event.target.value); setError(""); }} placeholder="example.com" className="h-11 w-full bg-transparent px-2 text-[12px] text-slate-700 outline-none placeholder:text-slate-300" /></div>
          {error && <p className="mt-2 text-[10px] text-rose-600">{error}</p>}
          <div className="mt-3 rounded-xl bg-blue-50/70 p-3 text-[9px] leading-relaxed text-blue-700">Demo interaction: this adds a row to the dashboard only. DNS, web server vhost, document root, and SSL are not configured yet.</div>
          <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-[10px] font-semibold text-slate-500 hover:bg-slate-50">Cancel</button><button type="submit" className="rounded-lg bg-blue-600 px-4 py-2.5 text-[10px] font-semibold text-white shadow-sm hover:bg-blue-700">Add website</button></div>
        </form>
      </div>
    </div>
  );
}

export default function Dashboard({ user }: { user: SessionUser }) {
  const isAdmin = user.role === "ADMIN";
  const displayName = user.name.split(" ")[0] || user.name;
  const initials = user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [period, setPeriod] = useState("24 hours");
  const [showModal, setShowModal] = useState(false);
  const [websites, setWebsites] = useState(isAdmin ? initialWebsites : userWebsites);
  const [search, setSearch] = useState("");
  const filteredWebsites = useMemo(() => websites.filter((site) => site.domain.toLowerCase().includes(search.toLowerCase())), [websites, search]);

  const createWebsite = (domain: string) => {
    if (websites.some((site) => site.domain === domain)) return;
    const initials = domain.split(".")[0].slice(0, 2).toUpperCase();
    setWebsites((current) => [{ domain, folder: `/public_html/${domain.split(".")[0]}`, status: "Pending", ssl: "Expiring", updated: "Just now", initials, tone: "bg-sky-50 text-sky-700" }, ...current]);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} user={user} />
      <main className="min-h-screen lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e8edf4] bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-9">
          <div className="flex items-center gap-3"><button onClick={() => setMobileOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={19} /></button><div className="hidden items-center gap-2 text-[10px] text-slate-400 sm:flex"><span>Workspace</span><ChevronRight size={12} /><span className="font-semibold text-[#203657]">Dashboard</span></div><div className="sm:hidden text-[13px] font-bold text-[#203657]">Dashboard</div></div>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <div className="relative hidden md:block"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search websites..." className="h-9 w-[205px] rounded-lg border border-[#e8edf4] bg-[#fafbfd] pl-9 pr-3 text-[10px] text-slate-600 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white" /></div>
            <button aria-label="Notifications" className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-50"><Bell size={17} strokeWidth={1.8} /><i className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full border border-white bg-rose-500" /></button>
            <div className="h-7 w-px bg-slate-100" />
            <div className="flex items-center gap-2"><div className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8efff] text-[10px] font-bold text-blue-700">{initials}</div><div className="hidden text-left sm:block"><div className="text-[10px] font-bold text-[#263b5b]">{user.name}</div><div className="mt-0.5 text-[8px] text-slate-400">{isAdmin ? "Administrator" : "Hosting user"}</div></div></div><form action={logoutAction}><button type="submit" title="Sign out" aria-label="Sign out" className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"><LogOut size={16} /></button></form></div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
          <div className="soft-enter mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[1.3px] text-blue-600"><span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Overview</div><h1 className="text-[24px] font-bold tracking-[-1px] text-[#172d4e] sm:text-[27px]">Welcome, {displayName} <span className="inline-block origin-bottom-right">✦</span></h1><p className="mt-1.5 text-[11px] text-slate-400">{isAdmin ? "Here’s what’s happening across your hosting server." : "Here’s an overview of your hosting account."}</p></div><div className="flex items-center gap-2 rounded-lg border border-[#e6ebf2] bg-white px-3 py-2 text-[9px] font-medium text-slate-500"><Clock3 size={12} className="text-slate-400" /><span>Updated just now</span><span className="mx-0.5 h-1 w-1 rounded-full bg-slate-300" /><span className="text-emerald-600">Demo mode</span></div></div>

          <section className="soft-enter relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#17345f] via-[#1d447c] to-[#2458a1] p-5 text-white shadow-lg shadow-blue-950/10 sm:p-6">
            <div className="pointer-events-none absolute -right-10 -top-28 h-64 w-64 rounded-full border border-white/10" /><div className="pointer-events-none absolute -right-1 -top-20 h-52 w-52 rounded-full border border-white/10" /><div className="pointer-events-none absolute bottom-[-95px] right-[23%] h-44 w-44 rounded-full bg-blue-400/10 blur-2xl" />
            <div className="relative flex flex-wrap items-center justify-between gap-5"><div className="max-w-[550px]"><div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[9px] font-semibold text-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" /> {isAdmin ? "SERVER OPERATIONAL" : "ACCOUNT ACTIVE"}</div><h2 className="text-[18px] font-bold tracking-[-0.5px] sm:text-[20px]">{isAdmin ? "Everything is running smoothly." : "Your hosting workspace is ready."}</h2><p className="mt-1.5 max-w-[430px] text-[10px] leading-relaxed text-blue-100/75">{isAdmin ? "Your hosting environment is healthy. Monitor resource usage and manage your websites from one place." : "Manage your websites and hosting resources from your personal workspace."}</p><div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9px] text-blue-100/75">{isAdmin && <span className="flex items-center gap-1.5"><Server size={12} /> cloud-vps-01</span>}<span className="flex items-center gap-1.5"><Globe2 size={12} /> {websites.length} websites</span>{isAdmin && <span className="flex items-center gap-1.5"><Activity size={12} /> 99.9% uptime</span>}</div></div><div className="relative hidden h-[104px] w-[142px] items-center justify-center sm:flex"><div className="absolute h-[100px] w-[100px] rounded-full border border-blue-100/15" /><div className="absolute h-[76px] w-[76px] rounded-full border border-blue-100/20" /><div className="flex h-[54px] w-[54px] items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-xl backdrop-blur"><Server size={25} strokeWidth={1.5} /></div><span className="absolute right-1 top-3 h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_#6ee7b7]" /></div></div>
          </section>

          <section className="mb-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-4">
            <MetricCard label={isAdmin ? "Total websites" : "My websites"} value={isAdmin ? String(12 + Math.max(0, websites.length - initialWebsites.length)) : String(websites.length)} note={isAdmin ? "Across all accounts" : "In your account"} change={isAdmin ? "2" : undefined} icon={Globe2} accent="bg-blue-50 text-blue-600" />
            <MetricCard label={isAdmin ? "Active databases" : "My databases"} value={isAdmin ? "08" : "02"} note={isAdmin ? "Across all websites" : "Assigned to you"} change={isAdmin ? "1" : undefined} icon={Database} accent="bg-violet-50 text-violet-600" />
            <MetricCard label="Storage used" value="64" unit="%" note={isAdmin ? "128 GB of 200 GB" : "6.4 GB of 10 GB"} icon={HardDrive} accent="bg-cyan-50 text-cyan-600" progress={64} />
            <MetricCard label="Bandwidth" value="72" unit="%" note={isAdmin ? "720 GB of 1 TB" : "72 GB of 100 GB"} icon={Activity} accent="bg-amber-50 text-amber-600" progress={72} />
          </section>

          {isAdmin ? (
            <section className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.65fr_1fr]"><ServerPerformance period={period} setPeriod={setPeriod} /><UsageCard isAdmin={isAdmin} /></section>
          ) : (
            <section className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-2"><UsageCard isAdmin={isAdmin} /><div className="panel-shadow rounded-2xl border border-[#e9eef5] bg-white p-5"><div className="mb-3 text-[13px] font-bold text-[#1c3151]">Account access</div><div className="space-y-3 text-[10px]"><div className="flex items-center justify-between"><span className="text-slate-400">Account role</span><span className="font-semibold text-slate-700">Hosting User</span></div><div className="flex items-center justify-between"><span className="text-slate-400">Email</span><span className="font-semibold text-slate-700">{user.email}</span></div><div className="flex items-center justify-between"><span className="text-slate-400">Access scope</span><span className="font-semibold text-emerald-600">Own resources</span></div></div><div className="mt-5 rounded-xl bg-blue-50 p-3 text-[9px] leading-relaxed text-blue-700">Your account can manage its own hosting resources. Server-wide settings are reserved for administrators.</div></div></section>
          )}

          <section className="mb-5 grid grid-cols-1 gap-4 2xl:grid-cols-[1.65fr_1fr]"><div className="min-w-0"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[14px] font-bold text-[#1c3151]">Hosting overview</h2><div className="md:hidden"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search websites..." className="h-8 w-[150px] rounded-lg border border-[#e8edf4] bg-white px-3 text-[10px] outline-none focus:border-blue-300" /></div></div><WebsitesTable websites={filteredWebsites} onAdd={() => setShowModal(true)} /></div><div className="space-y-4"><ActivityPanel isAdmin={isAdmin} />{isAdmin && <ServerInfo />}</div></section>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8edf4] py-5 text-[9px] text-slate-400"><span>© 2026 CloudPanel. Built for your server.</span><div className="flex items-center gap-4"><span className="flex items-center gap-1"><CircleHelp size={11} /> Documentation</span><span>System status</span><span>Privacy</span></div></footer>
        </div>
      </main>
      <AddWebsiteModal open={showModal} onClose={() => setShowModal(false)} onCreate={createWebsite} />
    </div>
  );
}
