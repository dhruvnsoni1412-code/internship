import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Trash2, CheckCircle, Send, Filter, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Ticket {
  id: string;
  user_id: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  image_url: string | null;
  admin_reply: string | null;
  created_at: string;
}

const statusColors: Record<string, string> = {
  Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  Resolved: "bg-green-50 text-green-700 border-green-200",
};

const AdminHelpdeskPage = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const { toast } = useToast();

  const fetchTickets = async () => {
    let query = supabase.from("help_tickets").select("*").order("created_at", { ascending: false });
    if (filter !== "all") query = query.eq("status", filter);
    const { data } = await query;
    setTickets(data ?? []);
    setLoading(false);
  };

  useEffect(() => { fetchTickets(); }, [filter]);

  const resolveTicket = async (id: string) => {
    const { error } = await supabase.from("help_tickets").update({ status: "Resolved" }).eq("id", id);
    if (!error) {
      toast({ title: "Ticket resolved" });
      fetchTickets();
      if (selectedTicket?.id === id) setSelectedTicket({ ...selectedTicket, status: "Resolved" });
    }
  };

  const deleteTicket = async (id: string) => {
    const { error } = await supabase.from("help_tickets").delete().eq("id", id);
    if (!error) {
      toast({ title: "Ticket deleted" });
      if (selectedTicket?.id === id) setSelectedTicket(null);
      fetchTickets();
    }
  };

  const sendReply = async () => {
    if (!selectedTicket || !reply.trim()) return;
    const { error } = await supabase
      .from("help_tickets")
      .update({ admin_reply: reply, status: "Resolved" }) // Resolving upon reply as a simple flow
      .eq("id", selectedTicket.id);
    if (!error) {
      toast({ title: "Reply sent and ticket resolved" });
      setReply("");
      setSelectedTicket({ ...selectedTicket, admin_reply: reply, status: "Resolved" });
      fetchTickets();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <p className="text-gold font-medium text-sm tracking-widest uppercase mb-1">Support Management</p>
        <h1 className="font-display text-3xl font-bold text-foreground">Help Desk Admin</h1>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-6">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {["all", "Pending", "Resolved"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-xs font-medium px-4 py-2 rounded-full border transition-all ${
              filter === s
                ? "bg-gold text-white border-gold shadow-gold-sm"
                : "bg-card text-muted-foreground border-border hover:bg-muted"
            }`}
          >
            {s === "all" ? "All Tickets" : s}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ticket list */}
        <div className="lg:col-span-1 premium-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border bg-muted/30">
            <h2 className="font-display text-base font-bold text-foreground">Tickets ({tickets.length})</h2>
          </div>
          <div className="max-h-[600px] overflow-y-auto divide-y divide-border custom-scrollbar">
            {tickets.length === 0 ? (
              <p className="px-5 py-12 text-center text-muted-foreground text-sm">No tickets found</p>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className={`px-5 py-4 cursor-pointer transition-colors ${
                    selectedTicket?.id === t.id ? "bg-gold/10 border-l-4 border-l-gold" : "hover:bg-muted/30 border-l-4 border-l-transparent"
                  }`}
                  onClick={() => { setSelectedTicket(t); setReply(t.admin_reply || ""); }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-bold text-foreground truncate flex-1">{t.subject}</p>
                    <div className="flex items-center gap-1.5 ml-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); resolveTicket(t.id); }}
                        className="w-8 h-8 rounded-lg hover:bg-green-100 flex items-center justify-center transition-colors"
                        title="Mark as Resolved"
                      >
                        <CheckCircle className="w-4 h-4 text-muted-foreground hover:text-green-600" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteTicket(t.id); }}
                        className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center transition-colors"
                        title="Delete Ticket"
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColors[t.status] || "bg-muted text-muted-foreground"}`}>
                      {t.status}
                    </span>
                    <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground font-medium uppercase">{t.category}</span>
                    <span className="text-[10px] text-muted-foreground ml-auto">{new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Ticket detail */}
        <div className="lg:col-span-2 premium-card overflow-hidden">
          {!selectedTicket ? (
            <div className="flex flex-col items-center justify-center h-80 text-muted-foreground text-sm space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <MessageSquare className="w-8 h-8 opacity-20" />
              </div>
              <p>Select a ticket to view details</p>
            </div>
          ) : (
            <div className="flex flex-col h-full">
              <div className="px-6 py-4 border-b border-border bg-muted/30">
                <h2 className="font-display text-lg font-bold text-foreground">
                  {selectedTicket.subject}
                </h2>
              </div>
              <div className="p-6 overflow-y-auto max-h-[600px] custom-scrollbar space-y-6">
                <div className="flex flex-wrap gap-4 items-center">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusColors[selectedTicket.status]}`}>
                    {selectedTicket.status}
                  </span>
                  <span className="text-xs bg-muted px-3 py-1 rounded-full text-muted-foreground font-medium uppercase tracking-wider">
                    {selectedTicket.category}
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(selectedTicket.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="bg-muted/50 rounded-2xl p-5 border border-border/50">
                  <p className="text-xs font-bold text-gold-dark mb-3 uppercase tracking-widest">User Message</p>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{selectedTicket.message}</p>
                </div>

                {selectedTicket.image_url && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-gold-dark uppercase tracking-widest">Attached Screenshot</p>
                    <div className="relative rounded-2xl overflow-hidden border border-border group cursor-zoom-in">
                      <img 
                        src={selectedTicket.image_url} 
                        alt="Ticket attachment" 
                        className="w-full max-h-96 object-contain bg-black/5 transition-transform group-hover:scale-[1.02]"
                      />
                    </div>
                  </div>
                )}

                {selectedTicket.admin_reply && (
                  <div className="bg-gold/5 rounded-2xl p-5 border border-gold/20 animate-fade-in">
                    <p className="text-xs font-bold text-gold-dark mb-3 uppercase tracking-widest">Admin Reply</p>
                    <p className="text-sm text-foreground leading-relaxed italic">"{selectedTicket.admin_reply}"</p>
                  </div>
                )}

                <div className="pt-4 border-t border-border mt-auto">
                  <p className="text-xs font-bold text-muted-foreground mb-3 uppercase tracking-widest">Send Response</p>
                  <div className="flex gap-3">
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Type your response to the user..."
                      rows={3}
                      className="flex-1 text-sm bg-card border border-border rounded-2xl px-5 py-4 outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/10 transition-all resize-none shadow-inner"
                    />
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button 
                      onClick={sendReply} 
                      disabled={!reply.trim()}
                      className="btn-gold py-3 px-8 flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /> 
                      Send Reply & Resolve
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminHelpdeskPage;
