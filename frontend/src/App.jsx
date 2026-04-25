import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Trade from './pages/Trade';
import Dispute from './pages/Dispute';
import Profile from './pages/Profile';

const App = () => {
  return (
    <BrowserRouter>
      <WalletProvider>
        <AuthProvider>
          <div className="min-h-screen bg-gray-950 text-white selection:bg-primary/30">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/trade/:tradeId" element={<Trade />} />
                <Route path="/dispute/:tradeId" element={<Dispute />} />
                <Route path="/profile/:walletAddress" element={<Profile />} />
              </Routes>
            </main>
          </div>
        </AuthProvider>
      </WalletProvider>
    </BrowserRouter>
  );
};

export default App;
