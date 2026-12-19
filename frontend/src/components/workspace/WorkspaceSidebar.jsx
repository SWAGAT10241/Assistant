import React from "react";
import {
  Plus,
  Bot,
  MessageSquare,
  Trash2,
  Settings,
  LogOut,
  Layers,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

export function WorkspaceSidebar({
  isOpen,
  onClose,
  user,
  assistants,
  activeAssistantId,
  onSelectAssistant,
  onCreateAssistantClick,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewThread,
  onDeleteConversation,
  onCustomize,
  onLogout,
}) {
  const userInitials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-40 w-72 shrink-0 flex flex-col bg-card border-r border-border transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full lg:hidden"
        )}
      >
        {/* Top Workspace Brand */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-xl jelly-color-flow flex items-center justify-center text-white shrink-0 shadow-md">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-foreground truncate leading-tight">
                Assistant Studio
              </h1>
              <p className="text-[11px] text-muted-foreground truncate">
                Multi-Agent Workspace
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Primary New Thread Button */}
        <div className="p-3 shrink-0">
          <Button
            onClick={onNewThread}
            className="jelly-btn jelly-color-flow w-full justify-start gap-2 rounded-2xl h-9 text-xs font-semibold text-white border-0 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Thread
          </Button>
        </div>

        <ScrollArea className="flex-1 px-2.5">
          {/* Agents Section */}
          <div className="py-1.5">
            <div className="px-2 pb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Agents
              </span>
              <button
                type="button"
                onClick={onCreateAssistantClick}
                className="text-[11px] text-primary hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>

            <div className="space-y-1">
              {assistants.map((agent) => {
                const isActive = agent._id === activeAssistantId;
                return (
                  <button
                    key={agent._id}
                    type="button"
                    onClick={() => onSelectAssistant(agent)}
                    className={cn(
                      "jelly-card w-full flex items-center gap-2.5 px-2.5 py-2 rounded-2xl text-left cursor-pointer",
                      isActive
                        ? "jelly-border-active bg-primary/10 text-foreground shadow-sm"
                        : "hover:bg-muted/60 text-foreground/85 border border-transparent"
                    )}
                  >
                    <Avatar className="h-7 w-7 border border-border shrink-0">
                      {agent.avatar ? (
                        <AvatarImage src={agent.avatar} alt={agent.name} />
                      ) : null}
                      <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                        <Bot className="w-3.5 h-3.5" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-medium truncate">
                          {agent.name}
                        </span>
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full shrink-0",
                            isActive ? "bg-emerald-500" : "bg-muted-foreground/40"
                          )}
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {agent.defaultModel || "gemini-flash"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <Separator className="my-2.5" />

          {/* Threads Section */}
          <div className="py-1.5">
            <div className="px-2 pb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Threads
              </span>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">
                {conversations.length}
              </Badge>
            </div>

            {conversations.length === 0 ? (
              <p className="px-2.5 py-4 text-xs text-muted-foreground text-center">
                No threads yet. Start a conversation!
              </p>
            ) : (
              <div className="space-y-0.5">
                {conversations.map((conv) => {
                  const isActive = conv._id === activeConversationId;
                  return (
                    <div
                      key={conv._id}
                      className={cn(
                        "group flex items-center gap-1 rounded-xl px-2 py-1.5 transition-colors",
                        isActive
                          ? "bg-muted text-foreground"
                          : "hover:bg-muted/50 text-foreground/80"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectConversation(conv)}
                        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium truncate">
                            {conv.title || "New Conversation"}
                          </p>
                          {conv.lastMessage && (
                            <p className="text-[10px] text-muted-foreground truncate">
                              {conv.lastMessage}
                            </p>
                          )}
                        </div>
                      </button>

                      {onDeleteConversation && !conv.isLocal && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conv._id);
                          }}
                          className="h-6 w-6 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity shrink-0"
                          aria-label="Delete thread"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Bottom Profile & Controls */}
        <div className="p-3 border-t border-border shrink-0 space-y-2">
          <div className="flex items-center gap-2.5 px-1">
            <Avatar className="h-8 w-8 border border-border">
              {user?.assistantImage ? (
                <AvatarImage src={user.assistantImage} alt={user?.name || "User"} />
              ) : null}
              <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground truncate">
                {user?.name || "User"}
              </p>
              <p className="text-[10px] text-muted-foreground truncate">
                {user?.email || "Active Workspace"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={onCustomize}
              className="h-8 text-xs gap-1.5 rounded-lg cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              Customize
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="h-8 text-xs gap-1.5 rounded-lg text-destructive hover:text-destructive cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default WorkspaceSidebar;
