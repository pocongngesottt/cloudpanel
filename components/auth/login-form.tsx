"use client";

import { useActionState, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { loginAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = {};

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f7fc] px-4 py-10">
      <div className="pointer-events-none absolute -left-28 -top-32 h-96 w-96 rounded-full bg-blue-200/45 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-36 -right-24 h-[28rem] w-[28rem] rounded-full bg-indigo-100/60 blur-3xl" />

      <div className="relative grid w-full max-w-[960px] overflow-hidden rounded-[28px] border border-white bg-white shadow-[0_28px_90px_rgba(28,50,86,0.12)] lg:grid-cols-[1.02fr_0.98fr]">
        <section className="relative hidden min-h-[610px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#132c50] via-[#19447c] to-[#2561ad] p-10 text-white lg:flex">
          <div className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -left-12 h-72 w-72 rounded-full bg-blue-300/10 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/15 bg-white/10 shadow-lg backdrop-blur">
              <Cloud size={24} />
            </div>
            <div>
              <div className="text-[19px] font-bold tracking-[-0.7px]">CloudPanel</div>
              <div className="mt-0.5 text-[9px] font-semibold tracking-[1.7px] text-blue-100/60">SERVER CONTROL CENTER</div>
            </div>
          </div>

          <div className="relative max-w-[370px]">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-emerald-200/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> HOSTING MANAGEMENT
            </div>
            <h1 className="text-[34px] font-bold leading-[1.15] tracking-[-1.6px]">
              Your server.
              <br />
              One clear view.
            </h1>
            <p className="mt-4 text-[12px] leading-[1.9] text-blue-100/70">
              Manage websites, databases, security, and server resources from a single workspace.
            </p>
            <div className="mt-8 space-y-3">
              {[
                "Centralized hosting dashboard",
                "Role-based account access",
                "A Linux-ready control panel",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-2.5 text-[11px] text-blue-50/85">
                  <CheckCircle2 size={15} className="text-emerald-300" /> {feature}
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex items-center justify-between text-[9px] text-blue-100/45">
            <span>CloudPanel · Hosting workspace</span>
            <span>Secure access</span>
          </div>
        </section>

        <section className="flex min-h-[610px] flex-col justify-center px-6 py-10 sm:px-12 lg:px-11">
          <div className="mx-auto w-full max-w-[360px]">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><Cloud size={22} /></div>
              <div>
                <div className="text-[17px] font-bold tracking-[-0.6px] text-[#172d4e]">CloudPanel</div>
                <div className="text-[8px] font-bold tracking-[1.4px] text-slate-400">SERVER CONTROL CENTER</div>
              </div>
            </div>

            <div className="mb-8">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-[1.5px] text-blue-600">Welcome back</div>
              <h2 className="text-[27px] font-bold tracking-[-1px] text-[#172d4e]">Sign in to your account</h2>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">Enter your credentials to access the hosting panel.</p>
            </div>

            <form action={formAction} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-[10px] font-semibold text-slate-600">Email address</label>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#e4eaf2] bg-[#fbfcfe] px-3.5 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50">
                  <Mail size={16} className="text-slate-400" />
                  <input id="email" name="email" type="email" autoComplete="username" required placeholder="you@example.com" className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-slate-700 outline-none placeholder:text-slate-300" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="block text-[10px] font-semibold text-slate-600">Password</label>
                  <span className="text-[9px] font-medium text-slate-400">Protected session</span>
                </div>
                <div className="flex h-12 items-center gap-3 rounded-xl border border-[#e4eaf2] bg-[#fbfcfe] px-3.5 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-50">
                  <LockKeyhole size={16} className="text-slate-400" />
                  <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-slate-700 outline-none placeholder:text-slate-300" />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="rounded-md p-1 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {state.error && (
                <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-3.5 py-3 text-[10px] leading-relaxed text-rose-700">
                  {state.error}
                </div>
              )}

              <button type="submit" disabled={pending} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-[11px] font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-wait disabled:opacity-70">
                {pending ? "Signing in..." : "Sign in to CloudPanel"}
                {!pending && <ArrowRight size={15} />}
              </button>
            </form>

            <div className="mt-7 flex items-start gap-2.5 rounded-xl bg-[#f5f8fc] p-3.5">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-emerald-600" />
              <p className="text-[9px] leading-[1.7] text-slate-500">
                Sessions use an HTTP-only cookie and expire after 8 hours. Account credentials are configured by the server administrator.
              </p>
            </div>

            <p className="mt-8 text-center text-[9px] text-slate-400">© 2026 CloudPanel. All rights reserved.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
