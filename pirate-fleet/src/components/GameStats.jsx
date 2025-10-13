import React, { useState, useEffect } from 'react';
import './GameStats.css';

const GameStats = () => {
  const [stats, setStats] = useState({
    totalGames: 0,
    totalPlayers: 0,
    totalScore: 0,
    activeGames: 0
  });

  useEffect(() => {
    // Simulate real-time stats updates
    const interval = setInterval(() => {
      setStats(prev => ({
        totalGames: prev.totalGames + Math.floor(Math.random() * 3),
        totalPlayers: prev.totalPlayers + Math.floor(Math.random() * 2),
        totalScore: prev.totalScore + Math.floor(Math.random() * 100),
        activeGames: Math.floor(Math.random() * 50) + 10
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="game-stats">
      <div className="stat-item">
        <div className="stat-icon">🎮</div>
        <div className="stat-content">
          <div className="stat-number">{stats.totalGames.toLocaleString()}</div>
          <div className="stat-label">Games Played</div>
        </div>
      </div>
      <div className="stat-item">
        <div className="stat-icon">👥</div>
        <div className="stat-content">
          <div className="stat-number">{stats.totalPlayers.toLocaleString()}</div>
          <div className="stat-label">Active Pirates</div>
        </div>
      </div>
      <div className="stat-item">
        <div className="stat-icon">💎</div>
        <div className="stat-content">
          <div className="stat-number">{stats.totalScore.toLocaleString()}</div>
          <div className="stat-label">Total Treasure</div>
        </div>
      </div>
      <div className="stat-item">
        <div className="stat-icon">⚡</div>
        <div className="stat-content">
          <div className="stat-number">{stats.activeGames}</div>
          <div className="stat-label">Live Battles</div>
        </div>
      </div>
    </div>
  );
};

export default GameStats;
