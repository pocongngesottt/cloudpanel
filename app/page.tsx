import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Cloud,
  Database,
  Globe2,
  KeyRound,
  Layers3,
  LockKeyhole,
  Network,
  Server,
  ShieldCheck,
  Sparkles,
  Users,
  UserRound,
  Workflow,
} from "lucide-react";

export const metadata: Metadata = {
  title: "CloudPanel — Kelola Hosting dari Satu Panel",
  description:
    "CloudPanel membantu Admin dan User mengelola website, domain, database, dan akun FTP melalui satu panel hosting.",
  openGraph: {
    title: "CloudPanel — Kelola Hosting dari Satu Panel",
    description:
      "Satu ruang kerja untuk mengatur website, domain, database, dan akses hosting.",
    type: "website",
  },
};

const features = [
  {
    icon: Globe2,
    title: "Website terorganisir",
    description:
      "Catat website, domain utama, document root, status, dan pemiliknya dari satu tempat.",
    tone: "bg-blue-50 text-blue-700",
  },
  {
    icon: Network,
    title: "Manajemen domain",
    description:
      "Kelola daftar domain, hubungan dengan website, dan tandai domain utama dengan mudah.",
    tone: "bg-violet-50 text-violet-700",
  },
  {
    icon: Database,
    title: "Informasi database",
    description:
      "Atur catatan database hosting, nama database, user, host, dan status pengelolaannya.",
    tone: "bg-cyan-50 text-cyan-700",
  },
  {
    icon: KeyRound,
    title: "Akun FTP terpusat",
    description:
      "Simpan informasi username FTP, direktori root, dan status akun pada satu panel.",
    tone: "bg-amber-50 text-amber-700",
  },
  {
    icon: ShieldCheck,
    title: "Akses sesuai peran",
    description:
      "Admin mengelola seluruh resource, sementara User dibatasi pada resource miliknya.",
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    icon: Activity,
    title: "Riwayat aktivitas",
    description:
      "Aktivitas penting tercatat sehingga perubahan resource lebih mudah ditelusuri.",
    tone: "bg-rose-50 text-rose-700",
  },
];

const useCases = [
  {
    icon: UserRound,
    eyebrow: "UNTUK ADMINISTRATOR",
    title: "Kontrol terpusat untuk seluruh resource.",
    description:
      "Lihat resource lintas akun, bantu mengelola website pelanggan, dan atur akses berdasarkan peran.",
    bullets: [
      "Kelola website dan domain seluruh akun",
      "Tentukan pemilik resource saat membuat data",
      "Pantau catatan aktivitas pengelolaan",
    ],
  },
  {
    icon: Users,
    eyebrow: "UNTUK PENGGUNA",
    title: "Ruang kerja yang fokus pada milik Anda.",
    description:
      "Setiap pengguna mendapatkan tampilan dan akses untuk resource yang terhubung ke akunnya sendiri.",
    bullets: [
      "Kelola website dan domain sendiri",
      "Atur informasi database dan FTP",
      "Resource pengguna lain tetap terlindungi",
    ],
  },
];


const faqs = [
  {
    question: "Apa itu CloudPanel?",
    answer:
      "CloudPanel adalah panel manajemen hosting berbasis web untuk mengelola data website, domain, database hosting, dan akun FTP dalam satu antarmuka.",
  },
  {
    question: "Apakah CloudPanel sudah membuat website dan konfigurasi Nginx secara otomatis?",
    answer:
      "Pada versi saat ini, CloudPanel menyimpan dan mengelola metadata resource di MySQL. Pembuatan direktori, virtual host Nginx, DNS, SSL, database MySQL khusus pelanggan, dan akun FTP pada server Linux termasuk pekerjaan integrasi berikutnya.",
  },
  {
    question: "Apa perbedaan Admin dan User?",
    answer:
      "Admin dapat melihat dan mengelola seluruh resource. User hanya dapat melihat serta mengelola resource yang dimiliki akunnya. Pemeriksaan hak akses dilakukan di sisi server.",
  },
  {
    question: "Di mana data CloudPanel disimpan?",
    answer:
      "Data aplikasi disimpan pada MySQL dan diakses melalui Prisma ORM. Akun pengguna menggunakan password hash, bukan password teks biasa.",
  },
  {
    question: "Bagaimana cara masuk ke panel?",
    answer:
      "Akses halaman masuk melalui tombol Masuk Panel. Akun pengguna saat ini dibuat dan dikelola oleh administrator.",
  },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-3" aria-label="CloudPanel beranda">
      <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-900/15">
        <Cloud size={23} strokeWidth={2.2} />
      </span>
      <span>
        <span className={`block text-[19px] font-bold tracking-[-0.8px] ${light ? "text-white" : "text-[#172b4d]"}`}>
          Cloud<span className={light ? "text-blue-300" : "text-blue-600"}>Panel</span>
        </span>
        <span className={`mt-0.5 block text-[8px] font-bold tracking-[1.65px] ${light ? "text-blue-100/60" : "text-slate-400"}`}>
          HOSTING MANAGEMENT
        </span>
      </span>
    </Link>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[590px]">
      <div className="absolute -left-10 top-12 h-40 w-40 rounded-full bg-blue-300/30 blur-3xl" />
      <div className="absolute -right-8 bottom-0 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="relative rotate-[1deg] rounded-[25px] border border-white/80 bg-white p-3 shadow-[0_35px_100px_rgba(23,49,91,0.18)] sm:p-4">
        <div className="flex items-center justify-between border-b border-slate-100 px-2 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white"><Cloud size={17} /></span>
            <div>
              <div className="text-[11px] font-bold text-[#1b3152]">CloudPanel</div>
              <div className="text-[8px] text-slate-400">Hosting workspace</div>
            </div>
          </div>
          <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[8px] font-semibold text-emerald-700">UI Preview</span>
        </div>
        <div className="grid grid-cols-[92px_1fr] gap-3 pt-3 sm:grid-cols-[118px_1fr] sm:gap-4">
          <div className="space-y-2 rounded-xl bg-[#f6f8fc] p-2">
            <div className="mb-3 flex items-center gap-1.5 px-1 pt-1 text-[7px] font-bold tracking-wider text-slate-400"><Layers3 size={10} /> WORKSPACE</div>
            {[
              ["Overview", true],
              ["Websites", false],
              ["Domains", false],
              ["Databases", false],
              ["FTP Accounts", false],
            ].map(([label, active]) => (
              <div key={String(label)} className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-[8px] font-medium ${active ? "bg-blue-100 text-blue-700" : "text-slate-500"}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{label}
              </div>
            ))}
          </div>
          <div className="min-w-0 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div><div className="text-[12px] font-bold text-[#1b3152] sm:text-[14px]">Dashboard</div><div className="mt-0.5 text-[8px] text-slate-400">Your hosting resources</div></div>
              <span className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[8px] font-semibold text-white">+ Add website</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Websites", value: "08", Icon: Globe2, tone: "bg-blue-50 text-blue-600" },
                { label: "Domains", value: "12", Icon: Network, tone: "bg-violet-50 text-violet-600" },
                { label: "Databases", value: "05", Icon: Database, tone: "bg-cyan-50 text-cyan-700" },
              ].map(({ label, value, Icon, tone }) => (
                <div key={label} className="rounded-xl border border-slate-100 p-2 sm:p-3">
                  <div className={`mb-2 flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}><Icon size={12} /></div>
                  <div className="text-[14px] font-bold text-[#1b3152] sm:text-[17px]">{value}</div>
                  <div className="mt-0.5 text-[7px] text-slate-400 sm:text-[8px]">{label}</div>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-slate-100 p-3">
              <div className="mb-3 flex items-center justify-between"><span className="text-[9px] font-bold text-[#263b5b]">Recent websites</span><span className="text-[8px] text-blue-600">View all</span></div>
              {[
                ["northstar.id", "Active", "bg-emerald-50 text-emerald-700"],
                ["studio-example.com", "Pending", "bg-amber-50 text-amber-700"],
                ["store-demo.id", "Active", "bg-emerald-50 text-emerald-700"],
              ].map(([domain, state, tone]) => (
                <div key={domain} className="flex items-center justify-between border-t border-slate-50 py-2 first:border-0">
                  <span className="truncate pr-2 text-[8px] font-medium text-slate-600">{domain}</span>
                  <span className={`rounded-full px-2 py-1 text-[7px] font-semibold ${tone}`}>{state}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 p-2.5 text-[8px] leading-relaxed text-blue-800"><ShieldCheck size={13} className="shrink-0" /> Role-based access keeps each account focused on its own resources.</div>
          </div>
        </div>
        <div className="px-2 pt-2 text-right text-[7px] text-slate-400">Ilustrasi antarmuka · data contoh</div>
      </div>
      <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ShieldCheck size={17} /></span>
        <span><span className="block text-[9px] font-bold text-[#1b3152]">Access control</span><span className="block text-[8px] text-slate-400">Admin & User roles</span></span>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="overflow-hidden bg-white text-[#172b4d]">
      <header className="sticky top-0 z-40 border-b border-slate-100/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Brand />
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#fitur" className="text-[12px] font-medium text-slate-500 transition hover:text-blue-600">Fitur</a>
            <a href="#cara-kerja" className="text-[12px] font-medium text-slate-500 transition hover:text-blue-600">Cara kerja</a>
            <a href="#pengguna" className="text-[12px] font-medium text-slate-500 transition hover:text-blue-600">Untuk siapa</a>
            <a href="#paket" className="text-[12px] font-medium text-slate-500 transition hover:text-blue-600">Paket</a>
            <a href="#faq" className="text-[12px] font-medium text-slate-500 transition hover:text-blue-600">FAQ</a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/login" className="hidden rounded-xl px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 sm:inline-flex">Masuk</Link>
            <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-[11px] font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">Masuk Panel <ArrowUpRight size={14} /></Link>
          </div>
        </div>
        <nav className="flex gap-6 overflow-x-auto border-t border-slate-100 px-5 py-2.5 md:hidden sm:px-8" aria-label="Navigasi landing page">
          <a href="#fitur" className="shrink-0 text-[10px] font-medium text-slate-500">Fitur</a>
          <a href="#cara-kerja" className="shrink-0 text-[10px] font-medium text-slate-500">Cara kerja</a>
          <a href="#pengguna" className="shrink-0 text-[10px] font-medium text-slate-500">Untuk siapa</a>
          <a href="#paket" className="shrink-0 text-[10px] font-medium text-slate-500">Paket</a>
          <a href="#faq" className="shrink-0 text-[10px] font-medium text-slate-500">FAQ</a>
        </nav>
      </header>

      <section className="relative isolate bg-[linear-gradient(135deg,#f7faff_0%,#eef4ff_50%,#f8faff_100%)]">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.22] [background-image:linear-gradient(rgba(66,108,177,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(66,108,177,0.12)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pt-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:px-10 lg:pb-28 lg:pt-24">
          <div className="relative z-10 max-w-[620px]">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3.5 py-2 text-[9px] font-bold tracking-[1.2px] text-blue-700 shadow-sm"><Sparkles size={13} /> HOSTING MANAGEMENT, MADE CLEAR</div>
            <h1 className="text-[42px] font-bold leading-[1.08] tracking-[-2.7px] text-[#142b4d] sm:text-[54px] lg:text-[61px]">Kelola hosting lebih <span className="text-blue-600">terarah.</span> Dari satu panel.</h1>
            <p className="mt-6 max-w-[510px] text-[14px] leading-[1.9] text-slate-600 sm:text-[15px]">Atur website, domain, database, dan akun FTP dalam satu workspace. CloudPanel membantu administrator dan pengguna mengelola resource dengan akses yang lebih terstruktur.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 text-[12px] font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700">Masuk ke CloudPanel <ArrowRight size={16} /></Link>
              <a href="#fitur" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-6 py-4 text-[12px] font-bold text-[#29415f] transition hover:border-blue-200 hover:bg-white">Jelajahi fitur <ChevronRight size={15} /></a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-[10px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-2"><Check size={13} className="text-emerald-600" /> Admin & User roles</span>
              <span className="inline-flex items-center gap-2"><Check size={13} className="text-emerald-600" /> MySQL-backed records</span>
              <span className="inline-flex items-center gap-2"><Check size={13} className="text-emerald-600" /> Linux-ready architecture</span>
            </div>
          </div>
          <div className="relative lg:pl-2"><ProductPreview /></div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 py-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
          {[
            { Icon: Server, title: "Satu panel", detail: "Resource hosting terpusat" },
            { Icon: ShieldCheck, title: "Akses terkontrol", detail: "Hak akses berdasarkan peran" },
            { Icon: Database, title: "Data terstruktur", detail: "Penyimpanan melalui MySQL" },
            { Icon: Workflow, title: "Alur lebih jelas", detail: "Aktivitas pengelolaan tercatat" },
          ].map(({ Icon, title, detail }) => (
            <div key={title} className="flex items-center gap-3 px-2 py-2"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon size={18} /></span><span><span className="block text-[11px] font-bold text-[#203657]">{title}</span><span className="mt-0.5 block text-[9px] text-slate-400">{detail}</span></span></div>
          ))}
        </div>
      </section>

      <section id="fitur" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-[10px] font-bold tracking-[1.7px] text-blue-600">FITUR UTAMA</div>
            <h2 className="mt-3 text-[31px] font-bold leading-tight tracking-[-1.4px] text-[#172b4d] sm:text-[39px]">Semua kebutuhan pengelolaan, lebih dekat.</h2>
            <p className="mt-4 text-[12px] leading-[1.9] text-slate-500 sm:text-[13px]">Satu ruang kerja untuk merapikan resource hosting dan mengatur siapa yang dapat mengaksesnya.</p>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return <article key={feature.title} className="group rounded-[22px] border border-slate-100 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-blue-100 hover:shadow-[0_18px_50px_rgba(30,64,120,0.08)]">
                <div className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${feature.tone}`}><Icon size={20} /></div>
                <div className="mt-5 flex items-center justify-between"><h3 className="text-[14px] font-bold text-[#1d3455]">{feature.title}</h3><span className="text-[9px] font-semibold text-slate-300">0{index + 1}</span></div>
                <p className="mt-2.5 text-[11px] leading-[1.85] text-slate-500">{feature.description}</p>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section id="cara-kerja" className="scroll-mt-24 bg-[#f6f8fc] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-10">
          <div>
            <div className="text-[10px] font-bold tracking-[1.7px] text-blue-600">CARA KERJA</div>
            <h2 className="mt-3 text-[31px] font-bold leading-tight tracking-[-1.4px] text-[#172b4d] sm:text-[39px]">Mulai tertata dalam tiga langkah.</h2>
            <p className="mt-4 text-[12px] leading-[1.9] text-slate-500">CloudPanel dirancang agar administrator dan pengguna dapat bekerja pada resource yang tepat, dengan alur yang mudah dipahami.</p>
            <Link href="/login" className="mt-7 inline-flex items-center gap-2 text-[11px] font-bold text-blue-600 transition hover:gap-3">Buka panel <ArrowRight size={14} /></Link>
          </div>
          <div className="space-y-4">
            {[
              { number: "01", title: "Masuk dengan akun Anda", desc: "Administrator dan User menggunakan akun masing-masing dengan session yang terlindungi.", icon: LockKeyhole },
              { number: "02", title: "Tambahkan resource hosting", desc: "Catat website, hubungkan domain, dan kelola informasi database serta FTP.", icon: Layers3 },
              { number: "03", title: "Kelola dengan hak akses yang tepat", desc: "Setiap perubahan diperiksa di server dan aktivitas penting dicatat.", icon: ShieldCheck },
            ].map((step) => {
              const Icon = step.icon;
              return <div key={step.number} className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-5 sm:gap-5 sm:p-6">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><Icon size={21} /></div>
                <div className="min-w-0 flex-1"><div className="text-[9px] font-bold tracking-[1.4px] text-blue-600">LANGKAH {step.number}</div><h3 className="mt-1 text-[13px] font-bold text-[#1d3455]">{step.title}</h3><p className="mt-1.5 text-[10px] leading-[1.8] text-slate-500">{step.desc}</p></div>
              </div>;
            })}
          </div>
        </div>
      </section>

      <section id="pengguna" className="scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center"><div className="text-[10px] font-bold tracking-[1.7px] text-blue-600">DIBUAT UNTUK KOLABORASI</div><h2 className="mt-3 text-[31px] font-bold tracking-[-1.4px] text-[#172b4d] sm:text-[39px]">Satu platform, dua tingkat akses.</h2><p className="mt-4 text-[12px] leading-[1.9] text-slate-500">Pengelolaan terpusat tanpa mencampur resource antar pengguna.</p></div>
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            {useCases.map((item) => {
              const Icon = item.icon;
              return <article key={item.eyebrow} className="rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_12px_40px_rgba(23,49,91,0.04)] sm:p-9">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf4ff] text-blue-600"><Icon size={21} /></div>
                <div className="mt-6 text-[9px] font-bold tracking-[1.6px] text-blue-600">{item.eyebrow}</div>
                <h3 className="mt-2 max-w-md text-[22px] font-bold leading-tight tracking-[-0.8px] text-[#1b3152]">{item.title}</h3>
                <p className="mt-3 max-w-lg text-[11px] leading-[1.9] text-slate-500">{item.description}</p>
                <ul className="mt-6 space-y-3">{item.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-2.5 text-[10px] font-medium text-slate-600"><Check size={14} className="mt-0.5 shrink-0 text-emerald-600" />{bullet}</li>)}</ul>
              </article>;
            })}
          </div>
        </div>
      </section>

      <section id="paket" className="scroll-mt-24 bg-[#f6f8fc] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-[10px] font-bold tracking-[1.7px] text-blue-600">PILIHAN PAKET</div>
            <h2 className="mt-3 text-[31px] font-bold tracking-[-1.4px] text-[#172b4d] sm:text-[39px]">Ruang untuk kebutuhan yang berbeda.</h2>
            <p className="mt-4 text-[12px] leading-[1.9] text-slate-500">Struktur paket dapat disesuaikan dengan skala website dan resource server yang tersedia.</p>
          </div>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {[
              { name: "Personal", label: "Website pribadi", description: "Untuk portfolio, blog, atau website sederhana yang dikelola satu pemilik.", points: ["Pengelolaan website dan domain", "Informasi database hosting", "Akses akun pengguna"] },
              { name: "Business", label: "Website bisnis", description: "Untuk bisnis yang mengelola beberapa website dan resource operasional.", points: ["Pengelolaan multi-website", "Domain dan database terorganisir", "Hak akses Admin dan User"] },
              { name: "Agency", label: "Tim dan agensi", description: "Untuk tim yang membantu mengelola resource hosting beberapa pelanggan.", points: ["Pengelolaan resource lintas akun", "Pemisahan kepemilikan resource", "Catatan aktivitas pengelolaan"] },
            ].map((plan, index) => (
              <article key={plan.name} className={`rounded-[23px] border bg-white p-7 ${index === 1 ? "border-blue-200 shadow-[0_18px_55px_rgba(37,99,235,0.10)]" : "border-slate-100"}`}>
                <div className="flex items-center justify-between gap-3"><h3 className="text-[18px] font-bold text-[#1d3455]">{plan.name}</h3>{index === 1 && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[8px] font-bold text-blue-700">POPULAR</span>}</div>
                <div className="mt-1 text-[9px] font-semibold uppercase tracking-[1.2px] text-blue-600">{plan.label}</div>
                <p className="mt-4 min-h-[58px] text-[10px] leading-[1.85] text-slate-500">{plan.description}</p>
                <div className="my-5 border-t border-slate-100" />
                <ul className="space-y-3">{plan.points.map((point) => <li key={point} className="flex items-start gap-2 text-[10px] text-slate-600"><Check size={13} className="mt-0.5 shrink-0 text-emerald-600" />{point}</li>)}</ul>
                <Link href="/login" className={`mt-7 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-[10px] font-bold transition ${index === 1 ? "bg-blue-600 text-white hover:bg-blue-700" : "border border-slate-200 text-[#29415f] hover:border-blue-200 hover:bg-blue-50"}`}>Masuk ke panel <ArrowRight size={13} /></Link>
              </article>
            ))}
          </div>
          <p className="mx-auto mt-6 max-w-3xl text-center text-[9px] leading-[1.8] text-slate-400">Catatan: Personal, Business, dan Agency adalah contoh segmentasi paket pada landing page. Harga, kapasitas storage, bandwidth, jumlah website, dan layanan provisioning belum ditetapkan dan harus disesuaikan dengan infrastruktur sebelum penjualan.</p>
        </div>
      </section>

      <section className="bg-[#142b4d] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:px-10">
          <div><div className="text-[10px] font-bold tracking-[1.7px] text-blue-300">SIAP MEMULAI?</div><h2 className="mt-3 max-w-2xl text-[32px] font-bold leading-tight tracking-[-1.5px] sm:text-[42px]">Buat pengelolaan hosting terasa lebih sederhana.</h2><p className="mt-4 max-w-xl text-[12px] leading-[1.9] text-blue-100/65">Masuk ke CloudPanel dan kelola resource yang terhubung ke akun Anda dari satu workspace.</p></div>
          <div className="rounded-[22px] border border-white/10 bg-white/[0.06] p-6 sm:p-7"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500 text-white"><Cloud size={22} /></span><div><div className="text-[13px] font-bold">CloudPanel Workspace</div><div className="mt-1 text-[9px] text-blue-100/55">Hosting management portal</div></div></div><Link href="/login" className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-[11px] font-bold text-[#18345b] transition hover:bg-blue-50">Masuk ke panel <ArrowUpRight size={15} /></Link><p className="mt-3 text-center text-[8px] leading-relaxed text-blue-100/45">Akun saat ini disediakan oleh administrator.</p></div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:px-10">
          <div><div className="text-[10px] font-bold tracking-[1.7px] text-blue-600">FAQ</div><h2 className="mt-3 text-[31px] font-bold leading-tight tracking-[-1.4px] text-[#172b4d] sm:text-[38px]">Pertanyaan yang sering diajukan.</h2><p className="mt-4 text-[11px] leading-[1.9] text-slate-500">Informasi singkat tentang CloudPanel dan kemampuan versi saat ini.</p></div>
          <div className="divide-y divide-slate-100 border-y border-slate-100">{faqs.map((faq) => <details key={faq.question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[12px] font-bold text-[#203657] marker:hidden">{faq.question}<span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 transition group-open:rotate-45 group-open:bg-blue-50 group-open:text-blue-600"><span className="text-[17px] font-normal">+</span></span></summary><p className="max-w-2xl pr-10 pt-3 text-[10px] leading-[1.9] text-slate-500">{faq.answer}</p></details>)}</div>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-[#f8faff]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div><Brand /><p className="mt-3 max-w-sm text-[9px] leading-relaxed text-slate-400">Panel manajemen hosting untuk membantu pengelolaan website, domain, database, dan akses pengguna.</p></div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] font-medium text-slate-500"><a href="#fitur" className="hover:text-blue-600">Fitur</a><a href="#paket" className="hover:text-blue-600">Paket</a><a href="#faq" className="hover:text-blue-600">FAQ</a><Link href="/login" className="hover:text-blue-600">Masuk Panel</Link></div>
          <div className="text-[9px] text-slate-400">© 2026 CloudPanel. All rights reserved.</div>
        </div>
        <div className="border-t border-slate-100 px-5 py-3 text-center text-[8px] leading-relaxed text-slate-400">CloudPanel saat ini mengelola metadata resource melalui MySQL. Otomatisasi provisioning server Linux akan diaktifkan pada tahap integrasi berikutnya.</div>
      </footer>
    </main>
  );
}
