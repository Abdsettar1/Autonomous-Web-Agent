import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Bot, Globe, Code2, Hammer, BarChart3, Zap, 
  ChevronRight, Sparkles, X, Mail, Lock, User
} from "lucide-react";
import { useGetMe, useLogin, useRegister } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { data: user } = useGetMe();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const handleStart = () => {
    if (user) {
      setLocation("/chat");
    } else {
      setAuthModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b-0 border-white/5 py-4 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.5)]">
            <Bot className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl tracking-wide">Zanix</span>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <button
              onClick={() => setLocation("/chat")}
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Go to Chat
            </button>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Sign In
            </button>
          )}
          <button
            onClick={handleStart}
            className="glow-effect px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-semibold transition-all"
          >
            Start Free
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 md:pt-52 md:pb-32 px-6 flex flex-col items-center text-center">
        <div className="absolute inset-0 -z-10">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Deep space gradient" 
            className="w-full h-full object-cover opacity-40 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/80 to-background" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass mb-6 border-primary/30">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-primary-foreground/80">Introducing Multi-Agent Swarms</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black font-display leading-[1.1] mb-6">
            The Future of <br/>
            <span className="text-gradient">Autonomous AI</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            The world's most powerful AI agent. Searches the web, writes & runs code, builds websites, and completes complex tasks — all autonomously.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={handleStart}
              className="glow-effect group px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all flex items-center gap-2"
            >
              Start Building Free
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 rounded-2xl glass hover:bg-white/10 text-white font-bold text-lg transition-all">
              Watch Demo
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">21 Professional Tools. <br/>Infinite Possibilities.</h2>
          <p className="text-muted-foreground">Equipped with everything needed to execute end-to-end workflows.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<Globe className="w-6 h-6 text-blue-400" />}
            title="Web Research"
            desc="Browses the web, reads pages, and extracts data with full OCR capabilities."
            tools={["web_search", "browse_web", "http_request"]}
          />
          <FeatureCard 
            icon={<Code2 className="w-6 h-6 text-violet-400" />}
            title="Code Engine"
            desc="Writes, executes, and debugs JavaScript & Python in a secure sandbox."
            tools={["write_code", "execute_code", "debug_code"]}
          />
          <FeatureCard 
            icon={<Hammer className="w-6 h-6 text-pink-400" />}
            title="Builder Suite"
            desc="Generates full React websites, complex Mermaid diagrams, and polished documents."
            tools={["build_website", "generate_diagram", "write_document"]}
          />
          <FeatureCard 
            icon={<BarChart3 className="w-6 h-6 text-emerald-400" />}
            title="Data Intelligence"
            desc="Analyzes CSVs, processes JSONs, evaluates math, and extracts charts via Vision."
            tools={["analyze_data", "process_data", "calculate"]}
          />
          <FeatureCard 
            icon={<Zap className="w-6 h-6 text-amber-400" />}
            title="Real-Time Data"
            desc="Fetches live weather, cryptocurrency prices, and forex exchange rates."
            tools={["get_realtime_data", "translate", "summarize"]}
          />
          <FeatureCard 
            icon={<Bot className="w-6 h-6 text-cyan-400" />}
            title="Multi-Agent Orchestration"
            desc="Spawns up to 6 specialized sub-agents working in parallel to smash complex goals."
            tools={["spawn_agents", "store_memory", "search_memory"]}
            highlight
          />
        </div>
      </section>

      {/* Multi-Agent Showcase */}
      <section className="py-24 px-6 relative overflow-hidden bg-white/[0.02] border-y border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent font-semibold text-sm border border-accent/20">
              Breakthrough Architecture
            </div>
            <h2 className="text-4xl md:text-5xl font-display font-bold">
              Parallel Execution.<br/> Exponential Speed.
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Why wait for sequential steps? Zanix decomposes your complex goals and assigns them to specialized agents—Researchers, Coders, Data Analysts—running simultaneously via <code className="text-primary font-mono bg-primary/10 px-2 py-0.5 rounded">Promise.all</code>.
            </p>
            <ul className="space-y-3 pt-4">
              {["Smart Goal Decomposition", "Shared Context Memory Bus", "Automated Result Synthesis"].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-white/90">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 glow-effect">
            <img 
              src={`${import.meta.env.BASE_URL}images/multi-agent.png`}
              alt="Multi-agent orchestration visualization"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-background/80 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-32 px-6 max-w-6xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-display font-bold mb-16">Simple, transparent pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <PricingCard 
            title="Free" price="0"
            features={["10 tasks per month", "2 parallel agents", "Standard tools", "Community support"]}
            onClick={handleStart}
          />
          <PricingCard 
            title="Pro" price="29" highlighted
            features={["Unlimited tasks", "6 parallel agents", "All 21 premium tools", "Priority execution speed", "Persistent memory"]}
            onClick={handleStart}
          />
          <PricingCard 
            title="Enterprise" price="99"
            features={["Custom agents", "API Access", "Dedicated infrastructure", "24/7 Support", "Custom integrations"]}
            onClick={handleStart}
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6 text-center text-muted-foreground">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Bot className="w-5 h-5 text-primary" />
          <span className="font-display font-bold text-white tracking-wide">Zanix</span>
        </div>
        <p className="text-sm">© {new Date().getFullYear()} Zanix AI. All rights reserved.</p>
      </footer>

      {/* Auth Modal */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

function FeatureCard({ icon, title, desc, tools, highlight = false }: any) {
  return (
    <div className={cn(
      "glass-card p-8 rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group",
      highlight ? "border-primary/50 shadow-[0_0_30px_rgba(139,92,246,0.15)]" : ""
    )}>
      <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed mb-6">{desc}</p>
      <div className="flex flex-wrap gap-2">
        {tools.map((t: string) => (
          <span key={t} className="text-xs font-mono px-2 py-1 rounded-md bg-white/5 text-white/70 border border-white/5">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function PricingCard({ title, price, features, highlighted = false, onClick }: any) {
  return (
    <div className={cn(
      "relative p-8 rounded-3xl glass-card text-left transition-all duration-300",
      highlighted ? "md:-translate-y-4 border-primary/50 shadow-[0_0_40px_rgba(139,92,246,0.2)] bg-white/10" : ""
    )}>
      {highlighted && (
        <div className="absolute -top-4 inset-x-0 flex justify-center">
          <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Most Popular
          </span>
        </div>
      )}
      <h3 className="text-2xl font-bold mb-2">{title}</h3>
      <div className="mb-6">
        <span className="text-5xl font-display font-black">${price}</span>
        <span className="text-muted-foreground">/mo</span>
      </div>
      <ul className="space-y-4 mb-8">
        {features.map((f: string, i: number) => (
          <li key={i} className="flex items-center gap-3 text-sm text-white/80">
            <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
              <Sparkles className="w-3 h-3 text-accent" />
            </div>
            {f}
          </li>
        ))}
      </ul>
      <button 
        onClick={onClick}
        className={cn(
          "w-full py-4 rounded-xl font-bold transition-all",
          highlighted ? "bg-primary hover:bg-primary/90 text-white glow-effect" : "bg-white/10 hover:bg-white/20 text-white"
        )}
      >
        Get Started
      </button>
    </div>
  );
}

function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const loginMutation = useLogin();
  const registerMutation = useRegister();

  const isPending = loginMutation.isPending || registerMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (tab === "login") {
        await loginMutation.mutateAsync({ data: { email, password } });
      } else {
        await registerMutation.mutateAsync({ data: { email, password, name } });
      }
      setLocation("/chat");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Authentication failed. Try again.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md glass border border-white/20 rounded-3xl shadow-2xl p-8 overflow-hidden glow-effect"
          >
            <button onClick={onClose} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center mb-8">
              <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4">
                <Bot className="text-white w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display">Welcome to Zanix</h2>
              <p className="text-muted-foreground text-sm mt-1">Unlock autonomous multi-agent power</p>
            </div>

            <div className="flex bg-white/5 p-1 rounded-xl mb-6">
              <button 
                onClick={() => setTab("login")}
                className={cn("flex-1 py-2 text-sm font-semibold rounded-lg transition-all", tab === "login" ? "bg-white/10 text-white shadow" : "text-white/50 hover:text-white")}
              >
                Sign In
              </button>
              <button 
                onClick={() => setTab("register")}
                className={cn("flex-1 py-2 text-sm font-semibold rounded-lg transition-all", tab === "register" ? "bg-white/10 text-white shadow" : "text-white/50 hover:text-white")}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/20 border border-destructive/50 text-destructive-foreground text-sm text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === "register" && (
                <div className="relative">
                  <User className="absolute left-4 top-3.5 w-5 h-5 text-white/40" />
                  <input 
                    type="text" placeholder="Full Name" required value={name} onChange={e => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-white/40" />
                <input 
                  type="email" placeholder="Email Address" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 w-5 h-5 text-white/40" />
                <input 
                  type="password" placeholder="Password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/30 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                />
              </div>
              
              <button 
                type="submit" disabled={isPending}
                className="w-full py-4 mt-2 rounded-xl bg-primary hover:bg-primary/90 text-white font-bold transition-all flex items-center justify-center glow-effect disabled:opacity-50"
              >
                {isPending ? <Spinner size="sm" /> : (tab === "login" ? "Sign In" : "Create Account")}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
