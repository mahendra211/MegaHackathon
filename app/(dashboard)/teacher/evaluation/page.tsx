
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardCheck,
  Search,
  Loader2,
  FileText,
  BookOpen,
  Award,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  GraduationCap,
  Sparkles,
  Filter,
  CheckCircle2,
  Clock3,
  Layers3,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Exam {
  id: number;
  title: string;
  subject?: string;
  total_marks?: number;
  status?: string;
}

type FilterType = "all" | "published" | "draft";

function getStatus(status?: string) {
  const normalized = (status || "available").toLowerCase();

  if (normalized === "published") {
    return {
      label: "Published",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    };
  }

  if (normalized === "draft") {
    return {
      label: "Draft",
      className: "border-amber-200 bg-amber-50 text-amber-700",
      dot: "bg-amber-500",
    };
  }

  return {
    label: status || "Available",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  };
}

export default function EvaluationPage() {
  const router = useRouter();

  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [error, setError] = useState("");

  async function loadExams(isRefresh = false) {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await apiFetch(
        "http://localhost:8000/api/exams"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to load examinations."
        );
      }

      setExams(Array.isArray(data.exams) ? data.exams : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not connect to the backend. Please check that it is running."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        `${exam.title} ${exam.subject || ""} ${exam.id}`
          .toLowerCase()
          .includes(query);

      const status = (exam.status || "").toLowerCase();

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && status === "published") ||
        (filter === "draft" && status === "draft");

      return matchesSearch && matchesFilter;
    });
  }, [exams, search, filter]);

  const publishedCount = exams.filter(
    (exam) => (exam.status || "").toLowerCase() === "published"
  ).length;

  const draftCount = exams.filter(
    (exam) => (exam.status || "").toLowerCase() === "draft"
  ).length;

  const subjectCount = new Set(
    exams.map((exam) => exam.subject || "General")
  ).size;

  const stats = [
    {
      label: "Total examinations",
      value: exams.length,
      description: "Available in your workspace",
      icon: FileText,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Published exams",
      value: publishedCount,
      description: "Currently marked as published",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Draft examinations",
      value: draftCount,
      description: "Marked as draft",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Subjects",
      value: subjectCount,
      description: "Distinct subjects represented",
      icon: BookOpen,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="eg-page mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

      {/* PAGE HEADER */}
      <section>
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-indigo-600">
          <GraduationCap size={15} />
          EXAMGENIUS AI
          <span className="text-slate-300">/</span>
          <span className="text-slate-500">TEACHER WORKSPACE</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-indigo-700">
              <Sparkles size={13} />
              EVALUATION CENTER
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Examination Evaluation
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage your examinations and access student evaluation
              workspaces from one organized dashboard.
            </p>
          </div>

          <button
            onClick={() => loadExams(true)}
            disabled={loading || refreshing}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh examinations
          </button>
        </div>
      </section>

      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 p-6 text-white shadow-xl shadow-indigo-950/10 md:p-8">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -bottom-32 right-40 h-72 w-72 rounded-full border border-white/10" />

        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-indigo-100">
              <ClipboardCheck size={13} />
              TEACHER EVALUATION WORKSPACE
            </div>

            <h2 className="mt-5 text-2xl font-bold leading-tight md:text-3xl">
              Every submission deserves a thoughtful evaluation.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100/75">
              Select an examination to review its student submissions
              and continue the evaluation process.
            </p>
          </div>

          <div className="hidden h-32 w-32 items-center justify-center rounded-3xl border border-white/15 bg-white/10 lg:flex">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10">
              <ClipboardCheck size={42} className="text-indigo-100" />
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">
                  {stat.label}
                </p>
                <div className={`rounded-xl p-2.5 ${stat.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
                {loading ? "—" : stat.value}
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* EXAMINATION LIST */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* LIST HEADER */}
        <div className="border-b border-slate-100 p-5 md:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Layers3 size={19} className="text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Your examinations
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Search and select an examination to open its evaluation workspace.
              </p>
            </div>

            <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600">
              {loading ? "Loading..." : `${filteredExams.length} examinations`}
            </span>
          </div>

          {/* SEARCH */}
          <div className="mt-6 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search by examination title, subject or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={16} className="shrink-0 text-slate-400" />

              {(
                [
                  ["all", "All"],
                  ["published", "Published"],
                  ["draft", "Drafts"],
                ] as [FilterType, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    filter === value
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-5 md:p-7">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 size={30} className="animate-spin text-indigo-600" />
              <p className="mt-4 text-sm font-medium text-slate-700">
                Loading examinations...
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Retrieving your examination records
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-red-600">
                <AlertCircle size={23} />
              </div>

              <h3 className="mt-3 text-sm font-bold text-red-800">
                Unable to load examinations
              </h3>

              <p className="mt-2 text-xs text-red-700">
                {error}
              </p>

              <button
                onClick={() => loadExams()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                <ClipboardCheck size={27} />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-800">
                {exams.length === 0
                  ? "No examinations available"
                  : "No matching examinations"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">
                {exams.length === 0
                  ? "Create an examination using the AI Exam Generator before starting the evaluation process."
                  : "Try changing your search term or selecting another status filter."}
              </p>

              {search || filter !== "all" ? (
                <button
                  onClick={() => {
                    setSearch("");
                    setFilter("all");
                  }}
                  className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredExams.map((exam) => {
                const status = getStatus(exam.status);

                return (
                  <article
                    key={exam.id}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-950/5 md:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                          <FileText size={21} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-sm font-bold leading-6 text-slate-900">
                            {exam.title}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {exam.subject || "General"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold ${status.className}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Award size={14} />
                          <span className="text-[10px] font-medium">
                            Total marks
                          </span>
                        </div>

                        <p className="mt-2 text-lg font-bold text-slate-900">
                          {exam.total_marks ?? 0}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-3">
                        <div className="flex items-center gap-2 text-slate-400">
                          <BookOpen size={14} />
                          <span className="text-[10px] font-medium">
                            Examination ID
                          </span>
                        </div>

                        <p className="mt-2 text-lg font-bold text-slate-900">
                          #{exam.id}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="text-[10px] text-slate-400">
                        Open to review student submissions
                      </span>

                      <button
                        onClick={() =>
                          router.push(`/teacher/examinations/${exam.id}`)
                        }
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
                      >
                        Open evaluation
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER NOTE */}
      <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3 text-[11px] leading-5 text-indigo-800">
        <ClipboardCheck size={15} className="mt-0.5 shrink-0" />
        Select an examination to access its evaluation workspace. Submission
        counts and evaluation progress will be shown only when supported by
        the corresponding backend data.
      </div>
    </div>
  );
}
