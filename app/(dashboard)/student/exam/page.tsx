
"use client";

import { useState } from "react";
import {
  Clock,
  FileText,
  GraduationCap,
  Play,
  CheckCircle2,
  AlertCircle,
  Send,
  User,
  BookOpen,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ClipboardCheck,
  CircleHelp,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

type Question = {
  number: number;
  text: string;
  marks: number | null;
};

type Exam = {
  id: number;
  title: string;
  subject: string;
  topic: string;
  total_marks: number;
  question_count: number;
  duration_minutes: number;
  content: string;
};

function extractQuestions(content: string): Question[] {
  const lines = content.split("\n");
  const questions: Question[] = [];
  let current: Question | null = null;

  const header =
    /^\s*(?:\*\*)?(?:Question|Q)\s*(\d+)\s*:?(?:\*\*)?\s*(.*)$/i;

  for (const line of lines) {
    const match = line.match(header);

    if (match) {
      if (current) questions.push(current);

      current = {
        number: Number(match[1]),
        text: match[2].trim(),
        marks: null,
      };
    } else if (current) {
      const marksMatch = line.match(/\*\*Marks:\*\*\s*(\d+)/i);

      if (marksMatch) {
        current.marks = Number(marksMatch[1]);
      } else {
        current.text += (current.text ? "\n" : "") + line;
      }
    }
  }

  if (current) questions.push(current);

  return questions.filter((question) => question.text.trim());
}

export default function StudentExamPage() {
  const [examId, setExamId] = useState("");
  const [exam, setExam] = useState<Exam | null>(null);
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const questions = exam ? extractQuestions(exam.content) : [];

  const answeredCount = Object.values(answers).filter(
    (answer) => answer.trim().length > 0
  ).length;

  const totalQuestions = questions.length || (exam ? 1 : 0);

  const progress = totalQuestions
    ? Math.round((answeredCount / totalQuestions) * 100)
    : 0;

  async function loadExam() {
    if (!/^[1-9]\d*$/.test(examId.trim())) {
      setError("Please enter a valid examination ID.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");
    setExam(null);
    setAnswers({});
    setConfirmSubmit(false);

    try {
      const response = await apiFetch(
        `http://localhost:8000/api/student/exams/${examId.trim()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load examination.");
      }

      setExam(data.exam);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function submitExam() {
    if (!exam) return;

    if (!studentName.trim()) {
      setError("Please enter your name before submitting.");
      setConfirmSubmit(false);
      return;
    }

    const answeredQuestions = Object.entries(answers).filter(
      ([, answer]) => answer.trim()
    );

    if (answeredQuestions.length === 0) {
      setError("Please answer at least one question.");
      setConfirmSubmit(false);
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `http://localhost:8000/api/student/exams/${exam.id}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            student_name: studentName.trim(),
            answers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to submit examination.");
      }

      setSuccess(
        data.message || "Your examination has been submitted successfully."
      );

      setAnswers({});
      setConfirmSubmit(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Submission failed."
      );
      setConfirmSubmit(false);
    } finally {
      setSubmitting(false);
    }
  }

  function updateAnswer(questionNumber: string, value: string) {
    setAnswers((previous) => ({
      ...previous,
      [questionNumber]: value,
    }));
  }

  function scrollToQuestion(number: number) {
    document.getElementById(`question-${number}`)?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  return (
    <div className="eg-page mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

      {/* HEADER */}
      <section>
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-indigo-600">
          <GraduationCap size={15} />
          EXAMGENIUS AI
          <span className="text-slate-300">/</span>
          <span className="text-slate-500">STUDENT EXAMINATION</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700">
              <Sparkles size={13} />
              STUDENT LEARNING PORTAL
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Online Examination
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Access your published examinations, write your answers, and
              submit your work for teacher evaluation.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            <ShieldCheck size={17} />
            Secure examination portal
          </div>
        </div>
      </section>

      {/* EXAM LOOKUP */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="grid lg:grid-cols-[1fr_0.8fr]">
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <FileText size={23} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Find your examination
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the examination ID shared by your teacher.
                </p>
              </div>
            </div>

            <div className="mt-7">
              <label
                htmlFor="exam-id"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                Examination ID
              </label>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="exam-id"
                  type="number"
                  min="1"
                  step="1"
                  value={examId}
                  onChange={(event) => setExamId(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !loading) {
                      loadExam();
                    }
                  }}
                  placeholder="Enter your examination ID"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />

                <button
                  onClick={loadExam}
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
                      <Play size={17} />
                      Find exam
                    </>
                  )}
                </button>
              </div>

              {error && !exam && (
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
                  <BookOpen size={13} />
                  YOUR EXAMINATION JOURNEY
                </div>

                <h3 className="mt-5 max-w-xs text-2xl font-bold leading-tight">
                  Prepare. Perform. Progress.
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100/75">
                  Your examination work is submitted securely for evaluation
                  by your teacher.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs text-indigo-100/80">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                  <ClipboardCheck size={17} />
                </div>
                <span>Answer carefully and review before submission.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXAM CONTENT */}
      {exam && (
        <div className="space-y-6">

          {/* EXAM TITLE */}
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-50 via-white to-white p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 size={13} />
                  PUBLISHED EXAMINATION
                </span>

                <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                  Exam ID: {exam.id}
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                {exam.title}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {exam.subject}
                {exam.topic ? ` · ${exam.topic}` : ""}
              </p>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 sm:grid-cols-4 sm:divide-y-0">
              <div className="p-5">
                <div className="flex items-center gap-2 text-slate-400">
                  <FileText size={16} />
                  <span className="text-xs font-medium">Questions</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {exam.question_count}
                </p>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-slate-400">
                  <GraduationCap size={17} />
                  <span className="text-xs font-medium">Total marks</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {exam.total_marks}
                </p>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock size={16} />
                  <span className="text-xs font-medium">Duration</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {exam.duration_minutes}
                  <span className="ml-1 text-xs font-medium text-slate-400">
                    min
                  </span>
                </p>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-2 text-slate-400">
                  <ClipboardCheck size={16} />
                  <span className="text-xs font-medium">Answered</span>
                </div>
                <p className="mt-3 text-2xl font-bold text-indigo-600">
                  {answeredCount}
                  <span className="ml-1 text-sm font-medium text-slate-400">
                    / {totalQuestions}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* PROGRESS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Your answer progress
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Keep track of the questions you have answered.
                </p>
              </div>

              <span className="text-sm font-bold text-indigo-600">
                {progress}% completed
              </span>
            </div>

            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {questions.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {questions.map((question) => {
                  const isAnswered = Boolean(
                    answers[String(question.number)]?.trim()
                  );

                  return (
                    <button
                      key={question.number}
                      type="button"
                      onClick={() => scrollToQuestion(question.number)}
                      title={`Go to question ${question.number}`}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold transition ${
                        isAnswered
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                          : "bg-slate-100 text-slate-500 hover:bg-indigo-100 hover:text-indigo-700"
                      }`}
                    >
                      {isAnswered ? (
                        <CheckCircle2 size={15} />
                      ) : (
                        question.number
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* QUESTIONS */}
          <section className="space-y-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-indigo-600" />
                  <h2 className="text-lg font-bold text-slate-900">
                    Examination questions
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Write your answers in the spaces provided below.
                </p>
              </div>

              <span className="text-xs font-medium text-slate-400">
                {answeredCount} of {totalQuestions} answered
              </span>
            </div>

            {questions.length > 0 ? (
              questions.map((question, index) => {
                const isAnswered = Boolean(
                  answers[String(question.number)]?.trim()
                );

                return (
                  <article
                    id={`question-${question.number}`}
                    key={question.number}
                    className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 md:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                          {question.number}
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-slate-900">
                            Question {question.number}
                          </h3>
                          <p className="text-[10px] text-slate-400">
                            Question {index + 1} of {questions.length}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {question.marks !== null && (
                          <span className="rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[10px] font-bold text-indigo-700">
                            {question.marks} marks
                          </span>
                        )}

                        {isAnswered && (
                          <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700">
                            <CheckCircle2 size={12} />
                            Answered
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-5 md:p-6">
                      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                        {question.text}
                      </p>

                      <label
                        htmlFor={`answer-${question.number}`}
                        className="mb-2 mt-6 block text-xs font-semibold text-slate-600"
                      >
                        Your answer
                      </label>

                      <textarea
                        id={`answer-${question.number}`}
                        value={answers[String(question.number)] || ""}
                        onChange={(event) =>
                          updateAnswer(
                            String(question.number),
                            event.target.value
                          )
                        }
                        disabled={!!success}
                        placeholder={`Write your answer for Question ${question.number}...`}
                        rows={5}
                        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-7 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:opacity-70"
                      />

                      <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                        <span>Write a clear and complete answer.</span>
                        <span>
                          {(answers[String(question.number)] || "").length} characters
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-amber-800">
                  <CircleHelp size={19} className="mt-0.5 shrink-0" />
                  <p className="text-xs leading-6">
                    The questions could not be separated automatically.
                    Review the examination paper below and enter your
                    responses in the answer area.
                  </p>
                </div>

                <h3 className="mb-3 mt-6 text-sm font-bold text-slate-900">
                  Complete examination paper
                </h3>

                <pre className="max-h-[500px] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-5 font-sans text-sm leading-7 text-slate-700">
                  {exam.content}
                </pre>

                <label
                  htmlFor="written-response"
                  className="mb-2 mt-6 block text-xs font-semibold text-slate-600"
                >
                  Your answers
                </label>

                <textarea
                  id="written-response"
                  value={answers.written_response || ""}
                  onChange={(event) =>
                    setAnswers({
                      written_response: event.target.value,
                    })
                  }
                  disabled={!!success}
                  placeholder="Write your answers here..."
                  rows={12}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:opacity-70"
                />
              </div>
            )}
          </section>

          {/* SUBMISSION */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Send size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Submit your examination
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Review your answers and provide your student details.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-5 p-5 md:p-6">
              <div>
                <label
                  htmlFor="student-name"
                  className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"
                >
                  <User size={15} />
                  Student name
                </label>

                <input
                  id="student-name"
                  type="text"
                  value={studentName}
                  onChange={(event) => setStudentName(event.target.value)}
                  disabled={!!success}
                  placeholder="Enter your full name"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:opacity-70 sm:max-w-md"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Answer summary
                  </span>
                  <span className="text-xs font-bold text-indigo-600">
                    {answeredCount} / {totalQuestions} answered
                  </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-3 text-[11px] leading-5 text-slate-500">
                  You can submit with unanswered questions, but make sure
                  you have reviewed your work first.
                </p>
              </div>

              {error && exam && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              {success ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={23}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-emerald-800">
                        Examination submitted successfully
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-emerald-700">
                        {success}
                      </p>
                      <p className="mt-2 text-xs text-emerald-700/80">
                        Your submission is awaiting the applicable evaluation
                        and teacher review.
                      </p>
                    </div>
                  </div>
                </div>
              ) : confirmSubmit ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <h3 className="text-sm font-bold text-amber-900">
                    Confirm examination submission
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-amber-800">
                    You have answered {answeredCount} of {totalQuestions}{" "}
                    questions. Once submitted, this page will lock your
                    answers. Please make sure your student name is correct.
                  </p>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <button
                      onClick={submitExam}
                      disabled={submitting}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={16} />
                          Confirm and submit
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setConfirmSubmit(false)}
                      disabled={submitting}
                      className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Go back and review
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    if (!studentName.trim()) {
                      setError("Please enter your name before submitting.");
                      return;
                    }

                    if (answeredCount === 0) {
                      setError("Please answer at least one question.");
                      return;
                    }

                    setError("");
                    setConfirmSubmit(true);
                  }}
                  disabled={submitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={17} />
                  Review and submit examination
                  <ChevronRight size={17} />
                </button>
              )}
            </div>
          </section>

          {/* EVALUATION NOTICE */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
            <ShieldCheck size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold">Evaluation notice</p>
              <p className="mt-1 text-xs leading-6">
                Submitted answers are stored for evaluation. Any AI-generated
                assessment is provisional and requires teacher review.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
