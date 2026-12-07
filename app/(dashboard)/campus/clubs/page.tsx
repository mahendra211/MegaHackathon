
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Plus,
  Loader2,
  X,
  CheckCircle2,
  GraduationCap,
  UserRoundPlus,
  UserRoundMinus,
  Sparkles,
  Code2,
  Palette,
  BookOpen,
  Trophy,
  Music,
  Globe,
  MoreHorizontal,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

const API_URL = "http://localhost:8000";

interface Club {
  id: number;
  name: string;
  description: string;
  category: string;
  faculty_advisor_id: string | null;
  created_by_user_id: string;
  created_by_name: string;
  member_count: number;
  joined_by_me: number;
  created_at: string;
}

interface ClubForm {
  name: string;
  description: string;
  category: string;
  faculty_advisor_id: string;
}

const emptyForm: ClubForm = {
  name: "",
  description: "",
  category: "General",
  faculty_advisor_id: "",
};

const categoryIcons: Record<string, typeof Users> = {
  Technology: Code2,
  Programming: Code2,
  Arts: Palette,
  Academic: BookOpen,
  Sports: Trophy,
  Music: Music,
  Social: Globe,
  General: Users,
};

const categoryColors: Record<string, string> = {
  Technology: "bg-blue-50 text-blue-700",
  Programming: "bg-indigo-50 text-indigo-700",
  Arts: "bg-pink-50 text-pink-700",
  Academic: "bg-emerald-50 text-emerald-700",
  Sports: "bg-orange-50 text-orange-700",
  Music: "bg-purple-50 text-purple-700",
  Social: "bg-cyan-50 text-cyan-700",
  General: "bg-slate-100 text-slate-700",
};

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [joiningId, setJoiningId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ClubForm>(emptyForm);

  const canCreate = role === "teacher" || role === "admin";

  const loadClubs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiFetch(`${API_URL}/api/campus/clubs`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load clubs.");
      }

      setClubs(data.clubs || []);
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

        await loadClubs();
      } catch {
        setError("Unable to initialize the clubs page.");
        setLoading(false);
      }
    }

    initialize();
  }, [loadClubs]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(clubs.map((club) => club.category))).sort(),
    ],
    [clubs]
  );

  const filteredClubs = useMemo(() => {
    return clubs.filter((club) => {
      const query = search.toLowerCase();

      const matchesSearch =
        club.name.toLowerCase().includes(query) ||
        club.description.toLowerCase().includes(query) ||
        club.category.toLowerCase().includes(query);

      const matchesCategory =
        category === "All" || club.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [clubs, search, category]);

  const joinedCount = clubs.filter((club) => club.joined_by_me === 1).length;

  async function handleCreateClub(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim() || "General",
        faculty_advisor_id: form.faculty_advisor_id.trim() || null,
      };

      const response = await apiFetch(`${API_URL}/api/campus/clubs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to create club.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setSuccess("Club created successfully.");
      await loadClubs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create club."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleMembership(club: Club) {
    setJoiningId(club.id);
    setError("");
    setSuccess("");

    const isJoined = club.joined_by_me === 1;

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/clubs/${club.id}/${isJoined ? "leave" : "join"}`,
        {
          method: isJoined ? "DELETE" : "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to update membership.");
      }

      setSuccess(
        isJoined
          ? `You left ${club.name}.`
          : `You successfully joined ${club.name}!`
      );

      await loadClubs();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update membership."
      );
    } finally {
      setJoiningId(null);
    }
  }

  return (
    <div className="min-h-screen space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <Sparkles size={17} />
            CAMPUS CONNECT
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Student Clubs
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Discover communities, explore interests, and connect with
            fellow students.
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => {
              setForm(emptyForm);
              setShowForm(true);
              setError("");
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Club
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Available clubs</p>
            <Users size={21} className="text-indigo-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {clubs.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total members</p>
            <UserRoundPlus size={21} className="text-emerald-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {clubs.reduce((total, club) => total + club.member_count, 0)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">My memberships</p>
            <GraduationCap size={21} className="text-purple-500" />
          </div>
          <p className="mt-3 text-3xl font-bold text-slate-900">
            {joinedCount}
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
            placeholder="Search clubs by name or interest..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 sm:w-56"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item === "All" ? "All categories" : item}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <Loader2 className="animate-spin text-indigo-600" size={30} />
        </div>
      ) : filteredClubs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Users size={27} />
          </div>

          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No clubs found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {search || category !== "All"
              ? "Try another search or category."
              : "There are no active clubs yet."}
          </p>

          {canCreate && !search && category === "All" && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create the first club
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredClubs.map((club) => {
            const Icon =
              categoryIcons[club.category] || MoreHorizontal;

            const isJoined = club.joined_by_me === 1;

            return (
              <article
                key={club.id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <Icon size={24} />
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      categoryColors[club.category] ||
                      "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {club.category}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-bold text-slate-900">
                  {club.name}
                </h2>

                <p className="mt-2 min-h-16 text-sm leading-6 text-slate-500">
                  {club.description || "A campus community for students."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Users size={17} className="text-indigo-500" />
                    <span>
                      {club.member_count}{" "}
                      {club.member_count === 1 ? "member" : "members"}
                    </span>
                  </div>

                  <span className="text-xs text-slate-400">
                    By {club.created_by_name || "Campus Staff"}
                  </span>
                </div>

                {role === "student" && (
                  <button
                    onClick={() => handleMembership(club)}
                    disabled={joiningId === club.id}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      isJoined
                        ? "border border-slate-200 bg-white text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    {joiningId === club.id ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : isJoined ? (
                      <UserRoundMinus size={17} />
                    ) : (
                      <UserRoundPlus size={17} />
                    )}

                    {joiningId === club.id
                      ? "Please wait..."
                      : isJoined
                        ? "Leave Club"
                        : "Join Club"}
                  </button>
                )}

                {role !== "student" && (
                  <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">
                    <Users size={16} />
                    Campus Community
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {showForm && canCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5 md:p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create a new club
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Introduce a new student community.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateClub} className="space-y-5 p-5 md:p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Club name
                </label>
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="e.g. Mega Robotics Club"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows={4}
                  maxLength={5000}
                  value={form.description}
                  onChange={(event) =>
                    setForm({ ...form, description: event.target.value })
                  }
                  placeholder="Describe the club, its activities, and goals..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm({ ...form, category: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
                >
                  <option>General</option>
                  <option>Technology</option>
                  <option>Programming</option>
                  <option>Academic</option>
                  <option>Arts</option>
                  <option>Sports</option>
                  <option>Music</option>
                  <option>Social</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Faculty advisor ID (optional)
                </label>
                <input
                  value={form.faculty_advisor_id}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      faculty_advisor_id: event.target.value,
                    })
                  }
                  placeholder="Enter advisor's user ID if available"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Leave blank if no advisor has been assigned yet.
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Plus size={17} />
                  )}
                  {saving ? "Creating..." : "Create Club"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
