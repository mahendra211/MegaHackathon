
"use client";

import { useState } from "react";
import {
  GraduationCap,
  FileText,
  Clock,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Search,
  AlertCircle,
  Award,
  Sparkles,
  Target,
  BarChart3,
  CalendarDays,
  ShieldCheck,
  Loader2,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Result = {
  id: number;
  exam_id: number;
  title?: string;
  exam_title?: string;
  obtained_marks: number;
  total_marks: number;
  percentage?: number;
  teacher_status: string;
  submitted_at: string;
};

type Performance = {
  total_attempts: number;
  approved_results: number;
  pending_reviews: number;
  average_percentage: number;
  highest_marks: number;
  lowest_marks: number;
  results: Result[];
};

function getPercentage(result: Result) {
  if (typeof result.percentage === "number") {
    return result.percentage;
  }

  if (!result.total_marks) return 0;

  return (result.obtained_marks / result.total_marks) * 100;
}

function formatDate(date: string) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Date unavailable";

  return parsedDate.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatus(status: string) {
  const normalized = (status || "pending").toLowerCase();

  if (normalized === "approved") {
    return {
      label: "Approved",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      icon: CheckCircle2,
    };
  }

  if (normalized === "rejected") {
    return {
      label: "Needs review",
      className: "border-red-200 bg-red-50 text-red-700",
      icon: AlertCircle,
    };
  }

  return {
    label: "Pending review",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    icon: Clock,
  };
}

export default function StudentPerformancePage() {
  const [studentName, setStudentName] = useState("");
  const [performance, setPerformance] = useState<Performance | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadPerformance() {
    if (!studentName.trim()) {
      setError("Please enter your student name.");
      return;
    }

    setLoading(true);
    setError("");
    setPerformance(null);

    try {
      const response = await apiFetch(
        `http://localhost:8000/api/student/performance?student_name=${encodeURIComponent(studentName.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load performance.");
      }

      setPerformance({
        total_attempts: Number(data.total_attempts || 0),
        approved_results: Number(
          data.approved_results ?? data.approved_count ?? 0
        ),
        pending_reviews: Number(
          data.pending_reviews ?? data.pending_review_count ?? 0
        ),
        average_percentage: Number(data.average_percentage || 0),
        highest_marks: Number(data.highest_marks || 0),
        lowest_marks: Number(data.lowest_marks || 0),
        results: Array.isArray(data.results) ? data.results : [],
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const average = Number(performance?.average_percentage || 0);
  const highest = Number(performance?.highest_marks || 0);
  const lowest = Number(performance?.lowest_marks || 0);

  const stats = performance
    ? [
        {
          label: "Total attempts",
          value: performance.total_attempts,
          description: "Examinations submitted",
          icon: FileText,
          color: "bg-indigo-50 text-indigo-600",
        },
        {
          label: "Approved results",
          value: performance.approved_results,
          description: "Teacher-reviewed results",
          icon: CheckCircle2,
          color: "bg-emerald-50 text-emerald-600",
        },
        {
          label: "Pending reviews",
          value: performance.pending_reviews,
          description: "Awaiting teacher evaluation",
          icon: Clock,
          color: "bg-amber-50 text-amber-600",
        },
        {
          label: "Average percentage",
          value: `${average.toFixed(1)}%`,
          description: "Overall reported average",
          icon: TrendingUp,
          color: "bg-violet-50 text-violet-600",
        },
      ]
    : [];

  return (
    <div className="eg-page mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

      {/* HEADER */}
      <section>
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-indigo-600">
          <GraduationCap size={15} />
          EXAMGENIUS AI
          <span className="text-slate-300">/</span>
          <span className="text-slate-500">STUDENT PERFORMANCE</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700">
              <Sparkles size={13} />
              ACADEMIC PROGRESS CENTER
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Student Performance
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Review your examination history, track your reported scores,
              and monitor teacher evaluation progress.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={17} />
            Personal results workspace
          </div>
        </div>
      </section>

      {/* STUDENT LOOKUP */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-[1fr_0.75fr]">
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <Search size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Find your results
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Use the same name entered when submitting examinations.
                </p>
              </div>
            </div>

            <div className="mt-7">
              <label
                htmlFor="student-name"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                Student name
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="student-name"
                  value={studentName}
                  onChange={(event) => setStudentName(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      loadPerformance();
                    }
                  }}
                  placeholder="Enter your student name"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                <button
                  onClick={loadPerformance}
                  disabled={loading}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Search size={17} />
                      View results
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-800 p-6 text-white md:p-8">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />
            <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full border border-white/10" />

            <div className="relative flex h-full flex-col justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-indigo-100">
                  <Target size={13} />
                  YOUR LEARNING JOURNEY
                </div>

                <h3 className="mt-5 max-w-xs text-2xl font-bold leading-tight">
                  Every result is a step forward.
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100/75">
                  Understand your progress and keep track of examinations
                  awaiting teacher evaluation.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-indigo-100/80">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <BarChart3 size={17} />
                </div>
                <span>Review your reported scores and examination history.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PERFORMANCE DATA */}
      {performance && (
        <div className="space-y-6">

          {/* WELCOME */}
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Performance overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Results retrieved for {studentName.trim()}.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
              <CheckCircle2 size={13} />
              Data retrieved
            </span>
          </div>

          {/* STATS */}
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
                    {stat.value}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </section>

          {/* PERFORMANCE HIGHLIGHTS */}
          <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">

            {/* AVERAGE */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <TrendingUp size={18} className="text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Average performance
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Average percentage reported by your performance record.
                  </p>
                </div>

                <span className="rounded-xl bg-indigo-50 px-3 py-2 text-lg font-bold text-indigo-700">
                  {average.toFixed(1)}%
                </span>
              </div>

              <div className="mt-8">
                <div className="flex items-end justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Reported average
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {average.toFixed(1)} / 100
                  </span>
                </div>

                <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, average))}%`,
                    }}
                  />
                </div>

                <div className="mt-3 flex justify-between text-[10px] text-slate-400">
                  <span>0%</span>
                  <span>50%</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-emerald-50 p-4">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <Award size={17} />
                    <span className="text-xs font-semibold">
                      Highest marks
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-emerald-900">
                    {highest}
                  </p>
                </div>

                <div className="rounded-xl bg-blue-50 p-4">
                  <div className="flex items-center gap-2 text-blue-700">
                    <TrendingDown size={17} />
                    <span className="text-xs font-semibold">
                      Lowest marks
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-blue-900">
                    {lowest}
                  </p>
                </div>
              </div>
            </div>

            {/* EVALUATION STATUS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-7">
              <div className="flex items-center gap-2">
                <ClipboardCheck size={18} className="text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Evaluation status
                </h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Overview of your submitted examinations.
              </p>

              <div className="mt-7 space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      Approved
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {performance.approved_results}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${
                          performance.total_attempts
                            ? Math.min(
                                100,
                                (performance.approved_results /
                                  performance.total_attempts) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                      Pending review
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {performance.pending_reviews}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{
                        width: `${
                          performance.total_attempts
                            ? Math.min(
                                100,
                                (performance.pending_reviews /
                                  performance.total_attempts) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-8 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                <div className="flex items-center gap-2 text-indigo-700">
                  <BookOpen size={17} />
                  <span className="text-xs font-bold">
                    Keep learning
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  Check your examination history for the latest submission
                  and evaluation updates.
                </p>
              </div>
            </div>
          </section>

          {/* EXAMINATION HISTORY */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 md:p-7">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-indigo-600" />
                    <h2 className="text-lg font-bold text-slate-900">
                      Examination history
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Your submitted examinations and their evaluation status.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold text-slate-600">
                  {performance.results.length} records
                </span>
              </div>
            </div>

            <div className="p-5 md:p-7">
              {performance.results.length > 0 ? (
                <div className="space-y-4">
                  {performance.results.map((result) => {
                    const percentage = getPercentage(result);
                    const status = getStatus(result.teacher_status);
                    const StatusIcon = status.icon;

                    return (
                      <article
                        key={result.id}
                        className="rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:shadow-sm md:p-5"
                      >
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <FileText size={20} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-bold text-slate-900">
                                {result.title ||
                                  result.exam_title ||
                                  `Examination #${result.exam_id}`}
                              </h3>

                              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                                <span className="flex items-center gap-1">
                                  <CalendarDays size={12} />
                                  {formatDate(result.submitted_at)}
                                </span>
                                <span>Exam ID: {result.exam_id}</span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${status.className}`}
                          >
                            <StatusIcon size={12} />
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-[10px] font-medium text-slate-400">
                              Marks obtained
                            </p>
                            <p className="mt-1 text-lg font-bold text-slate-900">
                              {result.obtained_marks}
                              <span className="ml-1 text-xs font-medium text-slate-400">
                                / {result.total_marks}
                              </span>
                            </p>
                          </div>

                          <div className="rounded-xl bg-slate-50 p-3">
                            <p className="text-[10px] font-medium text-slate-400">
                              Percentage
                            </p>
                            <p className="mt-1 text-lg font-bold text-indigo-700">
                              {percentage.toFixed(1)}%
                            </p>
                          </div>

                          <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1">
                            <p className="text-[10px] font-medium text-slate-400">
                              Score progress
                            </p>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-indigo-500"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(0, percentage)
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                    <FileText size={27} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-slate-800">
                    No examination history yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">
                    No examination results were returned for this student
                    name. Check the name and try again.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-[11px] leading-5 text-slate-500 md:px-7">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-600" />
              Scores and evaluation statuses are displayed from the examination
              records returned by the backend.
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
