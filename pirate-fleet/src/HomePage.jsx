import React from "react";
import { useNavigate } from "react-router-dom";
import ParticleBackground from "./components/ParticleBackground";
import AnimatedCounter from "./components/AnimatedCounter";
import GameStats from "./components/GameStats";
import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="homepage-container">
      {/* Particle Background */}
      <ParticleBackground />

      {/* Background Image */}
      <div className="pirate-bg">
        <img src="/pirate-map-bg.jpg" alt="Pirate Map" className="bg-image" />
      </div>

      {/* Main Content */}
      <div className="homepage-content">
        {/* Top Decorative Banner */}
        <div className="top-banner">
          <div className="banner-flag">🏴‍☠️</div>
          <div className="banner-text">WELCOME ABOARD, MATEY!</div>
          <div className="banner-flag">🏴‍☠️</div>
        </div>

        <div className="title-section">
          <h1 className="main-title">CRACKHUNT</h1>
          <h2 className="subtitle">TREASURE FLEET</h2>
          <p className="tagline">⚔️ Embark on a Journey of Puzzles & Glory ⚔️</p>
        </div>

        {/* Info Cards */}
        <div className="info-cards">
          <div className="info-card">
            <div className="card-icon">🎮</div>
            <h3><AnimatedCounter target={16} /> CHALLENGES</h3>
            <p>Test your wit across diverse puzzles</p>
          </div>
          <div className="info-card">
            <div className="card-icon">🏆</div>
            <h3><AnimatedCounter target={1000} suffix="+" /> PLAYERS</h3>
            <p>Race against other pirates</p>
          </div>
          <div className="info-card">
            <div className="card-icon">💎</div>
            <h3><AnimatedCounter target={50000} suffix="+" /> TREASURES</h3>
            <p>Unlock rewards and glory</p>
          </div>
          <div className="info-card">
            <div className="card-icon">🚀</div>
            <h3>24-HOUR BOUNTY</h3>
            <p>Join the Hacktoberfest challenge!</p>
          </div>
        </div>

        <div className="action-buttons">
          <button className="action-btn primary-btn" onClick={() => navigate("/games")}>
            <span>⚓</span> START YOUR QUEST
          </button>
          <button className="action-btn secondary-btn" onClick={() => navigate("/leaderboard")}>
            <span>🏆</span> VIEW LEADERBOARD
          </button>
        </div>

        {/* Live Game Stats */}
        <GameStats />

        {/* Feature Highlights */}
        <div className="features">
          <div className="feature-item">
            <span className="feature-icon">⚔️</span>
            <span className="feature-text">Brain-Teasing Puzzles</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🗺️</span>
            <span className="feature-text">Epic Adventures</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🎯</span>
            <span className="feature-text">Strategic Challenges</span>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="decorative-ship">
          <svg viewBox="0 0 200 150" className="ship-svg">
            <path d="M50,100 L150,100 L140,120 L60,120 Z" fill="#4a2511" />
            <rect x="95" y="40" width="10" height="60" fill="#2c1810" />
            <polygon points="105,45 105,80 140,62" fill="#1a1a1a" />
            <polygon points="95,50 95,85 60,67" fill="#2a2a2a" />
            <path d="M105,40 L108,35 L105,30" stroke="#ffe680" strokeWidth="2" fill="none" />
          </svg>
        </div>

        <div className="decorative-compass">
          <svg viewBox="0 0 100 100" className="compass-svg">
            <circle cx="50" cy="50" r="40" stroke="#ffe680" strokeWidth="2" fill="none" />
            <circle cx="50" cy="50" r="35" stroke="#ffe680" strokeWidth="1" fill="none" />
            <path d="M50,15 L55,50 L50,50 Z" fill="#ff0000" />
            <path d="M50,85 L55,50 L50,50 Z" fill="#ffffff" />
            <path d="M15,50 L50,45 L50,50 Z" fill="#ffffff" />
            <path d="M85,50 L50,45 L50,50 Z" fill="#ffffff" />
            <circle cx="50" cy="50" r="5" fill="#ffe680" />
            <text x="50" y="12" textAnchor="middle" fontSize="12" fill="#ffe680">N</text>
          </svg>
        </div>

        {/* Treasure Chest */}
        <div className="treasure-chest">
          <svg viewBox="0 0 100 80" className="chest-svg">
            <rect x="10" y="30" width="80" height="40" rx="5" fill="#654321" stroke="#FFD700" strokeWidth="2" />
            <rect x="10" y="30" width="80" height="5" fill="#8B4513" />
            <circle cx="50" cy="50" r="8" fill="#FFD700" />
            <rect x="48" y="42" width="4" height="16" fill="#654321" />
            <path d="M10,30 Q50,10 90,30" fill="#8B4513" stroke="#FFD700" strokeWidth="2" />
          </svg>
        </div>

        {/* Floating Coins */}
        <div className="coin coin-1">💰</div>
        <div className="coin coin-2">💎</div>
        <div className="coin coin-3">🪙</div>
        
        {/* Anchor Decorations */}
        <div className="anchor anchor-left">⚓</div>
        <div className="anchor anchor-right">⚓</div>

        {/* Parchment Corner Effects */}
        <div className="parchment-corner corner-top-left"></div>
        <div className="parchment-corner corner-top-right"></div>
        <div className="parchment-corner corner-bottom-left"></div>
        <div className="parchment-corner corner-bottom-right"></div>
      </div>
    </div>
  );
};

export default HomePage;
