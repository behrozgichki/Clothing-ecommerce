import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { User, Mail, Lock, History, MapPin, KeyRound, LogOut, Loader2 } from 'lucide-react';

export default function ProfileView() {
  const { currentUser, isLoggingIn, login, signUp, logout, orders, isSupabaseMode } = useAppStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      useAppStore.getState().addToast('Please enter a valid email.', 'error');
      return;
    }
    if (isRegister) {
      if (!fullName) {
        useAppStore.getState().addToast('Please enter your full name.', 'error');
        return;
      }
      await signUp(email, password, fullName);
    } else {
      await login(email, password);
    }
  };

  // If user is logged out, show elegant luxury log in screen
  if (!currentUser) {
    return (
      <div id="auth-screen" className="max-w-md mx-auto px-4 py-20 font-sans">
        {!isSupabaseMode && (
          <div className="bg-[#F5F5F0] border border-black/10 p-5 mb-6 text-neutral-700 font-sans text-xs font-light leading-relaxed">
            <p className="font-semibold uppercase tracking-widest text-[9px] text-[#064E3B] mb-1.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#064E3B]"></span>
              Sandbox Local Mode
            </p>
            <p>
              Supabase configurations are not detected in the environment. To connect your actual Database and Authentication system, configure <code className="font-mono bg-neutral-200/50 px-1 py-0.5 rounded text-[11px]">VITE_SUPABASE_URL</code> and <code className="font-mono bg-neutral-200/50 px-1 py-0.5 rounded text-[11px]">VITE_SUPABASE_ANON_KEY</code>.
            </p>
          </div>
        )}

        <div className="border border-black/10 p-8 bg-white space-y-6">
          <div className="text-center space-y-2">
            <h1 className="luxury-title text-3xl font-light text-luxury-dark uppercase tracking-widest">
              AURA<span className="text-luxury-emerald font-bold">.</span>
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-400">
              {isRegister ? 'Create Member Account' : 'Sign In to Studio'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Full Name</label>
                <div className="relative border border-neutral-200 focus-within:border-luxury-dark transition-colors p-2.5 flex items-center gap-3">
                  <User className="w-4 h-4 text-neutral-400 shrink-0" />
                  <input
                    id="auth-name-input"
                    type="text"
                    placeholder="E.G. ALEXANDRA K."
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-transparent border-none text-xs outline-none w-full placeholder-neutral-300"
                    required={isRegister}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400">Email Address</label>
              <div className="relative border border-neutral-200 focus-within:border-luxury-dark transition-colors p-2.5 flex items-center gap-3">
                <Mail className="w-4 h-4 text-neutral-400 shrink-0" />
                <input
                  id="auth-email-input"
                  type="email"
                  placeholder="E.G. BEHROZ@EXAMPLE.COM"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent border-none text-xs outline-none w-full placeholder-neutral-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 flex justify-between">
                <span>Password</span>
                {!isRegister && (
                  <button type="button" className="text-[9px] lowercase text-neutral-400 hover:text-luxury-dark">
                    forgot password?
                  </button>
                )}
              </label>
              <div className="relative border border-neutral-200 focus-within:border-luxury-dark transition-colors p-2.5 flex items-center gap-3">
                <Lock className="w-4 h-4 text-neutral-400 shrink-0" />
                <input
                  id="auth-password-input"
                  type="password"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent border-none text-xs outline-none w-full placeholder-neutral-300"
                  required
                />
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isLoggingIn}
              className="w-full h-12 bg-luxury-dark text-white hover:bg-neutral-800 text-xs font-semibold uppercase tracking-widest cursor-pointer flex items-center justify-center space-x-2 transition-colors mt-6"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <span>{isRegister ? 'Register Account' : 'Authenticate'}</span>
              )}
            </button>
          </form>

          <div className="text-center">
            <button
              id="auth-toggle-view"
              onClick={() => setIsRegister(!isRegister)}
              className="text-xs text-neutral-500 hover:text-luxury-dark cursor-pointer font-light transition-colors"
            >
              {isRegister ? 'Already have an account? Sign In' : "Don't have an account? Register"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If user is logged in, show Profile and orders history
  return (
    <div id="profile-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <div className="border-b border-black/10 pb-6 mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-3">
            <p className="text-[10px] uppercase tracking-[0.25em] font-semibold text-neutral-400">
              AURA Membership Suite
            </p>
            {isSupabaseMode ? (
              <span className="px-2 py-0.5 bg-[#064E3B]/10 text-[#064E3B] text-[8px] font-semibold tracking-widest uppercase border border-[#064E3B]/20">
                Supabase Mode
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-amber-50 text-amber-800 text-[8px] font-semibold tracking-widest uppercase border border-amber-200">
                Sandbox Mode
              </span>
            )}
          </div>
          <h1 className="luxury-title text-3xl font-light text-luxury-dark mt-1">
            Welcome back, {currentUser.fullName || 'Member'}
          </h1>
        </div>
        <button
          id="profile-logout-btn"
          onClick={logout}
          className="px-4 py-2 border border-neutral-200 hover:border-rose-600 hover:text-rose-600 transition-colors text-xs font-semibold uppercase tracking-wider cursor-pointer flex items-center space-x-2"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Profile details Left Bar (4 Columns) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border border-black/10 p-6 bg-white space-y-6">
            <div className="flex items-center space-x-4">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName || 'Member'}
                  className="w-16 h-16 rounded-full object-cover border border-black/10"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center text-luxury-dark text-xl font-light">
                  {currentUser.fullName?.[0] || currentUser.email[0].toUpperCase()}
                </div>
              )}
              <div>
                <h3 className="font-semibold text-neutral-800">{currentUser.fullName || 'Studio Member'}</h3>
                <p className="text-[10px] text-neutral-400 font-medium font-mono uppercase">{currentUser.email}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-black/10 space-y-4 text-xs font-light">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Member ID:</span>
                <span className="font-mono text-[10px] font-semibold">{currentUser.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Joined Studio:</span>
                <span>{currentUser.createdAt}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Security Rank:</span>
                <span className="text-emerald-600 font-semibold uppercase tracking-wider text-[10px]">VERIFIED ATHENA</span>
              </div>
            </div>
          </div>

          {/* Quick Mock Address Card */}
          <div className="border border-black/10 p-6 bg-white space-y-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center space-x-2">
              <MapPin className="w-3.5 h-3.5 text-neutral-400" />
              <span>Default Delivery Address</span>
            </h4>
            <div className="text-xs text-neutral-600 space-y-1 font-light">
              <p className="font-semibold text-neutral-800">{currentUser.fullName || 'Behroz Gichki'}</p>
              <p>124 Silk Road Boulevard, Suite 500</p>
              <p>Aura Heights, CA 90210</p>
              <p>United States</p>
            </div>
          </div>
        </div>

        {/* Orders Tracking Details Right Bar (8 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-black/10 p-6 bg-white space-y-6">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-neutral-400 flex items-center space-x-2 border-b border-black/10 pb-3">
              <History className="w-3.5 h-3.5 text-neutral-400" />
              <span>Purchase History & Invoice Ledgers ({orders.length})</span>
            </h4>

            {orders.length === 0 ? (
              <div id="no-orders-prompt" className="text-center py-12 text-neutral-400 text-xs font-light space-y-2">
                <p>No transactions registered under your account yet.</p>
                <p className="text-[10px] text-neutral-300">Place an order to see its tracking coordinates and full receipt summary.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((ord) => (
                  <div key={ord.id} id={`order-card-${ord.id}`} className="border border-black/10 p-5 rounded-none space-y-4">
                    <div className="flex flex-wrap justify-between items-center text-xs border-b border-black/10 pb-3 gap-2">
                      <div className="space-y-1">
                        <p className="text-neutral-400">Order ID</p>
                        <p className="font-mono text-[10px] font-semibold">{ord.id}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-neutral-400">Date Placed</p>
                        <p>{ord.createdAt.split('T')[0]}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-neutral-400">Total Charged</p>
                        <p className="font-semibold text-neutral-800">${ord.totalAmount}</p>
                      </div>
                      <div className="space-y-1 text-right">
                        <p className="text-neutral-400">Status</p>
                        <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[9px] uppercase tracking-wider font-semibold rounded-full">
                          {ord.status}
                        </span>
                      </div>
                    </div>

                    {/* Order items thumbnail list */}
                    <div className="space-y-3">
                      {ord.items?.map((it) => (
                        <div key={it.id} className="flex gap-4 items-center">
                          <img
                            src={it.productImage}
                            alt={it.productName}
                            className="w-10 h-12 object-cover border border-black/10"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 text-xs font-light">
                            <p className="font-semibold text-neutral-800">{it.productName}</p>
                            <p className="text-neutral-400 text-[10px]">
                              Qty: {it.quantity} &bull; Size: {it.selectedSize}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-neutral-700">${it.priceAtPurchase * it.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
