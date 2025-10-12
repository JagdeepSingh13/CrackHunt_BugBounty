import React, { useEffect, useState } from "react";
import axios from "axios";
import "./LeaderboardPage.css";

const LeaderboardPage = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Demo data - replace with actual API call
  const demoData = [
    { rank: 1, username: "CAP'N HARIBO", score: 1600, completedLevels: 16, time: "10:30" },
    { rank: 2, username: "BLACKBEARD", score: 1450, completedLevels: 15, time: "12:15" },
    { rank: 3, username: "ANNE BONNY", score: 1380, completedLevels: 14, time: "11:45" },
    { rank: 4, username: "CALICO JACK", score: 1200, completedLevels: 13, time: "15:20" },
    { rank: 5, username: "MARY READ", score: 1150, completedLevels: 12, time: "14:30" },
    { rank: 6, username: "HENRY MORGAN", score: 1050, completedLevels: 11, time: "16:10" },
    { rank: 7, username: "BARBAROSSA", score: 980, completedLevels: 10, time: "17:05" },
    { rank: 8, username: "GRACE O'MALLEY", score: 890, completedLevels: 9, time: "18:20" },
    { rank: 9, username: "EDWARD TEACH", score: 820, completedLevels: 8, time: "19:15" },
    { rank: 10, username: "LONG JOHN SILVER", score: 750, completedLevels: 7, time: "20:30" }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setLeaderboard(demoData);
      setLoading(false);
    }, 500);
  }, []);

  const getMedalIcon = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  return (
    <div className="leaderboard-page-container">
      <div className="leaderboard-bg">
        {/* <img src="/pirate-map-bg.jpg" alt="Background" className="bg-image" /> */}
      </div>

      <div className="leaderboard-content">
        <div className="leaderboard-header">
          <h1 className="leaderboard-title">🏆 PIRATE LEADERBOARD 🏆</h1>
          <p className="leaderboard-subtitle">Top Treasure Hunters of the Seven Seas</p>
        </div>

        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading rankings...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p>⚠️ {error}</p>
          </div>
        ) : (
          <div className="leaderboard-table-container">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>PIRATE NAME</th>
                  <th>SCORE</th>
                  <th>LEVELS</th>
                  <th>TIME</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((player) => (
                  <tr key={player.rank} className={player.rank <= 3 ? "top-three" : ""}>
                    <td className="rank-cell">
                      <span className="medal">{getMedalIcon(player.rank)}</span>
                    </td>
                    <td className="name-cell">{player.username}</td>
                    <td className="score-cell">{player.score} 💎</td>
                    <td className="levels-cell">{player.completedLevels}/16</td>
                    <td className="time-cell">{player.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardPage;
