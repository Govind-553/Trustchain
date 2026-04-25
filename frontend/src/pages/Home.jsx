import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full py-24 flex flex-col items-center text-center px-6">
        <div className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-wider text-primary uppercase bg-primary/10 rounded-full border border-primary/20">
          AI-Powered Security
        </div>
        <h1 className="max-w-4xl text-5xl md:text-7xl font-extrabold mb-8 leading-tight">
          Secure P2P Crypto Escrow <br />
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Powered by Fraud Intelligence
          </span>
        </h1>
        <p className="max-w-2xl text-gray-400 text-lg md:text-xl mb-12">
          TrustChain uses decentralized smart contracts and advanced AI to ensure every trade is safe, transparent, and verified.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/dashboard" className="px-10 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-lg shadow-xl shadow-primary/20 transition">
            Get Started
          </Link>
          <a href="#features" className="px-10 py-4 border border-gray-800 hover:border-gray-700 text-white rounded-xl font-bold text-lg transition">
            Learn More
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="w-full max-w-7xl py-24 px-6 grid md:grid-cols-3 gap-8">
        <div className="p-8 bg-gray-900 border border-gray-800 rounded-3xl">
          <div className="w-12 h-12 bg-primary/20 text-primary rounded-2xl flex items-center justify-center text-2xl mb-6">🛡️</div>
          <h3 className="text-xl font-bold mb-4">On-Chain Escrow</h3>
          <p className="text-gray-400">Funds are locked in transparent smart contracts. No middlemen, no centralized risks.</p>
        </div>
        <div className="p-8 bg-gray-900 border border-gray-800 rounded-3xl">
          <div className="w-12 h-12 bg-secondary/20 text-secondary rounded-2xl flex items-center justify-center text-2xl mb-6">🤖</div>
          <h3 className="text-xl font-bold mb-4">AI Trust Score</h3>
          <p className="text-gray-400">Real-time risk analysis for every user based on historical behavior and fraud patterns.</p>
        </div>
        <div className="p-8 bg-gray-900 border border-gray-800 rounded-3xl">
          <div className="w-12 h-12 bg-success/20 text-success rounded-2xl flex items-center justify-center text-2xl mb-6">⚡</div>
          <h3 className="text-xl font-bold mb-4">Fast Disputes</h3>
          <p className="text-gray-400">AI-assisted resolution logic ensures disputes are handled fairly and efficiently.</p>
        </div>
      </section>
    </div>
  );
};

export default Home;
