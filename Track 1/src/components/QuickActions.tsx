import { QrCode, Smartphone, Building2, History, Zap, MonitorSmartphone, Car, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';

const topActions = [
  { id: 'scan', icon: QrCode, label: 'Scan & Pay', primary: true },
  { id: 'mobile', icon: Smartphone, label: 'To Mobile' },
  { id: 'bank', icon: Building2, label: 'To Bank' },
  { id: 'history', icon: History, label: 'History' },
];

const bills = [
  { id: 'recharge', icon: MonitorSmartphone, label: 'Recharge' },
  { id: 'electric', icon: Zap, label: 'Electricity' },
  { id: 'fastag', icon: Car, label: 'FASTag' },
  { id: 'wallet', icon: Wallet, label: 'Wallet' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggeredChildren: 0.1, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300 } }
};

export default function QuickActions() {
  return (
    <div className="flex col gap-6 mt-2">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid-actions">
        {topActions.map((action) => (
          <motion.button key={action.id} variants={itemVariants} className="action-item">
            <div className={`action-icon ${action.primary ? 'primary' : ''}`}>
              <action.icon size={26} color={action.primary ? '#fff' : 'var(--accent-blue)'} />
            </div>
            <span className="text-xs font-semibold text-center mt-1">{action.label}</span>
          </motion.button>
        ))}
      </motion.div>

      <div className="glass-panel p-5 mt-2">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-lg font-bold">Recharge & Bills</h2>
          <span className="text-sm font-semibold text-gradient cursor-pointer">View All</span>
        </div>
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid-actions">
          {bills.map((action) => (
            <motion.button key={action.id} variants={itemVariants} className="action-item">
              <div className="action-icon" style={{ borderRadius: '50%', width: 54, height: 54 }}>
                <action.icon size={22} color="var(--accent-purple)" />
              </div>
              <span className="text-xs font-medium text-secondary text-center mt-1">{action.label}</span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
