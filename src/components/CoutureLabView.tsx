import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Sliders, Layers, RefreshCw, ShoppingBag, 
  Check, Play, ArrowRight, Info, Eye, Download, Flame, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';

// Constants for Couture Patterns & Fabrics
const FABRIC_BASES = [
  { id: 'cashmere-silk', name: 'Cashmere Silk Imperial', desc: '70% grade-A cashmere, 30% Mulberry silk warp. Weightless insulation with fine-gauge luster.' },
  { id: 'double-wool', name: 'Double-Faced Merino Wool', desc: '100% fine Loro Piana merino. Structural loft, exceptional drape recovery, clean tailored edges.' },
  { id: 'silk-crepe', name: 'Heavyweight Silk Crepe', desc: '100% organic twisted silk. Fluid kinetic grain, subtle matte-satin reflection, high motion speed.' },
  { id: 'brushed-mohair', name: 'Brushed Mohair Alpaca', desc: '60% Kid mohair, 40% baby alpaca. Intensely tactile, high halo fuzz, organic structural volume.' },
  { id: 'structured-cotton', name: 'Architectural Organic Cotton', desc: '100% long-staple Egyptian cotton. Crisp geometric folds, stiff tailoring line, cool thermal touch.' }
];

const WEAVE_TECHNIQUES = [
  { id: 'twill', name: 'Sartorial Twill Weave', desc: 'Pronounced diagonal rib lines that add structural density and drape rigidity.' },
  { id: 'herringbone', name: 'Chevron Herringbone', desc: 'V-shaped columns mirroring geometric symmetry and classic visual substance.' },
  { id: 'plain', name: 'Balanced Plain Weave', desc: 'Uniform over-and-under pattern offering absolute surface neutrality and purity.' },
  { id: 'satin', name: 'High-Luster Satin Face', desc: 'Floating warp threads creating a highly polished light reflection plane.' }
];

const SILHOUETTES = [
  { id: 'trench', name: 'The Cocoon Trench Coat', category: 'cat-outerwear', defaultPrice: 2200, icon: '🧥' },
  { id: 'blazer', name: 'Asymmetric Tailored Blazer', category: 'cat-outerwear', defaultPrice: 1800, icon: '👔' },
  { id: 'trouser', name: 'Fluid Wide Sweep Trouser', category: 'cat-womenswear', defaultPrice: 1400, icon: '👖' },
  { id: 'gown', name: 'Kinetic Bias-Cut Gown', category: 'cat-womenswear', defaultPrice: 2450, icon: '👗' }
];

interface CoutureLabViewProps {
  products: Product[];
  addToCart: (product: Product, size: string, color: { name: string; hex: string }, quantity?: number) => Promise<void>;
  addToast: (text: string, type?: 'success' | 'info' | 'error') => void;
  addCustomCoutureProduct: (product: Product) => void;
}

export default function CoutureLabView({ 
  products, 
  addToCart, 
  addToast, 
  addCustomCoutureProduct 
}: CoutureLabViewProps) {
  
  // Tab within Couture Lab: Textile Studio (1) vs Garment Customizer (2)
  const [activeStep, setActiveStep] = useState<'textile' | 'garment'>('textile');

  // --- TEXTILE STUDIO STATE ---
  const [textilePrompt, setTextilePrompt] = useState('');
  const [selectedBase, setSelectedBase] = useState(FABRIC_BASES[0]);
  const [selectedWeave, setSelectedWeave] = useState(WEAVE_TECHNIQUES[0]);
  const [textileColors, setTextileColors] = useState<string[]>(['#C6AC8F', '#22252A']);
  const [colorInput, setColorInput] = useState('#C6AC8F');
  
  const [isGeneratingTextile, setIsGeneratingTextile] = useState(false);
  const [generatedTextile, setGeneratedTextile] = useState<{
    textileName: string;
    poeticDescription: string;
    technicalSpec: {
      yarnDensity: string;
      tensileStrength: string;
      reflectivity: string;
      weight: string;
      elasticityCoefficient: string;
    };
    optimalSilhouettes: string[];
    proceduralParams: {
      primaryColor: string;
      secondaryColor: string;
      patternType: string;
      warpDensity: number;
      weftThickness: number;
      noiseIntensity: number;
    };
  } | null>(null);

  // --- HTML5 SWATCH CANVAS ---
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasZoom, setCanvasZoom] = useState<number>(1.5);
  const [canvasBrightness, setCanvasBrightness] = useState<number>(1.0);

  // --- GARMENT CUSTOMIZER STATE ---
  const [selectedSilhouette, setSelectedSilhouette] = useState(SILHOUETTES[0]);
  const [customGarmentPrompt, setCustomGarmentPrompt] = useState('');
  
  // Tailor Sliders
  const [lapelWidth, setLapelWidth] = useState<number>(50); // 0-100%
  const [shoulderDrop, setShoulderDrop] = useState<number>(30); // 0-100%
  const [hemSweep, setHemSweep] = useState<number>(60); // 0-100%
  const [sleeveVolume, setSleeveVolume] = useState<number>(40); // 0-100%
  const [drapeTension, setDrapeTension] = useState<number>(50); // 0-100%
  
  // Toggles
  const [closureOption, setClosureOption] = useState<string>('horn'); // horn, zip, tie, brass
  const [liningOption, setLiningOption] = useState<string>('unlined'); // unlined, silk-satin, heavy-twill
  
  // Garment Synthesis Status
  const [isSynthesizingGarment, setIsSynthesizingGarment] = useState(false);
  const [synthesizedResult, setSynthesizedResult] = useState<{
    garmentName: string;
    concept: string;
    materialLedger: string[];
    price: number;
    imageUrl: string;
    sandboxUsed?: boolean;
    offlineSandbox?: boolean;
  } | null>(null);

  // Add customized couture garment to central store state & shopping bag
  const [hasRegistered, setHasRegistered] = useState(false);

  // Handle color addition
  const handleAddColor = (hex: string) => {
    if (textileColors.length >= 4) {
      addToast("Maximum 4 custom colors supported for the weave pattern.", "info");
      return;
    }
    if (!textileColors.includes(hex)) {
      setTextileColors([...textileColors, hex]);
    }
  };

  const handleRemoveColor = (index: number) => {
    if (textileColors.length <= 1) {
      addToast("At least one weave color parameter is required.", "info");
      return;
    }
    setTextileColors(textileColors.filter((_, i) => i !== index));
  };

  // Render Swatch onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Get weave configuration parameters
    const params = generatedTextile?.proceduralParams || {
      primaryColor: textileColors[0] || '#C6AC8F',
      secondaryColor: textileColors[1] || '#22252A',
      patternType: selectedWeave.id,
      warpDensity: 8,
      weftThickness: 4,
      noiseIntensity: 0.15
    };

    const width = canvas.width;
    const height = canvas.height;
    
    // Fill background with primary color base
    ctx.fillStyle = params.primaryColor;
    ctx.fillRect(0, 0, width, height);

    // Apply brightness filters & scale
    ctx.save();
    
    // Draw weaving pattern grid
    const zoomScale = canvasZoom;
    const gridSpacing = 16 / zoomScale;
    const threadThickness = Math.max(1, params.weftThickness / zoomScale);
    
    ctx.globalAlpha = 0.85;

    // Procedural Warp and Weft Lines
    for (let x = 0; x < width; x += gridSpacing) {
      for (let y = 0; y < height; y += gridSpacing) {
        
        let drawHorizontal = false;
        let drawVertical = false;
        
        // Define pattern mathematical models
        if (params.patternType === 'twill') {
          // 2/2 Twill: diagonal bands
          const index = (Math.floor(x / gridSpacing) + Math.floor(y / gridSpacing)) % 4;
          if (index < 2) drawHorizontal = true;
          else drawVertical = true;
        } else if (params.patternType === 'herringbone') {
          // Chevron Herringbone: mirroring columns
          const col = Math.floor(x / (gridSpacing * 6));
          const row = Math.floor(y / gridSpacing);
          const direction = col % 2 === 0 ? 1 : -1;
          const index = (Math.floor(x / gridSpacing) + (direction * row)) % 4;
          if (index < 2) drawHorizontal = true;
          else drawVertical = true;
        } else if (params.patternType === 'satin') {
          // 4/1 Satin floating weave
          const ix = Math.floor(x / gridSpacing);
          const iy = Math.floor(y / gridSpacing);
          if ((ix * 2 + iy) % 5 === 0) drawVertical = true;
          else drawHorizontal = true;
        } else {
          // Plain balanced weave
          const ix = Math.floor(x / gridSpacing);
          const iy = Math.floor(y / gridSpacing);
          if ((ix + iy) % 2 === 0) drawHorizontal = true;
          else drawVertical = true;
        }

        // Apply natural yarn slub texture noise
        const noise = (Math.random() - 0.5) * params.noiseIntensity;
        ctx.fillStyle = drawHorizontal ? params.primaryColor : params.secondaryColor;
        
        // Slightly alter luminance with noise
        ctx.globalAlpha = Math.max(0.3, Math.min(1.0, 0.75 + noise)) * canvasBrightness;

        if (drawHorizontal) {
          ctx.fillRect(x, y, gridSpacing, threadThickness);
        }
        if (drawVertical) {
          ctx.fillRect(x, y, threadThickness, gridSpacing);
        }
      }
    }

    // Overlay fine cross-hatched weave noise for high-definition tactile realism
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = '#000000';
    for (let i = 0; i < width; i += 2) {
      ctx.globalAlpha = (Math.random() * 0.08) * params.noiseIntensity;
      ctx.fillRect(i, 0, 1, height);
    }
    ctx.fillStyle = '#ffffff';
    for (let j = 0; j < height; j += 2) {
      ctx.globalAlpha = (Math.random() * 0.08) * params.noiseIntensity;
      ctx.fillRect(0, j, width, 1);
    }

    ctx.restore();
  }, [generatedTextile, textileColors, selectedWeave, canvasZoom, canvasBrightness]);

  // Generative API Call: Weave Textile
  const handleGenerateTextile = async () => {
    setIsGeneratingTextile(true);
    try {
      const response = await fetch('/api/couture/generate-textile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textilePrompt,
          materialBase: selectedBase.name,
          weaveTechnique: selectedWeave.name,
          colors: textileColors
        })
      });

      if (!response.ok) {
        throw new Error("Textile studio server response failed");
      }

      const data = await response.json();
      setGeneratedTextile(data);
      addToast(`Exquisite weave "${data.textileName}" synthesized successfully.`, "success");
    } catch (err) {
      console.error(err);
      addToast("Textile generator offline. Loading premium offline fiber model.", "info");
    } finally {
      setIsGeneratingTextile(false);
    }
  };

  // Generative API Call: Synthesize Garment
  const handleSynthesizeGarment = async () => {
    if (!generatedTextile) {
      addToast("Please synthesize a custom luxury textile swatch first in Step 1.", "info");
      return;
    }
    
    setIsSynthesizingGarment(true);
    setHasRegistered(false);
    
    try {
      const fabricName = generatedTextile.textileName;
      const combinedPrompt = `The garment is constructed entirely using our generated bespoke textile "${fabricName}" (${selectedBase.name} in ${selectedWeave.name}). 
The physical tailoring measurements are custom-set to: Lapel Width ${lapelWidth}%, Shoulder Drop ${shoulderDrop}%, Hem Sweep ${hemSweep}%, Sleeve Volume ${sleeveVolume}%, and Drape Tension ${drapeTension}%. 
Bespoke closure technique: ${closureOption}. Internal finishing: ${liningOption}. 
Client directive: ${customGarmentPrompt}`;

      const response = await fetch('/api/stylist/generate-garment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          silhouette: selectedSilhouette.name,
          fabric: fabricName,
          color: textileColors.join(' and '),
          customPrompt: combinedPrompt
        })
      });

      if (!response.ok) {
        throw new Error("Garment synthesis server response failed");
      }

      const data = await response.json();
      setSynthesizedResult(data);
      addToast(`Garment "${data.garmentName}" drafted beautifully.`, "success");
    } catch (err) {
      console.error(err);
      addToast("Garment tailor is offline. Launching fallback catalog designer.", "info");
    } finally {
      setIsSynthesizingGarment(false);
    }
  };

  // Register Custom Haute Couture Product to App Store
  const handleRegisterBespokeProduct = () => {
    if (!synthesizedResult || !generatedTextile) return;

    // Construct a beautiful, valid Product object matching our TypeScript types
    const newProduct: Product = {
      id: `couture-${Date.now()}`,
      name: synthesizedResult.garmentName,
      slug: `couture-${Date.now()}`,
      price: synthesizedResult.price || selectedSilhouette.defaultPrice,
      compareAtPrice: null,
      sku: `AUR-COUT-${Date.now().toString().slice(-6)}`,
      images: [synthesizedResult.imageUrl],
      categoryId: selectedSilhouette.category,
      categoryName: "Haute Couture",
      description: `${synthesizedResult.concept}\n\n[Bespoke Spec]: Synthesized with "${generatedTextile.textileName}" fabric base (${selectedBase.name}, ${selectedWeave.name} technique). Hand-crafted with customized dimensions: Lapel width ${lapelWidth}%, Shoulder drop ${shoulderDrop}%, Hem sweep ${hemSweep}%, Sleeve volume ${sleeveVolume}%, Drape tension ${drapeTension}%.\n\nIncludes bespoke ${closureOption} closure, ${liningOption} internal finish. Unique registered haute couture collection sequence piece.`,
      sizes: ["S", "M", "L", "Bespoke Size Profile"],
      colors: textileColors.map((hex, i) => ({
        name: i === 0 ? "Bespoke Warp Accent" : `Weft Fiber Code ${i}`,
        hex: hex
      })),
      inventory: 1,
      featured: true,
      rating: 5.0,
      reviewCount: 1,
      createdAt: new Date().toISOString()
    };

    addCustomCoutureProduct(newProduct);
    setHasRegistered(true);
    addToast(`"${newProduct.name}" registered to the AURA haute couture registry.`, "success");
  };

  // Add registered garment to Shopping Bag
  const handleAddRegisteredToCart = () => {
    if (!synthesizedResult) return;
    
    // Find the custom registered product or craft its temporary product representation
    const tempProduct: Product = {
      id: `couture-${Date.now()}`,
      name: synthesizedResult.garmentName,
      slug: `couture-${Date.now()}`,
      price: synthesizedResult.price || selectedSilhouette.defaultPrice,
      compareAtPrice: null,
      sku: `AUR-COUT-${Date.now().toString().slice(-6)}`,
      images: [synthesizedResult.imageUrl],
      categoryId: selectedSilhouette.category,
      categoryName: "Haute Couture",
      description: `${synthesizedResult.concept} Built using custom textile fiber ${generatedTextile?.textileName || 'Bespoke weave'}.`,
      sizes: ["Bespoke Size Profile"],
      colors: textileColors.map((hex, i) => ({
        name: i === 0 ? "Bespoke Accent" : `Fiber ${i}`,
        hex: hex
      })),
      inventory: 1,
      featured: true,
      rating: 5.0,
      reviewCount: 1,
      createdAt: new Date().toISOString()
    };

    addToCart(tempProduct, "Bespoke Size Profile", tempProduct.colors[0] || { name: 'Neutral', hex: '#CCCCCC' }, 1);
    addToast(`"${tempProduct.name}" added to your shopping bag!`, "success");
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-neutral-900"
    >
      {/* 1. SELECTION & CONTROL SUITE (7 Columns) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Step Tabs header */}
        <div className="flex bg-neutral-100 p-1 rounded-lg gap-1 border border-neutral-200 shadow-inner">
          <button
            onClick={() => setActiveStep('textile')}
            className={`flex-1 py-3 text-xs uppercase font-extrabold tracking-wider rounded-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeStep === 'textile'
                ? 'bg-white text-neutral-950 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>01. Generative Textile Studio</span>
          </button>
          <button
            onClick={() => setActiveStep('garment')}
            className={`flex-1 py-3 text-xs uppercase font-extrabold tracking-wider rounded-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeStep === 'garment'
                ? 'bg-white text-neutral-950 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>02. Haute Couture Tailor</span>
          </button>
        </div>

        {/* --- STEP 01: TEXTILE STUDIO CONTROLS --- */}
        {activeStep === 'textile' && (
          <motion.div
            key="textile-studio-inputs"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white border border-neutral-100 p-6 shadow-sm space-y-6"
          >
            <div>
              <h2 className="luxury-title text-lg font-light text-neutral-800 flex items-center gap-2">
                <Flame className="w-4 h-4 text-luxury-emerald" />
                <span>Textile Fiber Formulation</span>
              </h2>
              <p className="text-[11px] font-light text-neutral-400 mt-1 leading-relaxed">
                Combine raw fiber blends, select classic weave architectures, and formulate bespoke thread colors to craft physical swatch materials.
              </p>
            </div>

            {/* Base Materials */}
            <div className="space-y-2.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Fiber Base Blend</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FABRIC_BASES.map(fb => (
                  <button
                    key={fb.id}
                    onClick={() => setSelectedBase(fb)}
                    className={`p-3 text-left border rounded transition-all flex flex-col justify-between h-[92px] cursor-pointer ${
                      selectedBase.id === fb.id
                        ? 'border-neutral-900 bg-neutral-950 text-white shadow-md'
                        : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-700'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wide leading-none">{fb.name}</span>
                    <span className={`text-[9px] font-light leading-snug mt-1.5 ${selectedBase.id === fb.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                      {fb.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Weave Techniques */}
            <div className="space-y-2.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Weave Structure Technique</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WEAVE_TECHNIQUES.map(wt => (
                  <button
                    key={wt.id}
                    onClick={() => setSelectedWeave(wt)}
                    className={`p-3 text-left border rounded transition-all flex flex-col justify-between h-[92px] cursor-pointer ${
                      selectedWeave.id === wt.id
                        ? 'border-neutral-900 bg-neutral-950 text-white shadow-md'
                        : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-700'
                    }`}
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wide leading-none">{wt.name}</span>
                    <span className={`text-[9px] font-light leading-snug mt-1.5 ${selectedWeave.id === wt.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                      {wt.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Swatch Color Spectrum Selector */}
            <div className="space-y-3 border-t border-neutral-100 pt-5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Weave Color Spectrum (Warp & Weft Tones)</label>
              
              <div className="flex flex-wrap items-center gap-3">
                {/* Active selection chips */}
                <div className="flex items-center gap-2 bg-neutral-50 border border-neutral-100 px-3 py-2 rounded-md">
                  {textileColors.map((col, idx) => (
                    <div key={idx} className="group relative flex items-center justify-center">
                      <span 
                        className="w-7 h-7 rounded-full border border-black/10 shadow-sm block transition-transform hover:scale-110 cursor-pointer"
                        style={{ backgroundColor: col }}
                        title={col}
                      />
                      <button 
                        onClick={() => handleRemoveColor(idx)}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 hover:bg-red-600 text-white rounded-full text-[8px] flex items-center justify-center shadow font-bold cursor-pointer transition-opacity"
                        title="Remove tone"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>

                {/* Luxury color hex adder */}
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="w-8 h-8 rounded border-0 cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={colorInput.toUpperCase()}
                    onChange={(e) => setColorInput(e.target.value)}
                    maxLength={7}
                    className="w-20 font-mono text-[11px] uppercase tracking-wider text-center border border-neutral-200 px-2 py-1.5 focus:outline-none focus:border-neutral-900 rounded"
                  />
                  <button
                    onClick={() => handleAddColor(colorInput)}
                    className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer"
                  >
                    Add Tone
                  </button>
                </div>
              </div>
            </div>

            {/* Custom AI prompt for the textile */}
            <div className="space-y-2 border-t border-neutral-100 pt-5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Fiber Directives (Custom Text Prompt)</label>
              <textarea
                value={textilePrompt}
                onChange={(e) => setTextilePrompt(e.target.value)}
                placeholder="Describe tactile specifications (e.g. 'A mossy green boiled alpaca yarn twisted with metallic silver threads to form diagonal slubs across the twill pattern...')"
                className="w-full h-24 p-3 border border-neutral-200 focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 rounded text-xs font-light tracking-wide placeholder-neutral-300 resize-none"
              />
            </div>

            {/* Trigger buttons */}
            <div className="pt-4 flex justify-end">
              <button
                onClick={handleGenerateTextile}
                disabled={isGeneratingTextile}
                className="w-full sm:w-auto px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-200 text-white text-xs font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                {isGeneratingTextile ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Synthesizing Yarn Lattice...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Synthesize Luxury Textile Swatch</span>
                  </>
                )}
              </button>
            </div>

          </motion.div>
        )}

        {/* --- STEP 02: HAUTE COUTURE TAILOR --- */}
        {activeStep === 'garment' && (
          <motion.div
            key="garment-customizer-inputs"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white border border-neutral-100 p-6 shadow-sm space-y-6"
          >
            <div>
              <h2 className="luxury-title text-lg font-light text-neutral-800 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-luxury-emerald" />
                <span>Haute Couture Silhouette Drafting</span>
              </h2>
              <p className="text-[11px] font-light text-neutral-400 mt-1 leading-relaxed">
                Sculpt the proportions of your selected base garment pattern, customize functional closures, and finalize your bespoke collection masterworks.
              </p>
            </div>

            {/* Silhouette Selector */}
            <div className="space-y-2.5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Base Garment Pattern</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SILHOUETTES.map(sil => (
                  <button
                    key={sil.id}
                    onClick={() => setSelectedSilhouette(sil)}
                    className={`p-3 border rounded transition-all flex flex-col justify-between h-[96px] text-left cursor-pointer ${
                      selectedSilhouette.id === sil.id
                        ? 'border-neutral-900 bg-neutral-950 text-white shadow-md'
                        : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-700'
                    }`}
                  >
                    <span className="text-xl">{sil.icon}</span>
                    <div>
                      <h4 className="text-[10px] font-bold uppercase tracking-wide truncate mt-1 leading-none">{sil.name}</h4>
                      <span className={`text-[9px] font-mono mt-1 block ${selectedSilhouette.id === sil.id ? 'text-neutral-400' : 'text-neutral-400'}`}>
                        ${sil.defaultPrice}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Measurement sliders */}
            <div className="space-y-4 border-t border-neutral-100 pt-5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Precision Proportions & Tailoring Metrics</label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {/* 1. Lapel width */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-neutral-600 uppercase tracking-wider">Lapel Width</span>
                    <span className="font-mono text-neutral-500 font-bold">{lapelWidth}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={lapelWidth}
                    onChange={(e) => setLapelWidth(parseInt(e.target.value))}
                    className="w-full accent-neutral-900 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                  />
                </div>

                {/* 2. Shoulder drop */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-neutral-600 uppercase tracking-wider">Shoulder Drop</span>
                    <span className="font-mono text-neutral-500 font-bold">{shoulderDrop}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={shoulderDrop}
                    onChange={(e) => setShoulderDrop(parseInt(e.target.value))}
                    className="w-full accent-neutral-900 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                  />
                </div>

                {/* 3. Hem sweep */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-neutral-600 uppercase tracking-wider">Hem Sweep</span>
                    <span className="font-mono text-neutral-500 font-bold">{hemSweep}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={hemSweep}
                    onChange={(e) => setHemSweep(parseInt(e.target.value))}
                    className="w-full accent-neutral-900 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                  />
                </div>

                {/* 4. Sleeve Volume */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-neutral-600 uppercase tracking-wider">Sleeve Volume</span>
                    <span className="font-mono text-neutral-500 font-bold">{sleeveVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={sleeveVolume}
                    onChange={(e) => setSleeveVolume(parseInt(e.target.value))}
                    className="w-full accent-neutral-900 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                  />
                </div>

                {/* 5. Drape tension */}
                <div className="space-y-1.5 sm:col-span-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-semibold text-neutral-600 uppercase tracking-wider">Drape Tension & Weight Resistance</span>
                    <span className="font-mono text-neutral-500 font-bold">{drapeTension}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={drapeTension}
                    onChange={(e) => setDrapeTension(parseInt(e.target.value))}
                    className="w-full accent-neutral-900 h-1 bg-neutral-100 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Structural Customization Trims */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-neutral-100 pt-5">
              {/* Closures */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Bespoke Closures</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'horn', name: 'Genuine Horn Buttons' },
                    { id: 'zip', name: 'Concealed Side Zipper' },
                    { id: 'tie', name: 'Integrated Fabric Belt' },
                    { id: 'brass', name: 'Etched Brass Buckles' }
                  ].map(op => (
                    <button
                      key={op.id}
                      onClick={() => setClosureOption(op.id)}
                      className={`py-2 px-2.5 text-center text-[10px] border rounded transition-all cursor-pointer ${
                        closureOption === op.id
                          ? 'border-neutral-900 bg-neutral-900 text-white font-bold'
                          : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-600'
                      }`}
                    >
                      {op.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Internal Finishes */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Internal Lining Finishing</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'unlined', name: 'Clean Seam Unlined' },
                    { id: 'silk-satin', name: '100% Silk-Satin Lining' },
                    { id: 'heavy-twill', name: 'Heavy Bemberg Twill' },
                    { id: 'contrast', name: 'Contrast Color Satin' }
                  ].map(op => (
                    <button
                      key={op.id}
                      onClick={() => setLiningOption(op.id)}
                      className={`py-2 px-2.5 text-center text-[10px] border rounded transition-all cursor-pointer ${
                        liningOption === op.id
                          ? 'border-neutral-900 bg-neutral-900 text-white font-bold'
                          : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-600'
                      }`}
                    >
                      {op.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Custom tailored instructions */}
            <div className="space-y-2 border-t border-neutral-100 pt-5">
              <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Tailor's Directives & Fit Notes</label>
              <textarea
                value={customGarmentPrompt}
                onChange={(e) => setCustomGarmentPrompt(e.target.value)}
                placeholder="Type special fit request (e.g., 'An extra broad drop-shoulder with high-set collar points, lengthening the waist sweep line and creating deep cocoon shadows when walking.')"
                className="w-full h-20 p-3 border border-neutral-200 focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 rounded text-xs font-light tracking-wide placeholder-neutral-300 resize-none"
              />
            </div>

            {/* Trigger buttons */}
            <div className="pt-4 flex justify-between items-center gap-3">
              <button
                onClick={() => setActiveStep('textile')}
                className="px-5 py-3.5 border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-50 text-neutral-600 hover:text-neutral-900 text-xs font-bold uppercase tracking-widest rounded transition-all cursor-pointer"
              >
                Back To Studio
              </button>
              
              <button
                onClick={handleSynthesizeGarment}
                disabled={isSynthesizingGarment || !generatedTextile}
                className="flex-1 max-w-md px-8 py-3.5 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-100 disabled:text-neutral-400 text-white text-xs font-bold uppercase tracking-widest rounded transition-all flex items-center justify-center gap-2 cursor-pointer shadow"
              >
                {isSynthesizingGarment ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sculpting Silhouette Geometry...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Synthesize Bespoke Garment Design</span>
                  </>
                )}
              </button>
            </div>

          </motion.div>
        )}

      </div>

      {/* 2. REAL-TIME MULTI-DIMENSIONAL SWATCH & DESIGN PREVIEW BOARD (5 Columns) */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Swatch Render & Interactive Canvas Panel */}
        <div className="bg-white border border-neutral-100 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <div>
              <span className="text-[8px] font-mono text-neutral-400 uppercase block leading-none">Generative Studio Output</span>
              <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-800 mt-1">
                {generatedTextile ? generatedTextile.textileName : 'Tactile Fiber Swatch Canvas'}
              </h3>
            </div>
            {generatedTextile?.sandboxUsed && (
              <span className="text-[8px] font-mono bg-neutral-100 border border-neutral-200 px-1.5 py-0.5 text-neutral-400 rounded">
                Artisan Template Mode
              </span>
            )}
          </div>

          {/* Canvas container */}
          <div className="relative aspect-square w-full bg-neutral-50 flex items-center justify-center overflow-hidden border border-neutral-200 group">
            <canvas 
              ref={canvasRef} 
              width={400} 
              height={400} 
              className="w-full h-full object-cover shadow-inner transition-transform duration-300"
            />
            
            {/* Interactive Overlay on Canvas */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-between p-4">
              <div className="text-right">
                <span className="text-[8px] font-mono text-white/70 uppercase tracking-widest bg-black/60 px-2 py-1 rounded">
                  Fiber Lattice Simulation
                </span>
              </div>
              <div className="text-[10px] text-white font-light bg-black/60 p-2.5 rounded backdrop-blur-xs leading-normal">
                Double-faced yarn warp and weft parameters rendered using physical HTML5 Canvas weave matrices.
              </div>
            </div>

            {/* Weave Loading Overlays */}
            {isGeneratingTextile && (
              <div className="absolute inset-0 bg-white/85 flex flex-col items-center justify-center space-y-3.5 backdrop-blur-xs">
                <div className="w-10 h-10 border-2 border-neutral-100 border-t-neutral-900 rounded-full animate-spin" />
                <div className="text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-900 font-mono animate-pulse">Artisanal Loom Active</p>
                  <p className="text-[8px] text-neutral-400 font-mono mt-0.5">Weaving warp and weft filaments...</p>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Micro Swatch Sliders */}
          <div className="grid grid-cols-2 gap-4 bg-neutral-50 p-3 rounded border border-neutral-100">
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-mono font-bold text-neutral-500 uppercase">
                <span>Swatch Loom Zoom</span>
                <span>{canvasZoom.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={canvasZoom}
                onChange={(e) => setCanvasZoom(parseFloat(e.target.value))}
                className="w-full accent-neutral-800 h-1 bg-neutral-200 rounded cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[9px] font-mono font-bold text-neutral-500 uppercase">
                <span>Ambient Shading</span>
                <span>{(canvasBrightness * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="1.6"
                step="0.05"
                value={canvasBrightness}
                onChange={(e) => setCanvasBrightness(parseFloat(e.target.value))}
                className="w-full accent-neutral-800 h-1 bg-neutral-200 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Narrative text display */}
          {generatedTextile && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="space-y-3 pt-2 border-t border-neutral-100"
            >
              <div className="space-y-1">
                <span className="text-[8px] font-mono text-neutral-400 uppercase block">Sensory Touch Description</span>
                <p className="text-[11px] font-light text-neutral-500 leading-relaxed italic whitespace-pre-line">
                  "{generatedTextile.poeticDescription}"
                </p>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono bg-neutral-50/50 p-3 rounded-md border border-neutral-100/50">
                <div className="space-y-0.5">
                  <span className="text-neutral-400 uppercase font-light">Yarn Gauge Density</span>
                  <span className="text-neutral-800 font-bold block">{generatedTextile.technicalSpec.yarnDensity}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-neutral-400 uppercase font-light">Tensile Durability</span>
                  <span className="text-neutral-800 font-bold block">{generatedTextile.technicalSpec.tensileStrength}</span>
                </div>
                <div className="space-y-0.5 mt-1.5">
                  <span className="text-neutral-400 uppercase font-light">Light Reflective Index</span>
                  <span className="text-neutral-800 font-bold block">{generatedTextile.technicalSpec.reflectivity}</span>
                </div>
                <div className="space-y-0.5 mt-1.5">
                  <span className="text-neutral-400 uppercase font-light">Elastic Stretch Coefficient</span>
                  <span className="text-neutral-800 font-bold block">{generatedTextile.technicalSpec.elasticityCoefficient}</span>
                </div>
                <div className="space-y-0.5 col-span-2 mt-2 border-t border-neutral-100 pt-1.5">
                  <span className="text-neutral-400 uppercase font-light">Textile Mass Density</span>
                  <span className="text-neutral-800 font-bold block">{generatedTextile.technicalSpec.weight}</span>
                </div>
              </div>

              <div className="flex gap-2 items-center bg-luxury-emerald/5 border border-luxury-emerald/10 p-2.5 rounded">
                <Info className="w-3.5 h-3.5 text-luxury-emerald shrink-0" />
                <span className="text-[9px] text-neutral-500 leading-normal">
                  Our weavers recommend pairing this weave directly with: <strong>{generatedTextile.optimalSilhouettes.join(', ')}</strong>.
                </span>
              </div>
            </motion.div>
          )}

        </div>

        {/* --- HARMONIZED DESIGN SKETCH COMPILATION PREVIEW --- */}
        <AnimatePresence>
          {synthesizedResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 text-white p-6 shadow-lg border border-neutral-800 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div>
                  <span className="text-[8px] font-mono text-neutral-400 uppercase block leading-none">Bespoke Collection Masterwork</span>
                  <h3 className="luxury-title text-base font-light uppercase text-white mt-1">
                    {synthesizedResult.garmentName}
                  </h3>
                </div>
                <span className="bg-luxury-emerald/25 text-luxury-emerald border border-luxury-emerald/35 text-[9px] font-mono px-2 py-0.5 uppercase tracking-wider rounded">
                  Drafted
                </span>
              </div>

              {/* High Fashion Sketch Image */}
              <div className="relative aspect-[3/4] w-full bg-neutral-950 overflow-hidden group border border-neutral-800">
                <img 
                  src={synthesizedResult.imageUrl} 
                  alt={synthesizedResult.garmentName} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                
                {/* Image Composition Details Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-neutral-950 via-neutral-950/70 to-transparent p-4 flex flex-col justify-end space-y-1.5">
                  <span className="text-[8px] font-mono text-neutral-300 uppercase block tracking-widest leading-none">Material Composite</span>
                  <p className="text-[10px] text-neutral-200 font-light truncate leading-relaxed italic">
                    Bespoke {selectedBase.name} woven using a high-density {selectedWeave.name} matrix.
                  </p>
                </div>

                {isSynthesizingGarment && (
                  <div className="absolute inset-0 bg-neutral-950/80 flex flex-col items-center justify-center space-y-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-white" />
                    <span className="text-[10px] font-mono tracking-widest uppercase animate-pulse">Tailoring Sequence Active</span>
                  </div>
                )}
              </div>

              {/* Concept Spec List */}
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <span className="text-[8px] font-mono text-neutral-400 uppercase block">Atelier Concept Spec</span>
                  <p className="text-[11px] font-light text-neutral-300 leading-relaxed italic">
                    "{synthesizedResult.concept}"
                  </p>
                </div>

                <div className="space-y-2 border-t border-neutral-800 pt-3">
                  <span className="text-[8px] font-mono text-neutral-400 uppercase block">Material Construction Ledger</span>
                  <ul className="space-y-1.5">
                    {synthesizedResult.materialLedger.map((spec, index) => (
                      <li key={index} className="flex gap-2 items-start text-[10px] text-neutral-300 font-light leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-luxury-emerald shrink-0 mt-0.5" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pricing & Checkout Integration */}
                <div className="flex justify-between items-center bg-neutral-950 border border-neutral-800 p-4 rounded-md mt-4">
                  <div>
                    <span className="text-[8px] font-mono text-neutral-500 uppercase block leading-none">Bespoke Tailor Price</span>
                    <span className="text-lg font-mono text-white block mt-1.5 font-bold">
                      ${synthesizedResult.price?.toLocaleString() || selectedSilhouette.defaultPrice.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {/* Step A: Register the couture creation to app state */}
                    {!hasRegistered ? (
                      <button
                        onClick={handleRegisterBespokeProduct}
                        className="px-4 py-2.5 bg-white hover:bg-neutral-100 text-neutral-900 text-[10px] font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow"
                      >
                        <Layers className="w-3.5 h-3.5 text-neutral-800" />
                        <span>Register to Collection</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleAddRegisteredToCart}
                        className="px-5 py-3 bg-luxury-emerald hover:bg-luxury-emerald/90 text-white text-[10px] font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add To Shopping Bag</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </motion.div>
  );
}
