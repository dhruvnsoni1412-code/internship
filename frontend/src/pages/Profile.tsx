import { useAuth } from "@/contexts/AuthContext";
import { LayoutDashboard, User, Mail, Calendar } from "lucide-react";

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen pt-28 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="glass-card p-8 rounded-3xl animate-fade-up">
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
              <h1 className="text-3xl font-display font-bold text-gold-dark mb-2">
                User Profile
              </h1>
              <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                <Mail className="w-4 h-4" /> {user.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white/50 border border-gold/10">
              <h3 className="font-semibold text-gold-dark mb-4 flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4" /> Account Details
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between py-2 border-b border-gold/5">
                  <span className="text-muted-foreground">User ID</span>
                  <span className="font-mono text-xs">{user.id.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gold/5">
                  <span className="text-muted-foreground">Joined</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> 
                    {new Date(user.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white/50 border border-gold/10">
              <h3 className="font-semibold text-gold-dark mb-4 flex items-center gap-2">
                <User className="w-4 h-4" /> Personal Information
              </h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between py-2 border-b border-gold/5">
                  <span className="text-muted-foreground">Display Name</span>
                  <span>{user.user_metadata?.full_name || "Not set"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gold/5">
                  <span className="text-muted-foreground">Email Status</span>
                  <span className="text-green-600 font-medium">Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
