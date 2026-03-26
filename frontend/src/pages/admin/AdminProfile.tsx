import { useAuth } from "@/contexts/AuthContext";
import { LayoutDashboard, User, Mail, Calendar } from "lucide-react";

const AdminProfile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gold-dark mb-2">Admin Profile</h1>
        <p className="text-muted-foreground">Manage your administrative account details</p>
      </div>

      <div className="glass-card p-8 rounded-3xl">
        <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
          <div className="w-32 h-32 rounded-full bg-gold-gradient flex items-center justify-center shadow-gold shrink-0">
            {user.user_metadata?.avatar_url ? (
              <img 
                src={user.user_metadata.avatar_url} 
                alt="Profile" 
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <User className="w-16 h-16 text-white" />
            )}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-display font-bold text-gold-dark mb-1">
              Admin User
            </h2>
            <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-4 h-4" /> {user.email}
            </p>
            <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gold/10 text-gold-dark border border-gold/20">
              Administrator
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white/50 border border-gold/10">
            <h3 className="font-semibold text-gold-dark mb-4 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" /> System Information
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between py-2 border-b border-gold/5">
                <span className="text-muted-foreground">Admin ID</span>
                <span className="font-mono text-xs">{user.id.slice(0, 12)}...</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gold/5">
                <span className="text-muted-foreground">Account Created</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> 
                  {new Date(user.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white/50 border border-gold/10">
            <h3 className="font-semibold text-gold-dark mb-4 flex items-center gap-2">
              <User className="w-4 h-4" /> Session Details
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between py-2 border-b border-gold/5">
                <span className="text-muted-foreground">Full Name</span>
                <span>{user.user_metadata?.full_name || "Admin"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gold/5">
                <span className="text-muted-foreground">Privilege Level</span>
                <span className="text-gold-dark font-medium">Standard Admin</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
