"use client";

import {
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  FileQuestion,
  Files,
  GraduationCap,
  LayoutDashboard,
  Layers,
  Megaphone,
  MessageSquare,
  Settings,
  ChartNoAxesCombined,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  ChevronRight,
} from "lucide-react";

type UserRole = "student" | "teacher" | "admin";

interface AppSidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isCollapsed?: boolean;
  role: UserRole;
}

const teacherItems = [
  { name: "Study Materials", icon: Files },
  { name: "Question Bank", icon: FileQuestion },
  { name: "AI Exam Generator", icon: BrainCircuit },
  { name: "Multiple Exam Sets", icon: Layers },
  { name: "Examinations", icon: ClipboardCheck },
  { name: "Evaluation", icon: ShieldCheck },
  { name: "Analytics", icon: ChartNoAxesCombined },
];

const campusItems = [
  { name: "Announcements", icon: Megaphone },
  { name: "Clubs", icon: Users },
  { name: "Events", icon: CalendarDays },
  { name: "Messages", icon: MessageSquare },
  { name: "Academic Calendar", icon: CalendarRange },
];

export default function AppSidebar({
  activePage,
  onNavigate,
  isOpen = false,
  onClose,
  isCollapsed = false,
  role,
}: AppSidebarProps) {
  const navigation =
    role === "admin"
      ? [
          {
            title: "ADMIN WORKSPACE",
            items: [
              { name: "Dashboard", icon: LayoutDashboard },
              ...teacherItems,
            ],
          },
          {
            title: "STUDENT",
            items: [
              { name: "Student Performance", icon: ChartNoAxesCombined },
            ],
          },
          {
            title: "CAMPUS CONNECT",
            items: campusItems,
          },
          {
            title: "GENERAL",
            items: [
              { name: "Settings", icon: Settings },
              { name: "MEGA AI", icon: Sparkles },
            ],
          },
        ]
      : role === "teacher"
        ? [
            {
              title: "TEACHER WORKSPACE",
              items: [
                { name: "Dashboard", icon: LayoutDashboard },
                ...teacherItems,
              ],
            },
            {
              title: "CAMPUS CONNECT",
              items: campusItems,
            },
            {
              title: "GENERAL",
              items: [
                { name: "Settings", icon: Settings },
                { name: "MEGA AI", icon: Sparkles },
              ],
            },
          ]
        : [
            {
              title: "STUDENT WORKSPACE",
              items: [
                { name: "Dashboard", icon: LayoutDashboard },
                { name: "Student Performance", icon: ChartNoAxesCombined },
              ],
            },
            {
              title: "CAMPUS CONNECT",
              items: campusItems,
            },
            {
              title: "GENERAL",
              items: [
                { name: "Settings", icon: Settings },
                { name: "MEGA AI", icon: Sparkles },
              ],
            },
          ];

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "teacher"
        ? "Teacher Workspace"
        : "Student Workspace";

  return (
    <>
      {isOpen && (
        <button
          aria-label="Close sidebar overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#10172A] text-white shadow-2xl shadow-slate-950/10 transition-[width,transform] duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${isCollapsed ? "lg:w-[80px]" : "lg:w-[270px]"}`}
      >
        {/* BRAND */}
        <div
          className={`flex h-[76px] shrink-0 items-center border-b border-white/[0.07] px-5 ${
            isCollapsed
              ? "justify-center lg:px-0"
              : "justify-between"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-purple-500 via-indigo-600 to-blue-600 shadow-lg shadow-indigo-950/40">
              <GraduationCap
                size={23}
                className="relative z-10 text-white"
              />
              <div className="absolute inset-0 bg-white/10" />
            </div>

            <div className={isCollapsed ? "lg:hidden" : ""}>
              <h1 className="text-[17px] font-extrabold tracking-tight text-white">
                MEGA ACADEMIC HUB <span className="text-indigo-400"></span>
              </h1>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[2px] text-slate-500">
                INTELLIGENT ACADEMIC PLATFORM
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* MEGA ACADEMIC HUB CARD */}
        <div
          className={`mx-4 mt-5 rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/15 to-blue-500/[0.06] p-4 ${
            isCollapsed ? "lg:hidden" : ""
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-indigo-300">
              <Sparkles size={15} />
              <span className="text-[10px] font-bold tracking-[1.3px]">
                MEGA ACADEMIC HUB
              </span>
            </div>

            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-300">
              ACTIVE
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            Your intelligent academic ecosystem is ready.
          </p>

          <div className="mt-3 flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            <span className="text-[10px] text-slate-500">
              Powered by ExamGenius AI
            </span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav
          aria-label="Main navigation"
          className={`flex-1 space-y-7 overflow-y-auto py-7 ${
            isCollapsed ? "px-2 lg:px-2" : "px-3"
          }`}
        >
          {navigation.map((group) => (
            <div key={group.title}>
              <div
                className={`mb-3 flex items-center justify-between px-3 ${
                  isCollapsed ? "lg:hidden" : ""
                }`}
              >
                <p className="text-[10px] font-bold tracking-[1.7px] text-slate-500">
                  {group.title}
                </p>
                <div className="ml-3 h-px flex-1 bg-white/[0.06]" />
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.name;

                  return (
                    <button
                      key={item.name}
                      title={isCollapsed ? item.name : undefined}
                      onClick={() => {
                        if (item.name === "MEGA AI") {
                          window.location.href = "/mega-ai";
                        } else {
                          onNavigate(item.name);
                        }
                        onClose?.();
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl py-3 text-left text-[13px] transition-all duration-200 ${
                        isCollapsed
                          ? "px-3 lg:justify-center lg:px-0"
                          : "px-3.5"
                      } ${
                        isActive
                          ? "bg-gradient-to-r from-indigo-500 to-indigo-600 font-semibold text-white shadow-lg shadow-indigo-950/30"
                          : "font-medium text-slate-400 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-white" />
                      )}

                      <Icon
                        size={18}
                        strokeWidth={isActive ? 2.3 : 1.8}
                        className={`shrink-0 transition-colors ${
                          isActive
                            ? "text-white"
                            : "text-slate-500 group-hover:text-indigo-300"
                        }`}
                      />

                      <span
                        className={`flex-1 whitespace-nowrap ${
                          isCollapsed ? "lg:hidden" : ""
                        }`}
                      >
                        {item.name}
                      </span>

                      {isActive && (
                        <ChevronRight
                          size={15}
                          className={`text-white/80 ${
                            isCollapsed ? "lg:hidden" : ""
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* ACCOUNT FOOTER */}
        <div className="shrink-0 border-t border-white/[0.07] p-4">
          <div
            className={`rounded-2xl border border-white/[0.06] bg-white/[0.035] p-3 ${
              isCollapsed ? "lg:hidden" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300">
                <BookOpen size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {roleLabel}
                </p>
                <p className="mt-1 text-[9px] font-semibold tracking-[1.3px] text-slate-500">
                  {role.toUpperCase()} ACCOUNT
                </p>
              </div>

              <Users size={16} className="shrink-0 text-slate-500" />
            </div>
          </div>

          {isCollapsed && (
            <div className="hidden justify-center lg:flex">
              <div
                title={roleLabel}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/15 text-indigo-300"
              >
                <BookOpen size={18} />
              </div>
            </div>
          )}

          <p
            className={`mt-3 text-center text-[9px] tracking-wide text-slate-600 ${
              isCollapsed ? "lg:hidden" : ""
            }`}
          >
            EXAMGENIUS AI · SMART MEGA
          </p>
        </div>
      </aside>
    </>
  );
}