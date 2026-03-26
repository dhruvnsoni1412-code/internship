import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { imageBase64 } = await req.json();
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are an expert facial analysis AI for a jewellery recommendation system called ShineAI. Analyze the provided face image and return structured data. You MUST call the analyze_face function with your analysis results.`
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${imageBase64}` }
              },
              {
                type: "text",
                text: "Analyze this face image. Detect: 1) Face shape (oval, round, square, heart, oblong, diamond, rectangle, triangle) 2) Skin tone/undertone (e.g. Fair Cool, Light Warm, Medium Olive, Medium Warm, Tan Golden, Deep Warm, Deep Cool) 3) Estimated age range (e.g. 18-25, 25-35, 35-45, 45-55, 55+) 4) Gender (Male or Female). Then recommend suitable jewellery based on all these attributes."
              }
            ]
          }
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_face",
              description: "Return the face analysis results with jewellery recommendations",
              parameters: {
                type: "object",
                properties: {
                  face_shape: {
                    type: "string",
                    description: "Detected face shape",
                    enum: ["Oval", "Round", "Square", "Heart", "Oblong", "Diamond", "Rectangle", "Triangle"]
                  },
                  skin_tone: {
                    type: "string",
                    description: "Detected skin tone with undertone, e.g. 'Medium Warm Golden'"
                  },
                  predicted_age: {
                    type: "string",
                    description: "Estimated age range, e.g. '25-35'"
                  },
                  predicted_gender: {
                    type: "string",
                    enum: ["Male", "Female"],
                    description: "Detected gender"
                  },
                  best_metals: {
                    type: "array",
                    items: { type: "string" },
                    description: "Best metal types for this skin tone, e.g. ['Yellow Gold', 'Rose Gold']"
                  },
                  best_stones: {
                    type: "array",
                    items: { type: "string" },
                    description: "Best gemstones for this person, e.g. ['Diamond', 'Pearl']"
                  },
                  recommended_jewellery: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "Jewellery piece name" },
                        type: { type: "string", enum: ["Earrings", "Necklace", "Ring", "Bracelet", "Watch", "Brooch", "Cufflinks", "Chain"] },
                        reason: { type: "string", description: "Why this suits the person based on their features" }
                      },
                      required: ["name", "type", "reason"]
                    },
                    description: "6-8 recommended jewellery pieces"
                  }
                },
                required: ["face_shape", "skin_tone", "predicted_age", "predicted_gender", "best_metals", "best_stones", "recommended_jewellery"],
                additionalProperties: false
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "analyze_face" } }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service credits depleted. Please try again later." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI analysis failed" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response:", JSON.stringify(data));
      return new Response(JSON.stringify({ error: "AI did not return structured results" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-face error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
