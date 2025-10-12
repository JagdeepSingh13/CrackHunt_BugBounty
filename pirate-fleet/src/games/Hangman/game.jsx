import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from 'react-router-dom';
import styles from './hangman.module.css';
import axios from 'axios';

const words = [
  "JAVASCRIPT", "REACT", "DEVELOPER", "COMPUTER", "ALGORITHM",
  "VARIABLE", "OBJECT", "STRING", "NUMBER", "BOOLEAN",
  "FUNCTION", "ARRAY", "METHOD", "CLASS", "MODULE"
];

const Hangman = () => {
  const { id } = useParams();
  const currentLevel = parseInt(id) || 1;
  
  const [gameState, setGameState] = useState('start'); // 'start', 'playing', 'won', 'lost'
  const [word, setWord] = useState("");
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [moves, setMoves] = useState(0);
  
  const navigate = useNavigate();
  const maxMistakes = 6;

  const updateUserScore = async () => {
    const endTime = Date.now();
    const completionTime = Math.floor((endTime - startTime) / 1000);
    
    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post(
        'http://localhost:8000/api/games/update-progress',
        {
          levelId: currentLevel,
          completionTime,
          isCompleted: true,
          moves: moves,
          score: calculateScore()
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
    const baseScore = 100;
    const mistakePenalty = mistakes * 10;
    const timeBonus = Math.max(0, 50 - Math.floor((Date.now() - startTime) / 1000));
    return Math.max(0, baseScore - mistakePenalty + timeBonus);
  };

  const startGame = () => {
    const randomWord = words[Math.floor(Math.random() * words.length)];
    setWord(randomWord);
    setGameState('playing');
    setStartTime(Date.now());
    setGuessedLetters([]);
    setMistakes(0);
    setMoves(0);
  };

  const handleGuess = (letter) => {
    if (gameState !== 'playing' || guessedLetters.includes(letter)) return;

    setGuessedLetters(prevLetters => [...prevLetters, letter]);
    setMoves(prev => prev + 1);

    if (!word.includes(letter)) {
      setMistakes(prevMistakes => prevMistakes + 1);
    }
  };

  const displayWord = () => {
    return word
      .split("")
      .map(letter => (guessedLetters.includes(letter) ? letter : "_"))
      .join(" ");
  };

  const resetGame = () => {
    setGameState('start');
    setGuessedLetters([]);
    setMistakes(0);
    setMoves(0);
    setWord("");
  };

  // Check Win/Lose Conditions
  useEffect(() => {
    if (gameState !== 'playing') return;

    if (mistakes >= maxMistakes) {
      setGameState('lost');
    } else if (word && word.split("").every(letter => guessedLetters.includes(letter))) {
      setGameState('won');
    }
  }, [mistakes, guessedLetters, word, gameState]);

  // Keyboard Letters
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <div className={styles.container}>
      {/* Start Screen */}
      {gameState === 'start' && (
        <div className={styles.screen}>
          <h1 className={styles.title}>HANGMAN</h1>
          <p className={styles.subtitle}>Word Guessing Game</p>
          
          <div className={styles.instructions}>
            <h3 className={styles.instructionsTitle}>How to Play:</h3>
            <ul className={styles.instructionsList}>
              <li className={styles.instructionsItem}>Guess letters to reveal the hidden word</li>
              <li className={styles.instructionsItem}>You have 6 chances before you lose</li>
              <li className={styles.instructionsItem}>Each wrong guess adds a part to the hangman</li>
              <li className={styles.instructionsItem}>Win by guessing all letters correctly</li>
            </ul>
          </div>

          <button className={`${styles.button} ${styles.startButton}`} onClick={startGame}>
            Start Game
          </button>
        </div>
      )}

      {/* Playing Screen */}
      {gameState === 'playing' && (
        <div className={styles.gameContainer}>
          <div className={styles.gameInfo}>
            <span>Mistakes: {mistakes} / {maxMistakes}</span>
            <span>Moves: {moves}</span>
          </div>

          <div className={styles.wordDisplay}>
            {displayWord()}
          </div>

          {/* Hangman SVG */}
          <svg className={styles.hangmanDrawing} viewBox="0 0 200 250">
            {/* Base */}
            <line x1="20" y1="230" x2="180" y2="230" className={styles.hangmanPart} />
            {/* Pole */}
            <line x1="50" y1="230" x2="50" y2="20" className={styles.hangmanPart} />
            {/* Top bar */}
            <line x1="50" y1="20" x2="130" y2="20" className={styles.hangmanPart} />
            {/* Rope */}
            <line x1="130" y1="20" x2="130" y2="50" className={styles.hangmanPart} />
            
            {/* Head */}
            {mistakes >= 1 && (
              <circle cx="130" cy="70" r="20" className={styles.hangmanPart} />
            )}
            {/* Body */}
            {mistakes >= 2 && (
              <line x1="130" y1="90" x2="130" y2="150" className={styles.hangmanPart} />
            )}
            {/* Left Arm */}
            {mistakes >= 3 && (
              <line x1="130" y1="110" x2="100" y2="130" className={styles.hangmanPart} />
            )}
            {/* Right Arm */}
            {mistakes >= 4 && (
              <line x1="130" y1="110" x2="160" y2="130" className={styles.hangmanPart} />
            )}
            {/* Left Leg */}
            {mistakes >= 5 && (
              <line x1="130" y1="150" x2="110" y2="180" className={styles.hangmanPart} />
            )}
            {/* Right Leg */}
            {mistakes >= 6 && (
              <line x1="130" y1="150" x2="150" y2="180" className={styles.hangmanPart} />
            )}
          </svg>

          {/* Keyboard */}
          <div className={styles.keyboard}>
            {alphabet.map(letter => {
              const isGuessed = guessedLetters.includes(letter);
              const isCorrect = isGuessed && word.includes(letter);
              const isIncorrect = isGuessed && !word.includes(letter);
              
              return (
                <button
                  key={letter}
                  onClick={() => handleGuess(letter)}
                  disabled={isGuessed}
                  className={`${styles.letterButton} ${
                    isCorrect ? styles.correct : isIncorrect ? styles.incorrect : ''
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Win Modal */}
      {gameState === 'won' && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modal} ${styles.win}`}>
            <h3>🎉 Congratulations! 🎉</h3>
            <p>You guessed the word!</p>
            <div className={styles.winStats}>
              <p>Word: <strong>{word}</strong></p>
              <p>Moves: <strong>{moves}</strong></p>
              <p>Mistakes: <strong>{mistakes}</strong></p>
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
            <h3>😢 Game Over! 😢</h3>
            <p>You ran out of chances!</p>
            <div className={styles.winStats}>
              <p>The word was: <strong>{word}</strong></p>
              <p>Moves: <strong>{moves}</strong></p>
              <p>Mistakes: <strong>{mistakes}</strong></p>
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

export default Hangman;
