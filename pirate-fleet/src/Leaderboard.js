import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { leaderboardAPI } from "./services/api";
import "./LeaderboardPage.css";

export default function Leaderboard() {
  const [currentPage, setCurrentPage] = useState(0);
  const limit = 10;

  const { data, isLoading, error, refetch } = useQuery(
    ["leaderboard", currentPage],
    () => leaderboardAPI.getLeaderboard(limit, currentPage * limit),
    {
      refetchInterval: 30000, // Refresh every 30 seconds
      staleTime: 10000, // Consider data stale after 10 seconds
    }
  );

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  if (isLoading) {
    return (
      <div className="leaderboard-bg">
        <div className="leaderboard-content">
          <div className="leaderboard-title">⚓ LOADING... ⚓</div>
          <div className="loading-spinner">🔄</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="leaderboard-bg">
        <div className="leaderboard-content">
          <div className="leaderboard-title">⚓ ERROR ⚓</div>
          <div className="error-message">
            Failed to load leaderboard. Please try again.
          </div>
          <button onClick={() => refetch()} className="retry-button">
            🔄 Retry
          </button>
        </div>
      </div>
    );
  }

  const leaderboard = data?.data?.leaderboard || [];
  const totalUsers = data?.data?.totalUsers || 0;
  const totalPages = Math.ceil(totalUsers / limit);

  return (
    <div className="leaderboard-bg">
      <img src="/pirate-map-bg.jpg" alt="Leaderboard Background" className="leaderboard-img" />
      <div className="leaderboard-content">
        <div className="leaderboard-title">⚓ TOP PIRATES ⚓</div>
        <div className="leaderboard-subtitle">Hall of Fame - Treasure Hunters</div>
        
        <div className="leaderboard-stats">
          <div className="stat-item">
            <span className="stat-label">Total Players:</span>
            <span className="stat-value">{totalUsers}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Page:</span>
            <span className="stat-value">{currentPage + 1} of {totalPages}</span>
          </div>
        </div>
        
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>RANK</th>
              <th>PIRATE NAME</th>
              <th>TREASURE</th>
              <th>LEVELS</th>
              <th>PROGRESS</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.length > 0 ? (
              leaderboard.map((pirate, index) => (
                <tr key={pirate.id} className={`rank-${pirate.rank}`}>
                  <td className="rank-cell">
                    {pirate.rank === 1 && "🥇"}
                    {pirate.rank === 2 && "🥈"}
                    {pirate.rank === 3 && "🥉"}
                    {pirate.rank > 3 && pirate.rank}
                  </td>
                  <td className="name-cell">
                    {pirate.username || pirate.name || "Anonymous Pirate"}
                  </td>
                  <td className="score-cell">
                    {pirate.totalScore.toLocaleString()} DUBLOONS
                  </td>
                  <td className="level-cell">
                    {pirate.completedLevels} / {pirate.maxLevel}
                  </td>
                  <td className="progress-cell">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ 
                          width: `${pirate.maxLevel > 0 ? (pirate.completedLevels / pirate.maxLevel) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="no-data">
                  No pirates have claimed treasure yet! Be the first! 🏴‍☠️
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 0}
              className="page-button"
            >
              ⬅️ Previous
            </button>
            
            <span className="page-info">
              Page {currentPage + 1} of {totalPages}
            </span>
            
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages - 1}
              className="page-button"
            >
              Next ➡️
            </button>
          </div>
        )}

        <div className="leaderboard-footer">
          <div className="skull-decoration">💀</div>
          <p>Climb the ranks and claim your treasure!</p>
          <div className="skull-decoration">💀</div>
        </div>
      </div>
    </div>
  );
}
