import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import JewelleryCard from "@/components/JewelleryCard";
import { Link } from "react-router-dom";
import { ArrowRight, Star, Gem } from "lucide-react";
import { useEffect, useState } from "react";
import { jewelleryApi } from "@/api";

const Index = () => {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await jewelleryApi.getFeatured(4);
        if (response.data.success) {
          setFeatured(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch featured jewellery:", error);
      }
    };
    fetchFeatured();
  }, []);

  const testimonials = [
  {
    name: "Sophia Laurent",
    quote: "ShineAI recommended earrings that I never would have chosen myself — and I've received so many compliments!",
    rating: 5,
  },
  {
    name: "Aisha Patel",
    quote: "The AI perfectly matched pieces to my warm skin tone. Incredibly accurate and the experience is so luxurious.",
    rating: 5,
  },
  {
    name: "Emma Williams",
    quote: "Finally, a jewellery guide that understands my face shape. The recommendations were spot on.",
    rating: 5,
  },
];

  return (
    <div className="min-h-screen">
      <HeroSection />
      <HowItWorks />

      {/* Featured Collection */}
      <section className="py-24 bg-hero-gradient">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-gold font-medium text-sm tracking-widest uppercase mb-3">Curated For You</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Featured Collection
            </h2>
            <div className="gold-divider w-24 mx-auto" />
            <p className="mt-6 text-muted-foreground text-lg max-w-xl mx-auto">
              Handpicked pieces that our AI most frequently recommends.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((item, i) => (
              <JewelleryCard 
                key={item.id || item.name} 
                image={item.image_url}
                name={item.name}
                type={item.categories?.name || item.type}
                reason={item.reason}
                delay={i * 0.1} 
              />
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/collection" className="btn-outline-gold inline-flex items-center gap-2">
              View Full Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto premium-card p-12 md:p-16 text-center relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(47_65%_51%_/_0.06)_0%,_transparent_70%)]" />

            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gold-gradient flex items-center justify-center mx-auto mb-6 shadow-gold">
                <Gem className="w-8 h-8 text-white" />
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
                Ready to Find Your <span className="shimmer-text">Perfect Match?</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                Upload your photo and let ShineAI do the magic. It takes less than 30 seconds.
              </p>
              <Link to="/upload" className="btn-gold inline-flex items-center gap-2 text-base px-10 py-4">
                Start AI Analysis <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-hero-gradient">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-gold font-medium text-sm tracking-widest uppercase mb-3">What Clients Say</p>
            <h2 className="font-display text-4xl font-bold text-foreground mb-4">Loved By Thousands</h2>
            <div className="gold-divider w-24 mx-auto" />
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t) => (
              <div key={t.name} className="premium-card p-6">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-gold text-gold" />
                  ))}
                </div>
                <p className="text-foreground/80 italic font-display leading-relaxed mb-4">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center text-white text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <span className="text-sm font-semibold text-foreground">{t.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-border py-12">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gold-gradient flex items-center justify-center">
              <Gem className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-display text-lg font-semibold text-gold-dark">
              Shine<span className="text-gold">AI</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 ShineAI. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/" className="text-sm text-muted-foreground hover:text-gold transition-colors">Privacy</Link>
            <Link to="/" className="text-sm text-muted-foreground hover:text-gold transition-colors">Terms</Link>
            <Link to="/" className="text-sm text-muted-foreground hover:text-gold transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
