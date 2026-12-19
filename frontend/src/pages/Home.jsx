import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PanelLeft,
  PanelRight,
  Send,
  Sparkles,
  Bot,
  Mic,
  MessageSquare,
  Loader2,
  User as UserIcon,
} from "lucide-react";
import { StringMagnetic, StringTilt, StringSpotlight } from "@fiddle-digital/string-tune";
import useAuth from "../hooks/useAuth";
import useSpeechAssistant from "../hooks/useSpeechAssistant";
import useStringTune from "../hooks/useStringTune";
import { assistantApi, conversationApi, messageApi } from "../api";
import VoiceVisualizer from "../components/assistant/VoiceVisualizer";
import {
  SubAgentCard,
  WorkspaceSidebar,
  InspectorPanel,
} from "../components/workspace";
import Alert from "../components/common/Alert";
import ThemeToggle from "../components/common/ThemeToggle";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { ScrollArea } from "../components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";

const QUICK_PROMPTS = [
  "What time is it right now?",
  "Check today's date",
  "Search YouTube for lo-fi coding music",
  "Explain microservices in simple terms",
];

function nextTurnId() {
  return `turn-${Date.now()}`;
}

function getNowMs() {
  return performance.now();
}

function createSubAgentPlan(command, baseId) {
  const shortCmd = command.length > 60 ? `${command.slice(0, 60)}...` : command;
  return [
    {
      id: `${baseId}-plan`,
      title: "Intent Classifier",
      role: "Planner Sub-Agent",
      status: "running",
      objective: `Parse natural language intent and parameters for "${shortCmd}".`,
      tools: [`classifier.parse({ input: "${shortCmd}" })`],
      summary: "",
      duration: "",
    },
    {
      id: `${baseId}-exec`,
      title: "Gemini Execution",
      role: "Worker Sub-Agent",
      status: "queued",
      objective: "Send structured prompt to backend /api/user/asktoassistant and execute action intent.",
      tools: ["POST /api/user/asktoassistant"],
      summary: "",
      duration: "",
    },
    {
      id: `${baseId}-synth`,
      title: "Response Synthesizer",
      role: "Formatter Sub-Agent",
      status: "queued",
      objective: "Format concise reply, attach action metadata, and persist to thread history.",
      tools: ["thread.append(assistantReply)"],
      summary: "",
      duration: "",
    },
  ];
}

export function Home() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  // Layout panels
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [voiceMode, setVoiceMode] = useState(false);

  // Workspace data
  const [assistants, setAssistants] = useState([]);
  const [activeAssistantId, setActiveAssistantId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messagesByThread, setMessagesByThread] = useState({});

  // Composer & execution state
  const [promptInput, setPromptInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [workspaceError, setWorkspaceError] = useState("");

  // Create Agent modal
  const [createAgentOpen, setCreateAgentOpen] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentModel, setNewAgentModel] = useState("gemini-flash");
  const [creatingAgent, setCreatingAgent] = useState(false);

  const threadEndRef = useRef(null);

  useStringTune([StringTilt, StringMagnetic, StringSpotlight]);

  // Default fallback agent derived from the logged-in user's configured assistant
  const defaultAgent = useMemo(
    () => ({
      _id: "default-primary",
      name: user?.assistantName || "Primary Assistant",
      avatar: user?.assistantImage || "",
      defaultModel: "gemini-flash",
      isLocal: true,
    }),
    [user?.assistantName, user?.assistantImage]
  );

  const allAssistants = useMemo(
    () => (assistants.length > 0 ? assistants : [defaultAgent]),
    [assistants, defaultAgent]
  );

  const activeAssistant = useMemo(
    () =>
      allAssistants.find((a) => a._id === activeAssistantId) ||
      allAssistants[0],
    [allAssistants, activeAssistantId]
  );

  const activeThreadId = activeConversationId || "local-main";
  const activeMessages = useMemo(
    () => messagesByThread[activeThreadId] || [],
    [messagesByThread, activeThreadId]
  );

  const latestSubAgents = useMemo(() => {
    for (let i = activeMessages.length - 1; i >= 0; i -= 1) {
      if (activeMessages[i].subAgents?.length) {
        return activeMessages[i].subAgents;
      }
    }
    return [];
  }, [activeMessages]);

  // Hydrate workspace from backend APIs
  useEffect(() => {
    let cancelled = false;

    async function loadWorkspace() {
      try {
        const [loadedAssistants, loadedConversations] = await Promise.all([
          assistantApi.getAssistants().catch(() => []),
          conversationApi.getConversations().catch(() => []),
        ]);

        if (cancelled) return;

        const safeAssistants = Array.isArray(loadedAssistants)
          ? loadedAssistants
          : [];
        const safeConversations = Array.isArray(loadedConversations)
          ? loadedConversations
          : [];

        if (safeAssistants.length > 0) {
          setAssistants(safeAssistants);
          setActiveAssistantId(safeAssistants[0]._id);
        } else {
          setActiveAssistantId("default-primary");
        }

        if (safeConversations.length > 0) {
          setConversations(safeConversations);
          setActiveConversationId(safeConversations[0]._id);
        }
      } catch {
        // Keep local workspace usable even if API collections are empty
      }
    }

    loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load messages when selecting a backend conversation
  useEffect(() => {
    if (!activeConversationId || activeConversationId === "local-main") return;
    const conv = conversations.find((c) => c._id === activeConversationId);
    if (!conv || conv.isLocal) return;

    let cancelled = false;
    async function loadMessages() {
      try {
        const msgs = await messageApi.getMessages(activeConversationId);
        if (cancelled || !Array.isArray(msgs)) return;
        setMessagesByThread((prev) => ({
          ...prev,
          [activeConversationId]: msgs.map((m) => ({
            id: m._id || `${Date.now()}-${Math.random()}`,
            role: m.role || "assistant",
            content: m.content || "",
            timestamp: m.createdAt || new Date().toISOString(),
            subAgents: m.subAgents || [],
          })),
        }));
      } catch {
        // Ignore load failures silently and keep existing local messages
      }
    }

    loadMessages();
    return () => {
      cancelled = true;
    };
  }, [activeConversationId, conversations]);

  // Auto-scroll thread on new messages
  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, isSending]);

  const handleCommandSuccess = (transcript) => {
    if (transcript && updateUser) {
      updateUser((prev) => ({
        ...prev,
        history: [transcript, ...(prev?.history || [])],
      }));
    }
  };

  const {
    isListening,
    isSpeaking,
    userText,
    aiText,
    speechError,
    isSupported,
  } = useSpeechAssistant({
    assistantName: activeAssistant?.name || "Assistant",
    userName: user?.name || "User",
    onCommandSuccess: handleCommandSuccess,
  });

  const handleLogout = async () => {
    await logout();
    navigate("/signin");
  };

  const handleNewThread = async () => {
    setVoiceMode(false);
    setWorkspaceError("");

    const selectedAgent = activeAssistant;
    if (selectedAgent && !selectedAgent.isLocal) {
      try {
        const created = await conversationApi.createConversation({
          assistantId: selectedAgent._id,
        });
        if (created?._id) {
          setConversations((prev) => [created, ...prev]);
          setActiveConversationId(created._id);
          return;
        }
      } catch {
        // Fall through to local thread creation
      }
    }

    const localId = `local-${Date.now()}`;
    const localConv = {
      _id: localId,
      title: "New Thread",
      lastMessage: "",
      isLocal: true,
    };
    setConversations((prev) => [localConv, ...prev]);
    setActiveConversationId(localId);
    setMessagesByThread((prev) => ({ ...prev, [localId]: [] }));
  };

  const handleDeleteConversation = async (id) => {
    try {
      await conversationApi.deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c._id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    } catch {
      setWorkspaceError("Failed to delete thread.");
    }
  };

  const handleCreateAssistant = async (e) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;
    setCreatingAgent(true);
    setWorkspaceError("");

    try {
      const created = await assistantApi.createAssistant({
        name: newAgentName.trim(),
        defaultModel: newAgentModel.trim() || "gemini-flash",
      });
      if (created?._id) {
        setAssistants((prev) => [created, ...prev]);
        setActiveAssistantId(created._id);
      }
      setNewAgentName("");
      setCreateAgentOpen(false);
    } catch {
      setWorkspaceError("Could not create agent. Please verify your session and backend connection.");
    } finally {
      setCreatingAgent(false);
    }
  };

  const handleSendPrompt = async (overrideText) => {
    const command = (overrideText ?? promptInput).trim();
    if (!command || isSending) return;

    setWorkspaceError("");
    setPromptInput("");
    setIsSending(true);
    setVoiceMode(false);

    const threadId = activeThreadId;
    const baseId = nextTurnId();
    const userMsg = {
      id: `${baseId}-user`,
      role: "user",
      content: command,
      timestamp: new Date().toISOString(),
    };

    const initialSubAgents = createSubAgentPlan(command, baseId);
    const assistantMsgId = `${baseId}-assistant`;
    const placeholderAssistantMsg = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
      subAgents: initialSubAgents,
      isPending: true,
    };

    setMessagesByThread((prev) => ({
      ...prev,
      [threadId]: [...(prev[threadId] || []), userMsg, placeholderAssistantMsg],
    }));

    // Update thread preview title locally
    setConversations((prev) =>
      prev.map((c) =>
        c._id === threadId
          ? {
              ...c,
              title: c.title === "New Thread" || c.title === "New Conversation"
                ? command.slice(0, 36)
                : c.title,
              lastMessage: command,
            }
          : c
      )
    );

    const startedAt = getNowMs();

    try {
      // Transition step 1 -> done, step 2 -> running
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: (prev[threadId] || []).map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                subAgents: msg.subAgents.map((task, idx) =>
                  idx === 0
                    ? { ...task, status: "done", duration: "12ms", summary: "Intent extracted and validated." }
                    : idx === 1
                    ? { ...task, status: "running" }
                    : task
                ),
              }
            : msg
        ),
      }));

      const result = await assistantApi.askAssistant(command);
      const elapsedMs = `${Math.round(getNowMs() - startedAt)}ms`;
      const replyText =
        result?.response ||
        result?.message ||
        "I processed your request.";
      const intentType = result?.type || "general";

      // Update assistant message with completed sub-agent breakdown
      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: (prev[threadId] || []).map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content: replyText,
                intentType,
                isPending: false,
                subAgents: msg.subAgents.map((task, idx) => {
                  if (idx === 0) {
                    return {
                      ...task,
                      status: "done",
                      duration: "12ms",
                      summary: `Classified intent as "${intentType}".`,
                    };
                  }
                  if (idx === 1) {
                    return {
                      ...task,
                      status: "done",
                      duration: elapsedMs,
                      tools: [`POST /api/user/asktoassistant -> intent:${intentType}`],
                      summary: `Received response payload for "${intentType}".`,
                    };
                  }
                  return {
                    ...task,
                    status: "done",
                    duration: "8ms",
                    summary: "Rendered reply in workspace thread.",
                  };
                }),
              }
            : msg
        ),
      }));

      handleCommandSuccess(command);

      // Persist to backend conversation if backed by a DB conversation
      const isBacked =
        threadId !== "local-main" &&
        !String(threadId).startsWith("local-");
      if (isBacked) {
        await Promise.all([
          messageApi.sendMessage({ conversationId: threadId, role: "user", content: command }),
          messageApi.sendMessage({ conversationId: threadId, role: "assistant", content: replyText, type: intentType }),
        ]).catch(() => {});
      }
    } catch (err) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to reach the assistant API.";

      setMessagesByThread((prev) => ({
        ...prev,
        [threadId]: (prev[threadId] || []).map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content: errorMessage,
                isPending: false,
                subAgents: msg.subAgents.map((task, idx) =>
                  idx === 1
                    ? { ...task, status: "failed", summary: errorMessage }
                    : idx === 0
                    ? { ...task, status: "done", summary: "Command parsed before API error." }
                    : { ...task, status: "failed", summary: "Skipped due to upstream failure." }
                ),
              }
            : msg
        ),
      }));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-background text-foreground transition-colors duration-300">
      {/* Left Sidebar: Agents & Threads */}
      <WorkspaceSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        assistants={allAssistants}
        activeAssistantId={activeAssistant?._id}
        onSelectAssistant={(agent) => {
          setActiveAssistantId(agent._id);
          setVoiceMode(false);
        }}
        onCreateAssistantClick={() => setCreateAgentOpen(true)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(conv) => {
          setActiveConversationId(conv._id);
          setVoiceMode(false);
        }}
        onNewThread={handleNewThread}
        onDeleteConversation={handleDeleteConversation}
        onCustomize={() => navigate("/customize")}
        onLogout={handleLogout}
      />

      {/* Center Panel: Thread Header, Conversation + Sub-Agent Cards, Composer */}
      <main className="relative flex-1 min-w-0 flex flex-col h-full bg-background overflow-hidden">
        {/* Ambient color-shifting jelly background orbs */}
        <div
          aria-hidden="true"
          className="jelly-blob pointer-events-none absolute -top-24 -left-16 w-72 h-72 opacity-20 dark:opacity-25 blur-3xl bg-gradient-to-tr from-blue-500 via-purple-500 to-pink-500"
        />
        <div
          aria-hidden="true"
          className="jelly-blob pointer-events-none absolute bottom-12 -right-20 w-80 h-80 opacity-15 dark:opacity-20 blur-3xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 [animation-delay:-4s]"
        />

        {/* Top Bar */}
        <header className="relative z-10 h-14 px-4 border-b border-border flex items-center justify-between gap-3 shrink-0 bg-card/65 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 cursor-pointer"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </Button>

            <div className="min-w-0 flex items-center gap-2">
              <h2 className="text-sm font-semibold truncate">
                {activeAssistant?.name || "Assistant"}
              </h2>
              <Badge variant="outline" className="text-[10px] hidden sm:inline-flex">
                {activeAssistant?.defaultModel || "gemini-flash"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant={voiceMode ? "default" : "outline"}
              size="sm"
              onClick={() => setVoiceMode((prev) => !prev)}
              className={
                voiceMode
                  ? "jelly-btn jelly-color-flow h-8 text-xs gap-1.5 rounded-full text-white border-0 shadow-md cursor-pointer"
                  : "jelly-btn h-8 text-xs gap-1.5 rounded-full cursor-pointer"
              }
            >
              {voiceMode ? (
                <>
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Thread</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Voice Mode</span>
                </>
              )}
            </Button>

            <ThemeToggle />

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 cursor-pointer"
              onClick={() => setInspectorOpen((prev) => !prev)}
              aria-label="Toggle inspector"
            >
              <PanelRight className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Alerts */}
        {(workspaceError || (!isSupported && voiceMode) || (speechError && voiceMode)) && (
          <div className="px-4 pt-3 space-y-2 shrink-0">
            {workspaceError && <Alert variant="error">{workspaceError}</Alert>}
            {!isSupported && voiceMode && (
              <Alert variant="warning">
                Speech Recognition is not supported on this browser. For voice features, please use Google Chrome or Edge.
              </Alert>
            )}
            {speechError && voiceMode && (
              <Alert variant="error">{speechError}</Alert>
            )}
          </div>
        )}

        {/* Center Body: Voice Visualizer or Jelly Thread */}
        {voiceMode ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 overflow-y-auto">
            <VoiceVisualizer
              assistantImage={activeAssistant?.avatar || user?.assistantImage}
              assistantName={activeAssistant?.name || user?.assistantName}
              isListening={isListening}
              isSpeaking={isSpeaking}
              userText={userText}
              aiText={aiText}
            />
          </div>
        ) : (
          <ScrollArea className="relative z-10 flex-1">
            <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
              {activeMessages.length === 0 ? (
                <div className="py-12 flex flex-col items-center text-center space-y-5 jelly-pop">
                  <div className="h-16 w-16 rounded-3xl jelly-color-flow flex items-center justify-center text-white shadow-xl shadow-primary/25 jelly-btn">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h3 className="text-xl font-bold tracking-tight">
                      {activeAssistant?.name || "Assistant"} Workspace
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Send a prompt or switch to Voice Mode. Every request is broken down into expandable sub-agent cards so you can inspect intent classification, execution, and synthesis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-lg pt-2">
                    {QUICK_PROMPTS.map((sample) => (
                      <Card
                        key={sample}
                        onClick={() => handleSendPrompt(sample)}
                        className="jelly-card p-3.5 rounded-2xl border-border/80 bg-card/75 backdrop-blur-md hover:border-primary/40 hover:shadow-md cursor-pointer text-left"
                      >
                        <p className="text-xs font-medium text-foreground">{sample}</p>
                      </Card>
                    ))}
                  </div>
                </div>
              ) : (
                activeMessages.map((msg) => {
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      {!isUser && (
                        <Avatar className="h-8 w-8 border border-border shrink-0 mt-0.5">
                          {activeAssistant?.avatar ? (
                            <AvatarImage
                              src={activeAssistant.avatar}
                              alt={activeAssistant.name}
                            />
                          ) : null}
                          <AvatarFallback className="bg-primary/10 text-primary">
                            <Bot className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}

                      <div
                        className={`space-y-2 max-w-[85%] ${
                          isUser ? "items-end" : "w-full items-start"
                        }`}
                      >
                        {/* Expandable Sub-Agent Breakdown Cards */}
                        {!isUser && msg.subAgents && msg.subAgents.length > 0 && (
                          <div className="space-y-1.5 w-full">
                            {msg.subAgents.map((task, idx) => (
                              <SubAgentCard
                                key={task.id}
                                task={task}
                                defaultExpanded={idx === 1 && msg.isPending}
                              />
                            ))}
                          </div>
                        )}

                        {/* Message Content Bubble */}
                        {(msg.content || msg.isPending) && (
                          <div
                            className={
                              isUser
                                ? "jelly-pop jelly-color-flow rounded-2xl rounded-tr-sm px-4 py-2.5 text-white text-sm shadow-md"
                                : "jelly-pop rounded-2xl rounded-tl-sm px-4 py-3 bg-card/85 backdrop-blur-md border border-border/80 text-foreground text-sm leading-relaxed shadow-sm"
                            }
                          >
                            {msg.isPending && !msg.content ? (
                              <span className="inline-flex items-center gap-2 text-muted-foreground text-xs">
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                                Orchestrating sub-agents...
                              </span>
                            ) : (
                              msg.content
                            )}
                          </div>
                        )}
                      </div>

                      {isUser && (
                        <Avatar className="h-8 w-8 border border-border shrink-0 mt-0.5">
                          <AvatarFallback className="bg-secondary text-secondary-foreground">
                            <UserIcon className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={threadEndRef} />
            </div>
          </ScrollArea>
        )}

        {/* Bottom Composer */}
        <footer className="relative z-10 p-3 sm:p-4 border-t border-border bg-card/65 backdrop-blur-xl shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt();
            }}
            className="max-w-3xl mx-auto flex items-center gap-2"
          >
            <Input
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder={`Message ${activeAssistant?.name || "Assistant"} or run a command...`}
              disabled={isSending}
              className="flex-1 rounded-2xl h-10 bg-background/85 border-border/80 text-sm shadow-xs"
            />
            <Button
              type="submit"
              disabled={isSending || !promptInput.trim()}
              className="jelly-btn jelly-color-flow h-10 px-4 rounded-2xl gap-1.5 text-white border-0 shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </footer>
      </main>

      {/* Right Panel: Live Inspector */}
      <InspectorPanel
        isOpen={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        activeAssistant={activeAssistant}
        subAgents={latestSubAgents}
        history={user?.history || []}
        isListening={isListening}
        isSpeaking={isSpeaking}
        onQuickPrompt={(text) => handleSendPrompt(text)}
      />

      {/* Add Agent Dialog */}
      <Dialog open={createAgentOpen} onOpenChange={setCreateAgentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Agent</DialogTitle>
            <DialogDescription>
              Add a dedicated assistant profile to your workspace sidebar.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateAssistant} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Agent Name</label>
              <Input
                value={newAgentName}
                onChange={(e) => setNewAgentName(e.target.value)}
                placeholder="e.g. Research Bot"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Default Model</label>
              <Input
                value={newAgentModel}
                onChange={(e) => setNewAgentModel(e.target.value)}
                placeholder="gemini-flash"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateAgentOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creatingAgent || !newAgentName.trim()}>
                {creatingAgent ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Creating...
                  </>
                ) : (
                  "Create Agent"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Home;
