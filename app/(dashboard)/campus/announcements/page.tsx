
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";

const API_URL = "http://localhost:8000";

interface Announcement {
  id: number;
  title: string;
  content: string;
  category: string;
  priority: "low" | "normal" | "high" | "urgent";
  target_audience: "all" | "students" | "teachers";
  author_user_id: string;
  author_name: string;
  status: string;
  expires_at: string | null;
  created_at: string;
}

interface AnnouncementForm {
  title: string;
  content: string;
  category: string;
  priority: "low" | "normal" | "high" | "urgent";
  target_audience: "all" | "students" | "teachers";
  expires_at: string;
}

const emptyForm: AnnouncementForm = {
  title: "",
  content: "",
  category: "General",
  priority: "normal",
  target_audience: "all",
  expires_at: "",
};

const priorityStyles: Record<string, string> = {
  urgent: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  normal: "bg-blue-100 text-blue-700",
  low: "bg-slate-100 text-slate-600",
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AnnouncementForm>(emptyForm);

  const canManage = role === "teacher" || role === "admin";

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/announcements`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not load announcements.");
      }

      setAnnouncements(data.announcements || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function initialize() {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

          setRole(profile?.role || "student");
        }

        await loadAnnouncements();
      } catch {
        setError("Unable to initialize the announcements page.");
        setLoading(false);
      }
    }

    initialize();
  }, [loadAnnouncements]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(announcements.map((item) => item.category))
      ).sort(),
    ],
    [announcements]
  );

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const matchesCategory =
        category === "All" || item.category === category;

      const query = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        item.author_name.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [announcements, category, search]);

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(item: Announcement) {
    setEditingId(item.id);

    setForm({
      title: item.title,
      content: item.content,
      category: item.category,
      priority: item.priority,
      target_audience: item.target_audience,
      expires_at: item.expires_at
        ? item.expires_at.replace(" ", "T").slice(0, 16)
        : "",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        expires_at: form.expires_at
          ? `${form.expires_at.replace("T", " ")}:00`
          : null,
      };

      const isEditing = editingId !== null;

      const response = await apiFetch(
        isEditing
          ? `${API_URL}/api/campus/announcements/${editingId}`
          : `${API_URL}/api/campus/announcements`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to save announcement.");
      }

      closeForm();
      setSuccess(
        isEditing
          ? "Announcement updated successfully."
          : "Announcement published successfully."
      );

      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save announcement."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this announcement?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/announcements/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete announcement.");
      }

      setSuccess("Announcement deleted successfully.");
      await loadAnnouncements();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete announcement."
      );
    }
  }

  return (
    <div className="min-h-screen space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Megaphone size={17} />
            CAMPUS CONNECT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Announcements
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Stay updated with the latest news and notices from Mega College.
          </p>
        </div>

        {canManage && (
          <button
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Announcement
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total announcements</p>
            <Bell className="text-indigo-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {announcements.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">High priority</p>
            <Bell className="text-orange-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {announcements.filter(
              (item) => item.priority === "high" || item.priority === "urgent"
            ).length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Categories</p>
            <Megaphone className="text-emerald-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {categories.length - 1}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <X size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search announcements..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="relative sm:w-56">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm outline-none focus:border-indigo-400"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All categories" : item}
              </option>
            ))}
          </select>
          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="animate-spin text-indigo-600" size={30} />
        </div>
      ) : filteredAnnouncements.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Megaphone size={26} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No announcements found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search || category !== "All"
              ? "Try changing your search or category filter."
              : "There are no published announcements yet."}
          </p>
          {canManage && !search && category === "All" && (
            <button
              onClick={openCreateForm}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create your first announcement
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAnnouncements.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md md:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      {item.category}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        priorityStyles[item.priority] || priorityStyles.normal
                      }`}
                    >
                      {item.priority.toUpperCase()} PRIORITY
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                      {item.target_audience === "all"
                        ? "Everyone"
                        : item.target_audience === "students"
                          ? "Students"
                          : "Teachers"}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">
                    {item.title}
                  </h2>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {item.content}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} />
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                    <span>
                      Posted by {item.author_name || "College Administration"}
                    </span>
                  </div>
                </div>

                {canManage && (
                  <div className="flex shrink-0 items-start gap-2">
                    <button
                      onClick={() => openEditForm(item)}
                      title="Edit announcement"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      title="Delete announcement"
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 md:p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit announcement" : "Create announcement"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Share an important update with your campus.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 md:p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Announcement title
                </label>
                <input
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.title}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  placeholder="Enter announcement title"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Announcement details
                </label>
                <textarea
                  required
                  maxLength={12000}
                  rows={5}
                  value={form.content}
                  onChange={(event) =>
                    setForm({ ...form, content: event.target.value })
                  }
                  placeholder="Write the announcement details..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Category
                  </label>
                  <input
                    required
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    placeholder="e.g. Academic, Events"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        priority: event.target.value as AnnouncementForm["priority"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Target audience
                  </label>
                  <select
                    value={form.target_audience}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        target_audience: event.target.value as AnnouncementForm["target_audience"],
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
                  >
                    <option value="all">Everyone</option>
                    <option value="students">Students only</option>
                    <option value="teachers">Teachers only</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Expiry date (optional)
                  </label>
                  <input
                    type="datetime-local"
                    value={form.expires_at}
                    onChange={(event) =>
                      setForm({ ...form, expires_at: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-400"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Send size={17} />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Save changes"
                      : "Publish announcement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
