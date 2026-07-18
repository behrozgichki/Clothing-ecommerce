import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Sliders, Play, Square, RefreshCw, Eye, Camera, 
  Volume2, VolumeX, Music, Compass, Send, ShieldAlert,
  ChevronRight, ArrowRight, Layers, Printer, Download, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';

// Luxury Runway Venues
const VENUES = [
  { 
    id: 'paris-glass', 
    name: 'Parisian Glass Atrium', 
    city: 'Paris, France',
    atmosphere: 'Soft rain visualizer, crystal reflections, ambient silver spotlight beams.',
    colors: { bgGradStart: '#111318', bgGradEnd: '#1e2330', floor: '#2a3142', spotlight: 'rgba(230, 240, 255, 0.18)' },
    accent: '#cbd5e1',
    bgmStyle: 'Neo-Classical Ambient Piano (98 BPM)'
  },
  { 
    id: 'milan-brutalist', 
    name: 'Milano Brutalist Vault', 
    city: 'Milan, Italy',
    atmosphere: 'Structured shadow planes, stark white light shafts, geometric architectural volumes.',
    colors: { bgGradStart: '#0b0c0e', bgGradEnd: '#1a1c1e', floor: '#121315', spotlight: 'rgba(255, 255, 255, 0.22)' },
    accent: '#9ca3af',
    bgmStyle: 'Slow-Pulse Industrial Techno (110 BPM)'
  },
  { 
    id: 'biella-courtyard', 
    name: 'Biella Loom Courtyard', 
    city: 'Biella, Italy',
    atmosphere: 'Water mill whispers, historic red brick textures, warm golden hour twilight.',
    colors: { bgGradStart: '#1a120b', bgGradEnd: '#2d1e12', floor: '#3a2b1f', spotlight: 'rgba(253, 224, 71, 0.16)' },
    accent: '#fcd34d',
    bgmStyle: 'Acoustic Loom Metronome & Cello (85 BPM)'
  },
  { 
    id: 'tokyo-neon', 
    name: 'Tokyo Neon Terminal', 
    city: 'Tokyo, Japan',
    atmosphere: 'Rain-slicked asphalt, hyper-violet lasers, rhythmic flash triggers.',
    colors: { bgGradStart: '#0d0514', bgGradEnd: '#1b0a26', floor: '#10051a', spotlight: 'rgba(236, 72, 153, 0.22)' },
    accent: '#ec4899',
    bgmStyle: 'Synthwave Glitch & Pulse (120 BPM)'
  }
];

// Luxury Models Casting
const MODELS = [
  { id: 'm-sora', name: 'Sora', height: '181cm', posture: 'Precision Stride', desc: 'Avant-garde structure specialist with deliberate, sharp turns.' },
  { id: 'm-elena', name: 'Elena', height: '179cm', posture: 'Fluid Glide', desc: 'High motion kinetic specialist, maximizing fabric float and sweep.' },
  { id: 'm-mathis', name: 'Mathis', height: '186cm', posture: 'Structured Cadence', desc: 'Sartorial presence focused on lapel shadows and garment weight.' },
  { id: 'm-aiden', name: 'Aiden', height: '185cm', posture: 'Minimalist Stride', desc: 'Quiet luxury poise, bringing calm authority to heavy textiles.' }
];

interface ChoreographerResponse {
  trackName: string;
  rhythmBpm: number;
  showScript: string;
  choreographyCues: string[];
  auraScore: number;
  frouFrouMeter: number;
}

interface RunwayViewProps {
  products: Product[];
  canvasItems?: any[]; // To draw current look-board if active
  addToast: (text: string, type?: 'success' | 'info' | 'error') => void;
}

export default function RunwayView({ products, canvasItems = [], addToast }: RunwayViewProps) {
  // Runway Simulation State
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState(VENUES[0]);
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [selectedGarment, setSelectedGarment] = useState<Product | null>(null);
  
  // Custom Sliders
  const [strideSpeed, setStrideSpeed] = useState(1.0); // 0.5x to 2.0x
  const [fogDensity, setFogDensity] = useState(30); // 0 to 100
  const [cameraAngle, setCameraAngle] = useState<'panoramic' | 'medium' | 'close-up'>('medium');
  const [spotlightAngle, setSpotlightAngle] = useState(0); // -45deg to +45deg
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [photographerFlashes, setPhotographerFlashes] = useState(true);

  // AI Choreographer State
  const [isChoreographing, setIsChoreographing] = useState(false);
  const [choreography, setChoreography] = useState<ChoreographerResponse | null>(null);
  const [customCuePrompt, setCustomCuePrompt] = useState('');

  // Canvas Refs & Loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const cycleTimeRef = useRef<number>(0);
  const flashBulbsRef = useRef<{ x: number; y: number; opacity: number; size: number }[]>([]);
  const lastFlashTimeRef = useRef<number>(0);
  const [isFlashActive, setIsFlashActive] = useState(false); // Screen white flash overlay

  // Filter products that can be cast (custom couture or regular luxury catalog)
  const castableProducts = products.filter(p => p.categoryId === 'cat-outerwear' || p.categoryName === 'Haute Couture' || p.featured);

  // Initialize with the first available garment if none selected
  useEffect(() => {
    if (!selectedGarment && castableProducts.length > 0) {
      setSelectedGarment(castableProducts[0]);
    }
  }, [castableProducts, selectedGarment]);

  // Request AI choreography
  const triggerAIChoreography = async () => {
    if (!selectedGarment) {
      addToast("Please select a garment or custom design to choreograph.", "info");
      return;
    }
    
    setIsChoreographing(true);
    try {
      const response = await fetch('/api/stylist/generate-runway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venueId: selectedVenue.id,
          venueName: selectedVenue.name,
          venueCity: selectedVenue.city,
          modelName: selectedModel.name,
          modelPosture: selectedModel.posture,
          garmentName: selectedGarment.name,
          garmentSpecs: selectedGarment.description || selectedGarment.categoryName,
          garmentColors: selectedGarment.colors?.map(c => c.name).join(', ') || 'Monochrome',
          strideSpeed: strideSpeed,
          customPrompt: customCuePrompt
        })
      });

      if (!response.ok) {
        throw new Error("AI Choreographer endpoint unconfigured or failed.");
      }

      const data: ChoreographerResponse = await response.json();
      setChoreography(data);
      addToast(`AI Choreography secured for ${selectedModel.name}'s stride!`, 'success');
    } catch (err) {
      console.warn("AI Choreographer API error, loading elite fallback...", err);
      // Premium handcrafted fallback
      const bpmMap: Record<string, number> = { 'paris-glass': 98, 'milan-brutalist': 110, 'biella-courtyard': 85, 'tokyo-neon': 120 };
      const chosenBpm = bpmMap[selectedVenue.id] || 95;
      
      const mockResult: ChoreographerResponse = {
        trackName: `AURA Catwalk Sequence - Movement in ${selectedGarment.colors?.[0]?.name || 'Mono'}`,
        rhythmBpm: chosenBpm,
        showScript: `The audience falls silent as ${selectedModel.name} steps onto the runway of the ${selectedVenue.name} in ${selectedVenue.city}. Walking with a pristine ${selectedModel.posture} at a controlled ${strideSpeed}x tempo, the heavy texture of the ${selectedGarment.name} commands absolute presence. Under the ${selectedVenue.id === 'tokyo-neon' ? 'strobing violet lasers' : 'soft architectural spotlights'}, each fold of the material shifts elegantly, casting long dramatic shadows. A perfect study in high-fashion gravity.`,
        choreographyCues: [
          `0.0s: House lights drop. Spotlight locks at runway threshold.`,
          `3.2s: Model ${selectedModel.name} initiates stride at ${chosenBpm} BPM.`,
          `7.5s: Lens capture pivot at frontstage. Dramatic highlight on fabric warp.`,
          `12.0s: Turn and egress. Subtle silhouette glow.`
        ],
        auraScore: Math.floor(Math.random() * 5) + 95,
        frouFrouMeter: Math.floor(Math.random() * 20) + 80
      };
      
      setChoreography(mockResult);
      addToast("Sandbox choreography active (Offline mode).", "info");
    } finally {
      setIsChoreographing(false);
    }
  };

  // Trigger choreography automatically if garment changes
  useEffect(() => {
    if (selectedGarment) {
      triggerAIChoreography();
    }
  }, [selectedGarment, selectedVenue, selectedModel]);

  // Handle Play / Stop
  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    } else {
      setIsPlaying(true);
      cycleTimeRef.current = 0;
      addToast(`Runway show initiated: ${selectedModel.name} casting ${selectedGarment?.name || 'Couture Design'}`, 'success');
    }
  };

  // Canvas Anim Loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas
    canvas.width = canvas.parentElement?.clientWidth || 600;
    canvas.height = 540;

    const width = canvas.width;
    const height = canvas.height;

    const render = () => {
      // Clear screen
      ctx.fillStyle = selectedVenue.colors.bgGradStart;
      ctx.fillRect(0, 0, width, height);

      // 1. Draw elegant background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, selectedVenue.colors.bgGradStart);
      bgGrad.addColorStop(1, selectedVenue.colors.bgGradEnd);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Render perspectival floor lines (3D Runway Illusion)
      const centerX = width / 2;
      const horizonY = height * 0.35; // Vanishing point
      
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;

      // Diagonal perspective grid lines
      const gridCount = 14;
      for (let i = 0; i <= gridCount; i++) {
        const xOffset = ((i - gridCount / 2) / (gridCount / 2)) * (width * 0.9);
        ctx.beginPath();
        ctx.moveTo(centerX, horizonY);
        ctx.lineTo(centerX + xOffset, height);
        ctx.stroke();
      }

      // Horizontal grid lines approaching the observer
      const lineCount = 12;
      for (let i = 0; i < lineCount; i++) {
        // Logarithmic spacing to look 3D
        const progress = Math.pow(i / lineCount, 2);
        const y = horizonY + (height - horizonY) * progress;
        const opacity = progress * 0.15;
        ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw runway edge lanes (glowing runway strip)
      ctx.strokeStyle = selectedVenue.accent + '33'; // 20% opacity
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(centerX - 35, horizonY);
      ctx.lineTo(centerX - 150, height);
      ctx.moveTo(centerX + 35, horizonY);
      ctx.lineTo(centerX + 150, height);
      ctx.stroke();

      // Atmospheric Fog
      if (fogDensity > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${fogDensity * 0.002})`;
        const fogGrad = ctx.createLinearGradient(0, height * 0.6, 0, height);
        fogGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        fogGrad.addColorStop(1, `rgba(${selectedVenue.id === 'tokyo-neon' ? '180, 50, 240' : '255, 255, 255'}, ${fogDensity * 0.0035})`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, height * 0.6, width, height * 0.4);
      }

      // 3. Volumetric Spotlight Beams
      const renderSpotlight = (startX: number, endX: number, angleOffset: number) => {
        ctx.fillStyle = selectedVenue.colors.spotlight;
        ctx.beginPath();
        ctx.moveTo(startX, 0);
        // Spotlight cone spreads down
        ctx.lineTo(endX - 90 + angleOffset, height);
        ctx.lineTo(endX + 90 + angleOffset, height);
        ctx.closePath();
        ctx.fill();
      };

      // Calculate sweeping angle based on animation time
      const timeVal = isPlaying ? cycleTimeRef.current : 0;
      const sweepAngle = Math.sin(timeVal * 0.02) * 45 + (spotlightAngle * 2);

      renderSpotlight(width * 0.2, centerX + sweepAngle * 1.5, sweepAngle);
      renderSpotlight(width * 0.8, centerX - sweepAngle * 1.5, -sweepAngle);

      // 4. Update and Draw Photographer Flashes
      const now = Date.now();
      if (isPlaying && photographerFlashes && now - lastFlashTimeRef.current > Math.random() * 1500 + 800) {
        // Trigger a camera flash!
        const flashCount = Math.floor(Math.random() * 3) + 1;
        for (let f = 0; f < flashCount; f++) {
          flashBulbsRef.current.push({
            x: Math.random() < 0.5 ? Math.random() * (width * 0.15) : width - Math.random() * (width * 0.15),
            y: horizonY + Math.random() * (height - horizonY) * 0.6,
            opacity: 1.0,
            size: Math.random() * 15 + 10
          });
        }
        
        // Randomly trigger full screen blinding flash (10% chance per flash moment)
        if (Math.random() < 0.2) {
          setIsFlashActive(true);
          setTimeout(() => setIsFlashActive(false), 80);
        }
        
        lastFlashTimeRef.current = now;
      }

      // Draw active flashes
      flashBulbsRef.current.forEach((bulb, idx) => {
        const flashGrad = ctx.createRadialGradient(bulb.x, bulb.y, 0, bulb.x, bulb.y, bulb.size);
        flashGrad.addColorStop(0, 'rgba(255, 255, 255, ' + bulb.opacity + ')');
        flashGrad.addColorStop(0.3, 'rgba(255, 255, 255, ' + bulb.opacity * 0.6 + ')');
        flashGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(bulb.x, bulb.y, bulb.size, 0, Math.PI * 2);
        ctx.fill();

        // Cross flares
        ctx.strokeStyle = 'rgba(255,255,255,' + bulb.opacity * 0.4 + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bulb.x - bulb.size * 2, bulb.y);
        ctx.lineTo(bulb.x + bulb.size * 2, bulb.y);
        ctx.moveTo(bulb.x, bulb.y - bulb.size * 2);
        ctx.lineTo(bulb.x, bulb.y + bulb.size * 2);
        ctx.stroke();

        // Fade out
        bulb.opacity -= 0.08;
      });

      // Filter out faded flashes
      flashBulbsRef.current = flashBulbsRef.current.filter(b => b.opacity > 0);

      // 5. Draw model (Walking & Posing Loop)
      if (selectedGarment) {
        // Calculate model walk position
        // A full cycle is walking from vanishing point to front, pausing to pose, then walking back
        const totalDuration = 600; // frames, roughly 10s
        const frame = isPlaying ? (cycleTimeRef.current % totalDuration) : 300; // Static pose at 50% if stopped
        
        let positionZ = 0; // 0.0 at vanishing point, 1.0 at front
        let opacity = 1.0;
        let isPosing = false;
        let isWalkingAway = false;

        if (frame < 250) {
          // Phase A: Walking forward (0% to 41.6% duration)
          positionZ = frame / 250;
          opacity = Math.min(1.0, positionZ * 2.5);
        } else if (frame < 380) {
          // Phase B: Frontstage Posing & Pivoting (41.6% to 63.3% duration)
          positionZ = 1.0;
          isPosing = true;
        } else {
          // Phase C: Turning around and walking back (63.3% to 100% duration)
          const walkBackFrame = frame - 380;
          positionZ = 1.0 - (walkBackFrame / 220);
          opacity = Math.max(0.0, positionZ);
          isWalkingAway = true;
        }

        // Apply Stride Speed scale modifier
        if (isPlaying) {
          cycleTimeRef.current += strideSpeed;
        }

        // Model position coordinates
        const modelY = horizonY + (height - horizonY) * Math.pow(positionZ, 1.4);
        
        // Base sizes
        const modelBaseHeight = 190;
        const modelHeight = modelBaseHeight * Math.pow(positionZ, 1.2);
        const modelWidth = modelHeight * 0.28;

        // Apply Camera Angle Adjustments
        let renderY = modelY;
        let renderHeight = modelHeight;
        let renderWidth = modelWidth;

        if (cameraAngle === 'close-up') {
          // Zoom into the top torso of the model
          renderHeight = modelHeight * 1.8;
          renderWidth = modelWidth * 1.8;
          renderY = modelY + renderHeight * 0.35;
        } else if (cameraAngle === 'panoramic') {
          // Zoom out for widescreen runway look
          renderHeight = modelHeight * 0.75;
          renderWidth = modelWidth * 0.75;
        }

        // Catwalk sway calculations (using sin based on walk cycle)
        const walkFreq = cycleTimeRef.current * 0.085 * strideSpeed;
        const swayX = isPosing ? 0 : Math.sin(walkFreq) * 6 * positionZ;
        const bounceY = isPosing ? 0 : Math.abs(Math.cos(walkFreq)) * 4 * positionZ;
        const tiltAngle = isPosing ? Math.sin(cycleTimeRef.current * 0.03) * 0.02 : Math.sin(walkFreq) * 0.025;

        // Push model drawing matrix
        ctx.save();
        ctx.translate(centerX + swayX, renderY - bounceY);
        ctx.rotate(tiltAngle);
        ctx.globalAlpha = opacity;

        // Draw model structural outline (The elegant editorial fashion mannequin)
        const primaryColor = selectedGarment.colors?.[0]?.hex || '#d4d4d4';
        
        // 5a. Silhouette shadow projection
        ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.35 * positionZ) + ')';
        ctx.beginPath();
        ctx.ellipse(0, 0, renderWidth * 0.6, renderHeight * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();

        // 5b. Elegant Line Art Figure Drawing (Wireframe + Glass Body)
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isPosing ? selectedVenue.accent : 'rgba(255, 255, 255, 0.45)';
        ctx.fillStyle = 'rgba(15, 17, 23, 0.75)';

        // Draw elegant fashion head / face abstract line
        ctx.beginPath();
        // Head
        ctx.arc(0, -renderHeight * 0.94, renderHeight * 0.045, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Draw Neck
        ctx.beginPath();
        ctx.moveTo(-renderWidth * 0.08, -renderHeight * 0.89);
        ctx.lineTo(-renderWidth * 0.08, -renderHeight * 0.85);
        ctx.lineTo(renderWidth * 0.08, -renderHeight * 0.85);
        ctx.lineTo(renderWidth * 0.08, -renderHeight * 0.89);
        ctx.stroke();

        // Draw Elegant Hanger shoulders
        ctx.beginPath();
        ctx.moveTo(-renderWidth * 0.45, -renderHeight * 0.84);
        ctx.lineTo(renderWidth * 0.45, -renderHeight * 0.84);
        ctx.lineTo(renderWidth * 0.35, -renderHeight * 0.65);
        ctx.lineTo(-renderWidth * 0.35, -renderHeight * 0.65);
        ctx.closePath();
        
        // Fill the body with garment's primary accent color overlay
        ctx.fillStyle = primaryColor + 'cc'; // 80% opacity
        ctx.fill();
        ctx.stroke();

        // Draw structured asymmetric luxury sleeves/arms (moving)
        const armSwing = isPosing ? Math.sin(cycleTimeRef.current * 0.02) * 0.1 : Math.sin(walkFreq) * 0.35;
        
        // Left arm
        ctx.beginPath();
        ctx.moveTo(-renderWidth * 0.45, -renderHeight * 0.84);
        ctx.lineTo(-renderWidth * 0.58 + armSwing * renderWidth, -renderHeight * 0.55);
        ctx.lineTo(-renderWidth * 0.52 + armSwing * renderWidth, -renderHeight * 0.45);
        ctx.stroke();

        // Right arm
        ctx.beginPath();
        ctx.moveTo(renderWidth * 0.45, -renderHeight * 0.84);
        ctx.lineTo(renderWidth * 0.58 - armSwing * renderWidth, -renderHeight * 0.55);
        ctx.lineTo(renderWidth * 0.52 - armSwing * renderWidth, -renderHeight * 0.45);
        ctx.stroke();

        // Draw flowing garment length (Maxi dress / Trench drape)
        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.moveTo(-renderWidth * 0.35, -renderHeight * 0.65);
        ctx.lineTo(renderWidth * 0.35, -renderHeight * 0.65);
        
        // Flaring bottom hem reacts to walk speed
        const dragSway = isPosing ? Math.cos(cycleTimeRef.current * 0.04) * 8 : Math.sin(walkFreq - 0.5) * 16 * positionZ;
        ctx.lineTo(renderWidth * 0.58 + dragSway, -renderHeight * 0.12);
        ctx.lineTo(-renderWidth * 0.58 + dragSway, -renderHeight * 0.12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Under garment highlights (threads / loom weave details)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        // Asymmetrical slash lines representing tailoring
        ctx.moveTo(-renderWidth * 0.25, -renderHeight * 0.65);
        ctx.lineTo(renderWidth * 0.38 + dragSway * 0.3, -renderHeight * 0.22);
        ctx.moveTo(renderWidth * 0.22, -renderHeight * 0.55);
        ctx.lineTo(-renderWidth * 0.32 + dragSway * 0.5, -renderHeight * 0.12);
        ctx.stroke();

        // Show a little garment tag or text label in holographic letters above frontstage posing model
        if (isPosing && positionZ > 0.95) {
          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = selectedVenue.accent;
          ctx.fillText(`AUR-MODEL CASTING: ${selectedModel.name}`, -renderWidth * 0.8, -renderHeight * 1.05);
          ctx.font = '8px monospace';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`GARMENT: ${selectedGarment.name.toUpperCase()}`, -renderWidth * 0.8, -renderHeight * 1.01);
        }

        ctx.restore();
      }

      // Draw active play telemetry overlay
      if (isPlaying) {
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillText(`[KINETIC SEQUENCE: LIVE]`, 20, 30);
        ctx.fillText(`WALK CADENCE: ${strideSpeed.toFixed(2)}x STRIDE`, 20, 45);
        ctx.fillText(`BGM STYLE: ${selectedVenue.bgmStyle}`, 20, 60);
        ctx.fillText(`VENUE FOCUS: ${selectedVenue.name.toUpperCase()}`, 20, 75);
      } else {
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.fillText(`[KINETIC SEQUENCE: IDLE - CLICK PLAY TO UNLEASH]`, 20, 30);
      }

      // Repeat loop
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [selectedVenue, selectedModel, selectedGarment, isPlaying, strideSpeed, fogDensity, cameraAngle, spotlightAngle, photographerFlashes]);

  return (
    <div id="kinetic-runway-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      
      {/* LEFT COLUMN: CONTROL & SETTINGS (5 COLS) */}
      <div id="runway-control-panel" className="lg:col-span-5 flex flex-col gap-6">
        
        {/* Intro */}
        <div className="bg-white/40 border border-neutral-100 p-5 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1 bg-neutral-900 text-white rounded text-xs font-bold tracking-widest uppercase">Phase 12</span>
            <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-800 flex items-center gap-1.5">
              Kinetic Runway Showroom
              <Sparkles className="w-4.5 h-4.5 text-luxury-emerald animate-pulse" />
            </h2>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Project your customized couture garments and look-board curations onto elite models inside simulated physical light chambers. Realize the dynamic weight and stride gravity of thread-level tailored fabric in real-time.
          </p>
        </div>

        {/* 1. Venue & Model Selection */}
        <div className="bg-white border border-neutral-100 p-5 rounded-lg flex flex-col gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 block mb-2">
              1. Casting Venue / Atmosphere
            </label>
            <div className="grid grid-cols-2 gap-2">
              {VENUES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVenue(v)}
                  className={`p-3 text-left border rounded transition-all duration-200 cursor-pointer ${
                    selectedVenue.id === v.id 
                      ? 'border-neutral-900 bg-neutral-50 shadow-sm' 
                      : 'border-neutral-100 hover:border-neutral-300'
                  }`}
                >
                  <p className="text-xs font-bold text-neutral-800">{v.name}</p>
                  <p className="text-[9px] text-neutral-400 font-light mt-0.5">{v.city}</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-neutral-400 font-light mt-2 italic leading-relaxed">
              * {selectedVenue.atmosphere}
            </p>
          </div>

          <hr className="border-neutral-100" />

          <div>
            <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 block mb-2">
              2. Cast Elite Model
            </label>
            <div className="grid grid-cols-2 gap-2">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModel(m)}
                  className={`p-3 text-left border rounded transition-all duration-200 cursor-pointer ${
                    selectedModel.id === m.id 
                      ? 'border-neutral-900 bg-neutral-50 shadow-sm' 
                      : 'border-neutral-100 hover:border-neutral-300'
                  }`}
                >
                  <p className="text-xs font-bold text-neutral-800">{m.name}</p>
                  <p className="text-[9px] text-neutral-400 mt-0.5">{m.posture} ({m.height})</p>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-neutral-400 font-light mt-2 leading-relaxed">
              {selectedModel.desc}
            </p>
          </div>
        </div>

        {/* 2. Apparel Casting Selector */}
        <div className="bg-white border border-neutral-100 p-5 rounded-lg flex flex-col gap-3">
          <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
            3. Choose Garment / Look to Cast
          </label>
          
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
            {castableProducts.length === 0 ? (
              <p className="text-xs text-neutral-400 p-3 bg-neutral-50 rounded italic text-center">
                No bespoke haute couture designs drafted yet. Try designing a custom garment in Couture Lab first!
              </p>
            ) : (
              castableProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setSelectedGarment(p)}
                  className={`flex items-center gap-3 p-2.5 text-left border rounded transition-all duration-200 cursor-pointer ${
                    selectedGarment?.id === p.id 
                      ? 'border-neutral-900 bg-neutral-50 shadow-sm' 
                      : 'border-neutral-100 hover:border-neutral-300'
                  }`}
                >
                  <img 
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=100&h=100&q=80'} 
                    alt={p.name}
                    className="w-10 h-12 object-cover bg-neutral-100 rounded"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-neutral-800 truncate">{p.name}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[9px] px-1 bg-neutral-100 text-neutral-600 rounded">
                        {p.categoryName || 'Couture'}
                      </span>
                      {p.id.startsWith('couture-') && (
                        <span className="text-[9px] px-1 bg-luxury-emerald/10 text-luxury-emerald rounded flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> Bespoke
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-neutral-800">${p.price}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* 3. Physical Walk & Camera Sliders */}
        <div className="bg-white border border-neutral-100 p-5 rounded-lg flex flex-col gap-4">
          <label className="text-[10px] uppercase tracking-widest font-bold text-neutral-400">
            4. Live Physics & Camera Suite
          </label>

          {/* Stride Cadence */}
          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Catwalk Stride Velocity</span>
              <span className="font-mono text-neutral-500 text-[11px]">{strideSpeed.toFixed(1)}x</span>
            </div>
            <input 
              type="range" 
              min="0.5" 
              max="2.0" 
              step="0.1" 
              value={strideSpeed}
              onChange={(e) => setStrideSpeed(parseFloat(e.target.value))}
              className="w-full accent-neutral-800 h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Volumetric Spotlights */}
          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Spotlight Angle Sweep</span>
              <span className="font-mono text-neutral-500 text-[11px]">{spotlightAngle}°</span>
            </div>
            <input 
              type="range" 
              min="-35" 
              max="35" 
              step="1" 
              value={spotlightAngle}
              onChange={(e) => setSpotlightAngle(parseInt(e.target.value))}
              className="w-full accent-neutral-800 h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Fog Density */}
          <div>
            <div className="flex justify-between text-xs font-medium text-neutral-700 mb-1.5">
              <span>Atmospheric Fog Volume</span>
              <span className="font-mono text-neutral-500 text-[11px]">{fogDensity}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              step="5" 
              value={fogDensity}
              onChange={(e) => setFogDensity(parseInt(e.target.value))}
              className="w-full accent-neutral-800 h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <hr className="border-neutral-100" />

          {/* Camera Lenses Selection */}
          <div>
            <span className="text-xs font-medium text-neutral-700 block mb-2">Camera Focal Length</span>
            <div className="grid grid-cols-3 gap-2">
              {(['panoramic', 'medium', 'close-up'] as const).map((angle) => (
                <button
                  key={angle}
                  onClick={() => setCameraAngle(angle)}
                  className={`py-1.5 px-2 rounded text-[10px] font-bold uppercase tracking-widest border transition-all duration-150 cursor-pointer text-center ${
                    cameraAngle === angle 
                      ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm' 
                      : 'border-neutral-100 text-neutral-500 hover:border-neutral-300'
                  }`}
                >
                  {angle}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Flashes & Sound Simulation */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPhotographerFlashes(!photographerFlashes)}
                className={`w-7.5 h-4.5 rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${photographerFlashes ? 'bg-luxury-emerald' : 'bg-neutral-200'}`}
              >
                <div className={`w-3.5 h-3.5 bg-white rounded-full transition-transform duration-200 ${photographerFlashes ? 'translate-x-3' : 'translate-x-0'}`} />
              </button>
              <span className="text-xs text-neutral-600 font-light">Flash Photography</span>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="text-neutral-500 hover:text-neutral-800 p-1"
                title={soundEnabled ? "Mute BGM" : "Enable simulated sound waves"}
              >
                {soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
              </button>
              <span className="text-xs text-neutral-600 font-light">{soundEnabled ? "BGM Playing" : "Muted"}</span>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: KINETIC STAGE & AI TELEPROMPTER (7 COLS) */}
      <div id="runway-stage-panel" className="lg:col-span-7 flex flex-col gap-6">
        
        {/* RUNWAY STAGE VIEWPORT CONTAINER */}
        <div className="relative border border-neutral-200 rounded-lg overflow-hidden bg-neutral-950 shadow-2xl">
          
          {/* Canvas Viewport */}
          <canvas 
            ref={canvasRef} 
            className="w-full block"
          />

          {/* Quick White Camera Flash Overlay */}
          <AnimatePresence>
            {isFlashActive && (
              <motion.div 
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.1, ease: 'easeOut' }}
                className="absolute inset-0 bg-white z-20 pointer-events-none"
              />
            )}
          </AnimatePresence>

          {/* Simulated ambient soundtrack player overlay (visual only) */}
          {soundEnabled && isPlaying && (
            <div className="absolute top-4 right-4 bg-neutral-900/80 backdrop-blur border border-white/10 px-3 py-1.5 rounded-full flex items-center gap-2 text-white z-10 animate-pulse">
              <Music className="w-3.5 h-3.5 text-luxury-emerald animate-spin" />
              <span className="text-[10px] font-mono tracking-widest uppercase">{choreography?.trackName || selectedVenue.bgmStyle}</span>
            </div>
          )}

          {/* Big Center Play Overlay when Stopped */}
          <AnimatePresence>
            {!isPlaying && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10 pointer-events-auto"
              >
                <button
                  onClick={handlePlayToggle}
                  className="w-16 h-16 bg-white hover:scale-105 active:scale-95 text-neutral-950 rounded-full flex items-center justify-center cursor-pointer shadow-2xl transition-all duration-200 group"
                >
                  <Play className="w-7 h-7 fill-neutral-950 stroke-neutral-950 translate-x-0.5 group-hover:scale-110 transition-transform" />
                </button>
                <p className="text-white text-xs uppercase tracking-widest font-bold mt-4">
                  Initiate Kinetic Cast
                </p>
                <p className="text-neutral-400 text-[10px] mt-1 font-light">
                  {selectedModel.name} &bull; {selectedGarment?.name || 'Couture Design'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top Stage Metadata HUD */}
          <div className="absolute top-4 left-4 flex gap-1.5 z-10">
            <span className="bg-black/50 backdrop-blur border border-white/10 text-white text-[9px] font-mono py-1 px-2.5 rounded-full uppercase">
              CAMERA: {cameraAngle}
            </span>
            <span className="bg-black/50 backdrop-blur border border-white/10 text-white text-[9px] font-mono py-1 px-2.5 rounded-full uppercase">
              STRIDE: {strideSpeed.toFixed(1)}x
            </span>
          </div>

          {/* Playback Controls (Bottom Overlay) */}
          <div className="absolute bottom-4 inset-x-4 flex justify-between items-center z-10">
            {isPlaying ? (
              <button
                onClick={handlePlayToggle}
                className="bg-neutral-900/95 hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-widest py-2 px-4 rounded-full border border-white/10 flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Square className="w-3.5 h-3.5 fill-rose-500 stroke-rose-500" />
                Mute Show
              </button>
            ) : (
              <button
                onClick={handlePlayToggle}
                className="bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-bold uppercase tracking-widest py-2.5 px-5 rounded-full flex items-center gap-1.5 cursor-pointer shadow-lg transition-transform"
              >
                <Play className="w-3.5 h-3.5 fill-neutral-950 stroke-neutral-950" />
                Launch Catwalk
              </button>
            )}

            <div className="flex gap-1">
              <button
                onClick={() => {
                  setIsFlashActive(true);
                  setTimeout(() => setIsFlashActive(false), 80);
                  addToast("Runway snap captured! Added to digital portfolio.", "success");
                }}
                className="p-2 bg-neutral-900/80 backdrop-blur border border-white/10 text-white hover:text-luxury-emerald rounded-full transition-colors cursor-pointer"
                title="Capture Runway Snapshot"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* AI CHOREOGRAPHER COMMENTARY HUD & METRICS */}
        <div className="bg-white border border-neutral-100 p-6 rounded-lg flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-neutral-800" />
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-neutral-800">
                  AI Runway Choreographer
                </h3>
                <p className="text-[10px] text-neutral-400 font-light mt-0.5">
                  Bespoke theatrical script and commentator reviews
                </p>
              </div>
            </div>
            
            <button
              onClick={triggerAIChoreography}
              disabled={isChoreographing}
              className="text-xs bg-neutral-950 hover:bg-neutral-850 disabled:bg-neutral-100 text-white disabled:text-neutral-400 font-bold uppercase tracking-widest py-1.5 px-3 rounded flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
            >
              <RefreshCw className={`w-3 h-3 ${isChoreographing ? 'animate-spin' : ''}`} />
              Re-Choreograph
            </button>
          </div>

          {/* Cue Directive Prompt Input */}
          <div className="flex gap-2 bg-neutral-50 p-1.5 rounded-lg border border-neutral-100">
            <input 
              type="text"
              placeholder="Inject special directive (e.g. 'high dramatic tension', 'cyberpunk mist', 'staccato steps')"
              value={customCuePrompt}
              onChange={(e) => setCustomCuePrompt(e.target.value)}
              className="flex-1 bg-transparent border-0 outline-none px-2 py-1 text-xs text-neutral-700 placeholder:text-neutral-400 font-light"
              onKeyDown={(e) => {
                if (e.key === 'Enter') triggerAIChoreography();
              }}
            />
            <button 
              onClick={triggerAIChoreography}
              disabled={isChoreographing}
              className="p-1.5 bg-neutral-900 text-white rounded hover:bg-neutral-800 cursor-pointer"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>

          {/* AI Response Area */}
          <div className="relative min-h-36 bg-neutral-50 rounded-lg p-5 border border-neutral-100/50">
            <AnimatePresence mode="wait">
              {isChoreographing ? (
                <motion.div 
                  key="choreographer-loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
                >
                  <RefreshCw className="w-8 h-8 text-neutral-400 animate-spin mb-3" />
                  <p className="text-xs font-bold text-neutral-600 uppercase tracking-wider">Formulating Show Choreography...</p>
                  <p className="text-[10px] text-neutral-400 font-light mt-1 max-w-sm">
                    Gemini 3.5 is analyzing physical fabric drapes and mapping catwalk sequence timing arrays.
                  </p>
                </motion.div>
              ) : choreography ? (
                <motion.div
                  key="choreographer-content"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-4"
                >
                  {/* Script commentary */}
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-extrabold text-neutral-400 block mb-1">
                      Live Catwalk Show Commentary
                    </span>
                    <p className="text-xs text-neutral-600 leading-relaxed italic font-serif">
                      "{choreography.showScript}"
                    </p>
                  </div>

                  {/* Choreographer cues / timetable */}
                  <div>
                    <span className="text-[9px] uppercase tracking-widest font-extrabold text-neutral-400 block mb-1.5">
                      Theatrical Choreography Cues
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {choreography.choreographyCues?.map((cue, i) => (
                        <div key={i} className="flex gap-2 items-start bg-white p-2 rounded border border-neutral-100">
                          <span className="w-1.5 h-1.5 bg-luxury-emerald rounded-full mt-1.5 shrink-0" />
                          <span className="text-[10px] font-mono text-neutral-600 leading-relaxed">{cue}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Luxury Indicators Grid */}
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-neutral-200/50">
                    <div className="bg-white p-3 rounded border border-neutral-100 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-neutral-400 font-light uppercase tracking-wider">Aura Aesthetic Balance</p>
                        <p className="text-xs font-mono font-bold text-neutral-800 mt-0.5">Absolute Harmony</p>
                      </div>
                      <div className="flex items-center gap-1 text-luxury-emerald font-mono font-extrabold text-sm">
                        <Star className="w-3.5 h-3.5 fill-luxury-emerald stroke-luxury-emerald" />
                        {choreography.auraScore}%
                      </div>
                    </div>

                    <div className="bg-white p-3 rounded border border-neutral-100 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-neutral-400 font-light uppercase tracking-wider">Theatrical Drama Index</p>
                        <p className="text-xs font-mono font-bold text-neutral-800 mt-0.5">High Avant-Garde</p>
                      </div>
                      <div className="font-mono font-extrabold text-sm text-neutral-800">
                        {choreography.frouFrouMeter} / 100
                      </div>
                    </div>
                  </div>

                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-6">
                  <Compass className="w-8 h-8 text-neutral-300 mb-2" />
                  <p className="text-xs font-bold text-neutral-500 uppercase tracking-widest">No Choreography Rendered</p>
                  <p className="text-[10px] text-neutral-400 font-light mt-1">Select a garment above to compile show critiques.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>

    </div>
  );
}
