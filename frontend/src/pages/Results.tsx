import JewelleryCard from "@/components/JewelleryCard";
import { Sparkles, Filter, User, Palette, Calendar, UserCheck } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { jewelleryApi } from "@/api";

interface AnalysisResult {
  face_shape: string;
  skin_tone: string;
  predicted_age: string;
  predicted_gender: string;
  best_metals: string[];
  best_stones: string[];
  recommended_jewellery: { id?: string; name: string; type: string; reason: string; image_url?: string; categories?: { name: string } }[];
}

const ResultsPage = () => {
  const [active, setActive] = useState("All");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [favourites, setFavourites] = useState<Set<string>>(new Set());
  const [recommendedItems, setRecommendedItems] = useState<any[]>([]);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const stored = sessionStorage.getItem("analysisResult");
    if (stored) {
      const parsed = JSON.parse(stored);
      setResult(parsed);
      if (parsed.recommended_jewellery) {
        setRecommendedItems(parsed.recommended_jewellery);
      }
    }
    
    const img = sessionStorage.getItem("uploadedImage");
    if (img) setUploadedImage(img);
  }, []);

  // Load existing favourites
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

    if (!item.id) {
       toast({ title: "Error", description: "Cannot favourite item without ID", variant: "destructive" });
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

  if (!result) {
    return (
      <div className="min-h-screen bg-hero-gradient pt-28 pb-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Sparkles className="w-12 h-12 text-gold mx-auto" />
          <h2 className="font-display text-2xl font-bold text-foreground">No Analysis Found</h2>
          <p className="text-muted-foreground">Upload a photo first to get your personalised recommendations.</p>
          <button onClick={() => navigate("/upload")} className="btn-gold text-sm py-3 px-8">Upload Photo</button>
        </div>
      </div>
    );
  }

  const items = result.recommended_jewellery || [];
  const types = ["All", ...Array.from(new Set(items.map((i) => i.type)))];
  const filtered = active === "All" ? items : items.filter((i) => i.type === active);

  const summaryCards = [
    { label: "Face Shape", value: result.face_shape, icon: User },
    { label: "Skin Tone", value: result.skin_tone, icon: Palette },
    { label: "Age Range", value: result.predicted_age, icon: Calendar },
    { label: "Gender", value: result.predicted_gender, icon: UserCheck },
  ];

  return (
    <div className="min-h-screen bg-hero-gradient pt-28 pb-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-gold/30 rounded-full px-4 py-2 mb-4">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold-dark">AI Recommendations</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Your Perfect Matches</h1>
          <div className="gold-divider w-24 mx-auto" />
          <p className="mt-6 text-muted-foreground text-lg max-w-xl mx-auto">Curated exclusively for your unique features by ShineAI.</p>
        </div>

        {/* Analysis Summary */}
        <div className="max-w-6xl mx-auto mb-10">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* User Uploaded Image */}
            {uploadedImage && (
              <div className="w-full lg:w-1/3 animate-fade-in">
                <div className="premium-card p-2 h-full hover:translate-y-0">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-premium">
                    <img 
                      src={uploadedImage} 
                      alt="Your Analysis" 
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <p className="text-xs uppercase tracking-widest font-medium opacity-80">Captured Profile</p>
                      <p className="font-display text-lg font-bold">Your Analysis</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Stats Grid */}
            <div className="flex-1 w-full space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {summaryCards.map((card) => (
                  <div key={card.label} className="premium-card p-6 text-center hover:translate-y-0 h-full flex flex-col justify-center">
                    <div className="w-12 h-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center mx-auto mb-4">
                      <card.icon className="w-6 h-6 text-gold" />
                    </div>
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1.5">{card.label}</p>
                    <p className="font-display text-xl font-bold text-foreground">{card.value}</p>
                  </div>
                ))}
              </div>

              {/* Metals & Stones (Inline for better balance) */}
              <div className="premium-card p-6 flex flex-wrap gap-8 items-center hover:translate-y-0">
                <div className="flex-1 min-w-[140px]">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1.5">Best Metals</p>
                  <p className="font-display text-lg font-bold text-foreground">{result.best_metals?.join(", ") || "—"}</p>
                </div>
                <div className="w-px h-12 bg-border hidden sm:block" />
                <div className="flex-1 min-w-[140px]">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1.5">Best Stones</p>
                  <p className="font-display text-lg font-bold text-foreground">{result.best_stones?.join(", ") || "—"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-8 flex-wrap justify-center">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {types.map((f) => (
            <button
              key={f}
              onClick={() => setActive(f)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                active === f ? "bg-gold-gradient text-white shadow-gold" : "bg-white border border-border text-foreground hover:border-gold/50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((item, i) => (
            <div key={item.id || item.name + i} className="animate-fade-up" style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
              <JewelleryCard
                image={item.image_url || "/placeholder.svg"}
                name={item.name}
                type={item.type || item.categories?.name}
                reason={item.reason}
                delay={i * 0.07}
                showFavourite
                isFavourited={favourites.has(item.id)}
                onToggleFavourite={() => toggleFavourite(item)}
              />
            </div>
          ))}
        </div>
        <div className="text-center mt-12 animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <p className="text-muted-foreground mb-4">Want to see more options tailored for you?</p>
          <button onClick={() => navigate("/collection")} className="btn-outline-gold inline-flex items-center gap-2">
            Explore Full Catalogue
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
