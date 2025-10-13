import React, { useEffect, useState, useCallback } from "react";
import styles from "./tictactoe.module.css";

const TicTacToe = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [gameStatus, setGameStatus] = useState("In Progress");
  const [winningLine, setWinningLine] = useState([]);
  const [animationPhase, setAnimationPhase] = useState(false);
  const [winner, setWinner] = useState(null);

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: [a, b, c] };
      }
    }

    if (!squares.includes(null)) {
      return { winner: "Draw", line: [] };
    }

    return { winner: null, line: [] };
  };

  const minimax = (currentBoard, depth, isMaximizing) => {
    const result = calculateWinner(currentBoard);
    if (result.winner === "X") return -10 + depth;
    if (result.winner === "O") return 10 - depth;
    if (result.winner === "Draw") return 0;

    let bestScore = isMaximizing ? -Infinity : Infinity;

    for (let i = 0; i < 9; i += 1) {
      if (!currentBoard[i]) {
        currentBoard[i] = isMaximizing ? "O" : "X";
        const score = minimax(currentBoard, depth + 1, !isMaximizing);
        currentBoard[i] = null;
        bestScore = isMaximizing
          ? Math.max(score, bestScore)
          : Math.min(score, bestScore);
      }
    }

    return bestScore;
  };

  const findBestMove = useCallback((currentBoard) => {
    let bestScore = -Infinity;
    let move = -1;

    for (let i = 0; i < 9; i += 1) {
      if (!currentBoard[i]) {
        currentBoard[i] = "O";
        const score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }

    return move;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClick = (index) => {
    if (board[index] || gameStatus !== "In Progress") return;

    setAnimationPhase(false);
    setWinner(null);
    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);

    const result = calculateWinner(newBoard);
    if (result.winner) {
      setGameStatus(result.winner === "Draw" ? "Draw" : "Winner");
      setWinningLine(result.line);
      setAnimationPhase(result.winner !== "Draw");
      setWinner(result.winner === "Draw" ? null : result.winner);
      setIsXNext(false);
      return;
    }

    setIsXNext(false);
  };

  useEffect(() => {
    if (!isXNext && gameStatus === "In Progress") {
      const timer = setTimeout(() => {
        const move = findBestMove([...board]);
        if (move === -1) return;

        const newBoard = [...board];
        newBoard[move] = "O";
        setBoard(newBoard);

        const result = calculateWinner(newBoard);
        if (result.winner) {
          setGameStatus(result.winner === "Draw" ? "Draw" : "Winner");
          setWinningLine(result.line);
          setAnimationPhase(result.winner !== "Draw");
          setWinner(result.winner === "Draw" ? null : result.winner);
        } else {
          setWinner(null);
          setIsXNext(true);
        }
      }, 400);

      return () => clearTimeout(timer);
    }

    return undefined;
  }, [board, gameStatus, isXNext, findBestMove]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setGameStatus("In Progress");
    setWinningLine([]);
    setAnimationPhase(false);
    setWinner(null);
  };

  const statusText = (() => {
    if (gameStatus === "Winner") {
      return `Winner: ${winner}`;
    }
    if (gameStatus === "Draw") {
      return "It's a Draw!";
    }
    return isXNext ? "Your Turn (X)" : "AI Thinking (O)";
  })();

  return (
    <div className={styles.screen}>
      <div className={styles.wrapper}>
        <div className={styles.gameContainer}>
          <h1 className={styles.title}>Tic Tac Toe</h1>

          <div className={styles.statusContainer}>
            <div
              className={`${styles.status} ${gameStatus !== "In Progress" ? styles.statusHighlight : ""}`}
            >
              {statusText}
            </div>
          </div>

          <div className={styles.board}>
            {board.map((cell, index) => (
              <button
                type="button"
                key={index}
                className={[
                  styles.cell,
                  cell === "X" ? styles.xCell : "",
                  cell === "O" ? styles.oCell : "",
                  winningLine.includes(index) ? styles.winningCell : ""
                ].filter(Boolean).join(" ")}
                onClick={() => handleClick(index)}
                disabled={!!cell || gameStatus !== "In Progress"}
              >
                {cell && (
                  <span className={`${styles.cellContent} ${cell === "X" ? styles.xMark : styles.oMark}`}>
                    {cell}
                  </span>
                )}
              </button>
            ))}
          </div>

          <button type="button" className={styles.resetButton} onClick={resetGame}>
            Restart Game
          </button>
        </div>

        {gameStatus === "Winner" && animationPhase && (
          <div className={styles.confettiContainer}>
            {Array.from({ length: 50 }).map((_, i) => (
              <div
                key={i}
                className={styles.confetti}
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  backgroundColor: `hsl(${Math.random() * 360}, 100%, 50%)`,
                }}
              />
            ))}
          </div>
        )}

        <div className={styles.background}>
          <div className={`${styles.bgCircle} ${styles.circle1}`} />
          <div className={`${styles.bgCircle} ${styles.circle2}`} />
          <div className={`${styles.bgCircle} ${styles.circle3}`} />
        </div>
      </div>
    </div>
  );
};

export default TicTacToe;
