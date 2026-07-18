import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Send, Instagram, Twitter, Compass } from 'lucide-react';

export default function Footer() {
  const { addToast } = useAppStore();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      addToast(`Thank you! Subscription confirmed for ${email}`, 'success');
      setEmail('');
    } else {
      addToast('Please enter a valid email address.', 'error');
    }
  };

  return (
    <footer id="app-footer" className="bg-luxury-dark text-[#D9D9D9] font-sans border-t border-neutral-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Column 1 - Brand Info */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="luxury-title text-3xl tracking-[0.25em] text-white">AURA</h3>
            <p className="text-xs leading-relaxed text-neutral-400 font-light">
              Crafted with strict aesthetic discipline and architectural precision. Timeless fashion carefully curated for modern luxury living.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="text-neutral-400 hover:text-white transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4 stroke-[1.5]" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-white transition-colors" aria-label="Twitter">
                <Twitter className="w-4 h-4 stroke-[1.5]" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-white transition-colors" aria-label="Pinterest">
                <Compass className="w-4 h-4 stroke-[1.5]" />
              </a>
            </div>
          </div>

          {/* Column 2 - Collections */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold tracking-[0.15em] uppercase text-white">Collections</h4>
            <ul className="space-y-2.5 text-xs text-neutral-400 font-light">
              <li>
                <button
                  onClick={() => useAppStore.getState().setView('shop', { categorySlug: 'new-arrivals' })}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  onClick={() => useAppStore.getState().setView('shop', { categorySlug: 'womenswear' })}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Womenswear
                </button>
              </li>
              <li>
                <button
                  onClick={() => useAppStore.getState().setView('shop', { categorySlug: 'menswear' })}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Menswear
                </button>
              </li>
              <li>
                <button
                  onClick={() => useAppStore.getState().setView('shop', { categorySlug: 'accessories' })}
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Fine Accessories
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3 - Assistance */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold tracking-[0.15em] uppercase text-white">Client Services</h4>
            <ul className="space-y-2.5 text-xs text-neutral-400 font-light">
              <li><a href="#" className="hover:text-white transition-colors">Contact Support</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Sizing Advisors</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Store Locators</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Private Appointments</a></li>
            </ul>
          </div>

          {/* Column 4 - Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold tracking-[0.15em] uppercase text-white">Newsletter</h4>
            <p className="text-xs leading-relaxed text-neutral-400 font-light">
              Subscribe to unlock early access to new collections, lookbooks, and private editorial sales.
            </p>
            <form onSubmit={handleSubscribe} className="flex border-b border-neutral-700 pb-1.5 pt-1">
              <input
                id="footer-email-input"
                type="email"
                placeholder="YOUR EMAIL"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent border-none text-xs outline-none w-full placeholder-neutral-500 tracking-wider text-white"
                required
              />
              <button
                id="footer-subscribe-submit"
                type="submit"
                className="text-neutral-400 hover:text-white transition-colors p-1 cursor-pointer"
                aria-label="Subscribe"
              >
                <Send className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-neutral-800 mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-neutral-500 tracking-wider uppercase font-light">
          <p id="footer-copyright">
            &copy; {new Date().getFullYear()} AURA Apparel Corp. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Accessibility</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
