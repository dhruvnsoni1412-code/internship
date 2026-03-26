import { Upload, Cpu, Gem } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Photo",
    description: "Simply drag & drop or upload a clear photo of yourself. Our system accepts any standard portrait photo.",
    color: "from-amber-50 to-yellow-50",
  },
  {
    icon: Cpu,
    step: "02",
    title: "AI Detects Face Shape & Skin Tone",
    description: "Our advanced AI analyses your facial structure, skin undertones, and unique features in seconds.",
    color: "from-yellow-50 to-amber-50",
  },
  {
    icon: Gem,
    step: "03",
    title: "Get Personalised Recommendations",
    description: "Receive a curated selection of jewellery pieces tailored specifically to enhance your natural beauty.",
    color: "from-amber-50 to-orange-50",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_hsl(47_65%_51%_/_0.05)_0%,_transparent_60%)]" />

      <div className="container mx-auto px-4 relative">
        {/* Header */}
        <div className="text-center mb-16">
          <p className="text-gold font-medium text-sm tracking-widest uppercase mb-3">Simple Process</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <div className="gold-divider w-24 mx-auto" />
          <p className="mt-6 text-muted-foreground text-lg max-w-xl mx-auto">
            Three effortless steps to discover jewellery that was made for you.
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div
              key={step.step}
              className="step-card group relative"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {/* Step number */}
              <span className="absolute top-6 right-6 font-display text-5xl font-bold text-gold/10 group-hover:text-gold/20 transition-colors duration-300">
                {step.step}
              </span>

              {/* Icon */}
              <div className="relative mb-6 mx-auto w-16 h-16">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} border border-gold/20 flex items-center justify-center group-hover:shadow-gold transition-all duration-300`}>
                  <step.icon className="w-7 h-7 text-gold" />
                </div>
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 left-full w-full h-px bg-gradient-to-r from-gold/40 to-transparent -translate-y-1/2 translate-x-8" style={{ width: 'calc(100% + 4rem)' }} />
                )}
              </div>

              <h3 className="font-display text-xl font-semibold text-foreground mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
