import { useEffect, useState } from "react";
import { Users, BarChart3, TrendingUp, Sparkles, Gem, Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

interface Stats {
  totalUsers: number;
  totalAnalyses: number;
  totalTickets: number;
  totalJewellery: number;
  totalFavourites: number;
}

interface AnalysisRow {
  face_shape: string | null;
  skin_tone: string | null;
  predicted_gender: string | null;
  created_at: string;
}

const COLORS = [
  "hsl(47, 65%, 51%)", "hsl(40, 55%, 38%)", "hsl(42, 50%, 65%)",
  "hsl(30, 40%, 50%)", "hsl(47, 80%, 70%)", "hsl(20, 35%, 45%)",
];

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalAnalyses: 0, totalTickets: 0, totalJewellery: 0, totalFavourites: 0 });
  const [faceShapeData, setFaceShapeData] = useState<{ name: string; value: number }[]>([]);
  const [skinToneData, setSkinToneData] = useState<{ name: string; value: number }[]>([]);
  const [genderData, setGenderData] = useState<{ name: string; value: number }[]>([]);
  const [dailyData, setDailyData] = useState<{ date: string; analyses: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [usersRes, analysesRes, ticketsRes, jewelleryRes, favouritesRes, analysisDataRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("face_analyses").select("id", { count: "exact", head: true }),
        supabase.from("support_tickets").select("id", { count: "exact", head: true }),
        supabase.from("jewellery_items").select("id", { count: "exact", head: true }),
        supabase.from("favourites").select("user_id", { count: "exact", head: true }),
        supabase.from("face_analyses").select("face_shape, skin_tone, predicted_gender, created_at").order("created_at", { ascending: false }).limit(500),
      ]);

      setStats({
        totalUsers: usersRes.count ?? 0,
        totalAnalyses: analysesRes.count ?? 0,
        totalTickets: ticketsRes.count ?? 0,
        totalJewellery: jewelleryRes.count ?? 0,
        totalFavourites: favouritesRes.count ?? 0,
      });

      const rows = (analysisDataRes.data ?? []) as AnalysisRow[];

      // Face shape distribution
      const faceMap: Record<string, number> = {};
      const skinMap: Record<string, number> = {};
      const genderMap: Record<string, number> = {};
      const dayMap: Record<string, number> = {};

      rows.forEach((r) => {
        if (r.face_shape) faceMap[r.face_shape] = (faceMap[r.face_shape] || 0) + 1;
        if (r.skin_tone) skinMap[r.skin_tone] = (skinMap[r.skin_tone] || 0) + 1;
        if (r.predicted_gender) genderMap[r.predicted_gender] = (genderMap[r.predicted_gender] || 0) + 1;
        const day = new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        dayMap[day] = (dayMap[day] || 0) + 1;
      });

      setFaceShapeData(Object.entries(faceMap).map(([name, value]) => ({ name, value })));
      setSkinToneData(Object.entries(skinMap).map(([name, value]) => ({ name, value })));
      setGenderData(Object.entries(genderMap).map(([name, value]) => ({ name, value })));
      setDailyData(Object.entries(dayMap).slice(-14).map(([date, analyses]) => ({ date, analyses })));

      setLoading(false);
    };
    fetchData();
  }, []);

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users, color: "from-amber-50 to-yellow-50" },
    { label: "Face Analyses", value: stats.totalAnalyses, icon: BarChart3, color: "from-yellow-50 to-amber-50" },
    { label: "Jewellery Items", value: stats.totalJewellery, icon: Gem, color: "from-orange-50 to-amber-50" },
    { label: "Support Tickets", value: stats.totalTickets, icon: TrendingUp, color: "from-amber-50 to-orange-50" },
    { label: "Total Favourites", value: stats.totalFavourites, icon: Heart, color: "from-yellow-50 to-orange-50" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-gold font-medium text-sm tracking-widest uppercase mb-1">Overview</p>
        <h1 className="font-display text-3xl font-bold text-foreground">Admin Dashboard</h1>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-5 mb-10">
        {statCards.map((stat) => (
          <div key={stat.label} className="premium-card p-5 hover:translate-y-0 animate-fade-up">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} border border-gold/20 flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-gold" />
              </div>
            </div>
            <p className="font-display text-2xl font-bold text-foreground">{stat.value.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Daily Activity */}
        <div className="premium-card p-6 hover:translate-y-0">
          <div className="flex items-center gap-2 mb-5">
            <Sparkles className="w-5 h-5 text-gold" />
            <h2 className="font-display text-lg font-bold text-foreground">Daily Analysis Activity</h2>
          </div>
          {dailyData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 25%, 88%)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(40,25%,88%)", fontSize: 13 }} />
                <Bar dataKey="analyses" fill="hsl(47, 65%, 51%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Face Shape Distribution */}
        <div className="premium-card p-6 hover:translate-y-0">
          <h2 className="font-display text-lg font-bold text-foreground mb-5">Face Shape Distribution</h2>
          {faceShapeData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={faceShapeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {faceShapeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(40,25%,88%)", fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Skin Tone Distribution */}
        <div className="premium-card p-6 hover:translate-y-0">
          <h2 className="font-display text-lg font-bold text-foreground mb-5">Skin Tone Distribution</h2>
          {skinToneData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={skinToneData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 25%, 88%)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} width={80} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(40,25%,88%)", fontSize: 13 }} />
                <Bar dataKey="value" fill="hsl(40, 55%, 38%)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Gender Distribution */}
        <div className="premium-card p-6 hover:translate-y-0">
          <h2 className="font-display text-lg font-bold text-foreground mb-5">Gender Distribution</h2>
          {genderData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {genderData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(40,25%,88%)", fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
