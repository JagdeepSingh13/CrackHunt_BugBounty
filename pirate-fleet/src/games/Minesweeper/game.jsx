import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import styles from './minesweeper.module.css';
import axios from 'axios';

const Minesweeper = () => {
  // Extract level ID from URL
  const { id } = useParams();
  const currentLevel = parseInt(id) || 2;
  
  // Game States
  const [gameState, setGameState] = useState('start'); // 'start', 'playing', 'won', 'lost'
  const [difficulty, setDifficulty] = useState('easy'); // 'easy', 'medium', 'hard'
  const [grid, setGrid] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [flagged, setFlagged] = useState([]);
  const [mineCount, setMineCount] = useState(0);
  const [flagCount, setFlagCount] = useState(0);
  const [time, setTime] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [moves, setMoves] = useState(0);

  const navigate = useNavigate();

  // Difficulty Settings
  const difficulties = {
    easy: { rows: 8, cols: 8, mines: 10 },
    medium: { rows: 10, cols: 10, mines: 20 },
    hard: { rows: 12, cols: 12, mines: 35 }
  };

  // Backend Integration
  const updateUserScore = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';
      const response = await axios.post(
        `${baseURL}/game/complete/${currentLevel}`,
        {
          completionTime: time * 1000, // Convert to milliseconds
          gameData: { moves, difficulty }
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true
        }
      );
      console.log('Score updated successfully:', response.data);
    } catch (error) {
      console.error('Failed to update score:', error);
    }
  };

  const calculateScore = () => {
    const baseScore = difficulty === 'easy' ? 100 : difficulty === 'medium' ? 200 : 300;
    const timeBonus = Math.max(0, 100 - time);
    const movesPenalty = moves * 0.5;
    return Math.max(0, Math.floor(baseScore + timeBonus - movesPenalty));
  };

  // Timer
  useEffect(() => {
    let interval;
    if (gameState === 'playing') {
      interval = setInterval(() => {
        setTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, startTime]);

  // Generate Grid
  const generateGrid = useCallback((rows, cols, mines) => {
    const newGrid = Array(rows).fill(null).map(() => Array(cols).fill(0));
    
    // Place mines
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const row = Math.floor(Math.random() * rows);
      const col = Math.floor(Math.random() * cols);
      if (newGrid[row][col] !== 'M') {
        newGrid[row][col] = 'M';
        minesPlaced++;
      }
    }

    // Calculate numbers
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (newGrid[r][c] !== 'M') {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newGrid[nr][nc] === 'M') {
                count++;
              }
            }
          }
          newGrid[r][c] = count;
        }
      }
    }

    return newGrid;
  }, []);

  // Start Game
  const startGame = (selectedDifficulty) => {
    const { rows, cols, mines } = difficulties[selectedDifficulty];
    setDifficulty(selectedDifficulty);
    setGrid(generateGrid(rows, cols, mines));
    setRevealed(Array(rows).fill(null).map(() => Array(cols).fill(false)));
    setFlagged(Array(rows).fill(null).map(() => Array(cols).fill(false)));
    setMineCount(mines);
    setFlagCount(0);
    setTime(0);
    setMoves(0);
    setStartTime(Date.now());
    setGameState('playing');
  };

  // Reveal Cell
  const revealCell = (row, col) => {
    if (gameState !== 'playing' || revealed[row][col] || flagged[row][col]) return;

    const newRevealed = revealed.map(r => [...r]);
    const { rows, cols } = difficulties[difficulty];

    const reveal = (r, c) => {
      if (r < 0 || r >= rows || c < 0 || c >= cols || newRevealed[r][c]) return;
      
      newRevealed[r][c] = true;

      if (grid[r][c] === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            reveal(r + dr, c + dc);
          }
        }
      }
    };

    if (grid[row][col] === 'M') {
      // Hit a mine - game over
      newRevealed[row][col] = true;
      setRevealed(newRevealed);
      setGameState('lost');
      return;
    }

    reveal(row, col);
    setRevealed(newRevealed);
    setMoves(prev => prev + 1);

    // Check win condition
    const { mines } = difficulties[difficulty];
    let revealedCount = 0;
    newRevealed.forEach(row => row.forEach(cell => { if (cell) revealedCount++; }));
    if (revealedCount === rows * cols - mines) {
      setGameState('won');
    }
  };

  // Toggle Flag
  const toggleFlag = (row, col, e) => {
    e.preventDefault();
    if (gameState !== 'playing' || revealed[row][col]) return;

    const newFlagged = flagged.map(r => [...r]);
    newFlagged[row][col] = !newFlagged[row][col];
    setFlagged(newFlagged);
    setFlagCount(prev => newFlagged[row][col] ? prev + 1 : prev - 1);
  };

  // Reset Game
  const resetGame = () => {
    setGameState('start');
    setGrid([]);
    setRevealed([]);
    setFlagged([]);
    setMineCount(0);
    setFlagCount(0);
    setTime(0);
    setMoves(0);
  };

  // Get Cell Class
  const getCellClass = (row, col) => {
    if (flagged[row][col]) return `${styles.cell} ${styles.flagged}`;
    if (!revealed[row][col]) return styles.cell;
    if (grid[row][col] === 'M') return `${styles.cell} ${styles.mine}`;
    if (grid[row][col] === 0) return `${styles.cell} ${styles.revealed} ${styles.empty}`;
    return `${styles.cell} ${styles.revealed} ${styles[`num${grid[row][col]}`]}`;
  };

  // Get Grid Class
  const getGridClass = () => {
    if (difficulty === 'easy') return `${styles.grid} ${styles.gridEasy}`;
    if (difficulty === 'medium') return `${styles.grid} ${styles.gridMedium}`;
    return `${styles.grid} ${styles.gridHard}`;
  };

  return (
    <div className={styles.container}>
      {/* Start Screen */}
      {gameState === 'start' && (
        <div className={styles.screen}>
          <h1 className={styles.title}>MINESWEEPER</h1>
          <p className={styles.subtitle}>Clear the minefield!</p>
          
          <div className={styles.instructions}>
            <h3 className={styles.instructionsTitle}>How to Play:</h3>
            <ul className={styles.instructionsList}>
              <li className={styles.instructionsItem}>Click to reveal cells</li>
              <li className={styles.instructionsItem}>Right-click to place flags on mines</li>
              <li className={styles.instructionsItem}>Numbers show adjacent mine count</li>
              <li className={styles.instructionsItem}>Clear all safe cells to win!</li>
            </ul>
          </div>

          <div className={styles.difficultyButtons}>
            <button 
              className={`${styles.button} ${styles.easyButton}`}
              onClick={() => startGame('easy')}
            >
              Easy (8x8, 10 mines)
            </button>
            <button 
              className={`${styles.button} ${styles.mediumButton}`}
              onClick={() => startGame('medium')}
            >
              Medium (10x10, 20 mines)
            </button>
            <button 
              className={`${styles.button} ${styles.hardButton}`}
              onClick={() => startGame('hard')}
            >
              Hard (12x12, 35 mines)
            </button>
          </div>
        </div>
      )}

      {/* Playing Screen */}
      {gameState === 'playing' && (
        <div className={styles.gameContainer}>
          <div className={styles.gameInfo}>
            <span className={styles.infoItem}>
              💣 Mines: {mineCount - flagCount}
            </span>
            <span className={styles.infoItem}>
              🚩 Flags: {flagCount}
            </span>
            <span className={styles.infoItem}>
              ⏱️ Time: {time}s
            </span>
            <span className={styles.infoItem}>
              🎯 Moves: {moves}
            </span>
          </div>

          <div className={getGridClass()}>
            {grid.map((row, rowIndex) => (
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={getCellClass(rowIndex, colIndex)}
                  onClick={() => revealCell(rowIndex, colIndex)}
                  onContextMenu={(e) => toggleFlag(rowIndex, colIndex, e)}
                >
                  {flagged[rowIndex][colIndex] && '🚩'}
                  {revealed[rowIndex][colIndex] && cell !== 0 && cell !== 'M' && cell}
                  {revealed[rowIndex][colIndex] && cell === 'M' && '💣'}
                </div>
              ))
            ))}
          </div>
        </div>
      )}

      {/* Win Modal */}
      {gameState === 'won' && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} ${styles.win}`}>
            <h3>🎉 Victory! 🎉</h3>
            <p>You cleared the minefield!</p>
            <div className={styles.winStats}>
              <p>Difficulty: <strong>{difficulty.toUpperCase()}</strong></p>
              <p>Time: <strong>{time}s</strong></p>
              <p>Moves: <strong>{moves}</strong></p>
              <p>Score: <strong>{calculateScore()}</strong></p>
            </div>
            <div className={styles.modalButtons}>
              <button 
                className={`${styles.button} ${styles.restartButton}`}
                onClick={resetGame}
              >
                Play Again
              </button>
              <button 
                className={`${styles.button} ${styles.nextLevelButton}`}
                onClick={() => {
                  updateUserScore().then(() => {
                    navigate(`/game/${currentLevel + 1}`);
                  });
                }}
              >
                Next Level
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lose Modal */}
      {gameState === 'lost' && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} ${styles.lose}`}>
            <h3>💥 Game Over! 💥</h3>
            <p>You hit a mine!</p>
            <div className={styles.winStats}>
              <p>Difficulty: <strong>{difficulty.toUpperCase()}</strong></p>
              <p>Time: <strong>{time}s</strong></p>
              <p>Moves: <strong>{moves}</strong></p>
            </div>
            <div className={styles.modalButtons}>
              <button 
                className={`${styles.button} ${styles.restartButton}`}
                onClick={resetGame}
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Minesweeper;
