import React, { useMemo } from "react";
import useGameProgress from "./hooks/useGameProgress";
import "./GameWrapper.css";

import Hangman from "./games/Hangman/game";
import Minesweeper from "./games/Minesweeper/game";
import Simon from "./games/Simon/game";
import Sliding from "./games/Sliding/game";
import FlappyBird from "./games/Flappy/game";
import PegSolitaire from "./games/Peg/game";
import LightsOut from "./games/LightsOut/game";
import Mastermind from "./games/Mastermind/game";
import MazeRunner from "./games/maze/game";
import Reversi from "./games/reversi/game";
import Sudoku from "./games/Sudoku/game";
import Wordle from "./games/Wordle/game";
import TowerOfHanoi from "./games/TowerofHanoi/game";
import Kakuro from "./games/kokuro/game";
import TicTacToe from "./games/TicTacToe/game";
import HexGame from "./games/hex/game";

const gameRegistry = {
	1: {
		title: "Hangman",
		description: "Guess the word before time runs out",
		component: Hangman,
	},
	2: {
		title: "Minesweeper",
		description: "Clear the board without hitting mines",
		component: Minesweeper,
	},
	3: {
		title: "Simon Says",
		description: "Follow the pattern sequence",
		component: Simon,
	},
	4: {
		title: "Sliding Puzzle",
		description: "Solve the tile puzzle",
		component: Sliding,
	},
	5: {
		title: "Flappy Bird",
		description: "Navigate through obstacles",
		component: FlappyBird,
	},
	6: {
		title: "Peg Solitaire",
		description: "Jump pegs to clear the board",
		component: PegSolitaire,
	},
	7: {
		title: "Lights Out",
		description: "Turn off all the lights",
		component: LightsOut,
	},
	8: {
		title: "Mastermind",
		description: "Crack the color code",
		component: Mastermind,
	},
	9: {
		title: "Maze Runner",
		description: "Find your way out",
		component: MazeRunner,
	},
	10: {
		title: "Reversi",
		description: "Flip tiles to dominate",
		component: Reversi,
	},
	11: {
		title: "Sudoku",
		description: "Fill the grid logically",
		component: Sudoku,
	},
	12: {
		title: "Word Guess",
		description: "Guess the 5-letter word",
		component: Wordle,
	},
	13: {
		title: "Tower of Hanoi",
		description: "Move all disks to the target",
		component: TowerOfHanoi,
	},
	14: {
		title: "Kakuro",
		description: "Number crossword puzzle",
		component: Kakuro,
	},
	15: {
		title: "Tic-Tac-Toe",
		description: "Classic 3x3 strategy",
		component: TicTacToe,
	},
	16: {
		title: "Hex",
		description: "Connect your sides",
		component: HexGame,
	},
};

const GameWrapper = () => {
	const { currentLevel, goBackToMap } = useGameProgress(1);

	const backgroundStyle = useMemo(
		() => ({
			"--game-wrapper-bg-image": `url(${process.env.PUBLIC_URL || ""}/pirate-map-bg.jpg)`,
		}),
		[]
	);

	const currentGame = useMemo(() => gameRegistry[currentLevel], [currentLevel]);

	if (!currentGame) {
		return (
			<div className="game-wrapper" style={backgroundStyle}>
				<div className="game-wrapper__fallback">
					<p>No game found for this level yet.</p>
					<button className="game-wrapper__button" onClick={goBackToMap}>
						Return to Map
					</button>
				</div>
			</div>
		);
	}

	const GameComponent = currentGame.component;

	return (
		<div className="game-wrapper" style={backgroundStyle}>
			<div className="game-wrapper__header">
				<div className="game-wrapper__meta">
					<span>Level {currentLevel}</span>
					<strong>{currentGame.title}</strong>
					<span>{currentGame.description}</span>
				</div>
				<div className="game-wrapper__actions">
					<button className="game-wrapper__button" onClick={goBackToMap}>
						Back to Challenges
					</button>
				</div>
			</div>

			<div className="game-wrapper__content">
				<div className="game-wrapper__card">
					<div className="game-content">
						<GameComponent />
					</div>
				</div>
			</div>
		</div>
	);
};

export default GameWrapper;
