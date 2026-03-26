import { Link, useLocation, useNavigate } from "react-router-dom";
import { Gem, Menu, X, LogOut, LogIn, LayoutDashboard, Heart, MessageSquare } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

const Navigation = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      sessionStorage.clear();
      navigate("/");
    } catch (error) {
      console.error("Sign out failed", error);
    }
  };

  const baseLinks = [
    { href: "/", label: "Home" },
    { href: "/upload", label: "Try AI" },
    { href: "/collection", label: "Collection" },
  ];

  const links = baseLinks;

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <nav className="mx-4 mt-4 rounded-2xl glass-card px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center shadow-gold">
            <Gem className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-xl font-semibold text-gold-dark tracking-wide">
            Shine<span className="text-gold">AI</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`nav-link ${location.pathname === link.href ? "text-gold font-semibold" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center shadow-gold hover:scale-105 transition-transform"
              >
                {user.user_metadata?.avatar_url ? (
                  <img 
                    src={user.user_metadata.avatar_url} 
                    alt="User" 
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white font-semibold">
                    {user.email?.[0].toUpperCase() || "U"}
                  </span>
                )}
              </button>

              {userDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-3 w-48 rounded-2xl glass-card py-2 shadow-xl border border-gold/10 animate-scale-in z-50">
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gold-dark hover:bg-gold/5 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Profile
                    </Link>
                    <Link
                      to="/favourites"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gold-dark hover:bg-gold/5 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <Heart className="w-4 h-4" />
                      Favourites
                    </Link>
                    <Link
                      to="/helpdesk"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-gold-dark hover:bg-gold/5 transition-colors"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <MessageSquare className="w-4 h-4" />
                      Help Desk
                    </Link>
                    <div className="h-px bg-gold/10 my-1 mx-2" />
                    <button
                      onClick={() => {
                        handleSignOut();
                        setUserDropdownOpen(false);
                      }}
                      className="flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-gold text-sm py-2 px-6 inline-flex items-center gap-1.5">
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </Link>
          )}
        </div>


        {/* Mobile menu button */}
        <button
          className="md:hidden p-2 rounded-lg"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-5 h-5 text-gold-dark" /> : <Menu className="w-5 h-5 text-gold-dark" />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="mx-4 mt-2 rounded-2xl glass-card px-6 py-4 flex flex-col gap-4 animate-scale-in md:hidden">
          {links.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`nav-link py-1 ${location.pathname === link.href ? "text-gold font-semibold" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 px-1 py-2 border-b border-gold/10 mb-2">
                <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center text-white text-xs font-semibold">
                  {user.email?.[0].toUpperCase()}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gold-dark truncate max-w-[150px]">
                    {user.email}
                  </span>
                </div>
              </div>
              <Link
                to="/profile"
                className="nav-link py-1 flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard className="w-4 h-4" /> Profile
              </Link>
              <Link
                to="/favourites"
                className="nav-link py-1 flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                <Heart className="w-4 h-4" /> Favourites
              </Link>
              <Link
                to="/helpdesk"
                className="nav-link py-1 flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                <MessageSquare className="w-4 h-4" /> Help Desk
              </Link>
              <button
                onClick={() => { handleSignOut(); setMenuOpen(false); }}
                className="btn-outline-gold text-sm py-2 px-6 text-center flex items-center justify-center gap-2 mt-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-gold text-sm py-2 px-6 text-center flex items-center justify-center gap-2" onClick={() => setMenuOpen(false)}>
              <LogIn className="w-3.5 h-3.5" /> Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navigation;
