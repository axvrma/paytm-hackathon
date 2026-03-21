import { motion } from 'framer-motion';

const transactions = [
  { id: 1, name: 'Lakshmi V', amount: '-₹1,580', date: 'Today, 08:39 AM', type: 'sent', avatar: 'https://api.dicebear.com/8.x/initials/svg?seed=LV&backgroundColor=e2e8f0&textColor=475569' },
  { id: 2, name: 'Handy Online Sol.', amount: '+₹1,050', date: 'Yesterday', type: 'received', avatar: 'https://api.dicebear.com/8.x/shapes/svg?seed=Handy&backgroundColor=e2e8f0' },
  { id: 3, name: 'Swiggy Instamart', amount: '-₹430', date: 'Yesterday', type: 'sent', avatar: 'https://api.dicebear.com/8.x/shapes/svg?seed=Swiggy&backgroundColor=fee2e2' },
];

export default function RecentTransactions() {
  return (
    <div className="flex col gap-4 mt-6 mb-8">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold">Recent History</h2>
      </div>

      <div className="glass-panel" style={{ borderRadius: 24 }}>
        {transactions.map((tx, idx) => (
          <motion.div
            key={tx.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + idx * 0.1, duration: 0.4 }}
            className="list-item"
          >
            <div className="flex items-center gap-4">
              <img src={tx.avatar} alt={tx.name} className="avatar" style={{ width: 48, height: 48, borderRadius: 18 }} />
              <div className="flex col gap-1">
                <span className="font-semibold text-sm">{tx.name}</span>
                <span className="text-xs text-secondary font-medium">{tx.date}</span>
              </div>
            </div>
            <div className="flex col gap-1" style={{ alignItems: 'flex-end' }}>
              <span className={`font-bold ${tx.type === 'received' ? 'text-success' : ''}`} 
                    style={{ color: tx.type === 'received' ? 'var(--success)' : 'var(--text-primary)' }}>
                {tx.amount}
              </span>
              <span className="text-xs text-secondary font-medium" style={{ textTransform: 'capitalize' }}>
                {tx.type}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
