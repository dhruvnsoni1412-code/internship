import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Gem, Eye, EyeOff, ArrowRight, Shield, Lock, BarChart3, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const envAdminEmail = import.meta.env.VITE_ADMIN_EMAIL;
    const envAdminPassword = import.meta.env.VITE_ADMIN_PASSWORD;
    const envAdminRole = import.meta.env.VITE_ADMIN_ROLE || "admin";

    console.log("AdminLogin: Starting sign-in attempt for:", email.trim());
    
    // Add a race condition fail-safe timeout (15 seconds)
    const authPromise = supabase.auth.signInWithPassword({ 
      email: email.trim(), 
      password: password 
    });

    const timeoutPromise = new Promise<{ data: any, error: any }>((_, reject) => {
       setTimeout(() => reject(new Error("Login request timed out. Please refresh and try again.")), 15000);
    });

    let authResponse;
    try {
      authResponse = await Promise.race([authPromise, timeoutPromise]);
    } catch (err: any) {
      console.error("Login timeout or crash:", err);
      toast({ title: "Login stuck", description: err.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    const { data, error: authError } = authResponse;
    console.log("AdminLogin: Auth response received:", { 
      user: data?.user?.id, 
      hasSession: !!data?.session, 
      error: authError?.message 
    });

    if (authError) {
      console.error("Supabase Auth Error:", authError.message);
      toast({ title: "Login failed", description: authError.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    if (!data.user) {
      console.warn("No user data in auth response");
      toast({ title: "Login failed", description: "No user account found.", variant: "destructive" });
      setLoading(false);
      return;
    }

    // Secondary check against ENV if specifically configured
    // This provides an extra layer of verification for the primary admin account
    if (envAdminEmail && email.toLowerCase() === envAdminEmail.toLowerCase()) {
      if (envAdminPassword && password !== envAdminPassword) {
        console.warn("ENV credential mismatch for admin user");
        await supabase.auth.signOut();
        toast({ title: "Access denied", description: "Invalid admin credentials (ENV mismatch).", variant: "destructive" });
        setLoading(false);
        return;
      }
    }

    // Verify admin role in database
    console.log("Verifying role for user:", data.user.id);
    
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();
    
    console.log("AdminLogin: Role response for user:", data.user.id, { 
       role: roleData?.role, 
       error: roleError?.message || roleError 
    });

    if (roleError) {
      console.error("Role verification error:", roleError);
      toast({ 
        title: "Verification failed", 
        description: `Error: ${roleError.message || "An error occurred while checking your permissions."}`, 
        variant: "destructive" 
      });
      setLoading(false);
      return;
    }

    const effectiveRole = roleData?.role;
    
    if (effectiveRole !== "admin" && effectiveRole !== envAdminRole) {
      console.warn("Unauthorized role:", effectiveRole);
      await supabase.auth.signOut();
      toast({ title: "Access denied", description: "This login is for administrators only.", variant: "destructive" });
      setLoading(false);
      return;
    }

    console.log("AdminLogin: Login successful, navigating to dashboard...");
    toast({ title: "Welcome back, Admin!" });
    
    // Use a small delay for smoother transition after toast
    setTimeout(() => {
        navigate("/admin/dashboard", { replace: true });
        setLoading(false);
    }, 100);
    return;
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel — Admin Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-champagne via-ivory to-cream">
        {/* Decorative blobs */}
        <div className="absolute top-10 left-10 w-72 h-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-gold/5 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          {/* Logo */}
          <div className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
              <Gem className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display text-2xl font-semibold text-gold-dark tracking-wide">
                Shine<span className="text-gold">AI</span>
              </span>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold-dark/60 -mt-0.5">Admin Portal</p>
            </div>
          </div>

          {/* Hero content */}
          <div className="flex-1 flex flex-col justify-center max-w-md">
            <div className="inline-flex items-center gap-2 bg-gold/10 rounded-full px-4 py-1.5 w-fit mb-6">
              <Shield className="w-4 h-4 text-gold-dark" />
              <span className="text-xs font-medium text-gold-dark">Secure Admin Access</span>
            </div>
            <h2 className="font-display text-4xl font-bold text-foreground leading-tight mb-4">
              Manage Your Platform with Confidence
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Access powerful analytics, manage users, oversee jewellery inventory, and handle support tickets — all from one centralized dashboard.
            </p>

            {/* Feature cards */}
            <div className="space-y-3">
              {[
                { icon: BarChart3, title: "Real-time Analytics", desc: "Monitor user engagement & AI analysis trends" },
                { icon: Users, title: "User Management", desc: "View and manage all registered users" },
                { icon: Gem, title: "Inventory Control", desc: "Add, edit and organize jewellery items" },
                { icon: Lock, title: "Role-based Security", desc: "Protected routes with admin verification" },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-gold/20">
                  <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4 text-gold-dark" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom note */}
          <p className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} ShineAI — Admin access is restricted to authorized personnel only.
          </p>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-gold/5 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-champagne/40 blur-3xl" />
        </div>

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo */}
          <div className="text-center mb-8 lg:hidden">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center shadow-gold">
                <Gem className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-2xl font-semibold text-gold-dark tracking-wide">
                Shine<span className="text-gold">AI</span>
              </span>
            </div>
          </div>

          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gold-gradient flex items-center justify-center mx-auto mb-4 shadow-gold">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground">Admin Sign In</h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Enter your credentials to access the admin panel
            </p>
          </div>

          <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-8 border border-gold/20 shadow-premium">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-gold-dark/70 mb-1.5 uppercase tracking-wide">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter Your Email"
                  className="w-full bg-ivory border border-gold/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gold-dark/70 mb-1.5 uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-ivory border border-gold/30 rounded-xl px-4 py-3 pr-11 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-gold focus:ring-2 focus:ring-gold/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-gold-dark transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-gold w-full flex items-center justify-center gap-2 py-3 mt-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In to Admin
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-gold/20">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="w-3.5 h-3.5" />
                <span>This portal is restricted to authorized administrators only.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
