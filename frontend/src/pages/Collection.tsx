import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import JewelleryCard from "@/components/JewelleryCard";
import { Filter, Search, X, Gem, Sparkles } from "lucide-react";
import { jewelleryApi } from "@/api";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const Collection = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [metal, setMetal] = useState<string>("All");
  const [stone, setStone] = useState<string>("All");
  const [hasAnalysis, setHasAnalysis] = useState(() => !!sessionStorage.getItem("analysisResult"));
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableCategories, setAvailableCategories] = useState<string[]>(["All"]);
  const [availableMetals, setAvailableMetals] = useState<string[]>(["All"]);
  const [availableStones, setAvailableStones] = useState<string[]>(["All"]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const response = await jewelleryApi.getAll();
        if (response.data.success) {
          const data = response.data.data;
          setItems(data);
          
          // Extract unique metals and stones from the data
          const uniqueMetals = Array.from(new Set(data.map((item: any) => item.metal).filter(Boolean))) as string[];
          const uniqueStones = Array.from(new Set(data.map((item: any) => item.stone).filter(Boolean))) as string[];
          
          setAvailableMetals(["All", ...uniqueMetals.sort()]);
          setAvailableStones(["All", ...uniqueStones.sort()]);
        }
      } catch (error) {
        console.error("Failed to fetch jewellery:", error);
        toast({ title: "Error", description: "Failed to load collection", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase.from("categories").select("name").eq("is_active", true).order("name");
        if (error) throw error;
        if (data) {
          setAvailableCategories(["All", ...data.map(c => c.name)]);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };

    fetchItems();
    fetchCategories();
  }, [toast]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("favourites")
      .select("jewellery_id")
      .eq("user_id", user.id)
      .then(({ data }) => {
        if (data) setFavourites(new Set(data.map((d) => d.jewellery_id)));
      });
  }, [user]);

  const toggleFavourite = async (item: any) => {
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to save favourites.", variant: "destructive" });
      return;
    }

    const isFav = favourites.has(item.id);
    if (isFav) {
      const { error } = await supabase.from("favourites").delete().eq("user_id", user.id).eq("jewellery_id", item.id);
      if (error) {
        console.error("Error removing favourite:", error);
        toast({ title: "Error", description: "Failed to remove from favourites", variant: "destructive" });
        return;
      }
      setFavourites((prev) => { const n = new Set(prev); n.delete(item.id); return n; });
      toast({ title: "Removed from favourites" });
    } else {
      const { error } = await supabase.from("favourites").insert({
        user_id: user.id,
        jewellery_id: item.id,
      });
      if (error) {
        console.error("Error adding favourite:", error);
        toast({ title: "Error", description: "Failed to add to favourites", variant: "destructive" });
        return;
      }
      setFavourites((prev) => new Set(prev).add(item.id));
      toast({ title: "Added to favourites ❤️" });
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const searchLower = search.toLowerCase();
      const matchSearch = 
        item.name.toLowerCase().includes(searchLower) || 
        (item.description || "").toLowerCase().includes(searchLower) ||
        (item.categories?.name || "").toLowerCase().includes(searchLower) ||
        (item.metal || "").toLowerCase().includes(searchLower) ||
        (item.stone || "").toLowerCase().includes(searchLower);
        
      const matchCategory = category === "All" || (item.categories?.name === category);
      const matchMetal = metal === "All" || item.metal === metal;
      const matchStone = stone === "All" || item.stone === stone;
      
      return matchSearch && matchCategory && matchMetal && matchStone;
    });
  }, [items, search, category, metal, stone]);

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setMetal("All");
    setStone("All");
  };

  if (!hasAnalysis) {
    return (
      <div className="min-h-screen bg-hero-gradient pt-28 pb-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-12 h-12 text-gold mx-auto" />
          <h2 className="font-display text-2xl font-bold text-foreground">Analysis Required</h2>
          <p className="text-muted-foreground">Upload the image first, then the jewellery image will be displayed..</p>
          <button onClick={() => navigate("/upload")} className="btn-gold text-sm py-3 px-8">Start AI Analysis</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hero-gradient pt-28 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-gold/30 rounded-full px-4 py-2 mb-4">
            <Gem className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold-dark uppercase tracking-wider">Premium Catalogue</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Our Complete Collection</h1>
          <div className="gold-divider w-24 mx-auto" />
          <p className="mt-6 text-muted-foreground text-lg max-w-xl mx-auto">Explore our full range of masterfully crafted jewellery.</p>
        </div>

        {/* Filters Section */}
        <div className="premium-card p-6 mb-10 overflow-visible">
          <div className="flex flex-col md:flex-row gap-6 items-end">
            {/* Search */}
            <div className="flex-1 w-full relative">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Search Collection</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="e.g. Diamond Earrings..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white border border-border rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-gold/30 focus:border-gold outline-none transition-all"
                />
              </div>
            </div>

            {/* Category */}
            <div className="w-full md:w-48">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-border rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-gold/30 focus:border-gold outline-none appearance-none transition-all cursor-pointer"
              >
                {availableCategories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Metal */}
            <div className="w-full md:w-48">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Metal</label>
              <select
                value={metal}
                onChange={(e) => setMetal(e.target.value)}
                className="w-full bg-white border border-border rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-gold/30 focus:border-gold outline-none appearance-none transition-all cursor-pointer"
              >
                {availableMetals.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            {/* Stone */}
            <div className="w-full md:w-48">
              <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Stone</label>
              <select
                value={stone}
                onChange={(e) => setStone(e.target.value)}
                className="w-full bg-white border border-border rounded-xl py-2.5 px-4 focus:ring-2 focus:ring-gold/30 focus:border-gold outline-none appearance-none transition-all cursor-pointer"
              >
                {availableStones.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Clear button */}
            <button 
              onClick={clearFilters}
              className="p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground transition-colors group"
              title="Clear all filters"
            >
              <X className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-8">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredItems.length}</span> items
          </p>
        </div>

        {/* Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredItems.map((item, i) => (
              <JewelleryCard 
                key={item.id} 
                image={item.image_url}
                name={item.name}
                type={item.categories?.name || item.type}
                reason={item.reason}
                delay={i * 0.05} 
                showFavourite
                isFavourited={favourites.has(item.id)}
                onToggleFavourite={() => toggleFavourite(item)}
              />
            ))}
          </div>
        ) : (
          <div className="premium-card p-16 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto">
              <Filter className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-2xl font-bold text-foreground">No matches found</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              We couldn't find any jewellery matching your current filters. Try adjusting your search or filters.
            </p>
            <button onClick={clearFilters} className="btn-gold text-sm py-2 px-6">Clear All Filters</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Collection;
