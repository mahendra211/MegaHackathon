
"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "@/components/theme-provider";

const options: {
  value: ThemePreference;
  label: string;
  description: string;
  icon: typeof Sun;
}[] = [
  {
    value: "light",
    label: "Light",
    description: "Always use light appearance",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use dark appearance",
    icon: Moon,
  },
  {
    value: "default",
    label: "Default",
    description: "Follow device appearance",
    icon: Monitor,
  },
];

export default function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="mb-3">
        <p className="text-sm font-semibold text-slate-800">
          Appearance
        </p>
        <p className="text-xs text-slate-500">
          Choose how ExamGenius AI looks
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => {
          const Icon = option.icon;
          const selected = theme === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              aria-pressed={selected}
              title={option.description}
              className={`relative flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold transition ${
                selected
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/10"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/50"
              }`}
            >
              <Icon size={19} />

              {option.label}

              {selected && (
                <span className="absolute right-1.5 top-1.5">
                  <Check size={12} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
