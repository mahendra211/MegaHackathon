
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  RefreshCw,
  Search,
  Clock,
  MapPin,
  Pencil,
  Trash2,
  X,
  Loader2,
  Users,
  BookOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";

const API_URL = "http://localhost:8000";

type CalendarItem = {
  id: number;
  title: string;
  description: string;
  category: string;
  starts_at: string;
  ends_at: string | null;
  target_audience: string;
  created_by_user_id: string;
  created_by_name: string;
  status: string;
};

type CalendarForm = {
  title: string;
  description: string;
  category: string;
  starts_at: string;
  ends_at: string;
  target_audience: string;
};

const emptyForm: CalendarForm = {
  title: "",
  description: "",
  category: "Academic",
  starts_at: "",
  ends_at: "",
  target_audience: "all",
};

const categories = [
  "Academic",
  "Examination",
  "Holiday",
  "Workshop",
  "Meeting",
  "Sports",
  "Cultural",
  "Other",
];

function toDateTimeLocal(value: string | null) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 16);
  }

  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString([], {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function categoryColor(category: string) {
  const colors: Record<string, string> = {
    Academic: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    Examination: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    Holiday: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
    Workshop: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    Meeting: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    Sports: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
    Cultural: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  };

  return colors[category] || "bg-muted text-muted-foreground";
}

export default function AcademicCalendarPage() {
  const [items, setItems] = useState<CalendarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [role, setRole] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<CalendarItem | null>(null);
  const [form, setForm] = useState<CalendarForm>(emptyForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isStaff = role === "teacher" || role === "admin";

  const loadUser = useCallback(async () => {
    const supabase = createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Please sign in to access the academic calendar.");
    }

    setCurrentUserId(user.id);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError) {
      throw new Error("Unable to load your campus profile.");
    }

    setRole(profile.role || "student");
  }, []);

  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(`${API_URL}/api/campus/calendar`);

      if (!response.ok) {
        throw new Error("Unable to load academic calendar.");
      }

      const data = await response.json();
      setItems(data.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser().catch((err) => {
      setError(
        err instanceof Error ? err.message : "Unable to load your profile."
      );
    });

    loadCalendar();
  }, [loadUser, loadCalendar]);

  function canManage(item: CalendarItem) {
    return role === "admin" || item.created_by_user_id === currentUserId;
  }

  function openCreateForm() {
    setEditingItem(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(item: CalendarItem) {
    setEditingItem(item);

    setForm({
      title: item.title,
      description: item.description || "",
      category: item.category || "Academic",
      starts_at: toDateTimeLocal(item.starts_at),
      ends_at: toDateTimeLocal(item.ends_at),
      target_audience: item.target_audience || "all",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function saveItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.starts_at) {
      setError("Please enter a title and start date.");
      return;
    }

    if (
      form.ends_at &&
      new Date(form.ends_at).getTime() <
        new Date(form.starts_at).getTime()
    ) {
      setError("The end date cannot be earlier than the start date.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        starts_at: new Date(form.starts_at).toISOString(),
        ends_at: form.ends_at
          ? new Date(form.ends_at).toISOString()
          : null,
        target_audience: form.target_audience,
        status: "published",
      };

      const url = editingItem
        ? `${API_URL}/api/campus/calendar/${editingItem.id}`
        : `${API_URL}/api/campus/calendar`;

      const response = await apiFetch(url, {
        method: editingItem ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to save calendar entry."
        );
      }

      setShowForm(false);
      setEditingItem(null);
      setForm(emptyForm);

      setSuccess(
        editingItem
          ? "Calendar entry updated successfully."
          : "Calendar entry created successfully."
      );

      await loadCalendar();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save calendar entry."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(item: CalendarItem) {
    const confirmed = window.confirm(
      `Delete "${item.title}" from the academic calendar?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/calendar/${item.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete calendar entry.");
      }

      setSuccess("Calendar entry deleted successfully.");
      await loadCalendar();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete entry."
      );
    }
  }

  const filteredItems = items.filter((item) => {
    const query = search.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      (item.description || "").toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const upcomingCount = items.filter(
    (item) => new Date(item.starts_at).getTime() >= Date.now()
  ).length;

  const todayCount = items.filter((item) => {
    const date = new Date(item.starts_at);
    const today = new Date();

    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  }).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <CalendarDays size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Academic Calendar
            </h1>
            <p className="text-sm text-muted-foreground">
              Stay updated with important campus dates and events
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadCalendar}
            className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {isStaff && (
            <button
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add event
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-300">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Total events
            </span>
            <CalendarDays size={19} className="text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold">{items.length}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Upcoming events
            </span>
            <Clock size={19} className="text-green-600" />
          </div>
          <p className="mt-2 text-2xl font-bold">{upcomingCount}</p>
        </div>

        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Events today
            </span>
            <BookOpen size={19} className="text-purple-600" />
          </div>
          <p className="mt-2 text-2xl font-bold">{todayCount}</p>
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border bg-card p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {editingItem ? "Edit calendar event" : "Create calendar event"}
              </h2>
              <p className="text-sm text-muted-foreground">
                Add important dates for your campus community
              </p>
            </div>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 hover:bg-muted"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={saveItem} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Event title</label>
              <input
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="e.g. Semester Final Examination"
                minLength={3}
                maxLength={180}
                required
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Visible to</label>
              <select
                value={form.target_audience}
                onChange={(event) =>
                  setForm({ ...form, target_audience: event.target.value })
                }
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              >
                <option value="all">Everyone</option>
                <option value="students">Students only</option>
                <option value="teachers">Teachers only</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Start date and time</label>
              <input
                type="datetime-local"
                value={form.starts_at}
                onChange={(event) =>
                  setForm({ ...form, starts_at: event.target.value })
                }
                required
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                End date and time (optional)
              </label>
              <input
                type="datetime-local"
                value={form.ends_at}
                onChange={(event) =>
                  setForm({ ...form, ends_at: event.target.value })
                }
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                rows={4}
                maxLength={10000}
                placeholder="Add details about this event..."
                className="w-full rounded-lg border bg-background px-3 py-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-2 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving && <Loader2 size={16} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editingItem
                    ? "Update event"
                    : "Publish event"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-5 py-3 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search calendar events..."
            className="w-full rounded-lg border bg-background py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(event) => setCategoryFilter(event.target.value)}
          className="rounded-lg border bg-background px-4 py-3 text-sm"
        >
          <option value="All">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Campus schedule</h2>
          <p className="text-sm text-muted-foreground">
            {filteredItems.length} calendar event(s)
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 text-muted-foreground">
            <Loader2 size={28} className="animate-spin" />
            <p className="text-sm">Loading academic calendar...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">
            <CalendarDays size={36} className="text-muted-foreground" />
            <h3 className="mt-3 font-semibold">No calendar events found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {search || categoryFilter !== "All"
                ? "Try changing your search or category filter."
                : "New campus dates and events will appear here."}
            </p>

            {isStaff && (
              <button
                onClick={openCreateForm}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Add first event
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border bg-card p-5 transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${categoryColor(item.category)}`}
                  >
                    {item.category}
                  </span>

                  {canManage(item) && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditForm(item)}
                        title="Edit event"
                        className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteItem(item)}
                        title="Delete event"
                        className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>

                {item.description && (
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 space-y-3 border-t pt-4">
                  <div className="flex items-start gap-3 text-sm">
                    <CalendarDays
                      size={17}
                      className="mt-0.5 shrink-0 text-blue-600"
                    />
                    <div>
                      <p className="font-medium">
                        {formatDate(item.starts_at)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Starts at {formatTime(item.starts_at)}
                      </p>
                    </div>
                  </div>

                  {item.ends_at && (
                    <div className="flex items-start gap-3 text-sm">
                      <Clock
                        size={17}
                        className="mt-0.5 shrink-0 text-green-600"
                      />
                      <div>
                        <p className="font-medium">Ends</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(item.ends_at)} · {formatTime(item.ends_at)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-sm">
                    <Users size={17} className="text-purple-600" />
                    <span className="text-muted-foreground">
                      {item.target_audience === "all"
                        ? "Everyone"
                        : item.target_audience === "students"
                          ? "Students only"
                          : "Teachers only"}
                    </span>
                  </div>
                </div>

                <div className="mt-4 border-t pt-3 text-xs text-muted-foreground">
                  Added by {item.created_by_name || "Campus Staff"}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
