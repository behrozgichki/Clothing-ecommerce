import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please add it in Settings > Secrets to unlock AI Stylist curations.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // AI Stylist Capsule Recommendation Endpoint (Server-Side Gemini API)
  app.post("/api/stylist", express.json(), async (req, res) => {
    try {
      const { vibe, palette, occasion, fitPreference, catalog } = req.body;
      
      const ai = getGeminiClient();
      
      const prompt = `You are an elite haute couture personal stylist and creative director at AURA, an ultra-luxury fashion house. 
Your style philosophy centers on Quiet Luxury, Geometric Balance, and timeless, curated capsules (inspired by design houses like ZARA, COS, and Loro Piana).

The customer is requesting a personalized capsule wardrobe curation based on:
- Vibe Profile: ${vibe || 'Quiet Luxury'}
- Color Palette: ${palette || 'Neutrals'}
- Occasion context: ${occasion || 'Everyday Luxury'}
- Silhouette style: ${fitPreference || 'Relaxed & Fluid'}

Here is our live boutique product catalog:
${JSON.stringify(catalog, null, 2)}

Please craft an exclusive, personalized capsule wardrobe recommendation. You MUST select and recommend exactly 2 to 4 products from the catalog above that match their styling profile. Do not make up products; only use the exact IDs and names from the catalog list.

Your output MUST be a strict JSON response containing:
1. stylistNote: A beautifully written, high-end stylist's personal letter addressing the customer, explaining the design philosophy of this custom capsule, and detailing how the selected silhouettes elevate their selected occasion (2-3 paragraphs, elegant, refined tone).
2. paletteTips: Premium styling advice and color combination guidelines based on their chosen palette.
3. recommendedProductIds: An array of string IDs of the recommended products from the catalog (must be exact matches of 'id' fields from the product list).
4. curatedOutfitTitle: A striking, editorial title for this curated capsule.
5. aestheticPercentage: An integer from 92 to 99 representing how closely this matching suits their profile.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              stylistNote: { type: Type.STRING },
              paletteTips: { type: Type.STRING },
              recommendedProductIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              curatedOutfitTitle: { type: Type.STRING },
              aestheticPercentage: { type: Type.INTEGER }
            },
            required: ["stylistNote", "paletteTips", "recommendedProductIds", "curatedOutfitTitle", "aestheticPercentage"]
          }
        }
      });
      
      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Stylist API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred while curating your luxury capsule." });
    }
  });

  // AI Conversational Stylist Chat Endpoint
  app.post("/api/stylist/chat", express.json(), async (req, res) => {
    try {
      const { messages, catalog } = req.body;
      const ai = getGeminiClient();

      const contextPrompt = `You are an elite haute couture personal stylist at AURA, an ultra-luxury fashion house. 
Your tone is welcoming, refined, eloquent, and highly inspiring—comparable to the head of styling at an exclusive private salon in Paris or Milan.
You focus on Quiet Luxury, geometric harmony, and timeless draping.

Here is the live AURA product catalog:
${JSON.stringify(catalog, null, 2)}

You are having a conversation with a client seeking your expert guidance. 
Respond to their latest message beautifully and helpfully. Speak about actual fabrics, colors, silhouettes, and pairing structures represented in our catalog.
If relevant or asked, you can recommend exactly 1 to 3 actual products from our catalog (recommend by mentioning their names and describing why they fit). 

You MUST respond with a strict JSON format matching this schema:
{
  "response": "Your stylized personal stylist response (supporting elegant Markdown paragraphs, lists, or headers). Address the user directly.",
  "recommendedProductIds": ["Array of product ID strings from the catalog that match your recommendations. Leave empty [] if no specific catalog item is recommended."]
}

Chat History:
${JSON.stringify(messages, null, 2)}

Ensure your output is valid JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contextPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              response: { type: Type.STRING },
              recommendedProductIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["response", "recommendedProductIds"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Stylist Chat API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred in the styling suite." });
    }
  });

  // AI Wardrobe Canvas Critique Endpoint
  app.post("/api/stylist/critique", express.json(), async (req, res) => {
    try {
      const { products } = req.body;
      const ai = getGeminiClient();

      const prompt = `You are an elite haute couture personal stylist at AURA, an ultra-luxury fashion house.
The user has assembled a custom outfit combination on their interactive virtual styling board/canvas.
Here are the garments they have selected and placed together:
${JSON.stringify(products, null, 2)}

Please evaluate this specific wardrobe composition. Analyze the relationship between the chosen textiles, color tones, silhouette shapes, and categories (e.g. putting coats over tops, trousers, and pairing with accessories).

Your output MUST be a strict JSON response containing:
1. title: An elegant, poetic, luxury-branded collection name for this specific combination (e.g. "Minimalist Obsidian Arch", "Earthy Sandstone Cascade", "Asymmetric Zinc Horizon").
2. critique: A highly sophisticated, professional personal stylist's review of this specific combination. Detail why the textures match, how the proportions balance, and what design mood this outfit radiates (1-2 paragraphs).
3. auraRating: An integer between 90 and 100 representing the cohesive style score of this composition.
4. accessoriesAdvice: Expert advice on which auxiliary accessories (e.g. fine leather goods, boots, jewelry, or sunglasses) would anchor this specific composition flawlessly.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              critique: { type: Type.STRING },
              auraRating: { type: Type.INTEGER },
              accessoriesAdvice: { type: Type.STRING }
            },
            required: ["title", "critique", "auraRating", "accessoriesAdvice"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Stylist Critique API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred while evaluating your custom look." });
    }
  });

  // AI Bespoke Couture Garment Synthesis and Design Generator
  app.post("/api/stylist/generate-garment", express.json(), async (req, res) => {
    try {
      const { silhouette, fabric, color, customPrompt } = req.body;
      const ai = getGeminiClient();

      // 1. Generate poetic product specifications using Gemini 3.5 Flash
      const textPrompt = `You are the master tailor and creative director at AURA, an ultra-luxury fashion house.
We are crafting a custom bespoke designed garment:
- Silhouette Category: ${silhouette || 'Dress'}
- Fabric & Material: ${fabric || 'Silk'}
- Color Palette Tone: ${color || 'Chalk White'}
- Special Custom Directive: ${customPrompt || 'None'}

Please generate a structured JSON document for this bespoke masterpiece containing:
1. garmentName: An exquisite, luxury brand name for this garment (e.g., "Obsidian Asymmetric Silk Slip", "Lombardy Cashmere Cocoon Trench").
2. concept: A poetic, highly stylized description of the garment's visual drape, architectural logic, and how the fabric flows on the body (2 paragraphs).
3. materialLedger: An array of 3 to 4 premium physical specifications (e.g. ["100% Loro Piana extrafine 12-gauge virgin cashmere", "Hand-rolled silk edge trims", "Asymmetrical double-drape lock clasp"]).
4. price: An estimated bespoke tailor price (an integer between 1200 and 2400 depending on luxury caliber).`;

      const textResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: textPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              garmentName: { type: Type.STRING },
              concept: { type: Type.STRING },
              materialLedger: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              price: { type: Type.INTEGER }
            },
            required: ["garmentName", "concept", "materialLedger", "price"]
          }
        }
      });

      const designSpecs = JSON.parse(textResponse.text || "{}");

      // 2. Synthesize image sketch using Imagen 3
      let imageUrl = "";
      let sandboxUsed = false;
      
      const imagePrompt = `Bespoke professional studio design card photography of a minimalist premium haute couture ${fabric} ${silhouette} in ${color} tone, styled in AURA quiet luxury aesthetic. Elegant drape, clean geometric lines, neutral off-white studio background, centered composition, high-fashion catalog advertisement, photorealistic, premium caliber.`;

      try {
        const imageResponse = await ai.models.generateImages({
          model: "imagen-3.0-generate-002",
          prompt: imagePrompt,
          config: {
            numberOfImages: 1,
            outputMimeType: "image/jpeg",
            aspectRatio: "3:4"
          }
        });

        if (imageResponse?.generatedImages?.[0]?.image?.imageBytes) {
          imageUrl = `data:image/jpeg;base64,${imageResponse.generatedImages[0].image.imageBytes}`;
        } else {
          throw new Error("Empty image bytes returned");
        }
      } catch (imgError) {
        console.warn("Imagen 3 generation failed or unconfigured. Triggering elite Unsplash fallback...", imgError);
        sandboxUsed = true;
        
        // Exquisite Unsplash editorial fashion assets mapped by silhouette categories
        const fallbacks: Record<string, string> = {
          "Coat / Outerwear": "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&h=800&q=80",
          "Dress / Gown": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&h=800&q=80",
          "Knitwear / Sweater": "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=600&h=800&q=80",
          "Blazer / Jacket": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&h=800&q=80",
          "Trouser / Legwear": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&h=800&q=80",
          "Accessories": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&h=800&q=80"
        };
        
        imageUrl = fallbacks[silhouette] || fallbacks["Dress / Gown"];
      }

      res.json({
        ...designSpecs,
        imageUrl,
        sandboxUsed
      });

    } catch (error: any) {
      console.error("Couture Design Lab API Error:", error);
      
      // Complete robust sandbox fallback if both text and image calls fail (e.g. no internet/no API key)
      const mockNames = ["The Ivory Silhouette Gown", "The Mineral Crepe Cocoon", "The Zinc Ribbed Uniform", "The Alabaster Asymmetric Slip"];
      const chosenName = mockNames[Math.floor(Math.random() * mockNames.length)];
      const customPrice = 1450;
      
      const fallbacks: Record<string, string> = {
        "Coat / Outerwear": "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=600&h=800&q=80",
        "Dress / Gown": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&h=800&q=80",
        "Knitwear / Sweater": "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=600&h=800&q=80",
        "Blazer / Jacket": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&h=800&q=80",
        "Trouser / Legwear": "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&h=800&q=80",
        "Accessories": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&h=800&q=80"
      };
      
      const imageFallback = fallbacks[req.body.silhouette] || fallbacks["Dress / Gown"];

      res.json({
        garmentName: chosenName,
        concept: `A pristine minimalist study in structured grace. This ${req.body.fabric || 'silk'} garment is sculpted specifically around ${req.body.silhouette || 'Dress'} silhouettes, maintaining dynamic vertical planes that react to motion. Ideal for gallery openings or metropolitan evening settings.`,
        materialLedger: [
          `100% fine organic ${req.body.fabric || 'silk'} weave`,
          "Reinforced structural linings in heavy satin",
          "Asymmetrical handmade pleat accents",
          "Concealed hand-stitched side zipper closure"
        ],
        price: customPrice,
        imageUrl: imageFallback,
        sandboxUsed: true,
        offlineSandbox: true
      });
    }
  });

  // Phase 12: AI Runway Choreographer & Critic Commentary Generator
  app.post("/api/stylist/generate-runway", express.json(), async (req, res) => {
    try {
      const { venueId, venueName, venueCity, modelName, modelPosture, garmentName, garmentSpecs, garmentColors, strideSpeed, customPrompt } = req.body || {};
      const ai = getGeminiClient();

      const prompt = `You are a legendary avant-garde fashion director, haute couture show caller, and elite fashion commentator for AURA, an ultra-luxury digital fashion house.
We are staging an exclusive private showcase for our premier clientele.
Please choreograph the runway sequence and generate high-fashion commentary for this segment:
- Venue Stage: ${venueName || 'Parisian Glass Atrium'} in ${venueCity || 'Paris'}
- Elite Model: ${modelName || 'Elena'} walking with a signature ${modelPosture || 'Fluid Glide'}
- Catwalk Tempo: ${strideSpeed || 1.0}x velocity stride
- Cast Garment/Look: ${garmentName || 'The Cocoon Coat'}
- Garment Specs & Materials: ${garmentSpecs || 'Pure extrafine merino cashmere'}
- Garment Color Palette: ${garmentColors || 'Monochrome Slate'}
- Special Director's Directive: ${customPrompt || 'None'}

Please generate a highly creative, structured JSON document containing:
1. trackName: An exquisite, ambient, or avant-garde soundtrack title suited for the venue's atmosphere.
2. rhythmBpm: An appropriate beats-per-minute (BPM) integer between 60 and 130 reflecting the model's stride cadence and venue energy.
3. showScript: A poetic, highly descriptive, elite commentator script (2-3 sentences) detailing how the model walks, how the lights catch the fabric, how the material flows and drapes under motion, and the emotional aura in the salon.
4. choreographyCues: An array of exactly 4 temporal cues (e.g. ["0.0s: House lights drop. Spotlight locks at runway threshold.", "3.2s: Model enters...", "7.5s: Frontstage pivot...", "12.0s: Turn and egress..."]) mapping out the staging, light focus adjustments, and photography flash triggers.
5. auraScore: An integer from 95 to 100 indicating the aesthetic balance of the styling, lights, and venue.
6. frouFrouMeter: An integer from 1 to 100 indicating the level of theatrical haute couture drama and luxury flair.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trackName: { type: Type.STRING },
              rhythmBpm: { type: Type.INTEGER },
              showScript: { type: Type.STRING },
              choreographyCues: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              auraScore: { type: Type.INTEGER },
              frouFrouMeter: { type: Type.INTEGER }
            },
            required: ["trackName", "rhythmBpm", "showScript", "choreographyCues", "auraScore", "frouFrouMeter"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("AI Runway Choreographer API Error:", error);
      res.status(500).json({ error: error.message || "An error occurred while choreographing the runway show." });
    }
  });

  // Generative Textile Studio: Advanced Weave Synthesis Endpoint
  app.post("/api/couture/generate-textile", express.json(), async (req, res) => {
    const { prompt: userPrompt, materialBase, weaveTechnique, colors } = req.body || {};
    try {
      const ai = getGeminiClient();

      const prompt = `You are a world-class master textile engineer and artisan weaver at the AURA Generative Textile Studio in Biella, Italy.
We are crafting a bespoke luxury textile with these specifications:
- Material Base Blend: ${materialBase || 'Cashmere Silk'}
- Weave Technique: ${weaveTechnique || 'Twill'}
- Intended Palette Tones: ${colors ? colors.join(', ') : 'Neutral Ivory'}
- Custom Prompt Directive: ${userPrompt || 'A modern masterpiece'}

Please generate a structured JSON document for this customized luxury textile containing:
1. textileName: A sophisticated, cinematic luxury name for this weave (e.g., "Sartorial Herringbone Zinc", "Oatmeal Crêpe de Chine").
2. poeticDescription: A mesmerizing narrative describing the tactile feel, weight, drape response, luster behavior under ambient lighting, and physical presence (2 paragraphs, rich luxury prose).
3. technicalSpec: An object with:
   - yarnDensity: String representing threads per square cm (e.g. "320 threads/cm² (ultra-fine gauge)")
   - tensileStrength: String (e.g. "82 N (high architectural resilience)")
   - reflectivity: String describing luster index (e.g. "0.12 (soft, diffuse satin luster)")
   - weight: String representing mass density (e.g. "280 g/m² (lightweight suiting)")
   - elasticityCoefficient: String describing stretch flex (e.g. "8% natural mechanical stretch")
4. optimalSilhouettes: An array of 3 recommended garment silhouettes that best express this specific textile's weight and drape (e.g. ["Asymmetric Structured Blazer", "Fluid Wide Trouser", "Metropolitan Trench Coat"]).
5. proceduralParams: An object to guide the interactive front-end HTML5 canvas renderer:
   - primaryColor: A validated hex code corresponding to the main color
   - secondaryColor: A validated hex code that acts as a warp/weft cross-thread accent
   - patternType: One of: "twill", "herringbone", "jacquard", "plain", "satin"
   - warpDensity: An integer from 4 to 12
   - weftThickness: An integer from 2 to 6
   - noiseIntensity: A float from 0.05 to 0.25 (to simulate natural wool/silk texture)`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              textileName: { type: Type.STRING },
              poeticDescription: { type: Type.STRING },
              technicalSpec: {
                type: Type.OBJECT,
                properties: {
                  yarnDensity: { type: Type.STRING },
                  tensileStrength: { type: Type.STRING },
                  reflectivity: { type: Type.STRING },
                  weight: { type: Type.STRING },
                  elasticityCoefficient: { type: Type.STRING }
                },
                required: ["yarnDensity", "tensileStrength", "reflectivity", "weight", "elasticityCoefficient"]
              },
              optimalSilhouettes: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              proceduralParams: {
                type: Type.OBJECT,
                properties: {
                  primaryColor: { type: Type.STRING },
                  secondaryColor: { type: Type.STRING },
                  patternType: { type: Type.STRING },
                  warpDensity: { type: Type.INTEGER },
                  weftThickness: { type: Type.INTEGER },
                  noiseIntensity: { type: Type.NUMBER }
                },
                required: ["primaryColor", "secondaryColor", "patternType", "warpDensity", "weftThickness", "noiseIntensity"]
              }
            },
            required: ["textileName", "poeticDescription", "technicalSpec", "optimalSilhouettes", "proceduralParams"]
          }
        }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error: any) {
      console.error("Textile Studio API Error:", error);
      
      const primary = colors?.[0] || "#C6AC8F";
      const secondary = colors?.[1] || "#22252A";
      const technique = weaveTechnique || "Twill";
      const name = `${materialBase || 'Cashmere'} ${technique} Blend`;
      
      res.json({
        textileName: `Atelier ${name}`,
        poeticDescription: `Crafted from fine fibers, this custom ${technique.toLowerCase()} weave offers an exceptional sensory profile. Under low lighting conditions, the cross-woven thread structure reveals high tactile depth and premium thermal integrity.\n\nIts luxurious hand-feel balances soft warmth with a structured, crisp architectural drape that memory-retains its dimensional volume beautifully when worn.`,
        technicalSpec: {
          yarnDensity: "290 threads/cm² (high density luxury gauge)",
          tensileStrength: "75 N (premium durability profile)",
          reflectivity: "0.10 (elegant matte luster)",
          weight: "310 g/m² (medium drapery weight)",
          elasticityCoefficient: "10% mechanical stretch"
        },
        optimalSilhouettes: ["Asymmetric Structured Blazer", "Metropolitan Trench Coat", "Kinetic Wrap Dress"],
        proceduralParams: {
          primaryColor: primary,
          secondaryColor: secondary,
          patternType: technique.toLowerCase(),
          warpDensity: 8,
          weftThickness: 4,
          noiseIntensity: 0.15
        },
        sandboxUsed: true
      });
    }
  });

  // Vite middleware for development / SPA routing in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
