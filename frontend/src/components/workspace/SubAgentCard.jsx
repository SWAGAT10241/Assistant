import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Loader2,
  Clock,
  AlertCircle,
  Terminal,
  Sparkles,
} from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

const STATUS_META = {
  queued: {
    label: "Queued",
    icon: Clock,
    badgeClass: "bg-muted text-muted-foreground border-border",
    iconClass: "text-muted-foreground",
  },
  running: {
    label: "Running",
    icon: Loader2,
    badgeClass: "bg-primary/10 text-primary border-primary/30",
    iconClass: "text-primary animate-spin",
  },
  done: {
    label: "Done",
    icon: CheckCircle2,
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    iconClass: "text-emerald-500",
  },
  failed: {
    label: "Failed",
    icon: AlertCircle,
    badgeClass: "bg-destructive/10 text-destructive border-destructive/30",
    iconClass: "text-destructive",
  },
};

export function SubAgentCard({ task, defaultExpanded = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const meta = STATUS_META[task.status] || STATUS_META.queued;
  const StatusIcon = meta.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.94, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: 1.015, y: -2 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: "spring", stiffness: 360, damping: 18, mass: 0.85 }}
    >
      <Card
        className={cn(
          "rounded-2xl border border-border/80 bg-card/75 backdrop-blur-md overflow-hidden shadow-xs hover:shadow-md transition-colors duration-300",
          expanded && "border-primary/40 shadow-sm",
          task.status === "running" && "jelly-border-active shadow-md shadow-primary/15"
        )}
      >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-muted/50 transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <StatusIcon className={cn("w-4 h-4 shrink-0", meta.iconClass)} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-foreground truncate">
                {task.title}
              </span>
              {task.role && (
                <span className="text-[11px] text-muted-foreground hidden sm:inline truncate">
                  • {task.role}
                </span>
              )}
            </div>
            {task.objective && !expanded && (
              <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                {task.objective}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {task.duration && (
            <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
              {task.duration}
            </span>
          )}
          <Badge
            variant="outline"
            className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium", meta.badgeClass)}
          >
            {meta.label}
          </Badge>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="overflow-hidden"
          >
            <div className="px-3.5 pb-3 pt-1 border-t border-border/60 bg-muted/20 space-y-2.5 text-xs">
              {task.objective && (
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Objective
                  </span>
                  <p className="text-foreground/90 mt-0.5 leading-relaxed">
                    {task.objective}
                  </p>
                </div>
              )}

              {task.tools && task.tools.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Terminal className="w-3 h-3" /> Tool Calls
                  </span>
                  <div className="mt-1 space-y-1">
                    {task.tools.map((tool, idx) => (
                      <div
                        key={`${task.id}-tool-${idx}`}
                        className="font-mono text-[11px] px-2.5 py-1.5 rounded-lg bg-background/80 border border-border/60 text-foreground/85 truncate"
                      >
                        {tool}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {task.summary && (
                <div className="rounded-lg bg-primary/5 border border-primary/20 p-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-primary flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Output Summary
                  </span>
                  <p className="text-foreground/90 mt-0.5 leading-relaxed">
                    {task.summary}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </Card>
    </motion.div>
  );
}

export default SubAgentCard;
