import { useState } from 'react';
import { Eye, EyeOff, Plus, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BalanceCard() {
  const [showBalance, setShowBalance] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.1, type: 'spring' }}
      whileHover={{ scale: 1.02 }}
      className="glass-panel p-6 floating"
      style={{ overflow: 'hidden' }}
    >
      <div 
        className="absolute w-full h-full"
        style={{ 
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(139, 92, 246, 0.05))',
          top: 0, left: 0, pointerEvents: 'none' 
        }} 
      />
      
      <div className="flex justify-between items-center mb-6 relative" style={{ zIndex: 1 }}>
        <div className="flex items-center gap-3">
          <div style={{ 
            height: 32, width: 32, 
            background: 'var(--bg-secondary)', 
            borderRadius: 10, 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
            border: '1px solid var(--glass-border)'
          }}>
            <span style={{ color: '#004C8F', fontWeight: '800', fontSize: 13 }}>H</span>
          </div>
          <span className="font-semibold text-secondary text-sm">HDFC Bank •••• 2271</span>
        </div>
        <button 
          onClick={() => setShowBalance(!showBalance)}
          className="glass-button" 
          style={{ width: 36, height: 36, borderRadius: '50%' }}
        >
          {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>

      <div className="flex col gap-2 relative" style={{ zIndex: 1 }}>
        <p className="text-sm font-semibold text-secondary">Total Balance</p>
        <div className="flex items-center gap-2">
          <span className="text-4xl font-bold font-light text-secondary">₹</span>
          <motion.h1 
            key={showBalance ? "shown" : "hidden"}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold text-gradient"
            style={{ paddingBottom: '4px' }}
          >
            {showBalance ? '1,33,599.19' : '••••••••'}
          </motion.h1>
        </div>
      </div>

      <div className="flex gap-4 mt-6 relative" style={{ zIndex: 1 }}>
        <button className="glass-button w-full py-4 text-sm font-bold flex items-center justify-center gap-2" 
                style={{ border: 'none', background: 'var(--bg-gradient)', color: '#fff', boxShadow: '0 8px 16px rgba(59, 130, 246, 0.3)' }}>
          <Plus size={18} color="#fff" /> Add Money
        </button>
        <button className="glass-button w-full py-4 text-sm font-bold flex items-center justify-center gap-2">
          History <ArrowRight size={18} />
        </button>
      </div>
    </motion.div>
  );
}
