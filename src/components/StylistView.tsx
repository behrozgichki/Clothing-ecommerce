import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  Sparkles, Info, RefreshCw, ShoppingBag, Heart, Check, 
  ChevronRight, AlertCircle, Eye, Printer, FileText, Download,
  Send, MessageSquare, User, HelpCircle, ArrowRight,
  Trash2, Plus, Layers, Sliders, ChevronUp, ChevronDown, RotateCw, Save,
  Maximize2, Minimize2, Compass
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../types';
import CoutureLabView from './CoutureLabView';
import RunwayView from './RunwayView';

export interface CanvasItem {
  id: string;
  productId: string;
  product: Product;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

// Styling Options for Lookbook
const VIBES = [
  { id: 'quiet-luxury', label: 'Minimalist Quiet Luxury', desc: 'Focus on high-grade textile weights, subtle draping, and zero logos.' },
  { id: 'architectural', label: 'Avant-Garde Architectural', desc: 'Bold asymmetric cuts, crisp angles, and structured geometric volume.' },
  { id: 'editorial', label: 'Structured Editorial', desc: 'Tailored silhouettes, high-contrast lapels, and cinematic layering.' },
  { id: 'relaxed-fluid', label: 'Relaxed Fluid Tailoring', desc: 'Slouchy shoulders, wide trouser sweeps, and soft thermal drapes.' }
];

const PALETTES = [
  { id: 'earthy-neutrals', label: 'Earthy Neutrals', colors: ['#EAE0D5', '#C6AC8F', '#5C677D', '#22252A'], desc: 'Warm oatmeal, sandstone, stone gray, and deep charcoal.' },
  { id: 'monochrome', label: 'Monochrome Slate', colors: ['#FFFFFF', '#E5E5E5', '#4A4A4A', '#000000'], desc: 'Optic white, brushed magnesium, slate, and solid pitch black.' },
  { id: 'jewel', label: 'Curated Jewel Tones', colors: ['#3A506B', '#1C3144', '#415A77', '#E0A96D'], desc: 'Deep sapphire, sage forest, rust, and champagne accents.' },
  { id: 'ivory', label: 'Ivory & Cream', colors: ['#FDFBF7', '#F4EBE1', '#E8D2C4', '#1A1A1A'], desc: 'Alabaster, cashmere cream, blush sand, and espresso anchor.' }
];

const OCCASIONS = [
  { id: 'gallery', label: 'Gallery Opening / Vernissage', desc: 'Sophisticated design presence that signals artistic appreciation.' },
  { id: 'executive', label: 'Metropolitan Boardroom', desc: 'Commanding structure that redefines traditional corporate uniforms.' },
  { id: 'resort', label: 'Leisure Coastal Escape', desc: 'Loose silk weights, breeze-permeable weaves, and sunlit elegance.' },
  { id: 'lodge', label: 'Winter Chalet / Lounging', desc: 'Heavy rib-knit extrafine merino, enveloping cashmere coat shells.' }
];

const FITS = [
  { id: 'relaxed', label: 'Relaxed & Oversized', desc: 'Drop shoulders, floating chest shapes, comfortable modern volume.' },
  { id: 'structured', label: 'Tailored & Sharp', desc: 'Pronounced shoulders, cinched waist parameters, crisp lapel creasing.' },
  { id: 'flowing', label: 'Draped & Kinetic', desc: 'Soft fabric folds that create elegant fluid movement when walking.' }
];

interface CurationResponse {
  curatedOutfitTitle: string;
  stylistNote: string;
  paletteTips: string;
  recommendedProductIds: string[];
  aestheticPercentage: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'stylist';
  text: string;
  recommendedProductIds?: string[];
  createdAt: Date;
}

const CHAT_PRESETS = [
  { text: "Curate a minimalist architectural outfit", label: "Architectural Outfit" },
  { text: "What do you recommend for an art gallery opening?", label: "Gallery Opening" },
  { text: "Suggest comfortable but luxurious loungewear", label: "Luxurious Lounging" }
];

export default function StylistView() {
  const { 
    products, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    addToast,
    selectedStylistTab,
    setSelectedStylistTab,
    addCustomCoutureProduct
  } = useAppStore();

  // Mode Selection: Lookbook Quiz vs Live Styling Chat vs Virtual Canvas vs Couture Customization
  const activeTab = selectedStylistTab;
  const setActiveTab = setSelectedStylistTab;

  // --- Virtual Wardrobe Canvas State ---
  const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([]);
  const [selectedCanvasItemId, setSelectedCanvasItemId] = useState<string | null>(null);
  const [canvasCategoryFilter, setCanvasCategoryFilter] = useState<string>('all');
  const [canvasSearchQuery, setCanvasSearchQuery] = useState<string>('');
  
  // Critique API State
  const [isCritiquing, setIsCritiquing] = useState(false);
  const [critiqueResult, setCritiqueResult] = useState<{
    title: string;
    critique: string;
    auraRating: number;
    accessoriesAdvice: string;
  } | null>(null);
  const [critiqueErrorMsg, setCritiqueErrorMsg] = useState<string | null>(null);

  // --- Drag and Drop Logic ---
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; itemX: number; itemY: number } | null>(null);

  const handleItemMouseDown = (e: React.MouseEvent, item: CanvasItem) => {
    e.preventDefault();
    setSelectedCanvasItemId(item.id);
    setDraggingItemId(item.id);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      itemX: item.x,
      itemY: item.y
    });
  };

  const handleItemTouchStart = (e: React.TouchEvent, item: CanvasItem) => {
    setSelectedCanvasItemId(item.id);
    const touch = e.touches[0];
    if (touch) {
      setDraggingItemId(item.id);
      setDragStart({
        x: touch.clientX,
        y: touch.clientY,
        itemX: item.x,
        itemY: item.y
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingItemId || !dragStart || !canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
      const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;

      const newX = Math.max(5, Math.min(95, dragStart.itemX + deltaX));
      const newY = Math.max(5, Math.min(95, dragStart.itemY + deltaY));

      setCanvasItems(prev => prev.map(item => item.id === draggingItemId ? { ...item, x: newX, y: newY } : item));
    };

    const handleMouseUp = () => {
      setDraggingItemId(null);
      setDragStart(null);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!draggingItemId || !dragStart || !canvasRef.current) return;
      const touch = e.touches[0];
      if (!touch) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const deltaX = ((touch.clientX - dragStart.x) / rect.width) * 100;
      const deltaY = ((touch.clientY - dragStart.y) / rect.height) * 100;

      const newX = Math.max(5, Math.min(95, dragStart.itemX + deltaX));
      const newY = Math.max(5, Math.min(95, dragStart.itemY + deltaY));

      setCanvasItems(prev => prev.map(item => item.id === draggingItemId ? { ...item, x: newX, y: newY } : item));
    };

    const handleTouchEnd = () => {
      setDraggingItemId(null);
      setDragStart(null);
    };

    if (draggingItemId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [draggingItemId, dragStart]);

  const handleAddToCanvas = (product: Product) => {
    const existingCount = canvasItems.filter(item => item.productId === product.id).length;
    if (existingCount >= 3) {
      addToast("Maximum 3 instances of a single garment allowed on canvas.", "info");
      return;
    }

    const maxZ = canvasItems.reduce((max, item) => Math.max(max, item.zIndex), 0);
    const staggerOffset = (canvasItems.length * 15) % 80;
    
    const newItem: CanvasItem = {
      id: `canvas-item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      productId: product.id,
      product,
      x: 25 + (staggerOffset % 40),
      y: 20 + (Math.floor(staggerOffset / 40) * 15),
      scale: 1.0,
      rotation: 0,
      zIndex: maxZ + 1
    };

    setCanvasItems(prev => [...prev, newItem]);
    setSelectedCanvasItemId(newItem.id);
    addToast(`${product.name} added to board.`, "success");
  };

  const handleUpdateCanvasItem = (id: string, updates: Partial<CanvasItem>) => {
    setCanvasItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const handleRemoveFromCanvas = (id: string) => {
    setCanvasItems(prev => prev.filter(item => item.id !== id));
    if (selectedCanvasItemId === id) {
      setSelectedCanvasItemId(null);
    }
    addToast("Garment removed from look board.", "info");
  };

  const handleClearCanvas = () => {
    setCanvasItems([]);
    setSelectedCanvasItemId(null);
    setCritiqueResult(null);
    setCritiqueErrorMsg(null);
    addToast("Atelier board cleared.", "info");
  };

  const handleLoadCanvasTemplate = (type: 'layering' | 'evening' | 'lounging') => {
    setCritiqueResult(null);
    setCritiqueErrorMsg(null);
    
    let templateItems: Product[] = [];
    if (type === 'layering') {
      const coat = products.find(p => p.id === 'prod-001' || p.name.toLowerCase().includes('coat'));
      const trouser = products.find(p => p.name.toLowerCase().includes('trouser') || p.name.toLowerCase().includes('pant'));
      const top = products.find(p => p.name.toLowerCase().includes('shirt') || p.name.toLowerCase().includes('sweater'));
      
      if (coat) templateItems.push(coat);
      if (top) templateItems.push(top);
      if (trouser) templateItems.push(trouser);
    } else if (type === 'evening') {
      const dress = products.find(p => p.name.toLowerCase().includes('dress') || p.name.toLowerCase().includes('silk'));
      const clutch = products.find(p => p.name.toLowerCase().includes('clutch') || p.name.toLowerCase().includes('bag') || p.categoryId === 'cat-accessories');
      
      if (dress) templateItems.push(dress);
      if (clutch) templateItems.push(clutch);
    } else {
      const lounge = products.filter(p => p.featured || p.categoryId === 'cat-accessories').slice(0, 2);
      templateItems = [...lounge];
    }

    if (templateItems.length === 0) {
      templateItems = products.slice(0, 2);
    }

    const newCanvasItems: CanvasItem[] = templateItems.map((prod, idx) => ({
      id: `canvas-item-${Date.now()}-${idx}`,
      productId: prod.id,
      product: prod,
      x: 15 + (idx * 25),
      y: 15 + (idx * 5),
      scale: 1.0,
      rotation: idx % 2 === 0 ? -4 : 4,
      zIndex: idx + 1
    }));

    setCanvasItems(newCanvasItems);
    setSelectedCanvasItemId(newCanvasItems[newCanvasItems.length - 1]?.id || null);
    addToast("Inspiration look template loaded.", "success");
  };

  const handleEvaluateComposition = async () => {
    if (canvasItems.length === 0) {
      addToast("Please place at least one garment on the look board first.", "error");
      return;
    }

    setIsCritiquing(true);
    setCritiqueErrorMsg(null);
    setCritiqueResult(null);

    const productsListPayload = canvasItems.map(item => ({
      id: item.product.id,
      name: item.product.name,
      category: item.product.categoryName,
      price: item.product.price,
      colors: item.product.colors.map(c => c.name),
      description: item.product.description.slice(0, 100) + '...'
    }));

    try {
      const res = await fetch('/api/stylist/critique', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: productsListPayload })
      });

      if (!res.ok) {
        throw new Error("Critique service response error");
      }

      const data = await res.json();
      setCritiqueResult(data);
    } catch (err: any) {
      console.warn("Direct critique API execution failed. Initializing sandboxed local critique...", err);
      
      setTimeout(() => {
        let customTitle = "Atelier Capsule Ensemble";
        let critiqueText = "";
        let adviceText = "";
        let score = 94;

        if (canvasItems.some(i => i.product.name.toLowerCase().includes('coat'))) {
          customTitle = "Metropolitan Monolith Suite";
          critiqueText = `This composition features exceptional textile authority. By anchoring the board with our structural cashmere coat, you establish a commanding visual weight. The drape aligns flawlessly with the lower silhouettes, creating an elongated line that speaks of effortless modern luxury. The contrast of fabrics is beautifully considered, generating deep textural rhythm.`;
          adviceText = `Add a structured fine leather clutch or low-profile leather boots to keep the attention strictly focused on the outerwear's clean architectural folds.`;
          score = 97;
        } else if (canvasItems.some(i => i.product.name.toLowerCase().includes('dress'))) {
          customTitle = "Asymmetric Vernissage Gaze";
          critiqueText = `An exquisitely artistic combination. The flowing kinetic drape of the silk garments pairs wonderfully with more structured accessories. It balances softness and structure in true avant-garde fashion. This silhouette interacts dynamically with ambient lighting and moves beautifully as the wearer walks.`;
          adviceText = `Pair this with a minimalist cashmere wrap or drop silver earrings to heighten the editorial elegance of the look.`;
          score = 95;
        } else {
          critiqueText = `A clean, modular uniform representing the very best of minimalist Quiet Luxury. The silhouettes balance each other through scale and proportional geometry, avoiding unnecessary noise. It forms an exceptional, timeless capsule designed to transition seamlessly across metropolitan environments.`;
          adviceText = `Incorporate fine leather flats or a premium wool scarf in neutral sand tones to elevate the subtle depth of the palette.`;
          score = 93;
        }

        setCritiqueResult({
          title: customTitle,
          critique: critiqueText,
          auraRating: score,
          accessoriesAdvice: adviceText
        });
        setCritiqueErrorMsg("Boutique key unconfigured. Engaging local AURA Atelier Sandbox evaluation.");
        addToast("Boutique Sandbox mode: Lookboard critique synthesized.", "info");
      }, 1800);
    } finally {
      setIsCritiquing(false);
    }
  };

  const handleAddCanvasToBag = async () => {
    if (canvasItems.length === 0) return;
    
    for (const item of canvasItems) {
      const defaultSize = item.product.sizes[0] || 'M';
      const defaultColor = item.product.colors[0] || { name: 'Neutral', hex: '#CCCCCC' };
      await addToCart(item.product, defaultSize, defaultColor, 1);
    }
    
    addToast("All garments in your look board composition added to your bag.", "success");
  };

  // Lookbook Quiz Choices State
  const [selectedVibe, setSelectedVibe] = useState(VIBES[0]);
  const [selectedPalette, setSelectedPalette] = useState(PALETTES[0]);
  const [selectedOccasion, setSelectedOccasion] = useState(OCCASIONS[0]);
  const [selectedFit, setSelectedFit] = useState(FITS[0]);

  // Lookbook UI Flow & API States
  const [step, setStep] = useState<'quiz' | 'loading' | 'results'>('quiz');
  const [loadingPhase, setLoadingPhase] = useState('Synthesizing style preferences...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [curation, setCuration] = useState<CurationResponse | null>(null);
  const [addedAllToCart, setAddedAllToCart] = useState(false);

  // Conversational Chat States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'stylist',
      text: `Welcome to the private AURA Atelier. I am your Gemini-powered personal styling director.

Whether you are looking to assemble a modern monochromatic capsule for an exhibition vernissage, find tailored structure with custom draping, or explore cashmere rib-knit coordinates, I am here to analyze our live stock parameters and pair silhouettes that fit your exact frame parameters.

How may I style your wardrobe dossier today?`,
      recommendedProductIds: [],
      createdAt: new Date()
    }
  ]);
  const [userChatInput, setUserChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatErrorMsg, setChatErrorMsg] = useState<string | null>(null);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatLoading, activeTab]);

  // Triggering AI Styling Capsule curation (Phase 8 Lookbook)
  const handleCurateCapsule = async () => {
    setStep('loading');
    setErrorMsg(null);
    setLoadingPhase('Analyzing AURA core textile parameters...');

    // Minimal delay loop for elite luxury UX sensation
    const timers = [
      setTimeout(() => setLoadingPhase('Scanning live boutique stock and category metrics...'), 1200),
      setTimeout(() => setLoadingPhase('Generating personalized lookbook recommendations...'), 2400)
    ];

    try {
      // Build a simplified catalog of available products to pass to Gemini
      const simplifiedCatalog = products.map(p => ({
        id: p.id,
        name: p.name,
        category: p.categoryName || 'General',
        price: p.price,
        colors: p.colors.map(c => c.name),
        sizes: p.sizes,
        description: p.description.slice(0, 150) + '...'
      }));

      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vibe: selectedVibe.label,
          palette: selectedPalette.label,
          occasion: selectedOccasion.label,
          fitPreference: selectedFit.label,
          catalog: simplifiedCatalog
        })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${res.status} feedback error.`);
      }

      const data: CurationResponse = await res.json();
      
      // Ensure we got valid product recommendations
      if (!data.recommendedProductIds || data.recommendedProductIds.length === 0) {
        data.recommendedProductIds = products.slice(0, 3).map(p => p.id);
      }

      setCuration(data);
      setStep('results');
    } catch (err: any) {
      console.warn("Gemini Stylist API direct execution failed:", err);
      
      // Offline fallback lookbook curation
      setTimeout(() => {
        const selectedIds = products
          .filter(p => {
            if (selectedOccasion.id === 'resort' && p.categoryId === 'cat-accessories') return true;
            if (selectedOccasion.id === 'executive' && p.categoryId === 'cat-menswear') return true;
            return p.featured;
          })
          .slice(0, 3)
          .map(p => p.id);

        const fallbackIds = selectedIds.length > 0 ? selectedIds : products.slice(0, 3).map(p => p.id);

        const fallbackCuration: CurationResponse = {
          curatedOutfitTitle: `${selectedVibe.label.replace('Minimalist ', '').replace('Avant-Garde ', '')} Editorial Suite`,
          stylistNote: `Welcome to your customized style dossier. In creating this capsule for your upcoming ${selectedOccasion.label.toLowerCase()}, we wanted to honor your preference for ${selectedFit.label.toLowerCase()} proportions while exploring the tonal warmth of our ${selectedPalette.label} collection.

The structural weight of these garments will balance beautifully. The soft, unlined construction maps directly to clean geometric lines, providing a highly refined architectural envelope. It is a wardrobe designed to feel completely effortless yet look impeccably structured from morning till evening.`,
          paletteTips: `Anchor this capsule with the deeper tones. Layer the lighter cream or sand hues on top of solid charcoal or deep base layers to create a highly curated depth of field. Use soft wool knits paired directly under our heavyweight outerwear to accent the tactile contrast of the textiles.`,
          recommendedProductIds: fallbackIds,
          aestheticPercentage: Math.floor(Math.random() * 8) + 92
        };

        setCuration(fallbackCuration);
        setErrorMsg("Boutique key unconfigured. Initializing AURA Offline Sandbox styling engine.");
        setStep('results');
        addToast("Boutique Offline mode engaged: Local Lookbook curated successfully.", "info");
      }, 3500);

    } finally {
      timers.forEach(t => clearTimeout(t));
    }
  };

  // Conversational Chat Handler
  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = (presetText || userChatInput).trim();
    if (!textToSend) return;

    if (!presetText) {
      setUserChatInput('');
    }

    setChatErrorMsg(null);
    const newUserMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      createdAt: new Date()
    };

    setChatMessages(prev => [...prev, newUserMsg]);
    setIsChatLoading(true);

    try {
      // Build history
      const formattedHistory = chatMessages
        .concat(newUserMsg)
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          content: m.text
        }));

      // Catalog payload
      const simplifiedCatalog = products.map(p => ({
        id: p.id,
        name: p.name,
        category: p.categoryName || 'General',
        price: p.price,
        colors: p.colors.map(c => c.name),
        sizes: p.sizes,
        description: p.description.slice(0, 150) + '...'
      }));

      const res = await fetch('/api/stylist/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: formattedHistory,
          catalog: simplifiedCatalog
        })
      });

      if (!res.ok) {
        throw new Error("Chat service offline");
      }

      const data = await res.json();
      
      setChatMessages(prev => [...prev, {
        id: `msg-stylist-${Date.now()}`,
        sender: 'stylist',
        text: data.response,
        recommendedProductIds: data.recommendedProductIds || [],
        createdAt: new Date()
      }]);

    } catch (error) {
      console.warn("Direct styling chat API failed. Initializing sandboxed rule responder...");
      
      // Sandbox interactive responder
      setTimeout(() => {
        let responseText = "";
        let recommendedIds: string[] = [];
        const lowerInput = textToSend.toLowerCase();

        if (lowerInput.includes('wool') || lowerInput.includes('coat') || lowerInput.includes('winter') || lowerInput.includes('jacket') || lowerInput.includes('outerwear')) {
          const items = products.filter(p => p.categoryId === 'cat-womenswear' || p.name.toLowerCase().includes('coat') || p.name.toLowerCase().includes('jacket'));
          responseText = `A spectacular exploration. For cold weather environments, AURA prioritizes deep tactile integrity. Our heavyweight tailored outerwear coats feature drop-shoulder relaxed parameters, crafted to envelope the body cleanly.

I recommend pairing these heavier weights directly over high-gauge ribbed merino wool knits to create a cinematic, layered depth of field.`;
          recommendedIds = items.slice(0, 2).map(i => i.id);
        } else if (lowerInput.includes('pant') || lowerInput.includes('trouser') || lowerInput.includes('leg') || lowerInput.includes('bottom')) {
          const items = products.filter(p => p.name.toLowerCase().includes('pant') || p.name.toLowerCase().includes('trouser'));
          responseText = `Legwear at AURA is designed around kinetic geometry and a wide sweep line. Our tailored trousers maintain sharp vertical pleats that elongate the leg line, yet float effortlessly as you move.

They balance beautifully with fitted sand or alabaster tops to highlight high-contrast tailoring proportions.`;
          recommendedIds = items.slice(0, 2).map(i => i.id);
        } else if (lowerInput.includes('silk') || lowerInput.includes('dress') || lowerInput.includes('formal') || lowerInput.includes('gallery')) {
          const items = products.filter(p => p.name.toLowerCase().includes('dress') || p.name.toLowerCase().includes('silk') || p.categoryId === 'cat-accessories');
          responseText = `For cultural openings, gallery vernissages, or formal evenings, fluid silk and draped kinetic knits present an artistic sophistication. Our dresses use wrap alignments and subtle asymmetry to flatter the frame under directional lighting.

A minimalist clutch or structured leather shoe anchors this flowing silhouette flawlessly.`;
          recommendedIds = items.slice(0, 2).map(i => i.id);
        } else if (lowerInput.includes('casual') || lowerInput.includes('relax') || lowerInput.includes('lounge') || lowerInput.includes('home')) {
          const items = products.filter(p => p.categoryId === 'cat-accessories' || p.featured);
          responseText = `Casual luxury is the very definition of Loro Piana-inspired ease. AURA recommends soft extrafine merino ribbing and structured organic cotton shirts. This lets you lougne comfortably while maintaining sharp, presentable silhouette definitions.`;
          recommendedIds = items.slice(0, 2).map(i => i.id);
        } else {
          responseText = `An elegant inquiry. At AURA, each piece is designed to be highly modular. By pairing our structured, clean-lined pants with organic knits, you create an effortless Quiet Luxury uniform.

To help narrow down my suggestions, are you assembling a look for cold weather, a formal corporate environment, or an upcoming coast escape?`;
          recommendedIds = products.filter(p => p.featured).slice(0, 2).map(p => p.id);
        }

        setChatMessages(prev => [...prev, {
          id: `msg-stylist-fallback-${Date.now()}`,
          sender: 'stylist',
          text: responseText,
          recommendedProductIds: recommendedIds,
          createdAt: new Date()
        }]);
        setChatErrorMsg("Boutique key unconfigured. Engaging local AURA Atelier Conversational engine.");
      }, 1500);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Add all curated items to cart
  const handleAddAllToCart = async () => {
    if (!curation) return;
    setAddedAllToCart(true);

    const recommendedProducts = products.filter(p => curation.recommendedProductIds.includes(p.id));
    
    for (const prod of recommendedProducts) {
      const defaultSize = prod.sizes[0] || 'M';
      const defaultColor = prod.colors[0] || { name: 'Neutral', hex: '#CCCCCC' };
      await addToCart(prod, defaultSize, defaultColor, 1);
    }

    addToast("All curated capsule silhouettes added to your shopping bag.", "success");
    setTimeout(() => setAddedAllToCart(false), 2000);
  };

  // Printable lookbook docket
  const handlePrintLookbook = () => {
    window.print();
  };

  // Reset to quiz
  const handleReset = () => {
    setStep('quiz');
    setCuration(null);
    setErrorMsg(null);
  };

  return (
    <div id="stylist-view-container" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans selection:bg-neutral-900 selection:text-white">
      
      {/* HEADER SECTION */}
      <div id="stylist-header" className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-luxury-emerald/10 border border-luxury-emerald/20 rounded-full text-luxury-emerald text-[10px] font-semibold uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Atelier AI Styling Suite</span>
        </div>
        <h1 className="luxury-title text-4xl sm:text-5xl font-light tracking-[0.12em] text-neutral-900 uppercase">
          AURA Personal Styling
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-xl mx-auto leading-relaxed">
          Unlock your custom wardrobe sequence. Our server-side generative styling director analyzes live stock parameters to formulate architectural, timeless silhouettes.
        </p>
      </div>

      {/* BESPOKE ATELIER TABS SWITCHER */}
      <div id="stylist-tabs" className="flex flex-wrap justify-center mb-10 border-b border-neutral-100 max-w-3xl mx-auto print:hidden gap-x-2">
        <button
          id="tab-lookbook"
          onClick={() => setActiveTab('lookbook')}
          className={`px-4 pb-4 text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-200 border-b-2 text-center ${
            activeTab === 'lookbook'
              ? 'border-neutral-900 text-neutral-900 font-extrabold'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Capsule Lookbook
        </button>
        <button
          id="tab-chat"
          onClick={() => setActiveTab('chat')}
          className={`px-4 pb-4 text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-200 border-b-2 text-center ${
            activeTab === 'chat'
              ? 'border-neutral-900 text-neutral-900 font-extrabold'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Live Chat Atelier
        </button>
        <button
          id="tab-canvas"
          onClick={() => setActiveTab('canvas')}
          className={`px-4 pb-4 text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-200 border-b-2 text-center ${
            activeTab === 'canvas'
              ? 'border-neutral-900 text-neutral-900 font-extrabold'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          Atelier Look Board
        </button>
        <button
          id="tab-couture"
          onClick={() => setActiveTab('couture')}
          className={`px-4 pb-4 text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-200 border-b-2 text-center flex items-center gap-1.5 ${
            activeTab === 'couture'
              ? 'border-neutral-900 text-neutral-900 font-extrabold'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <span>Couture Customizer</span>
          <span className="w-1.5 h-1.5 bg-luxury-emerald rounded-full animate-pulse"></span>
        </button>
        <button
          id="tab-runway"
          onClick={() => setActiveTab('runway')}
          className={`px-4 pb-4 text-xs font-bold uppercase tracking-widest cursor-pointer transition-all duration-200 border-b-2 text-center flex items-center gap-1.5 ${
            activeTab === 'runway'
              ? 'border-neutral-900 text-neutral-900 font-extrabold'
              : 'border-transparent text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <span>Virtual Runway</span>
          <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        
        {/* LOOKBOOK MODULE TAB */}
        {activeTab === 'lookbook' && (
          <motion.div
            key="lookbook-tab-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-10"
          >
            {/* QUIZ STEP */}
            {step === 'quiz' && (
              <motion.div
                key="quiz-stage"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35 }}
                className="space-y-10"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* 1. Vibe Selection */}
                  <div className="bg-white border border-neutral-100 p-8 shadow-sm space-y-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Section 01</span>
                    <h3 className="luxury-heading text-lg font-light text-neutral-800">Aesthetic Vibe</h3>
                    <div className="space-y-2.5">
                      {VIBES.map(v => (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVibe(v)}
                          className={`w-full p-4 text-left border cursor-pointer transition-all ${
                            selectedVibe.id === v.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-semibold uppercase tracking-wider">{v.label}</span>
                            {selectedVibe.id === v.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <p className={`text-[10px] font-light leading-relaxed ${selectedVibe.id === v.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                            {v.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Palette Selection */}
                  <div className="bg-white border border-neutral-100 p-8 shadow-sm space-y-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Section 02</span>
                    <h3 className="luxury-heading text-lg font-light text-neutral-800">Color Spectrum</h3>
                    <div className="space-y-2.5">
                      {PALETTES.map(p => (
                        <button
                          key={p.id}
                          onClick={() => setSelectedPalette(p)}
                          className={`w-full p-4 text-left border cursor-pointer transition-all ${
                            selectedPalette.id === p.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-semibold uppercase tracking-wider">{p.label}</span>
                            {selectedPalette.id === p.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="flex -space-x-1">
                              {p.colors.map((c, i) => (
                                <span key={i} className="w-5 h-5 rounded-full border border-black/10 shadow-sm" style={{ backgroundColor: c }} />
                              ))}
                            </div>
                            <p className={`text-[10px] font-light leading-relaxed flex-1 ${selectedPalette.id === p.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                              {p.desc}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Occasion Context */}
                  <div className="bg-white border border-neutral-100 p-8 shadow-sm space-y-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Section 03</span>
                    <h3 className="luxury-heading text-lg font-light text-neutral-800">Target Occasion</h3>
                    <div className="space-y-2.5">
                      {OCCASIONS.map(o => (
                        <button
                          key={o.id}
                          onClick={() => setSelectedOccasion(o)}
                          className={`w-full p-4 text-left border cursor-pointer transition-all ${
                            selectedOccasion.id === o.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-semibold uppercase tracking-wider">{o.label}</span>
                            {selectedOccasion.id === o.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <p className={`text-[10px] font-light leading-relaxed ${selectedOccasion.id === o.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                            {o.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Fit Preference */}
                  <div className="bg-white border border-neutral-100 p-8 shadow-sm space-y-4">
                    <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400">Section 04</span>
                    <h3 className="luxury-heading text-lg font-light text-neutral-800">Silhouette Fit</h3>
                    <div className="space-y-2.5">
                      {FITS.map(f => (
                        <button
                          key={f.id}
                          onClick={() => setSelectedFit(f)}
                          className={`w-full p-4 text-left border cursor-pointer transition-all ${
                            selectedFit.id === f.id
                              ? 'border-neutral-900 bg-neutral-900 text-white'
                              : 'border-neutral-100 bg-neutral-50/50 hover:bg-neutral-50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-semibold uppercase tracking-wider">{f.label}</span>
                            {selectedFit.id === f.id && <Check className="w-4 h-4 text-white" />}
                          </div>
                          <p className={`text-[10px] font-light leading-relaxed ${selectedFit.id === f.id ? 'text-neutral-300' : 'text-neutral-400'}`}>
                            {f.desc}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* CURATION TRIGGER */}
                <div className="text-center pt-4">
                  <button
                    id="curate-button"
                    onClick={handleCurateCapsule}
                    className="inline-flex items-center space-x-3 px-12 py-5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-widest shadow-lg cursor-pointer transition-all transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Sparkles className="w-4 h-4 fill-white" />
                    <span>Formulate Bespoke lookbook</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* LOADING STEP */}
            {step === 'loading' && (
              <motion.div
                key="loading-stage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-md mx-auto py-24 text-center space-y-6"
              >
                <div className="relative w-20 h-20 mx-auto">
                  <span className="absolute inset-0 border-2 border-neutral-100 rounded-full" />
                  <span className="absolute inset-0 border-2 border-t-neutral-900 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center text-neutral-400">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase font-bold tracking-widest text-neutral-400">AURA Styling Suite</p>
                  <h3 className="luxury-title text-xl font-light text-neutral-700 animate-pulse">{loadingPhase}</h3>
                </div>
                <p className="text-[10px] text-neutral-400 font-light max-w-xs mx-auto leading-relaxed">
                  Our full-stack gateway compiles your silhouette profiles to model standard ratios. One moment...
                </p>
              </motion.div>
            )}

            {/* RESULTS RESULTS STEP */}
            {step === 'results' && curation && (
              <motion.div
                key="results-stage"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
                className="space-y-12 print:space-y-6"
              >
                {/* Top Stats Banner */}
                <div className="bg-white border border-neutral-100 p-8 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 print:border-none print:shadow-none print:p-0">
                  <div className="space-y-1 text-center md:text-left">
                    <span className="text-[9px] uppercase tracking-widest font-bold text-neutral-400">Curation Complete</span>
                    <h2 className="luxury-title text-2xl sm:text-3xl font-light text-neutral-900 uppercase">
                      {curation.curatedOutfitTitle}
                    </h2>
                    <div className="flex items-center justify-center md:justify-start gap-2 text-[10px] text-neutral-500 font-mono">
                      <span>Occasion: {selectedOccasion.label}</span>
                      <span>&bull;</span>
                      <span>Palette: {selectedPalette.label}</span>
                    </div>
                  </div>

                  {/* Match Score */}
                  <div className="flex items-center gap-4 border-l border-neutral-100 pl-6 md:border-l-0 md:pl-0">
                    <div className="text-center">
                      <div className="text-3xl font-light text-luxury-dark font-mono">{curation.aestheticPercentage}%</div>
                      <div className="text-[9px] uppercase font-bold tracking-widest text-neutral-400">Aesthetic Alignment</div>
                    </div>
                    <div className="w-12 h-12 bg-neutral-50 border border-neutral-100 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-luxury-emerald" />
                    </div>
                  </div>
                </div>

                {/* Offline Sandbox Mode Notice */}
                {errorMsg && (
                  <div className="flex items-center gap-3 bg-neutral-50 border border-neutral-200/60 p-4 font-mono text-[10px] text-neutral-500 leading-relaxed max-w-3xl mx-auto">
                    <AlertCircle className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span>
                      <strong>Sandbox Notice:</strong> {errorMsg}
                    </span>
                  </div>
                )}

                {/* Core Stylist Dossier Letter */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Editorial Stylist Letter */}
                  <div className="lg:col-span-7 bg-white border border-neutral-100 p-8 sm:p-10 shadow-sm space-y-6 relative print:border-none print:shadow-none print:p-0">
                    <div className="absolute top-8 right-8 text-[9px] uppercase font-bold tracking-widest text-neutral-300 font-mono hidden sm:block">AURA Atelier</div>
                    <h3 className="luxury-title text-lg tracking-[0.12em] font-light text-neutral-800 border-b border-neutral-100 pb-3 uppercase">
                      Personal Stylist's Study
                    </h3>
                    
                    {/* Styled Letter Body */}
                    <div className="text-xs sm:text-sm font-light text-neutral-600 leading-relaxed space-y-4 whitespace-pre-line italic">
                      {curation.stylistNote}
                    </div>

                    {/* Styled Signature */}
                    <div className="border-t border-neutral-100 pt-6 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-semibold text-neutral-800">Gemini Generative Stylist</p>
                        <p className="text-[10px] text-neutral-400 uppercase tracking-widest mt-0.5">AURA Creative Board</p>
                      </div>
                      <span className="text-[10px] text-neutral-400 font-mono">Dossier ID: #AURA-STY-{Math.floor(Math.random() * 90000) + 10000}</span>
                    </div>
                  </div>

                  {/* Palette Coordination */}
                  <div className="lg:col-span-5 bg-neutral-900 text-white p-8 sm:p-10 shadow-lg space-y-6 flex flex-col justify-between self-stretch print:bg-white print:text-neutral-900 print:border print:border-neutral-200 print:shadow-none">
                    <div className="space-y-4">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400">Atelier Guideline</span>
                      <h3 className="luxury-title text-lg tracking-[0.12em] font-light text-white uppercase print:text-neutral-900 border-b border-neutral-800 pb-3">
                        Spectrum Coordination
                      </h3>
                      <p className="text-xs font-light text-neutral-300 leading-relaxed italic print:text-neutral-600">
                        {curation.paletteTips}
                      </p>
                    </div>

                    {/* Palette visual dots */}
                    <div className="pt-6 border-t border-neutral-800 print:border-neutral-200">
                      <p className="text-[9px] uppercase font-bold tracking-widest text-neutral-400 mb-3">Curated Hues</p>
                      <div className="flex items-center space-x-3">
                        <div className="flex -space-x-1">
                          {selectedPalette.colors.map((c, idx) => (
                            <span key={idx} className="w-8 h-8 rounded-full border border-white/20 shadow-sm flex items-center justify-center text-[9px] font-mono" style={{ backgroundColor: c }} />
                          ))}
                        </div>
                        <div className="text-[10px] text-neutral-400 font-mono">
                          {selectedPalette.label} Palette
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* CURATED PRODUCTS CONTAINER */}
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-100 pb-4">
                    <div>
                      <h3 className="luxury-title text-xl font-light text-neutral-900 uppercase">
                        Silhouettes In This Lookbook
                      </h3>
                      <p className="text-[10px] text-neutral-400 font-light uppercase tracking-widest mt-0.5">
                        Recommended products available to anchor this capsule
                      </p>
                    </div>
                    
                    {/* Print and Add-All Lookbook triggers */}
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        onClick={handlePrintLookbook}
                        className="inline-flex items-center space-x-2 px-4 py-2.5 border border-neutral-200 hover:border-neutral-900 text-neutral-600 hover:text-neutral-900 text-[10px] font-bold uppercase tracking-widest bg-white cursor-pointer transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Dossier</span>
                      </button>
                      <button
                        onClick={handleAddAllToCart}
                        disabled={addedAllToCart}
                        className="inline-flex items-center space-x-2 px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 disabled:bg-luxury-emerald text-white text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-colors"
                      >
                        {addedAllToCart ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Silhouettes Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add Capsule to Bag</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Recommended Silhouette Catalog Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products
                      .filter(p => curation.recommendedProductIds.includes(p.id))
                      .map(prod => {
                        const isWish = isInWishlist(prod.id);
                        return (
                          <div key={prod.id} className="group bg-white border border-neutral-100 shadow-sm overflow-hidden flex flex-col justify-between hover:border-neutral-300 transition-all">
                            
                            {/* Image area */}
                            <div className="relative aspect-[3/4] bg-neutral-50 overflow-hidden">
                              <img
                                src={prod.images[0]}
                                alt={prod.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                referrerPolicy="no-referrer"
                              />
                              
                              {/* Absolute wish indicator */}
                              <button
                                onClick={() => toggleWishlist(prod.id)}
                                className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full text-neutral-700 hover:text-rose-500 cursor-pointer transition-colors"
                                aria-label="Wishlist"
                              >
                                <Heart className={`w-4 h-4 ${isWish ? 'fill-rose-500 stroke-rose-500' : 'stroke-[1.5]'}`} />
                              </button>
                              
                              <div className="absolute bottom-4 left-4">
                                <span className="px-2 py-1 bg-neutral-900/80 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-wider font-mono">
                                  SKU: {prod.sku.split('-')[1] || prod.sku}
                                </span>
                              </div>
                            </div>

                            {/* Title details details */}
                            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400">
                                  {prod.categoryName || 'Bespoke Capsule'}
                                </span>
                                <h4 className="text-xs uppercase font-semibold text-neutral-800 line-clamp-1 group-hover:text-neutral-900 transition-colors">
                                  {prod.name}
                                </h4>
                                <p className="text-[10px] text-neutral-500 font-light line-clamp-2 leading-relaxed">
                                  {prod.description}
                                </p>
                              </div>

                              <div className="flex justify-between items-center pt-2 border-t border-neutral-50">
                                <div className="font-mono text-xs font-semibold text-neutral-800">
                                  ${prod.price}
                                </div>
                                
                                {/* Standard single card action */}
                                <button
                                  onClick={() => {
                                    addToCart(prod, prod.sizes[0] || 'M', prod.colors[0] || { name: 'Neutral', hex: '#CCCCCC' }, 1);
                                    addToast(`${prod.name} added to bag.`, "success");
                                  }}
                                  className="text-[9px] uppercase font-bold tracking-widest text-neutral-700 hover:text-neutral-900 cursor-pointer flex items-center space-x-1.5 transition-colors"
                                >
                                  <span>Quick Add</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* RESET / DO IT AGAIN */}
                <div className="text-center pt-8 border-t border-neutral-100">
                  <button
                    onClick={handleReset}
                    className="inline-flex items-center space-x-2 px-6 py-3.5 border border-neutral-900 text-neutral-900 hover:bg-neutral-950 hover:text-white text-[10px] font-bold uppercase tracking-widest bg-transparent cursor-pointer transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-curate Profile</span>
                  </button>
                </div>

              </motion.div>
            )}

          </motion.div>
        )}

        {/* CHAT ATELIER TAB MODULE (Phase 9) */}
        {activeTab === 'chat' && (
          <motion.div
            key="chat-tab-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* LEFT / CHAT BOX COMPONENT - 8 Columns */}
            <div className="lg:col-span-8 flex flex-col h-[640px] bg-white border border-neutral-100 shadow-sm overflow-hidden relative">
              
              {/* Header inside chat */}
              <div className="p-4 border-b border-neutral-50 bg-neutral-50/50 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-luxury-emerald animate-pulse" />
                  <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-600 font-mono">Stylist Salon Online</span>
                </div>
                <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400">Consultation Session</span>
              </div>

              {/* Sandbox notice inside chat */}
              {chatErrorMsg && (
                <div className="mx-4 mt-3 flex items-center gap-2 bg-neutral-50 border border-neutral-100 p-2.5 text-[9px] font-mono text-neutral-400">
                  <Info className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
                  <span>{chatErrorMsg}</span>
                </div>
              )}

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                {chatMessages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
                  >
                    {/* Speaker Header */}
                    <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-300 font-mono px-1">
                      {msg.sender === 'user' ? 'Client' : 'AURA Stylist'}
                    </span>

                    {/* Speech bubble */}
                    <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm font-light ${
                      msg.sender === 'user'
                        ? 'bg-neutral-900 text-white rounded-tr-none font-medium'
                        : 'bg-neutral-50 border border-neutral-100 text-neutral-700 rounded-tl-none italic whitespace-pre-line'
                    }`}>
                      {msg.text}
                    </div>

                    {/* Inline recommended product list inside chat bubble */}
                    {msg.sender === 'stylist' && msg.recommendedProductIds && msg.recommendedProductIds.length > 0 && (
                      <div className="w-full max-w-[90%] pt-2 pl-1 space-y-2">
                        <span className="text-[8px] uppercase tracking-wider font-bold text-neutral-400 block font-mono">Suggested garments for lookbook:</span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {products
                            .filter(p => msg.recommendedProductIds?.includes(p.id))
                            .map(prod => (
                              <div key={prod.id} className="flex gap-3 bg-white border border-neutral-100 p-2.5 shadow-sm hover:border-neutral-200 transition-all">
                                <div className="w-12 h-16 bg-neutral-50 shrink-0 overflow-hidden">
                                  <img
                                    src={prod.images[0]}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="flex-1 flex flex-col justify-between text-left min-w-0">
                                  <div>
                                    <h5 className="text-[10px] uppercase font-bold text-neutral-800 truncate">{prod.name}</h5>
                                    <p className="text-[9px] text-neutral-400 font-mono">${prod.price}</p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      addToCart(prod, prod.sizes[0] || 'M', prod.colors[0] || { name: 'Neutral', hex: '#CCCCCC' }, 1);
                                      addToast(`${prod.name} added to bag.`, "success");
                                    }}
                                    className="text-[8px] uppercase font-bold tracking-widest text-neutral-700 hover:text-neutral-900 text-left flex items-center space-x-1 cursor-pointer"
                                  >
                                    <span>Quick Add</span>
                                    <ChevronRight className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    <span className="text-[8px] text-neutral-300 px-1 pt-0.5">
                      {msg.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}

                {/* Loading indicator bubble */}
                {isChatLoading && (
                  <div className="flex flex-col items-start space-y-1">
                    <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-300 font-mono px-1">AURA Stylist</span>
                    <div className="bg-neutral-50 border border-neutral-100 rounded-2xl rounded-tl-none p-4 shadow-sm flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      <span className="text-[9px] font-mono text-neutral-400 pl-1">Formulating styling advice...</span>
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* Quick Preset styling chips */}
              <div className="px-4 py-2 border-t border-neutral-50 flex flex-wrap gap-1.5 bg-neutral-50/20">
                {CHAT_PRESETS.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendChatMessage(preset.text)}
                    disabled={isChatLoading}
                    className="px-3 py-1.5 bg-white border border-neutral-200 hover:border-neutral-950 text-neutral-500 hover:text-neutral-900 text-[9px] uppercase font-bold tracking-wider rounded-full cursor-pointer transition-all shrink-0"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Chat Send Input Box */}
              <div className="p-4 border-t border-neutral-50 flex items-center gap-2">
                <input
                  type="text"
                  value={userChatInput}
                  onChange={e => setUserChatInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSendChatMessage();
                  }}
                  disabled={isChatLoading}
                  placeholder="Ask your stylist (e.g., recommend lightweight silk or double-faced wool coats)..."
                  className="flex-1 px-4 py-3 bg-neutral-50 border border-neutral-100 rounded-full text-xs font-light tracking-wide focus:outline-none focus:border-neutral-900 focus:bg-white transition-all disabled:opacity-50"
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  disabled={isChatLoading || !userChatInput.trim()}
                  className="w-10 h-10 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-200 text-white rounded-full flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

            </div>

            {/* RIGHT / ATELIER SIDEBAR INFO - 4 Columns */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Info panel */}
              <div className="bg-neutral-900 text-white p-6 shadow-md space-y-4 relative">
                <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Styling Philosophy</span>
                <h3 className="luxury-title text-base font-light uppercase border-b border-neutral-800 pb-2">
                  Quiet Luxury & Proportion
                </h3>
                <p className="text-xs font-light text-neutral-300 leading-relaxed italic">
                  "Architecture is structured thought. True elegance comes not from the pattern, but the absolute harmony of textile weight, seam fall, and clean geometric balance."
                </p>
                <div className="text-[9px] font-mono text-neutral-400 pt-1">
                  &mdash; AURA Creative Board, Milan
                </div>
              </div>

              {/* Quick instructions / features list */}
              <div className="bg-white border border-neutral-100 p-6 shadow-sm space-y-4">
                <span className="text-[9px] uppercase font-bold tracking-widest text-neutral-400 block font-mono">Bespoke Guidance</span>
                <h4 className="text-xs font-bold uppercase text-neutral-800">How to converse:</h4>
                <ul className="space-y-2.5 text-[11px] font-light text-neutral-500 leading-relaxed">
                  <li className="flex gap-2">
                    <Check className="w-3.5 h-3.5 text-luxury-emerald shrink-0 mt-0.5" />
                    <span>Inquire about custom fabrics (wool weights, silk luster, cachemeres).</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-3.5 h-3.5 text-luxury-emerald shrink-0 mt-0.5" />
                    <span>Ask the stylist to compile looks for formal vernissages, offices, or resorts.</span>
                  </li>
                  <li className="flex gap-2">
                    <Check className="w-3.5 h-3.5 text-luxury-emerald shrink-0 mt-0.5" />
                    <span>Click recommendations directly inside your conversation thread to instantly add them to your shopping bag.</span>
                  </li>
                </ul>
              </div>

            </div>
          </motion.div>
        )}

        {activeTab === 'canvas' && (
          <motion.div
            key="canvas-tab-container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* 1. LEFT PANEL: PRODUCT PALETTE TRAY (3 Columns) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-white border border-neutral-100 p-4 shadow-sm space-y-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-800">
                    Garment Palette
                  </h3>
                  <p className="text-[11px] font-light text-neutral-400 mt-1">
                    Select a silhouette to place onto your design canvas.
                  </p>
                </div>

                {/* Filters */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {['all', 'cat-outerwear', 'cat-knitwear', 'cat-menswear', 'cat-womenswear', 'cat-accessories'].map((catId) => {
                      const label = catId === 'all' ? 'All' : catId.replace('cat-', '');
                      return (
                        <button
                          key={catId}
                          onClick={() => setCanvasCategoryFilter(catId)}
                          className={`px-2 py-1 text-[10px] uppercase font-semibold tracking-wider transition-all duration-200 border rounded ${
                            canvasCategoryFilter === catId
                              ? 'bg-neutral-900 border-neutral-900 text-white'
                              : 'bg-white border-neutral-100 text-neutral-500 hover:text-neutral-800'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    placeholder="Search AURA stock..."
                    value={canvasSearchQuery}
                    onChange={(e) => setCanvasSearchQuery(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-neutral-100 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900 bg-neutral-50/50"
                  />
                </div>

                {/* Scrollable list of products */}
                <div className="max-h-[460px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                  {products
                    .filter((prod) => {
                      const matchesCat = canvasCategoryFilter === 'all' || prod.categoryId === canvasCategoryFilter;
                      const matchesSearch = prod.name.toLowerCase().includes(canvasSearchQuery.toLowerCase()) || 
                                           prod.description.toLowerCase().includes(canvasSearchQuery.toLowerCase());
                      return matchesCat && matchesSearch;
                    })
                    .map((prod) => (
                      <div
                        key={prod.id}
                        className="group flex gap-3 p-2 border border-neutral-50 hover:border-neutral-200 bg-neutral-50/30 hover:bg-white rounded transition-all duration-200"
                      >
                        <div className="w-12 h-16 bg-neutral-100 shrink-0 overflow-hidden relative">
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                          <div>
                            <h4 className="text-[11px] font-bold text-neutral-800 truncate leading-tight">
                              {prod.name}
                            </h4>
                            <span className="text-[10px] font-mono text-neutral-400 mt-0.5 block">
                              ${prod.price.toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => handleAddToCanvas(prod)}
                            className="inline-flex items-center justify-center gap-1 w-full py-1 bg-neutral-900 hover:bg-neutral-800 text-white rounded text-[9px] uppercase font-extrabold tracking-widest transition-colors duration-155"
                          >
                            <Plus className="w-2.5 h-2.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* 2. CENTER PANEL: THE COMPOSITION BOARD / DRAFTING CANVAS (6 Columns) */}
            <div className="lg:col-span-6 space-y-4">
              
              {/* Canvas controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-neutral-100 p-4 shadow-sm">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-800 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-neutral-600" />
                    <span>Workspace: Atelier Board</span>
                  </h3>
                  <p className="text-[10px] text-neutral-400 font-light">
                    Drag items to position. Adjust layering, rotation, and dimensions in the control panel.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    onChange={(e) => handleLoadCanvasTemplate(e.target.value as any)}
                    defaultValue=""
                    className="text-[10px] uppercase font-bold tracking-wider border border-neutral-200 rounded px-2.5 py-1.5 bg-white text-neutral-600 focus:outline-none"
                  >
                    <option value="" disabled>Load Inspiration</option>
                    <option value="layering">Cashmere Layering Look</option>
                    <option value="evening">Gallery Evening Look</option>
                    <option value="lounging">Atelier Loungewear Look</option>
                  </select>

                  <button
                    onClick={handleClearCanvas}
                    className="p-1.5 hover:bg-neutral-50 text-neutral-400 hover:text-neutral-900 rounded border border-neutral-100 transition-colors"
                    title="Clear Board"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* The actual interactive drafting canvas container */}
              <div
                ref={canvasRef}
                className="relative h-[540px] w-full rounded-lg bg-[#FAF9F5] border-2 border-dashed border-neutral-200/80 shadow-inner overflow-hidden select-none"
                style={{
                  backgroundImage: `radial-gradient(#D6CFC7 1.2px, transparent 1.2px)`,
                  backgroundSize: '24px 24px'
                }}
                onClick={() => setSelectedCanvasItemId(null)}
              >
                {canvasItems.length === 0 ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 pointer-events-none">
                    <Layers className="w-10 h-10 text-neutral-300 stroke-[1.25] mb-3 animate-pulse" />
                    <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">
                      Atelier Drafting Canvas Empty
                    </h4>
                    <p className="text-[10px] text-neutral-400 font-light max-w-xs mt-1 leading-relaxed">
                      Select silhouettes from the left sidebar or load an inspiration template above to begin arranging your custom look.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Render Canvas Items */}
                    {canvasItems
                      .sort((a, b) => a.zIndex - b.zIndex)
                      .map((item) => {
                        const isSelected = selectedCanvasItemId === item.id;
                        return (
                          <div
                            key={item.id}
                            onMouseDown={(e) => handleItemMouseDown(e, item)}
                            onTouchStart={(e) => handleItemTouchStart(e, item)}
                            className={`absolute group cursor-grab active:cursor-grabbing transition-shadow duration-150 p-2.5 rounded bg-white shadow-md border ${
                              isSelected
                                ? 'ring-2 ring-neutral-900 border-transparent shadow-xl'
                                : 'border-neutral-100 hover:shadow-lg'
                            }`}
                            style={{
                              left: `${item.x}%`,
                              top: `${item.y}%`,
                              zIndex: item.zIndex,
                              transform: `translate(-50%, -50%) scale(${item.scale}) rotate(${item.rotation}deg)`,
                              touchAction: 'none'
                            }}
                          >
                            {/* Visual Cutout / Card */}
                            <div className="w-24 h-32 bg-neutral-50 overflow-hidden relative pointer-events-none">
                              <img
                                src={item.product.images[0]}
                                alt={item.product.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="mt-1.5 text-center max-w-[96px] pointer-events-none">
                              <p className="text-[9px] font-bold text-neutral-800 truncate leading-tight">
                                {item.product.name}
                              </p>
                              <span className="text-[8px] font-mono text-neutral-400 block mt-0.5">
                                ${item.product.price.toLocaleString()}
                              </span>
                            </div>

                            {/* Small Quick-Delete handle */}
                            {isSelected && (
                              <button
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                  handleRemoveFromCanvas(item.id);
                                }}
                                className="absolute -top-2 -right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md hover:scale-105 transition-transform"
                                title="Remove Garment"
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                              </button>
                            )}

                            {/* Small Z-Index order badges */}
                            <div className="absolute bottom-1 right-1.5 bg-neutral-900/80 text-white text-[7px] font-mono px-1 rounded scale-75 select-none pointer-events-none">
                              L{item.zIndex}
                            </div>
                          </div>
                        );
                      })}
                  </>
                )}
              </div>

              {/* Composition Actions Quickbar */}
              <div className="flex gap-3">
                <button
                  onClick={handleAddCanvasToBag}
                  disabled={canvasItems.length === 0}
                  className="flex-1 py-3 bg-neutral-950 hover:bg-neutral-850 disabled:bg-neutral-200 text-white disabled:text-neutral-400 rounded text-xs font-extrabold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Composition to Bag</span>
                </button>
              </div>
            </div>

            {/* 3. RIGHT PANEL: DIAGNOSTICS, TRANSFORMS, AND AI CRITIQUE (3 Columns) */}
            <div className="lg:col-span-3 space-y-4">
              
              {/* Selected Item Properties / Precision Transforms */}
              <div className="bg-white border border-neutral-100 p-4 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-neutral-600" />
                    <span>Aesthetic Transforms</span>
                  </h3>
                  <p className="text-[10px] font-light text-neutral-400 mt-1">
                    Fine-tune selected item geometry and depths.
                  </p>
                </div>

                {selectedCanvasItemId ? (
                  (() => {
                    const selectedItem = canvasItems.find((i) => i.id === selectedCanvasItemId);
                    if (!selectedItem) return null;
                    return (
                      <div className="space-y-4 pt-1">
                        <div className="bg-neutral-50 p-2.5 rounded flex gap-3 items-center">
                          <img
                            src={selectedItem.product.images[0]}
                            alt={selectedItem.product.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-10 object-cover bg-neutral-100 rounded shadow-sm"
                          />
                          <div className="min-w-0">
                            <h4 className="text-[10px] font-bold text-neutral-800 truncate">
                              {selectedItem.product.name}
                            </h4>
                            <span className="text-[8px] font-mono text-neutral-400 block mt-0.5">
                              Layer Order: {selectedItem.zIndex}
                            </span>
                          </div>
                        </div>

                        {/* Scale slider */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[9px] font-mono text-neutral-500 uppercase">
                            <span>Proportions Scale</span>
                            <span>{Math.round(selectedItem.scale * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0.6"
                            max="1.5"
                            step="0.05"
                            value={selectedItem.scale}
                            onChange={(e) =>
                              handleUpdateCanvasItem(selectedItem.id, { scale: parseFloat(e.target.value) })
                            }
                            className="w-full h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                          />
                        </div>

                        {/* Rotation slider */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[9px] font-mono text-neutral-500 uppercase">
                            <span>Geometric Angle</span>
                            <span>{selectedItem.rotation}&deg;</span>
                          </div>
                          <input
                            type="range"
                            min="-45"
                            max="45"
                            step="1"
                            value={selectedItem.rotation}
                            onChange={(e) =>
                              handleUpdateCanvasItem(selectedItem.id, { rotation: parseInt(e.target.value) })
                            }
                            className="w-full h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer accent-neutral-900"
                          />
                        </div>

                        {/* Layer depth controls */}
                        <div className="space-y-1.5">
                          <span className="text-[9px] font-mono text-neutral-500 uppercase block">Layer Order Priority</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() =>
                                handleUpdateCanvasItem(selectedItem.id, { zIndex: selectedItem.zIndex + 1 })
                              }
                              className="px-2 py-1.5 border border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50 rounded text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 text-neutral-600"
                            >
                              <ChevronUp className="w-3 h-3 text-neutral-400" />
                              <span>Bring Up</span>
                            </button>
                            <button
                              onClick={() =>
                                handleUpdateCanvasItem(selectedItem.id, { zIndex: Math.max(1, selectedItem.zIndex - 1) })
                              }
                              className="px-2 py-1.5 border border-neutral-100 hover:border-neutral-200 hover:bg-neutral-50 rounded text-[9px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 text-neutral-600"
                            >
                              <ChevronDown className="w-3 h-3 text-neutral-400" />
                              <span>Send Down</span>
                            </button>
                          </div>
                        </div>

                        <button
                          onClick={() => handleRemoveFromCanvas(selectedItem.id)}
                          className="w-full py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[10px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove Garment</span>
                        </button>
                      </div>
                    );
                  })()
                ) : (
                  <div className="py-8 text-center text-neutral-400 border border-neutral-50 bg-neutral-50/20 rounded">
                    <p className="text-[10px] font-light leading-relaxed">
                      No canvas item selected.<br />Click any garment on the board to unlock geometric transform utilities.
                    </p>
                  </div>
                )}
              </div>

              {/* Real-Time Diagnostics & AI Critique */}
              <div className="bg-white border border-neutral-100 p-4 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                    Lookboard Analytics
                  </h3>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <div className="bg-neutral-50 p-2.5 rounded">
                      <span className="text-[8px] font-mono text-neutral-400 uppercase block">Total Value</span>
                      <span className="text-xs font-bold text-neutral-900 block mt-1">
                        ${canvasItems.reduce((acc, i) => acc + i.product.price, 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="bg-neutral-50 p-2.5 rounded">
                      <span className="text-[8px] font-mono text-neutral-400 uppercase block">Silhouette Count</span>
                      <span className="text-xs font-bold text-neutral-900 block mt-1">
                        {canvasItems.length} {canvasItems.length === 1 ? 'Garment' : 'Garments'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-neutral-50 pt-4 space-y-3">
                  <button
                    onClick={handleEvaluateComposition}
                    disabled={isCritiquing || canvasItems.length === 0}
                    className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-850 disabled:bg-neutral-100 text-white disabled:text-neutral-400 rounded text-[10px] font-extrabold uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                  >
                    {isCritiquing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Analyzing Geometry...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Outfit Critique</span>
                      </>
                    )}
                  </button>

                  {/* Critique Response Display */}
                  {critiqueResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-neutral-50 p-4 rounded-md space-y-3.5 border border-neutral-100 shadow-sm"
                    >
                      {critiqueErrorMsg && (
                        <div className="flex gap-1.5 p-2 bg-amber-50 rounded border border-amber-100 text-amber-800 text-[9px] leading-tight font-light">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{critiqueErrorMsg}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                        <div className="min-w-0 pr-2">
                          <span className="text-[8px] font-mono text-neutral-400 uppercase block">Collection Code</span>
                          <h4 className="text-[11px] font-extrabold text-neutral-800 truncate uppercase tracking-wider">
                            {critiqueResult.title}
                          </h4>
                        </div>
                        <div className="bg-neutral-900 text-white font-mono px-2 py-1 rounded text-center shrink-0">
                          <span className="text-[8px] text-neutral-400 block font-light leading-none uppercase">AURA</span>
                          <span className="text-[11px] font-bold block mt-0.5 leading-none">{critiqueResult.auraRating}</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-neutral-400 uppercase block">Creative Review</span>
                        <p className="text-[10px] font-light text-neutral-600 leading-relaxed italic">
                          "{critiqueResult.critique}"
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-neutral-400 uppercase block">Boutique Styling Advice</span>
                        <p className="text-[10px] font-light text-neutral-500 leading-relaxed">
                          {critiqueResult.accessoriesAdvice}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* COUTURE CUSTOMIZATION STUDIO TAB (Phase 11) */}
        {activeTab === 'couture' && (
          <CoutureLabView 
            products={products}
            addToCart={addToCart}
            addToast={addToast}
            addCustomCoutureProduct={addCustomCoutureProduct}
          />
        )}

        {/* VIRTUAL KINETIC RUNWAY SHOWROOM TAB (Phase 12) */}
        {activeTab === 'runway' && (
          <RunwayView 
            products={products}
            canvasItems={canvasItems}
            addToast={addToast}
          />
        )}

      </AnimatePresence>
      
    </div>
  );
}
