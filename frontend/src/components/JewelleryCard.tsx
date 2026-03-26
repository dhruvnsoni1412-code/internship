import { Sparkles, Heart, Gem } from "lucide-react";
import { useState } from "react";

interface JewelleryCardProps {
  image: string;
  name: string;
  type: string;
  reason: string;
  delay?: number;
  isFavourited?: boolean;
  onToggleFavourite?: () => void;
  showFavourite?: boolean;
}

// Fallback SVG as a data URI — shown when image fails to load
const FALLBACK_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23f5f0e8'/%3E%3Ccircle cx='200' cy='170' r='60' fill='%23d4af60' opacity='0.25'/%3E%3Cpath d='M200 120 L220 160 L265 165 L235 195 L245 240 L200 218 L155 240 L165 195 L135 165 L180 160 Z' fill='%23d4af60' opacity='0.5'/%3E%3Ctext x='200' y='300' text-anchor='middle' font-family='serif' font-size='14' fill='%23a08040'%3EImage Loading%E2%80%A6%3C/text%3E%3C/svg%3E`;

const JewelleryCard = ({ image, name, type, reason, delay = 0, isFavourited = false, onToggleFavourite, showFavourite = false }: JewelleryCardProps) => {
  const [animating, setAnimating] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimating(true);
    onToggleFavourite?.();
    setTimeout(() => setAnimating(false), 300);
  };

  const imgSrc = imgError || !image ? FALLBACK_SVG : image;

  return (
    <div className="premium-card overflow-hidden group flex flex-col h-full" style={{ animationDelay: `${delay}s` }}>
      <div className="relative overflow-hidden aspect-square shrink-0 bg-muted">
        {/* Loading skeleton */}
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-amber-100 animate-pulse">
            <Gem className="w-12 h-12 text-gold/40 mb-2" />
            <span className="text-xs text-gold/60 tracking-widest uppercase">Loading...</span>
          </div>
        )}

        <img
          src={imgSrc}
          alt={name}
          loading="lazy"
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgError(true);
            setImgLoaded(true); // show fallback immediately
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute top-4 left-4">
          <span className="bg-gold-gradient text-white text-xs font-medium px-3 py-1 rounded-full flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> AI Matched
          </span>
        </div>

        <div className="absolute top-4 right-4 flex items-center gap-2">
          <span className="bg-white/80 backdrop-blur-sm text-gold-dark text-xs font-medium px-3 py-1 rounded-full border border-gold/20">
            {type}
          </span>
        </div>

        {showFavourite && (
          <button
            onClick={handleFav}
            className={`absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 backdrop-blur-sm border ${
              isFavourited
                ? "bg-gold/90 border-gold text-white shadow-gold"
                : "bg-white/80 border-white/50 text-muted-foreground hover:text-gold hover:border-gold/50"
            } ${animating ? "scale-125" : "scale-100"}`}
          >
            <Heart className={`w-5 h-5 ${isFavourited ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-display text-lg font-semibold text-foreground mb-1 line-clamp-1">{name}</h3>
        <div className="gold-divider w-12 mb-3" />
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4">{reason}</p>

        <div className="mt-auto pt-2">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">Match Score</span>
            <span className="text-xs font-bold text-gold ml-auto">98%</span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-gold-gradient rounded-full" style={{ width: `${85 + Math.floor(Math.random() * 14)}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default JewelleryCard;

