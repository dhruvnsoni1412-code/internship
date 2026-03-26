import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Gem, Eye, EyeOff, ArrowRight, Sparkles, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Mode = "login" | "register";

const Login = () => {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast({
          title: "Check your inbox",
          description: "We've sent a confirmation email. Please verify before signing in.",
        });
        setMode("login");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel — Imagery & Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-champagne via-ivory to-cream">
        {/* Decorative blobs */}
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-gold/5 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
              <Gem className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="font-display text-2xl font-semibold text-gold-dark tracking-wide">
              Shine<span className="text-gold">AI</span>
            </span>
          </Link>

          {/* Hero content */}
          <div className="flex-1 flex flex-col justify-center max-w-md">
            <div className="inline-flex items-center gap-2 bg-gold/10 rounded-full px-4 py-1.5 w-fit mb-6">
              <Sparkles className="w-4 h-4 text-gold" />
              <span className="text-xs font-medium text-gold-dark">AI-Powered Styling</span>
            </div>
            <h2 className="font-display text-4xl font-bold text-foreground leading-tight mb-4">
              Discover Your Perfect Jewellery Match
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Upload a selfie and let our AI analyze your features to recommend the most flattering jewellery pieces tailored to you.
            </p>

            {/* Feature cards */}
            <div className="space-y-4">
              {[
                { icon: Star, title: "Smart Face Analysis", desc: "AI detects face shape, skin tone & features" },
                { icon: Gem, title: "Personalized Picks", desc: "Curated recommendations just for you" },
                { icon: Sparkles, title: "Save Favourites", desc: "Build your personal jewellery collection" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-gold/10">
                  <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4 text-gold" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom stats */}
          <div className="flex gap-8 pt-4">
            {[
              { value: "10K+", label: "Happy Users" },
              { value: "95%", label: "Match Accuracy" },
              { value: "500+", label: "Pieces Curated" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold text-gold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-gold/5 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-champagne/40 blur-3xl" />
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="text-center mb-8 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2 group mb-4">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
                <Gem className="w-5 h-5 text-accent-foreground" />
              </div>
              <span className="font-display text-2xl font-semibold text-gold-dark tracking-wide">
                Shine<span className="text-gold">AI</span>
              </span>
            </Link>
          </div>

          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground">
              {mode === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              {mode === "login"
                ? "Sign in to your ShineAI account"
                : "Join ShineAI and discover your perfect jewellery"}
            </p>
          </div>

          <div className="premium-card p-8">
            {/* Tab switcher */}
            <div className="flex bg-muted rounded-xl p-1 mb-7">
              {(["login", "register"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 capitalize ${mode === m
                      ? "bg-background text-gold-dark shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {m === "login" ? "Sign In" : "Sign Up"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/10 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    minLength={6}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gold transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === "register" && (
                  <p className="text-xs text-muted-foreground mt-1">Minimum 6 characters</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full flex items-center justify-center gap-2 py-3 mt-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-accent-foreground/40 border-t-accent-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === "login" ? "Sign In" : "Create Account"}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            <Link to="/" className="hover:text-gold transition-colors">← Back to ShineAI</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
