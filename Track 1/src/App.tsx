import React from 'react';
import Header from './components/Header';
import BalanceCard from './components/BalanceCard';
import QuickActions from './components/QuickActions';
import RecentTransactions from './components/RecentTransactions';
import BottomNav from './components/BottomNav';

function App() {
  return (
    <div className="app-container">
      {/* Soft aesthetic background blobs */}
      <div className="glow" style={{ top: '-10vh', left: '-10vw' }}></div>
      <div className="glow purple-glow" style={{ top: '30vh', right: '-20vw' }}></div>
      
      <div className="px-6 py-4 flex col gap-6" style={{ position: 'relative', zIndex: 1 }}>
        <Header />
        <BalanceCard />
        <QuickActions />
        <RecentTransactions />
      </div>
      
      <BottomNav />
    </div>
  );
}

export default App;
