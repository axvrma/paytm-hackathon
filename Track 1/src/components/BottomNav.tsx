import { Home, IndianRupee, PieChart, Users, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

export default function BottomNav() {
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.5 }}
      style={{
        position: 'fixed',
        bottom: 24,
        left: 0,
        right: 0,
        zIndex: 50,
        margin: '0 auto',
        maxWidth: 400,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 20px'
      }}
    >
      <div 
        className="glass-panel w-full" 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-around', 
          alignItems: 'center', 
          padding: '16px 20px',
          borderRadius: 40,
          background: 'var(--glass-bg)',
          boxShadow: '0 20px 40px rgba(0,0,0,0.06)'
        }}
      >
        <button className="flex col items-center gap-1" style={{ border: 'none', background: 'transparent', color: 'var(--accent-blue)', cursor: 'pointer' }}>
          <Home size={24} color="var(--accent-blue)" />
        </button>
        <button className="flex col items-center gap-1 text-secondary" style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <IndianRupee size={24} />
        </button>
        
        <div style={{ position: 'relative', marginTop: -40 }}>
          <button 
            className="flex items-center justify-center p-4 bg-gradient" 
            style={{ 
              borderRadius: '50%', 
              border: 'none', 
              color: '#fff',
              boxShadow: '0 12px 24px rgba(37, 99, 235, 0.3)',
              transform: 'scale(1.2)',
              cursor: 'pointer'
            }}
          >
            <div style={{ background: '#fff', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#2563eb', fontSize: 18, fontWeight: 'bold', marginTop: -2 }}>+</span>
            </div>
          </button>
        </div>

        <button className="flex col items-center gap-1 text-secondary" style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <PieChart size={24} />
        </button>
        <button className="flex col items-center gap-1 text-secondary" style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <Settings size={24} />
        </button>
      </div>
    </motion.div>
  );
}
