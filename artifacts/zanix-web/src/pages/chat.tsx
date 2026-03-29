import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  Bot, Send, Plus, MessageSquare, LogOut, Loader2, 
  Menu, X, Sparkles, Zap, Box, TerminalSquare, Search
} from "lucide-react";
import { 
  useGetMe, useLogout, useCreateSession, useListSessions, 
  useGetSession, useRunAgent, useOrchestrateSync, useListOrchestrations 
} from "@workspace/api-client-react";
import { cn, formatDate } from "@/lib/utils";
import { Spinner, GlowingOrb } from "@/components/ui/spinner";

type Message = {
  id: string;
  role: "user" | "agent";
  content: string;
  createdAt: string;
  steps?: any[];
  subResults?: any[];
};

export default function ChatPage() {
  const [location, setLocation] = useLocation();
  const params = useParams();
  const sessionId = params.sessionId;
  
  const { data: user, isLoading: userLoading, isError: userError } = useGetMe();
  const logoutMutation = useLogout();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [multiAgentMode, setMultiAgentMode] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: sessionsData, refetch: refetchSessions } = useListSessions();
  const createSessionMutation = useCreateSession();

  // Load session data
  const { data: sessionData, isLoading: sessionLoading } = useGetSession(sessionId ?? "");
  const { data: orchestrationsData } = useListOrchestrations();

  // Reconstruct chat history from tasks & orchestrations
  useEffect(() => {
    if (sessionData && sessionData.tasks) {
      let history: Message[] = [];
      
      // Add regular tasks
      sessionData.tasks.forEach(t => {
        history.push({ id: `u-${t.id}`, role: "user", content: t.goal, createdAt: t.createdAt });
        if (t.result) {
          history.push({ id: `a-${t.id}`, role: "agent", content: t.result, createdAt: t.completedAt || t.updatedAt });
        }
      });

      // Add orchestrations if they belong to this session
      if (orchestrationsData?.orchestrations) {
        const sessionOrchs = orchestrationsData.orchestrations.filter((o: any) => o.sessionId === sessionId);
        sessionOrchs.forEach((o: any) => {
          history.push({ id: `ou-${o.id}`, role: "user", content: o.parentGoal, createdAt: o.createdAt });
          if (o.finalResult) {
            history.push({ id: `oa-${o.id}`, role: "agent", content: o.finalResult, createdAt: o.completedAt || o.updatedAt, subResults: o.subResults }); // Note: the backend might not return subResults in the list, but it's okay for history structure
          }
        });
      }

      // Sort chronologically
      history.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      setMessages(history);
    } else {
      setMessages([]);
    }
  }, [sessionData, orchestrationsData, sessionId]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const runAgentMutation = useRunAgent();
  const orchestrateMutation = useOrchestrateSync();
  const isPending = runAgentMutation.isPending || orchestrateMutation.isPending;

  const handleCreateSession = async () => {
    const res = await createSessionMutation.mutateAsync({ data: { title: "New Conversation" } });
    refetchSessions();
    setLocation(`/chat/${res.session.sessionId}`);
    setSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setLocation("/");
  };

  const handleSend = async () => {
    if (!input.trim() || isPending) return;
    
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const res = await createSessionMutation.mutateAsync({ data: { title: input.slice(0, 30) } });
      activeSessionId = res.session.sessionId;
      refetchSessions();
      setLocation(`/chat/${activeSessionId}`);
      // Don't return, continue with sending message
    }

    const currentInput = input;
    setInput("");
    
    // Optimistic UI
    const tempUserId = Date.now().toString();
    setMessages(prev => [...prev, { id: tempUserId, role: "user", content: currentInput, createdAt: new Date().toISOString() }]);

    try {
      if (multiAgentMode) {
        const res = await orchestrateMutation.mutateAsync({ 
          data: { sessionId: activeSessionId!, goal: currentInput, maxAgents: 4 } 
        });
        setMessages(prev => [...prev, { 
          id: res.orchestrationId || Date.now().toString(), 
          role: "agent", 
          content: res.finalAnswer || "Orchestration completed.", 
          subResults: res.subResults,
          createdAt: new Date().toISOString()
        }]);
      } else {
        const res = await runAgentMutation.mutateAsync({ 
          data: { sessionId: activeSessionId!, goal: currentInput } 
        });
        setMessages(prev => [...prev, { 
          id: res.taskId || Date.now().toString(), 
          role: "agent", 
          content: res.result, 
          steps: res.steps,
          createdAt: new Date().toISOString()
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: "agent", 
        content: "❌ An error occurred while processing your request.", 
        createdAt: new Date().toISOString() 
      }]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (userLoading) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Spinner size="lg" /></div>;
  }
  if (userError || !user) {
    setLocation("/");
    return null;
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div 
        className={cn(
          "fixed md:static inset-y-0 left-0 z-50 w-72 glass border-r border-white/5 flex flex-col transition-transform duration-300 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Bot className="text-white w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg">Zanix</span>
          </div>
          <button className="md:hidden text-muted-foreground" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4">
          <button 
            onClick={handleCreateSession}
            className="w-full flex items-center gap-2 py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors glow-effect"
          >
            <Plus className="w-4 h-4 text-accent" /> New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">Recent Sessions</p>
          {sessionsData?.sessions?.map(s => (
            <button
              key={s.sessionId}
              onClick={() => { setLocation(`/chat/${s.sessionId}`); setSidebarOpen(false); }}
              className={cn(
                "w-full flex flex-col text-left px-3 py-2.5 rounded-lg transition-colors text-sm",
                s.sessionId === sessionId ? "bg-primary/20 text-white border border-primary/30" : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
            >
              <div className="flex items-center gap-2 mb-1 truncate">
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{s.title || "Untitled Chat"}</span>
              </div>
              <span className="text-[10px] text-white/40">{formatDate(s.createdAt)}</span>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center justify-between bg-white/5 rounded-xl p-3 border border-white/10">
            <div className="flex flex-col truncate">
              <span className="text-sm font-semibold truncate">{user?.user?.name}</span>
              <span className="text-xs text-primary font-medium capitalize">{user?.user?.plan} Plan</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors" title="Logout">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative w-full h-full">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 border-b border-white/5 glass z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 text-muted-foreground" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="font-display font-semibold hidden sm:block">
              {sessionId ? sessionsData?.sessions?.find(s => s.sessionId === sessionId)?.title || "Session" : "New Chat"}
            </h2>
          </div>

          {/* Mode Toggle */}
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full p-1">
            <button 
              onClick={() => setMultiAgentMode(false)}
              className={cn("px-4 py-1.5 rounded-full text-xs font-semibold transition-all", !multiAgentMode ? "bg-white/10 text-white shadow" : "text-white/50 hover:text-white")}
            >
              Single Agent
            </button>
            <button 
              onClick={() => setMultiAgentMode(true)}
              className={cn("flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all", multiAgentMode ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_10px_rgba(139,92,246,0.2)]" : "text-white/50 hover:text-white")}
            >
              <Sparkles className="w-3 h-3" /> Multi-Agent
            </button>
          </div>
        </header>

        {/* Chat Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth pb-32">
          <div className="max-w-4xl mx-auto space-y-8">
            {messages.length === 0 && !isPending && (
              <div className="h-full flex flex-col items-center justify-center text-center mt-32">
                <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mb-6">
                  <Bot className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-display font-bold mb-2">How can I help you today?</h3>
                <p className="text-muted-foreground text-sm max-w-sm mb-8">
                  I can write code, search the web, fetch real-time data, and analyze documents.
                </p>
                {multiAgentMode && (
                  <div className="flex items-center gap-2 text-xs font-medium text-accent bg-accent/10 border border-accent/20 px-3 py-1.5 rounded-full">
                    <Zap className="w-3.5 h-3.5" /> Multi-Agent Swarm Enabled
                  </div>
                )}
              </div>
            )}

            {messages.map((msg, i) => (
              <motion.div 
                key={msg.id + i} 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}
              >
                {msg.role === "user" ? (
                  <div className="max-w-[85%] md:max-w-[70%] bg-gradient-to-br from-primary/90 to-accent/80 text-white px-5 py-3.5 rounded-2xl rounded-tr-sm shadow-lg leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </div>
                ) : (
                  <div className="w-full max-w-[90%] md:max-w-[85%]">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center shrink-0 mt-1">
                        <Bot className="w-4 h-4 text-accent" />
                      </div>
                      <div className="flex-1 min-w-0">
                        
                        {/* Render SubResults if Multi-Agent */}
                        {msg.subResults && msg.subResults.length > 0 && (
                          <div className="mb-6 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-wider">
                              <Box className="w-4 h-4" /> Multi-Agent Execution ({msg.subResults.length} parallel tasks)
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {msg.subResults.map((sub: any, idx: number) => (
                                <div key={idx} className="glass rounded-xl p-3 text-sm">
                                  <div className="flex items-center gap-2 mb-1.5 text-white/80 font-medium">
                                    {sub.specialization === 'researcher' ? <Search className="w-3.5 h-3.5 text-blue-400" /> :
                                     sub.specialization === 'coder' ? <TerminalSquare className="w-3.5 h-3.5 text-violet-400" /> :
                                     sub.specialization === 'builder' ? <Box className="w-3.5 h-3.5 text-pink-400" /> :
                                     <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
                                    <span className="capitalize">{sub.specialization} Agent</span>
                                  </div>
                                  <p className="text-muted-foreground text-xs line-clamp-2">{sub.subGoal}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="glass-card p-5 rounded-2xl rounded-tl-sm text-sm md:text-base leading-relaxed text-white/90 prose prose-invert prose-p:leading-relaxed prose-pre:bg-black/50 prose-pre:border prose-pre:border-white/10 max-w-none">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}

            {isPending && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center shrink-0 mt-1">
                  <GlowingOrb />
                </div>
                <div className="glass px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-3 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  {multiAgentMode ? "Orchestrating multi-agent swarm..." : "Zanix is reasoning..."}
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-background via-background to-transparent pt-10">
          <div className="max-w-4xl mx-auto relative">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={multiAgentMode ? "Deploy agents to... (e.g. Research AI news and build a summary site)" : "Give Zanix a task..."}
              className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-white placeholder:text-white/30 focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none resize-none overflow-hidden shadow-2xl transition-all"
              rows={1}
              style={{ minHeight: '60px', maxHeight: '200px' }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isPending}
              className="absolute right-3 bottom-3 p-2 rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
            <div className="absolute -bottom-5 right-2 text-[10px] text-white/30 font-medium">
              Ctrl + Enter to send
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
