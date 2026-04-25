import React from 'react';
import { Link } from 'react-router-dom';
import WalletConnect from './WalletConnect';

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 bg-gray-950 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-8">
        <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          TrustChain
        </Link>
        <div className="hidden md:flex items-center gap-6 text-gray-400">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
        </div>
      </div>
      <WalletConnect />
    </nav>
  );
};

export default Navbar;
