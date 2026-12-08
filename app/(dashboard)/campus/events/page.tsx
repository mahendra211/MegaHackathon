
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Users,
  Plus,
  Search,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  CalendarCheck,
  Ticket,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { apiFetch } from "@/lib/api";

const API_URL = "http://localhost:8000";

type CampusEvent = {
  id: number;
  title: string;
  description: string;
  event_type: string;
  venue: string;
  starts_at: string;
  ends_at: string | null;
  organizer_user_id: string;
  organizer_name: string;
  capacity: number | null;
  registration_deadline: string | null;
  status: string;
  registration_count: number;
  registered_by_me: number;
};

type EventForm = {
  title: string;
  description: string;
  event_type: string;
  venue: string;
  starts_at: string;
  ends_at: string;
  capacity: string;
  registration_deadline: string;
};

const initialForm: EventForm = {
  title: "",
  description: "",
  event_type: "General",
  venue: "",
  starts_at: "",
  ends_at: "",
  capacity: "",
  registration_deadline: "",
};

function formatDate(value: string) {
  if (!value) return "Date not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(value: string) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function toISO(value: string) {
  return value ? new Date(value).toISOString() : null;
}

function isPast(value: string) {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
}

function getErrorMessage(data: any, fallback: string) {
  return (
    data?.detail ||
    data?.message ||
    fallback
  );
}

export default function CampusEventsPage() {
  const supabase = useMemo(() => createClient(), []);

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeEvent, setActiveEvent] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [form, setForm] = useState<EventForm>(initialForm);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const isStaff = role === "teacher" || role === "admin";
  const isStudent = role === "student";

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true);

      const response = await apiFetch(`${API_URL}/api/campus/events`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(data, "Failed to load events."));
      }

      setEvents(data.events || []);
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to load campus events.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function initialize() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setRole("");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

        setRole(profile?.role || "");
      } catch {
        setRole("");
      }

      await loadEvents();
    }

    initialize();
  }, [supabase, loadEvents]);

  const eventTypes = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(events.map((event) => event.event_type || "General"))
      ),
    ],
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        event.title.toLowerCase().includes(search.toLowerCase()) ||
        (event.description || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (event.venue || "").toLowerCase().includes(search.toLowerCase());

      const matchesType =
        selectedType === "All" || event.event_type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [events, search, selectedType]);

  const upcomingEvents = events.filter(
    (event) => !isPast(event.starts_at)
  ).length;

  const registeredEvents = events.filter(
    (event) => Number(event.registered_by_me) === 1
  ).length;

  const totalRegistrations = events.reduce(
    (total, event) => total + Number(event.registration_count || 0),
    0
  );

  async function handleCreateEvent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(null);

    if (!form.title.trim() || !form.starts_at) {
      setNotice({
        type: "error",
        message: "Please provide an event title and start date.",
      });
      return;
    }

    if (
      form.ends_at &&
      new Date(form.ends_at).getTime() <
        new Date(form.starts_at).getTime()
    ) {
      setNotice({
        type: "error",
        message: "The event end date cannot be before its start date.",
      });
      return;
    }

    if (
      form.registration_deadline &&
      new Date(form.registration_deadline).getTime() >
        new Date(form.starts_at).getTime()
    ) {
      setNotice({
        type: "error",
        message: "Registration deadline cannot be after the event starts.",
      });
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        event_type: form.event_type,
        venue: form.venue.trim(),
        starts_at: toISO(form.starts_at),
        ends_at: toISO(form.ends_at),
        capacity: form.capacity ? Number(form.capacity) : null,
        registration_deadline: toISO(form.registration_deadline),
        status: "published",
      };

      const response = await apiFetch(`${API_URL}/api/campus/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Could not create the event.")
        );
      }

      setNotice({
        type: "success",
        message: "Your campus event has been published successfully!",
      });

      setForm(initialForm);
      setShowCreateForm(false);

      await loadEvents();
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong while creating the event.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegistration(event: CampusEvent) {
    if (activeEvent !== null) return;

    setActiveEvent(event.id);
    setNotice(null);

    const registered = Number(event.registered_by_me) === 1;

    try {
      const response = await apiFetch(
        `${API_URL}/api/campus/events/${event.id}/register`,
        {
          method: registered ? "DELETE" : "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            registered
              ? "Could not cancel registration."
              : "Could not register for this event."
          )
        );
      }

      setNotice({
        type: "success",
        message: registered
          ? "Your event registration has been cancelled."
          : "You have successfully registered for this event!",
      });

      await loadEvents();
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Registration request failed.",
      });
    } finally {
      setActiveEvent(null);
    }
  }

  return (
    <div className="min-h-screen space-y-8 pb-10">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
              <Sparkles size={14} />
              CAMPUS CONNECT
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Campus Events
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              Discover campus activities, explore upcoming opportunities,
              and stay connected with everything happening at Mega College.
            </p>
          </div>

          {isStaff && (
            <button
              onClick={() => {
                setShowCreateForm(true);
                setNotice(null);
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:opacity-90"
            >
              <Plus size={18} />
              Create Event
            </button>
          )}
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            notice.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
              : "border-red-500/30 bg-red-500/10 text-red-600"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
          )}

          <p className="flex-1">{notice.message}</p>

          <button
            onClick={() => setNotice(null)}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Published Events"
          value={events.length}
          icon={<CalendarDays size={21} />}
          description="Available campus events"
        />

        <StatCard
          title="Upcoming Events"
          value={upcomingEvents}
          icon={<Clock size={21} />}
          description="Events scheduled ahead"
        />

        <StatCard
          title={isStudent ? "My Registrations" : "Total Registrations"}
          value={isStudent ? registeredEvents : totalRegistrations}
          icon={<Ticket size={21} />}
          description={
            isStudent
              ? "Events you have joined"
              : "Student event registrations"
          }
        />
      </div>

      {/* Create Event Form */}
      {showCreateForm && isStaff && (
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Create Campus Event</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Publish an event for the college community.
              </p>
            </div>

            <button
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleCreateEvent} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="Event Title *">
                <input
                  required
                  minLength={3}
                  maxLength={180}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Annual Tech Fest 2026"
                  className="form-input"
                />
              </FormField>

              <FormField label="Event Category">
                <select
                  value={form.event_type}
                  onChange={(e) =>
                    setForm({ ...form, event_type: e.target.value })
                  }
                  className="form-input"
                >
                  <option>General</option>
                  <option>Technology</option>
                  <option>Workshop</option>
                  <option>Seminar</option>
                  <option>Competition</option>
                  <option>Sports</option>
                  <option>Cultural</option>
                  <option>Academic</option>
                  <option>Club Activity</option>
                </select>
              </FormField>

              <FormField label="Venue">
                <input
                  maxLength={250}
                  value={form.venue}
                  onChange={(e) =>
                    setForm({ ...form, venue: e.target.value })
                  }
                  placeholder="e.g. College Seminar Hall"
                  className="form-input"
                />
              </FormField>

              <FormField label="Registration Capacity">
                <input
                  type="number"
                  min="1"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: e.target.value })
                  }
                  placeholder="Leave empty for unlimited"
                  className="form-input"
                />
              </FormField>

              <FormField label="Event Starts *">
                <input
                  type="datetime-local"
                  required
                  value={form.starts_at}
                  onChange={(e) =>
                    setForm({ ...form, starts_at: e.target.value })
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Event Ends">
                <input
                  type="datetime-local"
                  value={form.ends_at}
                  onChange={(e) =>
                    setForm({ ...form, ends_at: e.target.value })
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Registration Deadline">
                <input
                  type="datetime-local"
                  value={form.registration_deadline}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      registration_deadline: e.target.value,
                    })
                  }
                  className="form-input"
                />
              </FormField>
            </div>

            <FormField label="Event Description">
              <textarea
                rows={4}
                maxLength={10000}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe the event, activities, and participation details..."
                className="form-input resize-y"
              />
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold transition hover:bg-muted"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Publish Event
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold">Explore Events</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Find activities and opportunities around your campus.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              className="form-input min-w-0 pl-10 sm:w-64"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="form-input sm:w-48"
          >
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type === "All" ? "All Categories" : type}
              </option>
            ))}
          </select>

          <button
            onClick={loadEvents}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card">
          <Loader2 size={30} className="animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Loading campus events...
          </p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-5 text-center">
          <div className="mb-4 rounded-2xl bg-primary/10 p-4 text-primary">
            <CalendarDays size={30} />
          </div>

          <h3 className="text-lg font-bold">
            {events.length === 0
              ? "No events published yet"
              : "No matching events"}
          </h3>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            {events.length === 0
              ? "Campus events will appear here when they are published."
              : "Try changing your search or selecting another category."}
          </p>

          {isStaff && events.length === 0 && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
            >
              <Plus size={17} />
              Create First Event
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredEvents.map((event) => {
            const registered = Number(event.registered_by_me) === 1;
            const count = Number(event.registration_count || 0);
            const full =
              event.capacity !== null &&
              count >= Number(event.capacity);

            const deadlinePassed =
              !!event.registration_deadline &&
              isPast(event.registration_deadline);

            const eventPassed = isPast(event.starts_at);

            const registrationClosed =
              full || deadlinePassed || eventPassed;

            return (
              <article
                key={event.id}
                className="group overflow-hidden rounded-2xl border border-border bg-card transition duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
              >
                <div className="h-1.5 bg-gradient-to-r from-primary via-primary/60 to-transparent" />

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                      <CalendarCheck size={14} />
                      {event.event_type || "General"}
                    </span>

                    {registered && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 size={14} />
                        Registered
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold leading-snug transition group-hover:text-primary">
                      {event.title}
                    </h3>

                    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {event.description ||
                        "Join this campus event and connect with the college community."}
                    </p>
                  </div>

                  <div className="grid gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                    <InfoItem
                      icon={<CalendarDays size={16} />}
                      label="Event Date"
                      value={formatDate(event.starts_at)}
                    />

                    <InfoItem
                      icon={<Clock size={16} />}
                      label="Start Time"
                      value={formatTime(event.starts_at) || "Not specified"}
                    />

                    <InfoItem
                      icon={<MapPin size={16} />}
                      label="Venue"
                      value={event.venue || "To be announced"}
                    />

                    <InfoItem
                      icon={<Users size={16} />}
                      label="Organizer"
                      value={event.organizer_name || "Campus Staff"}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-muted-foreground">
                        Event registrations
                      </span>

                      <span className="font-semibold">
                        {count}
                        {event.capacity ? ` / ${event.capacity}` : " joined"}
                      </span>
                    </div>

                    {event.capacity && (
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{
                            width: `${Math.min(
                              100,
                              (count / event.capacity) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    )}

                    {event.registration_deadline && (
                      <p className="text-xs text-muted-foreground">
                        Registration deadline:{" "}
                        {formatDate(event.registration_deadline)} at{" "}
                        {formatTime(event.registration_deadline)}
                      </p>
                    )}
                  </div>

                  {isStudent && (
                    <div className="border-t border-border pt-4">
                      {registered ? (
                        <button
                          onClick={() => handleRegistration(event)}
                          disabled={activeEvent !== null}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-500/10 disabled:opacity-50"
                        >
                          {activeEvent === event.id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <X size={17} />
                          )}
                          Cancel Registration
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRegistration(event)}
                          disabled={
                            activeEvent !== null || registrationClosed
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {activeEvent === event.id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Ticket size={17} />
                          )}

                          {full
                            ? "Event Full"
                            : deadlinePassed
                              ? "Registration Closed"
                              : eventPassed
                                ? "Event Started"
                                : "Register for Event"}
                        </button>
                      )}
                    </div>
                  )}

                  {isStaff && (
                    <div className="border-t border-border pt-4">
                      <p className="text-xs text-muted-foreground">
                        Published event · Registration management is available
                        to students.
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/30">
      <div className="flex items-center justify-between">
        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          {icon}
        </div>
        <span className="text-3xl font-bold tabular-nums">{value}</span>
      </div>

      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 shrink-0 text-primary">{icon}</span>

      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="mt-0.5 break-words text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}
