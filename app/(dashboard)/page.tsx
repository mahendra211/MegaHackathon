
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  GraduationCap,
  Library,
  Loader2,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { apiFetch } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

type UserRole = "student" | "teacher" | "admin";

type Material = {
  id: number;
  original_filename: string;
  status?: string;
  uploaded_at?: string;
};

type Exam = {
  id: number;
  title: string;
  subject?: string;
  status?: string;
  total_marks?: number;
  created_at?: string;
};

type Question = {
  id: number;
  subject?: string;
  topic?: string;
  created_at?: string;
};

type Performance = {
  total_attempts: number;
  approved_results: number;
  pending_reviews: number;
  average_percentage: number;
  highest_marks: number;
  lowest_marks: number;
  results: {
    id: number;
    title: string;
    submitted_at?: string;
    teacher_status?: string;
    obtained_marks?: number;
    total_marks?: number;
  }[];
};

type DashboardData = {
  materials?: Material[];
  exams?: Exam[];
  questions?: Question[];
  performance?: Performance;
  overview?: Record<string, number>;
};

type Stat = {
  label: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color: string;
};

type ActivityItem = {
  title: string;
  description: string;
  date?: string;
  icon: LucideIcon;
  color: string;
};

async function fetchEndpoint<T>(path: string): Promise<T | null> {
  try {
    const response = await apiFetch(`http://127.0.0.1:8000${path}`);

    if (!response.ok) {
      throw new Error(`Request failed: ${path}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error(`Dashboard request failed (${path}):`, error);
    return null;
  }
}

function formatDate(value?: string) {
  if (!value) return "Recently";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Recently";

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatCard({ stat }: { stat: Stat }) {
  const Icon = stat.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.04]">
      <div className="flex items-center justify-between">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
        >
          <Icon size={21} />
        </div>

        <ArrowUpRight
          size={18}
          className="text-slate-300 transition group-hover:text-indigo-600"
        />
      </div>

      <p className="mt-5 text-xs font-medium text-slate-500">
        {stat.label}
      </p>

      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        {stat.value}
      </p>

      <p className="mt-2 text-[11px] text-slate-400">
        {stat.description}
      </p>
    </div>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const Icon = item.icon;

  return (
    <div className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
      >
        <Icon size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-800">
          {item.title}
        </p>
        <p className="mt-1 truncate text-xs text-slate-400">
          {item.description}
        </p>
      </div>

      <span className="shrink-0 text-[10px] text-slate-400">
        {formatDate(item.date)}
      </span>
    </div>
  );
}

export default function Home() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("student");
  const [displayName, setDisplayName] = useState("there");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState<Stat[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Your session could not be verified. Please sign in again.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .single();

      if (profileError) {
        throw new Error("Could not load your account profile.");
      }

      const resolvedRole: UserRole =
        profile?.role === "admin" ||
        profile?.role === "teacher" ||
        profile?.role === "student"
          ? profile.role
          : "student";

      setRole(resolvedRole);

      setDisplayName(
        profile?.full_name ||
          user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "there"
      );

      if (resolvedRole === "student") {
        const performance = await fetchEndpoint<{
          success: boolean;
          total_attempts: number;
          approved_results: number;
          pending_reviews: number;
          average_percentage: number;
          highest_marks: number;
          lowest_marks: number;
          results: Performance["results"];
        }>("/api/student/performance");

        if (!performance) {
          throw new Error("Unable to load your performance data.");
        }

        const studentStats: Stat[] = [
          {
            label: "Examination Attempts",
            value: performance.total_attempts,
            description: "Total submitted examinations",
            icon: ClipboardList,
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Approved Results",
            value: performance.approved_results,
            description: "Results reviewed by teachers",
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Average Performance",
            value: `${performance.average_percentage}%`,
            description: "Based on approved results",
            icon: Activity,
            color: "bg-violet-50 text-violet-600",
          },
          {
            label: "Pending Reviews",
            value: performance.pending_reviews,
            description: "Submissions awaiting review",
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
          },
        ];

        setStats(studentStats);

        setActivities(
          (performance.results || [])
            .slice(0, 5)
            .map((result) => ({
              title: result.title || "Examination submission",
              description:
                result.teacher_status === "approved"
                  ? `Approved · ${result.obtained_marks ?? 0}/${result.total_marks ?? 0} marks`
                  : "Submission awaiting teacher review",
              date: result.submitted_at,
              icon: FileText,
              color: "bg-blue-50 text-blue-600",
            }))
        );
      } else {
        const [materials, exams, questions] = await Promise.all([
          fetchEndpoint<{
            total: number;
            materials: Material[];
          }>("/api/materials"),

          fetchEndpoint<{
            total: number;
            exams: Exam[];
          }>("/api/exams"),

          fetchEndpoint<{
            total: number;
            questions: Question[];
          }>("/api/questions"),
        ]);

        if (!materials && !exams && !questions) {
          throw new Error("Unable to load workspace data. Please check the backend.");
        }

        const materialCount = materials?.total ?? null;
        const examCount = exams?.total ?? null;
        const questionCount = questions?.total ?? null;

        if (resolvedRole === "admin") {
          const adminData = await fetchEndpoint<{
            success: boolean;
            overview: Record<string, number>;
          }>("/api/campus/admin/overview");

          const overview = adminData?.overview;

          setStats([
            {
              label: "Study Materials",
              value: materialCount ?? "—",
              description: "Available platform materials",
              icon: BookOpen,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Examinations",
              value: examCount ?? "—",
              description: "Examinations in the system",
              icon: ClipboardList,
              color: "bg-violet-50 text-violet-600",
            },
            {
              label: "Active Clubs",
              value: overview?.clubs ?? "—",
              description: "Published campus clubs",
              icon: Users,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Event Registrations",
              value: overview?.event_registrations ?? "—",
              description: "Current registered participants",
              icon: CalendarDays,
              color: "bg-amber-50 text-amber-600",
            },
          ]);
        } else {
          const publishedCount =
            exams?.exams?.filter(
              (exam) => exam.status?.toLowerCase() === "published"
            ).length ?? null;

          setStats([
            {
              label: "Study Materials",
              value: materialCount ?? "—",
              description: "Your uploaded learning resources",
              icon: BookOpen,
              color: "bg-blue-50 text-blue-600",
            },
            {
              label: "Question Bank",
              value: questionCount ?? "—",
              description: "Your saved questions",
              icon: BrainCircuit,
              color: "bg-violet-50 text-violet-600",
            },
            {
              label: "Examinations",
              value: examCount ?? "—",
              description: "Your created examinations",
              icon: ClipboardList,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "Published Exams",
              value: publishedCount ?? "—",
              description: "Examinations marked as published",
              icon: ShieldCheck,
              color: "bg-emerald-50 text-emerald-600",
            },
          ]);
        }

        const recentItems: ActivityItem[] = [
          ...(materials?.materials || []).slice(0, 5).map((material) => ({
            title: material.original_filename || "Study material",
            description: `Study material · ${material.status || "Uploaded"}`,
            date: material.uploaded_at,
            icon: FileText,
            color: "bg-blue-50 text-blue-600",
          })),

          ...(exams?.exams || []).slice(0, 5).map((exam) => ({
            title: exam.title || "Examination",
            description: `${exam.subject || "General"} · ${exam.status || "Saved"}`,
            date: exam.created_at,
            icon: ClipboardList,
            color: "bg-violet-50 text-violet-600",
          })),

          ...(questions?.questions || []).slice(0, 5).map((question) => ({
            title: question.topic || question.subject || "Question added",
            description: "Question bank update",
            date: question.created_at,
            icon: BrainCircuit,
            color: "bg-emerald-50 text-emerald-600",
          })),
        ];

        setActivities(
          recentItems
            .sort((a, b) => {
              const first = a.date ? new Date(a.date).getTime() : 0;
              const second = b.date ? new Date(b.date).getTime() : 0;
              return second - first;
            })
            .slice(0, 5)
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    // loadDashboard runs when the dashboard mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isStudent = role === "student";
  const isAdmin = role === "admin";

  const heading = isStudent
    ? "Your learning journey."
    : isAdmin
      ? "Your campus at a glance."
      : "Your intelligent workspace.";

  const description = isStudent
    ? "Track your examination results, monitor progress, and stay connected with your campus."
    : isAdmin
      ? "Monitor academic resources and campus activity from one central workspace."
      : "Create smarter examinations, organize learning resources, and evaluate student performance.";

  const quickActions = isStudent
    ? [
        {
          title: "Find an Examination",
          description: "Enter your examination ID to access an available exam.",
          icon: GraduationCap,
          route: "/student/exam",
          color: "bg-blue-50 text-blue-600",
        },
        {
          title: "View Performance",
          description: "Review your results and examination progress.",
          icon: Activity,
          route: "/student/performance",
          color: "bg-violet-50 text-violet-600",
        },
        {
          title: "Campus Announcements",
          description: "Stay updated with the latest campus notices.",
          icon: Megaphone,
          route: "/campus/announcements",
          color: "bg-emerald-50 text-emerald-600",
        },
      ]
    : isAdmin
      ? [
          {
            title: "Manage Announcements",
            description: "Publish important campus updates.",
            icon: Megaphone,
            route: "/campus/announcements",
            color: "bg-blue-50 text-blue-600",
          },
          {
            title: "Manage Campus Events",
            description: "Coordinate and publish campus events.",
            icon: CalendarDays,
            route: "/campus/events",
            color: "bg-violet-50 text-violet-600",
          },
          {
            title: "Academic Calendar",
            description: "Manage important academic dates.",
            icon: CalendarDays,
            route: "/campus/calendar",
            color: "bg-emerald-50 text-emerald-600",
          },
        ]
      : [
          {
            title: "Upload Study Material",
            description: "Import PDF and DOCX learning resources.",
            icon: FileText,
            route: "/teacher/materials",
            color: "bg-blue-50 text-blue-600",
          },
          {
            title: "Generate Examination",
            description: "Create structured exams with AI assistance.",
            icon: Sparkles,
            route: "/teacher/generate",
            color: "bg-violet-50 text-violet-600",
          },
          {
            title: "Manage Question Bank",
            description: "Organize and review your question collection.",
            icon: Library,
            route: "/teacher/questions",
            color: "bg-emerald-50 text-emerald-600",
          },
        ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">
      {/* WELCOME HERO */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#111a35] p-7 text-white shadow-xl shadow-indigo-950/[0.08] md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-indigo-500/25 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-36 right-1/3 -z-10 h-72 w-72 rounded-full bg-blue-500/20 blur-[90px]" />

        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-[10px] font-bold tracking-[1.5px] text-indigo-200">
              <Sparkles size={13} />
              EXAMGENIUS AI WORKSPACE
            </div>

            <p className="mb-2 text-sm font-medium text-indigo-200">
              Welcome back, {displayName}
            </p>

            <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-[42px]">
              {heading.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="bg-gradient-to-r from-indigo-300 to-sky-300 bg-clip-text text-transparent">
                {heading.split(" ").slice(-1)}
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
              {description}
            </p>

            <button
              onClick={() =>
                router.push(
                  isStudent
                    ? "/student/exam"
                    : isAdmin
                      ? "/campus/announcements"
                      : "/teacher/generate"
                )
              }
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-xs font-bold text-indigo-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              {isStudent
                ? "Find an Examination"
                : isAdmin
                  ? "Open Campus Workspace"
                  : "Explore AI Generator"}
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="hidden shrink-0 md:flex">
            <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
              <div className="absolute inset-4 rounded-full border border-dashed border-indigo-300/20" />
              <div className="absolute inset-9 rounded-full bg-gradient-to-br from-indigo-500/30 to-blue-500/10 blur-sm" />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-indigo-300/20 bg-gradient-to-br from-indigo-500 to-blue-700 shadow-2xl shadow-indigo-950/60">
                {isStudent ? (
                  <GraduationCap size={43} />
                ) : isAdmin ? (
                  <ShieldCheck size={43} />
                ) : (
                  <BrainCircuit size={43} />
                )}
              </div>
              <div className="absolute right-3 top-8 rounded-xl border border-white/10 bg-[#202c4d] p-2.5 text-indigo-200 shadow-xl">
                <Sparkles size={17} />
              </div>
              <div className="absolute bottom-5 left-2 rounded-xl border border-white/10 bg-[#202c4d] p-2.5 text-sky-200 shadow-xl">
                <Activity size={17} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-[10px] font-medium text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Workspace connected
          </span>
          <span className="text-slate-600">/</span>
          <span>{role.toUpperCase()} WORKSPACE</span>
          <span className="text-slate-600">/</span>
          <span>SMART MEGA · CONNECTED MEGA</span>
        </div>
      </section>

      {/* ERROR STATE */}
      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Dashboard data could not be loaded
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-800">
              {error}
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              {isStudent
                ? "Your Performance"
                : isAdmin
                  ? "Campus Overview"
                  : "Workspace Overview"}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Live information from your ExamGenius AI workspace
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live data
          </span>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} stat={stat} />
            ))}
          </div>
        )}
      </section>

      {/* QUICK ACTIONS */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Quick Actions
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Jump directly into your most important tasks
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                key={action.title}
                onClick={() => router.push(action.route)}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/[0.04]"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-slate-300 transition group-hover:text-indigo-600"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-800">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-400">
                  {action.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* RECENT ACTIVITY */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Recent Activity
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Latest available records from your workspace
            </p>
          </div>

          <Activity size={19} className="text-indigo-500" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-400">
            <Loader2 size={17} className="animate-spin" />
            Loading activity...
          </div>
        ) : activities.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {activities.map((item, index) => (
              <ActivityRow
                key={`${item.title}-${item.date || index}`}
                item={item}
              />
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <Activity size={22} />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No activity yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Your recent workspace activity will appear here.
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-5 text-[10px] text-slate-400 sm:flex-row">
        <p>© 2026 ExamGenius AI. All rights reserved.</p>
        <p>Built for smarter learning and assessment.</p>
      </footer>
    </div>
  );
}
