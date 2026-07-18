import React, { useEffect } from 'react';
import { useAppStore } from './store/useAppStore';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

// Views
import HomeView from './components/HomeView';
import ShopView from './components/ShopView';
import ProductDetailView from './components/ProductDetailView';
import CartView from './components/CartView';
import WishlistView from './components/WishlistView';
import ProfileView from './components/ProfileView';
import CheckoutView from './components/CheckoutView';
import AdminView from './components/AdminView';
import StylistView from './components/StylistView';

import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';

export default function App() {
  const { currentView, initializeAuth } = useAppStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const renderActiveView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView />;
      case 'shop':
        return <ShopView />;
      case 'product-detail':
        return <ProductDetailView />;
      case 'cart':
        return <CartView />;
      case 'wishlist':
        return <WishlistView />;
      case 'profile':
        return <ProfileView />;
      case 'checkout':
        return <CheckoutView />;
      case 'admin':
        return <AdminView />;
      case 'stylist':
        return <StylistView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-luxury-light flex flex-col selection:bg-luxury-dark selection:text-white">
      {/* 1. Global Premium Header */}
      <Navbar />

      {/* 2. Hardware Accelerated Fluid View Container */}
      <main id="app-main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          >
            {renderActiveView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 3. Global Luxury Footer */}
      <Footer />

      {/* 4. Notification Layer */}
      <Toast />
    </div>
  );
}
