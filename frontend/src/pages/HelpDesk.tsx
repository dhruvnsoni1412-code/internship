import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Send, Image as ImageIcon, Loader2, MessageSquare, History } from "lucide-react";

interface HelpTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  image_url: string | null;
  created_at: string;
}

const HelpDesk = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [tickets, setTickets] = useState<HelpTicket[]>([]);
  
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General Query");
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const fetchTickets = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("help_tickets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      setTickets(data || []);
    } catch (err) {
      console.error("Error fetching tickets:", err);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [user]);

  const handleUpload = async (file: File) => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${user?.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("help-tickets")
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage.from("help-tickets").getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      let imageUrl = null;
      if (file) {
        imageUrl = await handleUpload(file);
      }

      const { error } = await supabase.from("help_tickets").insert({
        user_id: user.id,
        subject,
        category,
        message,
        image_url: imageUrl,
        status: "Pending"
      });

      if (error) throw error;

      toast({
        title: "Ticket Submitted",
        description: "We've received your request and will get back to you soon.",
      });

      setSubject("");
      setMessage("");
      setFile(null);
      setCategory("General Query");
      fetchTickets();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to submit ticket",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 pb-12 px-4 bg-hero-gradient">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <p className="text-gold font-medium text-sm tracking-widest uppercase mb-3">Support</p>
          <h1 className="font-display text-4xl font-bold text-foreground mb-4">Help Desk</h1>
          <div className="gold-divider w-24 mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="glass-card p-6 rounded-3xl animate-fade-up">
            <h2 className="text-xl font-display font-bold text-gold-dark mb-6 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" /> Submit a Ticket
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-white/50 border border-gold/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold/30 transition-colors"
                  placeholder="Summarize your issue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-white/50 border border-gold/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold/30 transition-colors"
                >
                  <option>Bug</option>
                  <option>Recommendation Issue</option>
                  <option>General Query</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">Message</label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white/50 border border-gold/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-gold/30 transition-colors resize-none"
                  placeholder="Describe your issue in detail..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-1">
                  Upload Screenshot <span className="text-xs font-normal opacity-70">(Optional)</span>
                </label>
                <div className="flex items-center gap-3">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 bg-white/50 border border-dashed border-gold/20 rounded-xl px-4 py-4 hover:bg-gold/5 transition-colors group">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                    />
                    <ImageIcon className="w-5 h-5 text-gold group-hover:scale-110 transition-transform" />
                    <span className="text-xs text-muted-foreground">
                      {file ? file.name : "Choose an image"}
                    </span>
                  </label>
                  {file && (
                    <button
                      type="button"
                      onClick={() => setFile(null)}
                      className="text-xs text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-gold py-3 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                Submit Ticket
              </button>
            </form>
          </div>

          {/* List Section */}
          <div className="glass-card p-6 rounded-3xl animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <h2 className="text-xl font-display font-bold text-gold-dark mb-6 flex items-center gap-2">
              <History className="w-5 h-5" /> My Tickets
            </h2>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {fetchLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 text-gold animate-spin" />
                </div>
              ) : tickets.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="text-sm">You haven't submitted any tickets yet.</p>
                </div>
              ) : (
                tickets.map((ticket) => (
                  <div key={ticket.id} className="p-4 rounded-2xl bg-white/50 border border-gold/10 hover:border-gold/20 transition-all group">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-foreground text-sm group-hover:text-gold-dark transition-colors truncate pr-2">
                        {ticket.subject}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter ${
                        ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-gold/10 text-gold-dark'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-2">
                      <span className="bg-muted px-1.5 py-0.5 rounded italic">{ticket.category}</span>
                      <span>{new Date(ticket.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 italic">
                      {ticket.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpDesk;
