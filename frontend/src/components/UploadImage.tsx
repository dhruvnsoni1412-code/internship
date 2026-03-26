import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Image, Sparkles, CheckCircle, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { predictionApi } from "@/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const UploadPage = () => {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { toast } = useToast();

  const checkAuth = (action: () => void) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please login to use AI analysis",
        variant: "destructive",
      });
      setTimeout(() => navigate("/login"), 1500);
      return;
    }
    action();
  };

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    checkAuth(() => {
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    });
  }, [user, navigate, toast]);

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    checkAuth(() => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const analyze = async () => {
    if (!user) {
      checkAuth(() => {}); // This will trigger the redirect
      return;
    }
    if (!file) return;
    setAnalyzing(true);
    setProgress(0);
    setError(null);

    // Simulate progress while AI processes
    const interval = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 8, 90));
    }, 300);

    try {
      const imageBase64 = await fileToBase64(file);

      // Call our centralized prediction API
      const response = await predictionApi.analyze({
        imageBase64,
        user_id: user?.id || null,
      });

      clearInterval(interval);

      if (!response.data || !response.data.success) {
        throw new Error(response.data?.message || "Analysis failed");
      }

      const data = response.data.data;

      // Record the analysis in Supabase for dashboard stats if user is logged in
      if (user) {
        const { error: insertError } = await supabase.from("face_analyses").insert({
          user_id: user.id,
          face_shape: data.face_shape,
          skin_tone: data.skin_tone,
          predicted_gender: data.predicted_gender,
          predicted_age: data.predicted_age,
          result: data
        });
        if (insertError) console.error("Failed to save analysis to DB:", insertError);
      }

      setProgress(100);

      // Store results and image in sessionStorage and navigate
      sessionStorage.setItem("analysisResult", JSON.stringify(data));
      if (preview) sessionStorage.setItem("uploadedImage", preview);
      setTimeout(() => navigate("/results"), 500);
    } catch (err: any) {
      clearInterval(interval);
      
      let msg = "Analysis failed. Please try again.";
      if (err.response?.data?.detail) {
        msg = err.response.data.detail;
      } else if (err.message) {
        msg = err.message;
      }
      
      setError(msg);
      setAnalyzing(false);
      setProgress(0);
      toast({ 
        title: "Analysis Error", 
        description: msg, 
        variant: "destructive",
        duration: 5000
      });
    }
  };

  const steps = [
    "Detecting face...",
    "Analysing face shape...",
    "Detecting skin tone...",
    "Estimating age range...",
    "Detecting gender...",
    "Generating jewellery recommendations...",
  ];

  const currentStep = Math.floor((progress / 100) * steps.length);

  return (
    <div className="min-h-screen bg-hero-gradient pt-28 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-12">
          <p className="text-gold font-medium text-sm tracking-widest uppercase mb-3">AI Analysis</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Upload Your Photo
          </h1>
          <div className="gold-divider w-24 mx-auto" />
          <p className="mt-6 text-muted-foreground leading-relaxed">
            Upload a clear photo of your face and let ShineAI analyse your features to find the perfect jewellery.
          </p>
        </div>

        {!analyzing ? (
          <div className="premium-card p-8">
            {!preview ? (
              <label
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={`upload-zone flex flex-col items-center justify-center gap-5 cursor-pointer min-h-64 ${dragging ? "dragging" : ""}`}
              >
                <input type="file" accept="image/*" className="hidden" onChange={onInputChange} />
                <div className={`w-20 h-20 rounded-2xl bg-gold-gradient flex items-center justify-center shadow-gold transition-transform duration-300 ${dragging ? "scale-110" : ""}`}>
                  <Upload className="w-9 h-9 text-white" />
                </div>
                <div className="text-center">
                  <p className="font-display text-xl font-semibold text-foreground mb-2">
                    {dragging ? "Drop your photo here" : "Drag & Drop your photo"}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    or <span className="text-gold font-medium">browse to upload</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">Supports JPG, PNG, WEBP • Max 20MB</p>
                </div>
              </label>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-2xl overflow-hidden aspect-square max-w-xs mx-auto shadow-premium">
                  <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-gold" />
                    <span className="text-sm font-medium">Photo ready</span>
                  </div>
                </div>

                <div className="bg-cream rounded-2xl p-4 border border-gold/20">
                  <div className="flex items-start gap-3">
                    <Image className="w-5 h-5 text-gold mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-foreground mb-1">For best results</p>
                      <p className="text-xs text-muted-foreground">Ensure your face is clearly visible with good lighting, facing forward.</p>
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="bg-destructive/10 rounded-2xl p-4 border border-destructive/20">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-destructive">{error}</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => { setFile(null); setPreview(null); setError(null); }}
                    className="flex-1 btn-outline-gold text-sm py-3"
                  >
                    Change Photo
                  </button>
                  <button onClick={analyze} className="flex-2 btn-gold text-sm py-3 px-8 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Analyse with AI
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="premium-card p-10 text-center space-y-8">
            <div className="relative w-28 h-28 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-gold/20" />
              <div
                className="absolute inset-0 rounded-full border-4 border-transparent border-t-gold transition-all duration-300"
                style={{ transform: `rotate(${progress * 3.6}deg)`, borderTopColor: "hsl(var(--gold))" }}
              />
              <div className="absolute inset-3 rounded-full bg-gold-gradient flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-bold text-foreground mb-2">Analysing Your Features</h3>
              <p className="text-muted-foreground text-sm">{steps[Math.min(currentStep, steps.length - 1)]}</p>
            </div>

            <div className="space-y-2">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-gold-gradient rounded-full transition-all duration-200" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <p className="text-sm text-gold font-semibold">{Math.min(Math.round(progress), 100)}%</p>
            </div>

            <div className="text-left space-y-2">
              {steps.map((step, i) => (
                <div key={step} className={`flex items-center gap-3 text-sm transition-all duration-300 ${i < currentStep ? "text-gold" : i === currentStep ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold ${i < currentStep ? "bg-gold text-white" : i === currentStep ? "bg-gold/20 text-gold border border-gold/50 animate-pulse" : "bg-muted text-muted-foreground"}`}>
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  {step}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPage;
