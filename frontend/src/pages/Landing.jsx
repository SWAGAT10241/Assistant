import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  GitBranch,
  Sparkles,
  Code2,
  PenLine,
  Palette,
  BarChart3,
  Split,
  Combine,
  Mic,
  ShieldCheck,
} from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import ThemeToggle from "../components/common/ThemeToggle";
import JellyMascot from "../components/common/JellyMascot";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { cn } from "../lib/utils";

const ROLES = [
  {
    id: "coder",
    label: "Coder",
    displayWord: "coder",
    promptHint: "Make him a coder",
    tagline: "Builds features, fixes bugs, and splits into frontend, API, and test agents.",
    lightBg: "#9ce635",
    darkBg: "#1b3306",
    jellyMain: "#84cc16",
    jellyDeep: "#3f6212",
    jellyGlow: "rgba(132, 204, 22, 0.55)",
    icon: Code2,
  },
  {
    id: "writer",
    label: "Writer",
    displayWord: "writer",
    promptHint: "Make him a writer",
    tagline: "Drafts docs, blogs, scripts, and sharp emails—then edits itself cleanly.",
    lightBg: "#ffe14d",
    darkBg: "#332904",
    jellyMain: "#facc15",
    jellyDeep: "#a16207",
    jellyGlow: "rgba(250, 204, 21, 0.55)",
    icon: PenLine,
  },
  {
    id: "designer",
    label: "Designer",
    displayWord: "designer",
    promptHint: "Make him a designer",
    tagline: "Shapes layouts, color systems, and bouncy motion that feel alive.",
    lightBg: "#ff8cc6",
    darkBg: "#360d22",
    jellyMain: "#f472b6",
    jellyDeep: "#9d174d",
    jellyGlow: "rgba(244, 114, 182, 0.55)",
    icon: Palette,
  },
  {
    id: "analyst",
    label: "Analyst",
    displayWord: "analyst",
    promptHint: "Make him an analyst",
    tagline: "Breaks down research, metrics, and complex data into crisp summaries.",
    lightBg: "#6ed8ff",
    darkBg: "#062a3d",
    jellyMain: "#38bdf8",
    jellyDeep: "#0369a1",
    jellyGlow: "rgba(56, 189, 248, 0.55)",
    icon: BarChart3,
  },
];

const SPLIT_STEPS = [
  {
    step: "01",
    title: "Ask once in plain English",
    description:
      "Give a single voice or text command. The primary agent classifies your goal automatically.",
    badge: "Planner",
    color: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
  },
  {
    step: "02",
    title: "Splits into specialized sub-agents",
    description:
      "Big jobs expand into collapsible sub-agent cards—showing objective, live status, and tool calls.",
    badge: "Worker Team",
    color: "bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30",
  },
  {
    step: "03",
    title: "Synthesizes one clean result",
    description:
      "Every worker reports back into the same thread so your workspace stays fast, organized, and searchable.",
    badge: "Synthesizer",
    color: "bg-pink-500/15 text-pink-600 dark:text-pink-400 border-pink-500/30",
  },
];

function matchRoleFromInput(input) {
  const lower = input.toLowerCase();
  if (lower.includes("writ") || lower.includes("blog") || lower.includes("story") || lower.includes("pencil")) {
    return "writer";
  }
  if (lower.includes("design") || lower.includes("ui") || lower.includes("art") || lower.includes("color")) {
    return "designer";
  }
  if (lower.includes("analy") || lower.includes("data") || lower.includes("chart") || lower.includes("research")) {
    return "analyst";
  }
  if (lower.includes("code") || lower.includes("dev") || lower.includes("build") || lower.includes("bug")) {
    return "coder";
  }
  return null;
}

export function Landing() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [activeRoleId, setActiveRoleId] = useState("coder");
  const [isSplit, setIsSplit] = useState(false);
  const [promptValue, setPromptValue] = useState("");

  const activeRole = useMemo(
    () => ROLES.find((r) => r.id === activeRoleId) || ROLES[0],
    [activeRoleId]
  );

  const heroBg = isDark ? activeRole.darkBg : activeRole.lightBg;

  const handlePromptSubmit = (e) => {
    e.preventDefault();
    const raw = promptValue.trim();
    if (!raw) return;

    if (raw.toLowerCase().includes("split") || raw.toLowerCase().includes("team")) {
      setIsSplit(true);
      setPromptValue("");
      return;
    }

    const matched = matchRoleFromInput(raw);
    if (matched) {
      setActiveRoleId(matched);
      setIsSplit(false);
    } else {
      // Cycle to next role for playful interaction
      const idx = ROLES.findIndex((r) => r.id === activeRoleId);
      setActiveRoleId(ROLES[(idx + 1) % ROLES.length].id);
    }
    setPromptValue("");
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground overflow-x-hidden transition-colors duration-500">
      {/* FULL-SCREEN JELLICO MORPHING HERO */}
      <section
        className="relative min-h-screen w-full flex flex-col transition-colors duration-700 ease-out overflow-hidden"
        style={{ backgroundColor: heroBg }}
      >
        {/* Subtle glossy background bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(255,255,255,${isDark ? "0.14" : "0.52"}) 0%, transparent 62%)`,
          }}
        />

        {/* Minimal Floating Pill Navbar */}
        <header className="relative z-30 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/75 dark:bg-black/45 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-sm">
            <span
              className="w-5 h-5 rounded-full shadow-inner transition-colors duration-500"
              style={{
                background: `radial-gradient(circle at 30% 25%, #fff 0%, ${activeRole.jellyMain} 55%, ${activeRole.jellyDeep} 100%)`,
              }}
            />
            <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              Virtual Assistant
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-full bg-white/65 dark:bg-black/40 backdrop-blur-xl border border-white/60 dark:border-white/15 shadow-sm">
            <a
              href="#what-it-does"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              What it does
            </a>
            <a
              href="#how-it-splits"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              How it splits
            </a>
            <a
              href="#roles"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
            >
              Roles
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              onClick={() => navigate("/signin")}
              className="jelly-btn rounded-full h-9 px-4 bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 text-xs font-bold shadow-lg cursor-pointer"
            >
              Get Started
            </Button>
          </div>
        </header>

        {/* Hero Centerpiece */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-8 pb-12 max-w-6xl mx-auto w-full">
          {/* Headline */}
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-2">
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-950 dark:text-white leading-[1.03]">
              What do you want your agent to be?
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-900/80 dark:text-white/80 max-w-lg mx-auto">
              One AI agent that turns into whoever you need. For a big job, it splits into a whole team.
            </p>
          </div>

          {/* Giant Display Role Typography + Draggable Glossy Jelly Mascot */}
          <div className="relative w-full flex items-center justify-center my-2 sm:my-4">
            <AnimatePresence mode="wait">
              <motion.span
                key={activeRole.displayWord}
                initial={{ opacity: 0, scale: 0.85, y: 20 }}
                animate={{ opacity: isDark ? 0.22 : 0.92, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.08, y: -15 }}
                transition={{ type: "spring", stiffness: 220, damping: 18 }}
                aria-hidden="true"
                className="pointer-events-none select-none font-black tracking-tighter text-white lowercase leading-none text-[24vw] sm:text-[180px] lg:text-[220px] drop-shadow-[0_12px_30px_rgba(0,0,0,0.08)]"
              >
                {activeRole.displayWord}
              </motion.span>
            </AnimatePresence>

            <div className="absolute inset-0 flex items-center justify-center">
              <JellyMascot
                role={activeRole}
                isSplit={isSplit}
                onToggleSplit={() => setIsSplit((prev) => !prev)}
              />
            </div>
          </div>

          {/* Role Helper Text */}
          <p className="text-xs font-semibold text-slate-900/75 dark:text-white/75 text-center max-w-md mb-4">
            {activeRole.tagline} • <span className="underline underline-offset-2">Drag it or double-click to split</span>
          </p>

          {/* Interactive Role Morph Prompt Pill */}
          <form
            onSubmit={handlePromptSubmit}
            className="w-full max-w-md flex items-center gap-2 p-1.5 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-xl border border-white/80 dark:border-white/15 shadow-xl"
          >
            <input
              type="text"
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              placeholder='Try "Make him a writer" or "split"'
              className="flex-1 bg-transparent px-4 py-2 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-600/75 dark:placeholder:text-slate-400 focus:outline-none"
            />
            <Button
              type="submit"
              className="jelly-btn rounded-full h-9 px-4 bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 text-xs font-bold gap-1 cursor-pointer shrink-0"
            >
              Morph
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </form>

          {/* Role Switcher Pills & Split Toggle */}
          <div id="roles" className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isActive = role.id === activeRoleId;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setActiveRoleId(role.id)}
                  className={cn(
                    "jelly-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer",
                    isActive
                      ? "bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950 dark:border-white shadow-md scale-105"
                      : "bg-white/65 dark:bg-black/35 text-slate-900 dark:text-white border-white/70 dark:border-white/15 hover:bg-white/90 dark:hover:bg-black/55"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {role.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setIsSplit((prev) => !prev)}
              className={cn(
                "jelly-btn inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer",
                isSplit
                  ? "bg-white text-slate-950 border-white shadow-lg"
                  : "bg-slate-950/15 dark:bg-white/15 text-slate-950 dark:text-white border-slate-950/20 dark:border-white/25 hover:bg-slate-950/25"
              )}
            >
              {isSplit ? (
                <>
                  <Combine className="w-3.5 h-3.5" />
                  Merge Team
                </>
              ) : (
                <>
                  <Split className="w-3.5 h-3.5" />
                  Split into Team
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* WHAT IT DOES */}
      <section id="what-it-does" className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto space-y-2 mb-12">
          <Badge variant="outline" className="rounded-full px-3 py-1 text-xs">
            <Sparkles className="w-3 h-3 mr-1" /> Jellymorphism Workspace
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
            One workspace. Every role.
          </h2>
          <p className="text-sm text-muted-foreground">
            Built with React 19, Framer Motion spring physics, dual dark/light themes, and a hardened Express API backend.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card className="jelly-card p-6 rounded-3xl border-border/80 bg-card/80 backdrop-blur-md space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-lime-500/15 text-lime-700 dark:text-lime-400 flex items-center justify-center">
              <GitBranch className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Live Sub-Agent Breakdown</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every prompt splits into expandable cards showing Intent Classifier, Gemini Execution, and Response Synthesizer steps.
            </p>
          </Card>

          <Card className="jelly-card p-6 rounded-3xl border-border/80 bg-card/80 backdrop-blur-md space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Voice & Text Seamlessly</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Flip between the 3-panel multi-agent thread and full Voice Mode with one click inside your workspace.
            </p>
          </Card>

          <Card className="jelly-card p-6 rounded-3xl border-border/80 bg-card/80 backdrop-blur-md space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Production-Hardened API</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Multi-tier rate limiters, NoSQL/XSS sanitization, strict CORS, HSTS headers, and zero-vulnerability dependencies.
            </p>
          </Card>
        </div>
      </section>

      {/* HOW IT SPLITS */}
      <section id="how-it-splits" className="py-16 px-4 sm:px-6 bg-muted/30 border-y border-border/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto space-y-2 mb-12">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
              How it splits into a team
            </h2>
            <p className="text-sm text-muted-foreground">
              Simple questions stay instant. Complex jobs automatically fan out across focused sub-agents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SPLIT_STEPS.map((item) => (
              <Card
                key={item.step}
                className="jelly-card p-6 rounded-3xl border-border/80 bg-card space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-black text-muted-foreground/30 font-mono">
                    {item.step}
                  </span>
                  <Badge variant="outline" className={cn("rounded-full text-[11px]", item.color)}>
                    {item.badge}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
            Ready to launch your agent team?
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Create an account to customize your mascot, spawn sub-agent threads, and switch effortlessly between dark and light themes.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              size="lg"
              onClick={() => navigate("/signup")}
              className="jelly-btn jelly-color-flow rounded-full h-12 px-7 text-sm font-bold text-white border-0 shadow-xl cursor-pointer gap-2"
            >
              Launch Workspace
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/signin")}
              className="jelly-btn rounded-full h-12 px-7 text-sm font-bold cursor-pointer"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Landing;
