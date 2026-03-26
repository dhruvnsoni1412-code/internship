import heroImage from "@/assets/hero-jewelry.jpg";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-hero-gradient pt-24">
      {/* Decorative blobs */}
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-champagne blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
        {/* Text side */}
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm border border-gold/30 rounded-full px-4 py-2 animate-fade-up">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold-dark">AI-Powered Jewellery Styling</span>
          </div>

          <div className="animate-fade-up-delay space-y-4">
            <h1 className="font-display text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight text-foreground">
              Discover Jewellery That{" "}
              <span className="shimmer-text">Matches Your Face</span>{" "}
              &amp; Skin Tone
            </h1>
          </div>

          <p className="text-lg text-muted-foreground leading-relaxed animate-fade-up-delay-2">
            AI-powered personalised styling for modern elegance. Upload your photo and let our intelligent system find your perfect match.
          </p>

          <div className="flex flex-wrap gap-4 animate-fade-up-delay-3">
            <Link to="/upload" className="btn-gold inline-flex items-center gap-2">
              Try AI Now <Sparkles className="w-4 h-4" />
            </Link>
            <Link to="/collection" className="btn-outline-gold inline-flex items-center gap-2">
              Explore Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Stats */}
          <div className="flex gap-8 animate-fade-up-delay-3 pt-4">
            {[
              { value: "12K+", label: "Happy Clients" },
              { value: "98%", label: "Match Accuracy" },
              { value: "500+", label: "Pieces Curated" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-bold text-gold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Image side */}
        <div className="relative flex justify-center animate-fade-up">
          <div className="relative w-full max-w-lg">
            {/* Floating jewellery orbits */}
            <div className="absolute -top-8 -left-8 w-24 h-24 float-animation">
              <div className="w-full h-full rounded-2xl bg-white shadow-premium overflow-hidden p-3">
                <div className="w-full h-full rounded-xl bg-champagne flex items-center justify-center text-3xl">💍</div>
              </div>
            </div>
            <div className="absolute -bottom-6 -right-6 w-20 h-20 float-animation-delay">
              <div className="w-full h-full rounded-2xl bg-white shadow-premium overflow-hidden p-2.5">
                <div className="w-full h-full rounded-xl bg-champagne flex items-center justify-center text-2xl">💎</div>
              </div>
            </div>
            <div className="absolute top-1/2 -right-10 w-16 h-16 float-animation-delay-2">
              <div className="w-full h-full rounded-xl bg-white shadow-premium overflow-hidden p-2">
                <div className="w-full h-full rounded-lg bg-champagne flex items-center justify-center text-xl">✨</div>
              </div>
            </div>

            {/* Main image */}
            <div className="rounded-3xl overflow-hidden shadow-premium border border-gold/20">
              <img
                src={heroImage}
                alt="Luxury jewellery collection"
                className="w-full object-cover"
              />
            </div>

            {/* AI Badge */}
            <div className="absolute bottom-6 left-6 glass-card rounded-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">AI Analysis</p>
                <p className="text-sm font-semibold text-foreground">Perfect Match Found!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground">
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-gold/50 to-transparent animate-pulse" />
      </div>
    </section>
  );
};

export default HeroSection;
