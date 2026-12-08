
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  Settings,
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  BrainCircuit,
  Layers,
  FileCheck,
  ChartNoAxesCombined,
  X,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ThemeSwitcher from "@/components/layout/theme-switcher";

interface AppHeaderProps {
  title: string;
  description?: string;
  onMenuClick?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
}

interface SavedProfile {
  name: string;
  email: string;
}

const navigationItems = [
  {
    title: "Dashboard",
    description: "Workspace home",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Study Materials",
    description: "Upload and manage study materials",
    path: "/teacher/materials",
    icon: BookOpen,
  },
  {
    title: "Question Bank",
    description: "Manage examination questions",
    path: "/teacher/questions",
    icon: ClipboardList,
  },
  {
    title: "AI Exam Generator",
    description: "Generate examinations with AI",
    path: "/teacher/generate",
    icon: BrainCircuit,
  },
  {
    title: "Multiple Exam Sets",
    description: "Create Set A, B and C",
    path: "/teacher/exam-sets",
    icon: Layers,
  },
  {
    title: "Examinations",
    description: "View and manage examinations",
    path: "/teacher/examinations",
    icon: FileCheck,
  },
  {
    title: "Evaluation",
    description: "Review student submissions",
    path: "/teacher/evaluation",
    icon: ClipboardList,
  },
  {
    title: "Analytics",
    description: "View examination analytics",
    path: "/teacher/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Student Performance",
    description: "View student performance",
    path: "/student/performance",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Settings",
    description: "Application settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function AppHeader({
  title,
  description,
  onMenuClick,
  onToggleSidebar,
  isSidebarCollapsed = false,
}: AppHeaderProps) {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const [profile, setProfile] = useState<SavedProfile>({
    name: "Loading...",
    email: "",
  });

  const searchRef = useRef<HTMLDivElement>(null);

  // Load authenticated user's profile from Supabase.
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          if (active) {
            setProfile({ name: "User", email: "" });
          }
          return;
        }

        const { data: savedProfile, error: profileError } =
          await supabase
            .from("profiles")
            .select("full_name")
            .eq("id", user.id)
            .single();

        if (!active) return;

        setProfile({
          name:
            savedProfile?.full_name?.trim() ||
            user.user_metadata?.full_name ||
            "User",
          email: user.email || "",
        });

        if (profileError) {
          console.error(
            "Could not load profile details:",
            profileError.message
          );
        }
      } catch (error) {
        console.error("Could not load user profile:", error);

        if (active) {
          setProfile({ name: "User", email: "" });
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const initials =
    profile.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return [];

    return navigationItems.filter((item) =>
      `${item.title} ${item.description}`
        .toLowerCase()
        .includes(query)
    );
  }, [searchQuery]);

  // Close search when clicking outside.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setSearchOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  function navigateTo(path: string) {
    router.push(path);
    setSearchOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setSearchQuery("");
  }

  function handleSearchKeyDown(
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Enter" && filteredItems.length > 0) {
      navigateTo(filteredItems[0].path);
    }

    if (event.key === "Escape") {
      setSearchOpen(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setSignOutError(
        error instanceof Error
          ? error.message
          : "Could not sign out."
      );

      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-2xl">
      <div className="flex min-h-[82px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* LEFT SECTION */}
        <div className="flex min-w-0 items-center gap-3">

          {/* MOBILE SIDEBAR BUTTON */}
          <button
            onClick={onMenuClick}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          {/* DESKTOP SIDEBAR TOGGLE */}
          <button
            onClick={onToggleSidebar}
            className="hidden rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 lg:inline-flex"
            aria-label={
              isSidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            title={
              isSidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <PanelLeftClose size={20} />
            )}
          </button>

          {/* PAGE TITLE */}
          <div className="min-w-0">
            <p className="mb-1 hidden text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-500 sm:block">
              EXAMGENIUS AI / WORKSPACE
            </p>

            <h1 className="truncate text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>

            {description && (
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">

          {/* SEARCH */}
          <div
            ref={searchRef}
            className="relative hidden w-52 md:block lg:w-72"
          >
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-3 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10">
              <Search
                size={17}
                className="shrink-0 text-slate-400"
              />

              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search workspace..."
                aria-label="Search dashboard pages"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X size={15} />
                </button>
              )}

              <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
                /
              </kbd>
            </div>

            {searchOpen && searchQuery.trim() && (
              <div className="absolute right-0 top-full z-50 mt-3 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-900/10">
                <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Search results
                </p>

                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        key={item.path}
                        onClick={() => navigateTo(item.path)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-indigo-50"
                      >
                        <span className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600">
                          <Icon size={17} />
                        </span>

                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-slate-800">
                            {item.title}
                          </span>

                          <span className="block truncate text-xs text-slate-500">
                            {item.description}
                          </span>
                        </span>
                      </button>
                    );
                  })
                ) : (
                  <p className="px-3 py-6 text-center text-sm text-slate-500">
                    No matching pages found.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* NOTIFICATIONS */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
                setSearchOpen(false);
              }}
              className="relative rounded-xl border border-slate-200 bg-white p-3 text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              aria-label="Open notifications"
              aria-expanded={notificationsOpen}
            >
              <Bell size={19} />
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-900/10 sm:w-80">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-slate-900">
                    Notifications
                  </h3>

                  <button
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={17} />
                  </button>
                </div>

                <div className="py-8 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                    <Bell size={22} />
                  </div>

                  <p className="text-sm font-semibold text-slate-700">
                    You're all caught up
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    No notifications are available yet.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="hidden h-9 w-px bg-slate-200 sm:block" />

          {/* USER PROFILE */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
                setSearchOpen(false);
                setSignOutError("");
              }}
              className="flex items-center gap-2 rounded-2xl border border-transparent p-1.5 transition hover:border-slate-200 hover:bg-slate-50"
              aria-label="Open user profile menu"
              aria-expanded={profileOpen}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[130px] truncate text-xs font-bold text-slate-800">
                  {profile.name}
                </p>

                <p className="text-[10px] text-slate-500">
                  Signed-in account
                </p>
              </div>

              <ChevronDown
                size={15}
                className={`hidden text-slate-400 transition sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">

                {/* PROFILE INFORMATION */}
                <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/15 font-bold">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">
                        {profile.name}
                      </p>

                      <p className="truncate text-xs text-indigo-100">
                        {profile.email || "Loading account..."}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-indigo-100">
                    ExamGenius AI Workspace
                  </p>
                </div>

                {/* THEME SELECTOR */}
                <div className="px-3 pt-3">
                  <ThemeSwitcher />
                </div>

                {/* PROFILE ACTIONS */}
                <div className="p-2">
                  <button
                    onClick={() => navigateTo("/")}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <LayoutDashboard size={17} />
                    Workspace
                  </button>

                  <button
                    onClick={() => navigateTo("/settings")}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    <Settings size={17} />
                    Settings
                  </button>
                </div>

                {/* SIGN OUT */}
                <div className="border-t border-slate-100 p-2">
                  {signOutError && (
                    <p className="px-3 py-2 text-xs text-red-600">
                      {signOutError}
                    </p>
                  )}

                  <button
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={17} />

                    {signingOut
                      ? "Signing out..."
                      : "Sign Out"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
