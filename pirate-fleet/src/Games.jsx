import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { gameAPI } from "./services/api";
import "./Games.css";

const Games = () => {
  const { user, loading, isAdmin } = useAuth();
  const [unlockedLevels, setUnlockedLevels] = useState(1);
  const [levelMap, setLevelMap] = useState({});
  const [levelsLoading, setLevelsLoading] = useState(true);
  const [activeLevelRequest, setActiveLevelRequest] = useState(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    if (user?.currentLevel) {
      setUnlockedLevels(user.currentLevel);
    }
  }, [user]);

  useEffect(() => {
    if (loading) {
      return;
    }

    const fetchLevels = async () => {
      try {
        setLevelsLoading(true);
        const response = await gameAPI.getLevels();
        const fetchedLevels = response.data?.data?.levels || [];
        const mapping = fetchedLevels.reduce((acc, level) => {
          acc[level.levelNumber] = {
            id: level.id,
            isUnlocked: level.isUnlocked ?? level.levelNumber <= (user?.currentLevel || 1),
          };
          return acc;
        }, {});
        setLevelMap(mapping);

        if (!user?.currentLevel) {
          const highestUnlocked = fetchedLevels
            .filter((level) => level.isUnlocked)
            .reduce((max, level) => Math.max(max, level.levelNumber), 1);
          setUnlockedLevels(highestUnlocked);
        }
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Failed to load levels", error);
        }
      } finally {
        setLevelsLoading(false);
      }
    };

    fetchLevels();
  }, [loading, user]);

  const games = [
    { id: 1, name: "Hangman", description: "Guess the word before time runs out" },
    { id: 2, name: "Minesweeper", description: "Clear the board without hitting mines" },
    { id: 3, name: "Simon Says", description: "Follow the pattern sequence" },
    { id: 4, name: "Sliding Puzzle", description: "Solve the tile puzzle" },
    { id: 5, name: "Flappy Bird", description: "Navigate through obstacles" },
    { id: 6, name: "Peg Solitaire", description: "Jump pegs to clear the board" },
    { id: 7, name: "Lights Out", description: "Turn off all the lights" },
    { id: 8, name: "Mastermind", description: "Crack the color code" },
    { id: 9, name: "Maze Runner", description: "Find your way out" },
    { id: 10, name: "Reversi", description: "Flip tiles to dominate" },
    { id: 11, name: "Sudoku", description: "Fill the grid logically" },
    { id: 12, name: "Word Guess", description: "Guess the 5-letter word" },
    { id: 13, name: "Tower of Hanoi", description: "Move all disks to the target" },
    { id: 14, name: "Kakuro", description: "Number crossword puzzle" },
    { id: 15, name: "Tic-Tac-Toe", description: "Classic 3x3 strategy" },
    { id: 16, name: "Hex", description: "Connect your sides" }
  ];

  const handleLevelClick = async (levelNumber) => {
    if (!user) {
      navigate("/login");
      return;
    }

  const levelDetails = levelMap[levelNumber];
  const adminOverride = typeof isAdmin === "function" ? isAdmin() : user?.role === "admin";
  const isUnlocked = adminOverride || levelDetails?.isUnlocked || levelNumber <= unlockedLevels;
    const targetLevelId = levelDetails?.id ?? levelNumber;

    if (!isUnlocked) {
      alert(` Complete Level ${levelNumber - 1} first, matey!`);
      return;
    }

    let fallbackMessage = null;

    try {
      setActiveLevelRequest(levelNumber);

      if (levelDetails?.id) {
        await gameAPI.startLevel(levelDetails.id);
      } else if (!adminOverride && process.env.NODE_ENV === "development") {
        console.warn(`No server level id found for level ${levelNumber}. Falling back to client-only mode.`);
      }
    } catch (error) {
      const message = error.response?.data?.message;
      fallbackMessage = message || "Unable to contact the server. Launching the game locally instead.";

      if (process.env.NODE_ENV === "development") {
        console.error("Failed to start level via API", error);
      }
    } finally {
      setActiveLevelRequest(null);

      if (fallbackMessage) {
        alert(fallbackMessage);
      }

      navigate(`/game/${levelNumber}`, { state: { levelId: targetLevelId, offline: adminOverride ? false : !levelDetails?.id || Boolean(fallbackMessage) } });
    }
  };

  const renderGameBox = (game) => {
    const serverState = levelMap[game.id];
    const adminOverride = typeof isAdmin === "function" ? isAdmin() : user?.role === "admin";
    const isUnlocked = adminOverride || serverState?.isUnlocked || game.id <= unlockedLevels;
    const isLoading = activeLevelRequest === game.id;
    return (
      <div 
        key={game.id}
        className={`game-box ${isUnlocked ? 'unlocked' : 'locked'}`}
        onClick={() => !isLoading && handleLevelClick(game.id)}
      >
        <div className="game-number">Level {game.id}</div>
        <h3 className="game-name">{game.name}</h3>
        <p className="game-description">{game.description}</p>
        {!isUnlocked && <div className="lock-icon">🔒</div>}
        {isLoading && <div className="lock-icon" style={{ opacity: 0.6 }}>⏳</div>}
      </div>
    );
  };

  return (
    <div className="games-container">
      <div className="games-bg">
        {/* <img src="/pirate-map-bg.jpg" alt="Background" className="bg-image" /> */}
      </div>

      <div className="games-content">
        <div className="games-header">
          <h1 className="games-title">⚔️ TREASURE CHALLENGES ⚔️</h1>
          <p className="games-subtitle">Complete each challenge to unlock the next treasure</p>
        </div>

        <div className="games-grid">
          {games.map(game => renderGameBox(game))}
        </div>
        {levelsLoading && (
          <div style={{ marginTop: "20px", padding: "10px", background: "rgba(0,0,0,0.5)", borderRadius: "5px" }}>
            <p>Fetching the latest treasure maps...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Games;
