
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type UserRole = "student" | "teacher" | "admin";

const workspaces: {
  id: UserRole;
  label: string;
  description: string;
  icon: typeof GraduationCap;
}[] = [
  {
    id: "student",
    label: "Student",
    description: "Learning workspace",
    icon: GraduationCap,
  },
  {
    id: "teacher",
    label: "Teacher",
    description: "Teaching workspace",
    icon: Users,
  },
  {
    id: "admin",
    label: "Admin",
    description: "Management workspace",
    icon: ShieldCheck,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Unable to verify your account.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile?.role) {
        await supabase.auth.signOut();
        throw new Error(
          "Your account profile could not be verified. Please contact your administrator."
        );
      }

      if (profile.role !== selectedRole) {
        await supabase.auth.signOut();

        throw new Error(
          `This account is registered as ${profile.role}. Please select the correct workspace.`
        );
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080f20] px-4 py-8 sm:px-6 lg:px-10">
      {/* Background image */}
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://www.collegenp.com/uploads/2025/09/mega-national-college-building.jpg')",
        }}
      />

      {/* Background overlays */}
      <div className="absolute inset-0 bg-[#071126]/85" />
      <div className="absolute inset-0 bg-gradient-to-br from-blue-950/70 via-[#071126]/60 to-slate-950/90" />

      {/* Ambient lighting */}
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-cyan-500/15 blur-[140px]" />

      {/* Main layout */}
      <div className="relative z-10 grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left branding section */}
        <section className="hidden text-white lg:block">
          <div className="mb-10 inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-2xl backdrop-blur-xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 shadow-lg shadow-blue-500/30">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>

            <div>
              <p className="text-lg font-bold tracking-wide">MEGA</p>
              <p className="text-xs text-blue-200">SMART CAMPUS PLATFORM</p>
            </div>
          </div>

          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-200">
              <Sparkles className="h-4 w-4" />
              Intelligent Campus Experience
            </div>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight xl:text-6xl">
              Welcome to
              <span className="mt-2 block bg-gradient-to-r from-blue-300 via-cyan-300 to-white bg-clip-text text-transparent">
                Mega Campus
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">
              A connected academic ecosystem bringing students, teachers, and
              administrators together through intelligent technology.
            </p>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">
              <GraduationCap className="mb-3 h-7 w-7 text-cyan-300" />
              <p className="font-semibold">Smart Learning</p>
              <p className="mt-1 text-sm text-slate-400">
                A better learning experience
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-xl">
              <Users className="mb-3 h-7 w-7 text-blue-300" />
              <p className="font-semibold">Connected Campus</p>
              <p className="mt-1 text-sm text-slate-400">
                One connected community
              </p>
            </div>
          </div>

          <p className="mt-12 text-sm text-slate-400">
            SMART MEGA, CONNECTED MEGA
          </p>
        </section>

        {/* Login card */}
        <section className="mx-auto w-full max-w-md">
          <div className="rounded-[28px] border border-white/15 bg-slate-950/70 p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-9">
            {/* Mobile branding */}
            <div className="mb-8 text-center lg:hidden">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 shadow-lg shadow-blue-500/30">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-extrabold text-white">
                MEGA CAMPUS
              </h1>
              <p className="mt-1 text-xs tracking-wider text-blue-200">
                SMART MEGA, CONNECTED MEGA
              </p>
            </div>

            <div className="mb-7">
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/15 text-blue-300">
                <LockKeyhole className="h-5 w-5" />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-white">
                Sign in
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Select your workspace and enter your account details.
              </p>
            </div>

            {/* Workspace selector */}
            <div className="mb-7">
              <label className="mb-3 block text-sm font-semibold text-slate-200">
                Choose your workspace
              </label>

              <div className="grid grid-cols-3 gap-2">
                {workspaces.map((workspace) => {
                  const Icon = workspace.icon;
                  const isSelected = selectedRole === workspace.id;

                  return (
                    <button
                      key={workspace.id}
                      type="button"
                      onClick={() => {
                        setSelectedRole(workspace.id);
                        setErrorMessage("");
                      }}
                      aria-pressed={isSelected}
                      className={`group flex min-h-[108px] flex-col items-center justify-center rounded-xl border p-2 text-center transition-all duration-300 ${
                        isSelected
                          ? "border-blue-400 bg-blue-500/20 text-white shadow-lg shadow-blue-500/10"
                          : "border-white/10 bg-white/[0.04] text-slate-400 hover:border-blue-300/40 hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`mb-2 h-6 w-6 transition-transform duration-300 group-hover:scale-110 ${
                          isSelected ? "text-cyan-300" : ""
                        }`}
                      />

                      <span className="text-xs font-bold">
                        {workspace.label}
                      </span>

                      <span className="mt-1 text-[9px] leading-3 opacity-70">
                        {workspace.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Error message */}
            {errorMessage && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm leading-5 text-red-300"
              >
                {errorMessage}
              </div>
            )}

            {/* Login form */}
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-200"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.06] pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/[0.09] focus:ring-2 focus:ring-blue-400/20"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Password
                  </label>
                </div>

                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.06] pl-12 pr-12 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/[0.09] focus:ring-2 focus:ring-blue-400/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to {selectedRole.charAt(0).toUpperCase() +
                      selectedRole.slice(1)} Workspace
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="my-7 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">NEW TO MEGA?</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <p className="text-center text-sm text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-cyan-300 transition hover:text-white"
              >
                Create account
              </Link>
            </p>

            <div className="mt-8 border-t border-white/10 pt-5 text-center">
              <p className="text-xs text-slate-500">
                Secure access · Mega Campus Platform
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
