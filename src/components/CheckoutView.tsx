import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { 
  CreditCard, 
  ShoppingBag, 
  Truck, 
  Lock, 
  ChevronRight, 
  CheckCircle2, 
  Printer, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  Loader2,
  Barcode,
  Globe,
  Receipt
} from 'lucide-react';
import { Order, Address } from '../types';

export default function CheckoutView() {
  const { cart, cartTotal, createOrderFromCart, setView, currentUser } = useAppStore();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [address1, setAddress1] = useState('124 Silk Road Boulevard');
  const [address2, setAddress2] = useState('Suite 500');
  const [city, setCity] = useState('Aura Heights');
  const [state, setState] = useState('CA');
  const [zip, setZip] = useState('90210');
  const [country, setCountry] = useState('United States');
  const [phone, setPhone] = useState('123-456-7890');

  // Interactive Card Form States
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('123');
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [cardType, setCardType] = useState('Visa');

  // Checkout Phase State: 'form' | 'processing' | 'success'
  const [paymentStep, setPaymentStep] = useState<'form' | 'processing' | 'success'>('form');
  const [processingLog, setProcessingLog] = useState('');
  const [processingProgress, setProcessingProgress] = useState(0);
  const [finalPlacedOrder, setFinalPlacedOrder] = useState<Order | null>(null);

  // Auto-detect Card Type on number change
  useEffect(() => {
    const cleanNum = cardNumber.replace(/\D/g, '');
    if (cleanNum.startsWith('4')) {
      setCardType('Visa');
    } else if (cleanNum.match(/^5[1-5]/)) {
      setCardType('Mastercard');
    } else if (cleanNum.startsWith('34') || cleanNum.startsWith('37')) {
      setCardType('Amex');
    } else if (cleanNum.startsWith('6011')) {
      setCardType('Discover');
    } else {
      setCardType('Aura Privilege');
    }
  }, [cardNumber]);

  // Format Inputs in real-time
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const digits = value.replace(/\D/g, '').substring(0, 16);
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) {
      parts.push(digits.substring(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const digits = value.replace(/\D/g, '').substring(0, 4);
    if (digits.length >= 2) {
      setCardExpiry(`${digits.substring(0, 2)}/${digits.substring(2, 4)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCardCvc(value.replace(/\D/g, '').substring(0, 4));
  };

  const subtotal = cartTotal();
  const shipping = subtotal > 200 ? 0 : 15;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const grandTotal = subtotal + shipping + tax;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName || !address1 || !city || !zip) {
      useAppStore.getState().addToast('Please fill out all required shipping fields.', 'error');
      return;
    }

    if (cart.length === 0) {
      useAppStore.getState().addToast('Your bag is currently empty.', 'error');
      return;
    }

    // Step 1: Transition to Processing
    setPaymentStep('processing');
    setProcessingProgress(5);

    const logs = [
      'Initializing AURA Secure Escrow (TLS 1.3)...',
      'Validating deliveries coordinates...',
      'Encrypting payment block payload (AES-256)...',
      'Contacting card issuer network...',
      'Authorizing escrow ledger allocation...',
      'Locking dynamic ledger block...',
      'Finalizing Postgres database synchronization...'
    ];

    // Simulate luxury transaction latency with progress bar increments
    for (let i = 0; i < logs.length; i++) {
      setProcessingLog(logs[i]);
      setProcessingProgress((prev) => Math.min(prev + 13, 90));
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    const mockShippingAddress: Address = {
      id: 'addr-' + Math.random().toString(36).substr(2, 9),
      userId: currentUser?.id || 'guest',
      type: 'shipping',
      fullName,
      addressLine1: address1,
      addressLine2: address2 || null,
      city,
      state,
      postalCode: zip,
      country,
      phone,
      isDefault: true,
    };

    // Step 2: Trigger order placement on backend (skipping automatic immediate redirect to profile)
    const placedOrder = await createOrderFromCart(
      currentUser?.email || 'guest@aurastudio.com',
      mockShippingAddress,
      mockShippingAddress,
      subtotal,
      tax,
      shipping,
      grandTotal,
      true // preventRedirect
    );

    setProcessingProgress(100);
    await new Promise((resolve) => setTimeout(resolve, 400));

    if (placedOrder) {
      setFinalPlacedOrder(placedOrder);
      setPaymentStep('success');
    } else {
      useAppStore.getState().addToast('Failed to complete order. Please try again.', 'error');
      setPaymentStep('form');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // -------------------------------------------------------------
  // RENDERING STAGE: PROCESSING GATEWAY
  // -------------------------------------------------------------
  if (paymentStep === 'processing') {
    return (
      <div className="max-w-xl mx-auto px-6 py-28 text-center space-y-8 font-sans">
        <div className="relative w-20 h-20 mx-auto">
          <Loader2 className="w-20 h-20 text-luxury-dark animate-spin stroke-[1]" />
          <Lock className="w-6 h-6 text-luxury-dark absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        
        <div className="space-y-3">
          <h2 className="luxury-title text-2xl font-light text-luxury-dark uppercase tracking-widest">
            Processing Transaction
          </h2>
          <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-semibold font-mono">
            {processingLog}
          </p>
        </div>

        <div className="w-full bg-neutral-100 h-[2px] max-w-sm mx-auto overflow-hidden relative">
          <div 
            className="bg-luxury-dark h-full transition-all duration-300 ease-out"
            style={{ width: `${processingProgress}%` }}
          />
        </div>

        <p className="text-xs text-neutral-400 font-light max-w-xs mx-auto leading-relaxed">
          Secured by industry leading AES-256 escrow standard. Do not close this browser tab or reload the transaction.
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDERING STAGE: TRANSACTION SUCCESS & CERTIFIED LEDGER RECEIPT
  // -------------------------------------------------------------
  if (paymentStep === 'success' && finalPlacedOrder) {
    const traceHash = 'SHA256::' + Math.random().toString(16).substring(2, 10).toUpperCase() + '::' + Math.random().toString(16).substring(2, 10).toUpperCase();
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans print:py-0 print:px-0">
        
        <div className="text-center space-y-3 mb-10 print:hidden">
          <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 border border-emerald-100 animate-bounce">
            <CheckCircle2 className="w-7 h-7 stroke-[1.5]" />
          </div>
          <h2 className="luxury-title text-3xl font-light text-luxury-dark uppercase tracking-widest">
            Order Authorized
          </h2>
          <p className="text-xs text-neutral-400 font-light max-w-md mx-auto">
            Your transaction has been written to the AURA digital ledger. A verification email and physical certificate are being prepared.
          </p>
        </div>

        {/* Printable Receipt Board */}
        <div className="border border-neutral-200 bg-white p-8 sm:p-12 space-y-8 relative overflow-hidden print:border-none print:p-0">
          
          {/* Subtle design watermark */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#F4F4F0]/30 rounded-full blur-2xl pointer-events-none select-none" />

          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-neutral-100 pb-6 gap-4">
            <div className="space-y-1">
              <h1 className="luxury-title text-2xl font-light tracking-widest uppercase">
                AURA<span className="text-emerald-600 font-bold">.</span> Studio
              </h1>
              <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Official Certified Invoice</p>
            </div>
            <div className="text-left sm:text-right text-[11px] font-mono font-light text-neutral-500">
              <p>RECEIPT ID: <span className="font-semibold text-neutral-800">{finalPlacedOrder.id}</span></p>
              <p>DATE: {new Date(finalPlacedOrder.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <p>STATUS: <span className="text-emerald-600 font-semibold uppercase tracking-wider">AUTHORIZED</span></p>
            </div>
          </div>

          {/* Delivery Coordinates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs font-light">
            <div className="space-y-2">
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-neutral-400" />
                <span>Delivery Coordinates</span>
              </h4>
              <div className="text-neutral-600 space-y-1">
                <p className="font-semibold text-neutral-800">{fullName}</p>
                <p>{address1} {address2 ? `, ${address2}` : ''}</p>
                <p>{city}, {state} {zip}</p>
                <p>{country}</p>
                <p className="text-neutral-400 font-mono mt-1">T: {phone}</p>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-neutral-400" />
                <span>Payment Settlement</span>
              </h4>
              <div className="text-neutral-600 space-y-1">
                <p className="font-semibold text-neutral-800">Settled via {cardType}</p>
                <p className="font-mono">Card: &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; {cardNumber.slice(-4)}</p>
                <p>Gateway: Secures-Escrow v1.3</p>
                <p className="text-neutral-400 text-[10px] truncate max-w-xs font-mono select-all">HASH: {traceHash}</p>
              </div>
            </div>
          </div>

          {/* Purchased Line Items */}
          <div className="space-y-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 border-b border-neutral-100 pb-2">
              Purchased Silhouettes
            </h4>
            <div className="divide-y divide-neutral-100">
              {finalPlacedOrder.items?.map((it) => (
                <div key={it.id} className="py-4 flex gap-4 items-center justify-between">
                  <div className="flex gap-4 items-center">
                    <img
                      src={it.productImage}
                      alt={it.productName}
                      className="w-10 h-13 object-cover border border-neutral-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-xs font-light">
                      <p className="font-semibold text-neutral-800">{it.productName}</p>
                      <p className="text-neutral-400 text-[10px] mt-0.5">
                        Size: {it.selectedSize} &bull; Color: {it.color}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-neutral-700">${it.priceAtPurchase} <span className="font-light text-neutral-400 text-[10px]">x {it.quantity}</span></p>
                    <p className="text-[11px] font-semibold text-neutral-800">${it.priceAtPurchase * it.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Financial Breakdown */}
          <div className="border-t border-neutral-200 pt-6 flex justify-end">
            <div className="w-full sm:w-64 space-y-3.5 text-xs text-neutral-500 font-light">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-neutral-800">${finalPlacedOrder.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Complimentary Shipping</span>
                <span className="text-neutral-800">{finalPlacedOrder.shippingFee === 0 ? 'Free' : `$${finalPlacedOrder.shippingFee}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Editorial Tax (8%)</span>
                <span className="text-neutral-800">${finalPlacedOrder.taxAmount}</span>
              </div>
              <div className="flex justify-between text-neutral-900 font-bold border-t border-neutral-200 pt-3.5 text-sm">
                <span>Total Settled</span>
                <span className="text-luxury-dark">${finalPlacedOrder.totalAmount}</span>
              </div>
            </div>
          </div>

          {/* Barcode & Footer Details */}
          <div className="border-t border-neutral-100 pt-6 flex flex-col sm:flex-row justify-between items-center gap-6">
            <div className="text-left space-y-1 max-w-md">
              <p className="text-[9px] uppercase tracking-wider font-bold text-neutral-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Guaranteed Authenticity Block</span>
              </p>
              <p className="text-[10px] text-neutral-400 leading-relaxed font-light">
                This receipt acts as a certificate of dynamic authenticity. All pieces are tailored under sustainable zero-emission guidelines. Return window active for 30 cycles.
              </p>
            </div>
            
            <div className="flex flex-col items-center select-none font-mono text-[9px] text-neutral-400 space-y-1">
              <Barcode className="w-28 h-8 text-neutral-700 stroke-[1]" />
              <span>*{finalPlacedOrder.id}*</span>
            </div>
          </div>

        </div>

        {/* Post Checkout Control actions */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center print:hidden">
          <button
            onClick={handlePrint}
            className="px-6 py-3 border border-neutral-200 hover:border-luxury-dark bg-white text-neutral-700 hover:text-luxury-dark text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center gap-2 transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Ledger Receipt</span>
          </button>
          
          <button
            onClick={() => setView('shop')}
            className="px-6 py-3 border border-luxury-dark bg-white text-luxury-dark hover:bg-neutral-50 text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center gap-2 transition-all shadow-sm"
          >
            <span>Browse More Silhouettes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setView('profile')}
            className="px-6 py-3 bg-luxury-dark hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center gap-2 transition-all shadow-sm"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Manage Orders History</span>
          </button>
        </div>

      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDERING STAGE: STANDARD BILLING & DELIVERY FORM
  // -------------------------------------------------------------
  return (
    <div id="checkout-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      
      {/* Navigation Breadcrumb */}
      <div className="flex items-center space-x-2 text-[10px] uppercase tracking-widest text-neutral-400 mb-8 select-none">
        <button onClick={() => setView('cart')} className="hover:text-luxury-dark">Bag</button>
        <ChevronRight className="w-3 h-3 text-neutral-300" />
        <span className="text-luxury-dark font-semibold">Shipping & Review</span>
      </div>

      <h1 className="luxury-title text-3xl font-light text-luxury-dark mb-10 border-b border-neutral-100 pb-4">
        Premium Secure Checkout
      </h1>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Shipping & Payment forms (8 Columns) */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Shipping Address Segment */}
          <div className="space-y-6">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center space-x-2 border-b border-neutral-100 pb-2">
              <Truck className="w-4 h-4 text-neutral-400" />
              <span>01. Delivery Coordinates</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Recipient Name *</label>
                <input
                  id="shipping-name-input"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="FULL NAME"
                  required
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Address Line 1 *</label>
                <input
                  id="shipping-address-1"
                  type="text"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="STREET ADDRESS"
                  required
                />
              </div>

              <div className="space-y-1.5 col-span-2">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Address Line 2 (Optional)</label>
                <input
                  id="shipping-address-2"
                  type="text"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="SUITE, APARTMENT, DECK"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-neutral-400">City *</label>
                <input
                  id="shipping-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="CITY"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-neutral-400">State / Region</label>
                <input
                  id="shipping-state"
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="STATE / PROVINCE"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Zip / Postal Code *</label>
                <input
                  id="shipping-zip"
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="POSTAL CODE"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Phone Coordinate *</label>
                <input
                  id="shipping-phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-sans"
                  placeholder="PHONE"
                  required
                />
              </div>
            </div>
          </div>

          {/* Secure Payment Segment */}
          <div className="space-y-6">
            <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center space-x-2 border-b border-neutral-100 pb-2">
              <CreditCard className="w-4 h-4 text-neutral-400" />
              <span>02. Secure Escrow Settlement</span>
            </h3>

            {/* HIGH-FIDELITY VIRTUAL CREDIT CARD */}
            <div className="perspective-1000 w-full max-w-[340px] h-[210px] mx-auto my-6 select-none cursor-pointer">
              <div 
                className={`relative w-full h-full duration-500 transform-style-3d ${isCardFlipped ? 'rotate-y-180' : ''}`}
                onClick={() => setIsCardFlipped(!isCardFlipped)}
              >
                
                {/* CARD FRONT */}
                <div className="absolute w-full h-full rounded-2xl p-6 bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 text-white flex flex-col justify-between border border-white/10 backface-hidden shadow-xl overflow-hidden">
                  {/* Card Background Pattern overlays */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.08),transparent_50%)] pointer-events-none" />
                  
                  {/* Top line: Brand & Chip */}
                  <div className="flex justify-between items-center z-10">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-sans tracking-[0.25em] font-light text-neutral-400">AURA</p>
                      <p className="text-[7px] font-sans tracking-[0.3em] text-amber-500 uppercase font-semibold">Privilege Card</p>
                    </div>
                    {/* Metallic golden chip representation */}
                    <div className="w-10 h-7 rounded bg-gradient-to-br from-amber-200 via-yellow-400 to-amber-300 border border-amber-400/40 opacity-90 relative overflow-hidden flex flex-col justify-around p-1">
                      <div className="border-b border-black/10 w-full h-[1px]"></div>
                      <div className="border-b border-black/10 w-full h-[1px]"></div>
                      <div className="absolute left-1/3 right-1/3 top-0 bottom-0 border-l border-r border-black/10"></div>
                    </div>
                  </div>

                  {/* Mid section: Card Number */}
                  <div className="z-10 py-1">
                    <p className="text-base sm:text-lg font-mono tracking-widest text-neutral-100 drop-shadow">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </p>
                  </div>

                  {/* Bottom section: Card Holder & Expiry */}
                  <div className="flex justify-between items-end z-10">
                    <div className="space-y-0.5 max-w-[70%]">
                      <p className="text-[8px] font-sans uppercase tracking-wider text-neutral-400">Card Holder</p>
                      <p className="text-[11px] font-sans tracking-wide uppercase font-semibold text-neutral-200 truncate">
                        {fullName || 'Alex K.'}
                      </p>
                    </div>
                    <div className="flex gap-4">
                      <div className="space-y-0.5 text-right">
                        <p className="text-[8px] font-sans uppercase tracking-wider text-neutral-400">Expires</p>
                        <p className="text-[11px] font-mono text-neutral-200 font-semibold">{cardExpiry || 'MM/YY'}</p>
                      </div>
                      <div className="text-right flex items-center h-full">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-500 font-sans border border-amber-500/20 px-1.5 py-0.5 rounded bg-amber-500/5">
                          {cardType}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CARD BACK */}
                <div className="absolute w-full h-full rounded-2xl bg-gradient-to-br from-neutral-900 to-neutral-950 text-white flex flex-col justify-between border border-white/10 rotate-y-180 backface-hidden shadow-xl overflow-hidden py-6">
                  {/* Magnetic Strip */}
                  <div className="w-full bg-neutral-950 h-10 border-t border-b border-white/5"></div>
                  
                  {/* Signature CVV block */}
                  <div className="px-6 flex items-center justify-between gap-4">
                    <div className="flex-1 bg-neutral-100 h-8 text-neutral-800 font-mono text-xs flex items-center justify-end px-3 select-none tracking-widest bg-[linear-gradient(45deg,rgba(0,0,0,0.05)_25%,transparent_25%,transparent_50%,rgba(0,0,0,0.05)_50%,rgba(0,0,0,0.05)_75%,transparent_75%,transparent)] bg-[size:10px_10px]">
                      {fullName ? fullName.substring(0, 15) : 'AURA PRIVILEGE'}
                    </div>
                    <div className="bg-white text-black font-mono text-xs font-bold w-12 h-8 flex items-center justify-center rounded">
                      {cardCvc || '•••'}
                    </div>
                  </div>

                  {/* Aura text disclaimer */}
                  <div className="px-6 text-center">
                    <p className="text-[6px] text-neutral-500 font-sans tracking-wide leading-relaxed">
                      This private card is properties of AURA Studios. Settled under secure dynamic escrow standards. Found cards return to the nearest concierge address.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Form Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5 sm:col-span-3">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Card Number</label>
                <div className="relative">
                  <input
                    id="billing-card-number"
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    onFocus={() => setIsCardFlipped(false)}
                    className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 pl-10 outline-none bg-white font-mono"
                    placeholder="E.G. 4111 2222 3333 4444"
                    maxLength={19}
                    required
                  />
                  <Lock className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[9px] uppercase font-bold text-neutral-400">Expiration Date</label>
                <input
                  id="billing-card-expiry"
                  type="text"
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  onFocus={() => setIsCardFlipped(false)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-mono"
                  placeholder="MM/YY"
                  maxLength={5}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] uppercase font-bold text-neutral-400">CVV / Security Code</label>
                <input
                  id="billing-card-cvc"
                  type="password"
                  maxLength={4}
                  value={cardCvc}
                  onChange={handleCvcChange}
                  onFocus={() => setIsCardFlipped(true)}
                  onBlur={() => setIsCardFlipped(false)}
                  className="w-full border border-neutral-200 focus:border-luxury-dark text-xs p-3 outline-none bg-white font-mono"
                  placeholder="•••"
                  required
                />
              </div>
            </div>
          </div>

        </div>

        {/* Invoice Recap Sidebar (4 Columns) */}
        <div className="lg:col-span-4 bg-neutral-50 border border-neutral-100 p-6 space-y-6">
          <h3 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 border-b border-neutral-200 pb-3 flex items-center space-x-2">
            <ShoppingBag className="w-4 h-4 text-neutral-400" />
            <span>Bag Overview ({cart.length})</span>
          </h3>

          <div className="space-y-4 max-h-48 overflow-y-auto pr-2">
            {cart.map((item) => (
              <div key={item.id} className="flex gap-3 items-center">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-8 h-10 object-cover border border-neutral-200"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 text-[11px] font-light truncate">
                  <p className="font-semibold text-neutral-800 truncate">{item.product.name}</p>
                  <p className="text-neutral-400 text-[9px]">
                    Qty: {item.quantity} &bull; Size: {item.selectedSize}
                  </p>
                </div>
                <span className="text-xs font-semibold text-neutral-700">${item.product.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="space-y-3.5 text-xs pt-4 border-t border-neutral-200">
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Subtotal</span>
              <span>${subtotal}</span>
            </div>
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Secure Shipping</span>
              <span>{shipping === 0 ? 'Complimentary' : `$${shipping}`}</span>
            </div>
            <div className="flex justify-between text-neutral-500 font-light">
              <span>Editorial Tax (8%)</span>
              <span>${tax}</span>
            </div>
            <div className="flex justify-between text-luxury-dark font-bold border-t border-neutral-200 pt-3.5 text-sm">
              <span>Final Total</span>
              <span>${grandTotal}</span>
            </div>
          </div>

          <button
            id="place-order-button"
            type="submit"
            className="w-full h-12 bg-luxury-dark hover:bg-neutral-800 text-white transition-colors text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Complete Order Transaction</span>
          </button>

          <p className="text-[9px] text-center text-neutral-400 font-light leading-relaxed">
            Locked & shielded by standard AES-256 cloud encryption. All transaction ledgers are trace-hashed on authorization.
          </p>
        </div>

      </form>
    </div>
  );
}
