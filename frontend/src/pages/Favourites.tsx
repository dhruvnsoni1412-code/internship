import { useEffect, useState } from "react";
import { Heart, Trash2, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import JewelleryCard from "@/components/JewelleryCard";
import necklaceImg from "@/assets/necklace.jpg";
import { jewelleryData } from "@/data/jewellery";

interface FavItem {
  id: string;
  name: string;
  type: string;
  reason: string;
  image_url: string | null;
  created_at: string;
}

const FavouritesPage = () => {
  const [items, setItems] = useState<FavItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    supabase
      .from("favourites")
      .select("*, jewellery_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        const formattedItems = (data ?? []).map((item: any) => ({
          id: item.jewellery_id,
          name: item.jewellery_items.name,
          type: item.jewellery_items.type || "Jewellery",
          reason: item.jewellery_items.reason,
          image_url: item.jewellery_items.image_url,
          created_at: item.created_at
        }));
        setItems(formattedItems);
        setLoading(false);
      });
  }, [user]);

  const removeFav = async (id: string) => {
    await supabase.from("favourites").delete().eq("user_id", user.id).eq("jewellery_id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast({ title: "Removed from favourites" });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-hero-gradient pt-28 pb-16 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Heart className="w-12 h-12 text-gold mx-auto" />
          <h2 className="font-display text-2xl font-bold text-foreground">Sign In Required</h2>
          <p className="text-muted-foreground">Please sign in to view your saved jewellery.</p>
          <button onClick={() => navigate("/login")} className="btn-gold text-sm py-3 px-8">Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hero-gradient pt-28 pb-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-gold/30 rounded-full px-4 py-2 mb-4">
            <Heart className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold-dark">Your Collection</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">Saved Favourites</h1>
          <div className="gold-divider w-24 mx-auto" />
          <p className="mt-6 text-muted-foreground text-lg max-w-xl mx-auto">
            Your personally curated jewellery collection.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-10 h-10 rounded-full border-4 border-gold/30 border-t-gold animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <Sparkles className="w-12 h-12 text-gold/30 mx-auto" />
            <h3 className="font-display text-xl font-semibold text-foreground">No favourites yet</h3>
            <p className="text-muted-foreground">Analyse a photo and tap the heart on pieces you love.</p>
            <button onClick={() => navigate("/upload")} className="btn-gold text-sm py-3 px-8">Upload Photo</button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((item, i) => {
              return (
                <div key={item.id} className="animate-fade-up h-full" style={{ animationDelay: `${i * 0.07}s`, opacity: 0 }}>
                  <JewelleryCard
                    image={item.image_url || necklaceImg}
                    name={item.name}
                    type={item.type}
                    reason={item.reason}
                    delay={i * 0.07}
                    showFavourite
                    isFavourited
                    onToggleFavourite={() => removeFav(item.id)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavouritesPage;
