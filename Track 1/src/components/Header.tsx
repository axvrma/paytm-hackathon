import { Bell, Search, Menu } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex justify-between items-center w-full"
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src="https://api.dicebear.com/8.x/notionists/svg?seed=Felix&backgroundColor=b6e3f4"
            alt="Profile"
            className="avatar"
          />
          <span
            className="absolute rounded-full"
            style={{
              width: 12,
              height: 12,
              background: 'var(--success)',
              border: '2px solid var(--bg-primary)',
              bottom: 0,
              right: 0
            }}
          />
        </div>
        <div className="flex col">
          <span className="text-secondary text-xs">Good morning ☀️</span>
          <span className="font-bold text-lg">Aryan Sharma</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="glass-button" style={{ width: 44, height: 44, borderRadius: '50%' }}>
          <Search size={20} />
        </button>
        <button className="glass-button relative" style={{ width: 44, height: 44, borderRadius: '50%' }}>
          <Bell size={20} />
          <span
            className="absolute text-xs flex justify-center items-center"
            style={{
              top: -2,
              right: -2,
              width: 16,
              height: 16,
              background: 'var(--danger)',
              borderRadius: '50%',
              fontSize: '10px',
              fontWeight: 700
            }}
          >
            2
          </span>
        </button>
      </div>
    </motion.header>
  );
}
