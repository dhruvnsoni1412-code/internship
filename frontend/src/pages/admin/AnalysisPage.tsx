import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";

interface AnalysisRow {
  id: string;
  user_id: string;
  face_shape: string | null;
  skin_tone: string | null;
  predicted_age: string | null;
  predicted_gender: string | null;
  recommended_jewellery: any;
  created_at: string;
}

interface Profile {
  user_id: string;
  email: string | null;
  display_name: string | null;
}

const PAGE_SIZE = 15;

const AdminAnalysisPage = () => {
  const [analyses, setAnalyses] = useState<AnalysisRow[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [search, setSearch] = useState("");
  const [faceFilter, setFaceFilter] = useState("all");
  const [genderFilter, setGenderFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const [aRes, pRes] = await Promise.all([
        supabase.from("face_analyses").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("user_id, email, display_name"),
      ]);
      setAnalyses(aRes.data ?? []);
      const map: Record<string, Profile> = {};
      (pRes.data ?? []).forEach((p: Profile) => { map[p.user_id] = p; });
      setProfiles(map);
      setLoading(false);
    };
    fetch();
  }, []);

  const faceShapes = useMemo(() => [...new Set(analyses.map(a => a.face_shape).filter(Boolean))], [analyses]);
  const genders = useMemo(() => [...new Set(analyses.map(a => a.predicted_gender).filter(Boolean))], [analyses]);

  const filtered = useMemo(() => {
    return analyses.filter(a => {
      const p = profiles[a.user_id];
      const matchSearch = !search || 
        p?.email?.toLowerCase().includes(search.toLowerCase()) ||
        p?.display_name?.toLowerCase().includes(search.toLowerCase()) ||
        a.face_shape?.toLowerCase().includes(search.toLowerCase());
      const matchFace = faceFilter === "all" || a.face_shape === faceFilter;
      const matchGender = genderFilter === "all" || a.predicted_gender === genderFilter;
      return matchSearch && matchFace && matchGender;
    });
  }, [analyses, profiles, search, faceFilter, genderFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => { setPage(0); }, [search, faceFilter, genderFilter]);

  const exportCSV = () => {
    const headers = ["User Name", "Email", "Face Shape", "Skin Tone", "Age", "Gender", "Jewellery", "Date"];
    const rows = filtered.map(a => {
      const p = profiles[a.user_id];
      const jewellery = a.recommended_jewellery
        ? (Array.isArray(a.recommended_jewellery) 
            ? (a.recommended_jewellery as any[]).map((j: any) => j.name || j).join("; ") 
            : String(a.recommended_jewellery))
        : "";
      return [
        p?.display_name || "—", p?.email || "—", a.face_shape || "—", a.skin_tone || "—",
        a.predicted_age || "—", a.predicted_gender || "—", jewellery, new Date(a.created_at).toLocaleDateString()
      ];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "analyses_export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gold font-medium text-sm tracking-widest uppercase mb-1">Analysis Records</p>
          <h1 className="font-display text-3xl font-bold text-foreground">User Analyses</h1>
        </div>
        <button onClick={exportCSV} className="btn-gold text-sm py-2.5 px-5 flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, shape..."
            className="w-full text-sm bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-gold/60 transition-colors"
          />
        </div>
        <select
          value={faceFilter}
          onChange={(e) => setFaceFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-xl px-4 py-2.5 outline-none focus:border-gold/60 transition-colors"
        >
          <option value="all">All Face Shapes</option>
          {faceShapes.map(s => <option key={s} value={s!}>{s}</option>)}
        </select>
        <select
          value={genderFilter}
          onChange={(e) => setGenderFilter(e.target.value)}
          className="text-sm bg-card border border-border rounded-xl px-4 py-2.5 outline-none focus:border-gold/60 transition-colors"
        >
          <option value="all">All Genders</option>
          {genders.map(g => <option key={g} value={g!}>{g}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="premium-card overflow-hidden hover:translate-y-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50">
                <th className="px-5 py-3 text-left">User</th>
                <th className="px-5 py-3 text-left">Email</th>
                <th className="px-5 py-3 text-left">Face Shape</th>
                <th className="px-5 py-3 text-left">Skin Tone</th>
                <th className="px-5 py-3 text-left">Age</th>
                <th className="px-5 py-3 text-left">Gender</th>
                <th className="px-5 py-3 text-left">Jewellery</th>
                <th className="px-5 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paged.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-8 text-center text-muted-foreground text-sm">No records found</td></tr>
              ) : (
                paged.map((a) => {
                  const p = profiles[a.user_id];
                  const jewelleryStr = a.recommended_jewellery
                    ? (Array.isArray(a.recommended_jewellery)
                        ? (a.recommended_jewellery as any[]).slice(0, 2).map((j: any) => j.name || j).join(", ")
                        : "—")
                    : "—";
                  return (
                    <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gold/20 flex items-center justify-center text-gold text-xs font-semibold">
                            {(p?.display_name || p?.email || "?").charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-foreground">{p?.display_name || "—"}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{p?.email || "—"}</td>
                      <td className="px-5 py-3">
                        <span className="text-xs font-medium px-2 py-1 rounded-full bg-gold/10 text-gold-dark border border-gold/20">{a.face_shape || "—"}</span>
                      </td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{a.skin_tone || "—"}</td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{a.predicted_age || "—"}</td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{a.predicted_gender || "—"}</td>
                      <td className="px-5 py-3 text-sm text-muted-foreground max-w-[160px] truncate" title={jewelleryStr}>{jewelleryStr}</td>
                      <td className="px-5 py-3 text-sm text-muted-foreground">{new Date(a.created_at).toLocaleDateString()}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                const pg = page < 3 ? i : page - 2 + i;
                if (pg >= totalPages) return null;
                return (
                  <button
                    key={pg}
                    onClick={() => setPage(pg)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium border transition-colors ${pg === page ? "bg-gold/10 text-gold-dark border-gold/20" : "border-border hover:bg-muted text-muted-foreground"}`}
                  >
                    {pg + 1}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-muted disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalysisPage;
