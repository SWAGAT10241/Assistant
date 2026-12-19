import React from "react";
import {
  Activity,
  Bot,
  Cpu,
  History,
  Mic,
  Volume2,
  X,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "../../lib/utils";

export function InspectorPanel({
  isOpen,
  onClose,
  activeAssistant,
  subAgents,
  history,
  isListening,
  isSpeaking,
  onQuickPrompt,
}) {
  const completedCount = subAgents.filter((t) => t.status === "done").length;
  const runningCount = subAgents.filter((t) => t.status === "running").length;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs xl:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed xl:static inset-y-0 right-0 z-40 w-80 shrink-0 flex flex-col bg-card border-l border-border transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full xl:hidden"
        )}
      >
        {/* Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Inspector</h2>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
            aria-label="Close inspector"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1 p-4 space-y-4">
          {/* Active Agent Summary */}
          <Card className="jelly-card jelly-border-active p-3.5 rounded-2xl bg-card/80 backdrop-blur-md space-y-3 shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-border">
                {activeAssistant?.avatar ? (
                  <AvatarImage src={activeAssistant.avatar} alt={activeAssistant.name} />
                ) : null}
                <AvatarFallback className="bg-primary/10 text-primary">
                  <Bot className="w-5 h-5" />
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">
                  {activeAssistant?.name || "Assistant"}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 gap-1">
                    <Cpu className="w-2.5 h-2.5" />
                    {activeAssistant?.defaultModel || "gemini-flash"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] gap-1.5 py-0.5",
                  isListening && "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                )}
              >
                <Mic className="w-3 h-3" />
                {isListening ? "Listening" : "Mic Ready"}
              </Badge>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] gap-1.5 py-0.5",
                  isSpeaking && "border-primary/40 text-primary"
                )}
              >
                <Volume2 className="w-3 h-3" />
                {isSpeaking ? "Speaking" : "Voice Idle"}
              </Badge>
            </div>
          </Card>

          <Separator />

          {/* Sub-Agent Runs */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Sub-Agent Runs
              </span>
              <span className="text-[11px] font-mono text-muted-foreground">
                {completedCount}/{subAgents.length} done
              </span>
            </div>

            {subAgents.length === 0 ? (
              <Card className="p-3 rounded-xl border-dashed border-border text-center">
                <p className="text-xs text-muted-foreground">
                  Send a prompt or voice command to watch sub-agents break down the task.
                </p>
              </Card>
            ) : (
              <div className="space-y-1.5">
                {subAgents.map((task) => (
                  <div
                    key={`inspector-${task.id}`}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg border border-border/60 bg-background/70"
                  >
                    {task.status === "running" ? (
                      <Loader2 className="w-3.5 h-3.5 text-primary animate-spin shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-foreground truncate">
                        {task.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {task.role}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {runningCount > 0 && (
              <p className="text-[11px] text-primary">
                {runningCount} sub-agent{runningCount > 1 ? "s" : ""} currently working...
              </p>
            )}
          </div>

          <Separator />

          {/* Recent Voice / Command History */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Commands
              </span>
            </div>

            {history && history.length > 0 ? (
              <div className="space-y-1">
                {history.slice(0, 8).map((item, idx) => (
                  <button
                    key={`hist-${idx}`}
                    type="button"
                    onClick={() => onQuickPrompt?.(item)}
                    className="w-full text-left text-xs px-2.5 py-1.5 rounded-lg hover:bg-muted/70 text-foreground/80 truncate transition-colors cursor-pointer"
                    title={item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground px-1">
                No recent commands recorded yet.
              </p>
            )}
          </div>
        </ScrollArea>
      </aside>
    </>
  );
}

export default InspectorPanel;
