import { useState } from "react";
import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LayoutDashboard, LifeBuoy, LogOut, Gem, BarChart3, Heart } from "lucide-react";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/analysis", label: "Analysis", icon: BarChart3 },
  { to: "/admin/jewellery", label: "Jewellery", icon: Gem },
  { to: "/admin/favourites", label: "Favourites", icon: Heart },
  { to: "/admin/helpdesk", label: "Help Desk", icon: LifeBuoy },
];

const AdminLayout = () => {
  const { user, role, loading, signOut } = useAuth();
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;
  if (role !== "admin") return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col fixed inset-y-0 z-30">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gold-gradient flex items-center justify-center">
              <Gem className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <p className="font-display font-bold text-sidebar-foreground text-lg leading-tight">ShineAI</p>
              <p className="text-xs text-muted-foreground">Admin Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-sidebar-accent text-gold shadow-sm"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`
              }
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="relative p-4 border-t border-sidebar-border">
          <button 
            onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-sidebar-accent/50 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-semibold text-xs flex-shrink-0">
              {user.email?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-sidebar-foreground truncate">{user.email}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Admin</p>
            </div>
          </button>

          {adminDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setAdminDropdownOpen(false)}
              />
              <div className="absolute bottom-full mb-2 left-4 w-56 rounded-2xl bg-card py-2 shadow-xl border border-border animate-scale-in z-50">
                <NavLink
                  to="/admin/profile"
                  className="flex items-center gap-3 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  onClick={() => setAdminDropdownOpen(false)}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Admin's Profile
                </NavLink>
                <div className="h-px bg-border my-1 mx-2" />
                <button
                  onClick={() => {
                    signOut();
                    setAdminDropdownOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors w-full text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
