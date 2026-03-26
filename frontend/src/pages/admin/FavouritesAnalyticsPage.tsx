import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Heart, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface FavCount {
  name: string;
  type: string;
  count: number;
}

const AdminFavouritesAnalyticsPage = () => {
  const [topItems, setTopItems] = useState<FavCount[]>([]);
  const [typeData, setTypeData] = useState<{ name: string; value: number }[]>([]);
  const [totalFavs, setTotalFavs] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data, count } = await supabase.from("favourite_jewellery").select("name, type", { count: "exact" });
      setTotalFavs(count ?? 0);
      const rows = data ?? [];

      // Count by name
      const nameMap: Record<string, { count: number; type: string }> = {};
      const typeMap: Record<string, number> = {};
      rows.forEach((r: any) => {
        nameMap[r.name] = { count: (nameMap[r.name]?.count || 0) + 1, type: r.type };
        typeMap[r.type] = (typeMap[r.type] || 0) + 1;
      });

      setTopItems(
        Object.entries(nameMap)
          .map(([name, v]) => ({ name, type: v.type, count: v.count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10)
      );
      setTypeData(Object.entries(typeMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value));
      setLoading(false);
    };
    fetch();
  }, []);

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
        <p className="text-gold font-medium text-sm tracking-widest uppercase mb-1">Insights</p>
        <h1 className="font-display text-3xl font-bold text-foreground">Favourites Analytics</h1>
      </div>

      <div className="premium-card p-6 mb-8 hover:translate-y-0 inline-flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-50 to-amber-50 border border-gold/20 flex items-center justify-center">
          <Heart className="w-5 h-5 text-gold" />
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-foreground">{totalFavs}</p>
          <p className="text-xs text-muted-foreground">Total Favourited Items</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Popular by type */}
        <div className="premium-card p-6 hover:translate-y-0">
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-gold" />
            <h2 className="font-display text-lg font-bold text-foreground">Popular Categories</h2>
          </div>
          {typeData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={typeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 25%, 88%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(30, 10%, 50%)" }} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(40,25%,88%)", fontSize: 13 }} />
                <Bar dataKey="value" fill="hsl(47, 65%, 51%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top items */}
        <div className="premium-card overflow-hidden hover:translate-y-0">
          <div className="px-6 py-5 border-b border-border">
            <h2 className="font-display text-lg font-bold text-foreground">Most Saved Items</h2>
            <p className="text-sm text-muted-foreground">Top 10 favourited jewellery</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-muted-foreground uppercase tracking-wider bg-muted/50">
                  <th className="px-6 py-3 text-left">#</th>
                  <th className="px-6 py-3 text-left">Name</th>
                  <th className="px-6 py-3 text-left">Type</th>
                  <th className="px-6 py-3 text-left">Saves</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topItems.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-muted-foreground text-sm">No favourites yet</td></tr>
                ) : (
                  topItems.map((item, i) => (
                    <tr key={item.name} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 text-sm font-medium text-gold">{i + 1}</td>
                      <td className="px-6 py-3 text-sm font-medium text-foreground">{item.name}</td>
                      <td className="px-6 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gold/10 text-gold-dark border border-gold/20">{item.type}</span>
                      </td>
                      <td className="px-6 py-3 text-sm font-bold text-foreground">{item.count}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminFavouritesAnalyticsPage;
