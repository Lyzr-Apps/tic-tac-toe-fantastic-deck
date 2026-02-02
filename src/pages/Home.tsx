import React, { useState, useEffect } from 'react';
import { FiRefreshCw } from 'react-icons/fi';

type Player = 'X' | 'O' | null;
type Board = Player[];

interface GameState {
  board: Board;
  currentPlayer: Player;
  winner: Player | 'draw' | null;
  winningLine: number[] | null;
}

interface Scores {
  X: number;
  O: number;
  draws: number;
}

const Home: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    board: Array(9).fill(null),
    currentPlayer: 'X',
    winner: null,
    winningLine: null,
  });

  const [scores, setScores] = useState<Scores>({
    X: 0,
    O: 0,
    draws: 0,
  });

  const winningCombinations = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Diagonal top-left to bottom-right
    [2, 4, 6], // Diagonal top-right to bottom-left
  ];

  const checkWinner = (board: Board): { winner: Player | 'draw' | null; winningLine: number[] | null } => {
    // Check all winning combinations
    for (const combination of winningCombinations) {
      const [a, b, c] = combination;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return { winner: board[a], winningLine: combination };
      }
    }

    // Check for draw
    if (board.every(cell => cell !== null)) {
      return { winner: 'draw', winningLine: null };
    }

    return { winner: null, winningLine: null };
  };

  const handleCellClick = (index: number) => {
    // Ignore clicks if game is over or cell is already filled
    if (gameState.winner || gameState.board[index]) {
      return;
    }

    const newBoard = [...gameState.board];
    newBoard[index] = gameState.currentPlayer;

    const { winner, winningLine } = checkWinner(newBoard);

    setGameState({
      board: newBoard,
      currentPlayer: gameState.currentPlayer === 'X' ? 'O' : 'X',
      winner,
      winningLine,
    });

    // Update scores if game is over
    if (winner) {
      setScores(prev => {
        if (winner === 'draw') {
          return { ...prev, draws: prev.draws + 1 };
        } else {
          return { ...prev, [winner]: prev[winner] + 1 };
        }
      });
    }
  };

  const handleNewGame = () => {
    setGameState({
      board: Array(9).fill(null),
      currentPlayer: 'X',
      winner: null,
      winningLine: null,
    });
  };

  const handleResetScores = () => {
    setScores({
      X: 0,
      O: 0,
      draws: 0,
    });
  };

  const getStatusMessage = () => {
    if (gameState.winner === 'draw') {
      return "It's a Draw!";
    } else if (gameState.winner) {
      return `Player ${gameState.winner} Wins!`;
    } else {
      return `Player ${gameState.currentPlayer}'s Turn`;
    }
  };

  const isCellInWinningLine = (index: number): boolean => {
    return gameState.winningLine ? gameState.winningLine.includes(index) : false;
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <h1 className="text-5xl font-bold text-center mb-8 text-white glow-text">
          Tic Tac Toe
        </h1>

        {/* Status Banner */}
        <div className="text-center mb-8">
          <div className={`text-3xl font-semibold py-4 px-6 rounded-lg inline-block ${
            gameState.winner === 'X' ? 'bg-cyan-500/20 text-cyan-400 glow-cyan' :
            gameState.winner === 'O' ? 'bg-pink-500/20 text-pink-400 glow-pink' :
            gameState.winner === 'draw' ? 'bg-purple-500/20 text-purple-400' :
            gameState.currentPlayer === 'X' ? 'bg-cyan-500/10 text-cyan-300' :
            'bg-pink-500/10 text-pink-300'
          }`}>
            {getStatusMessage()}
          </div>
        </div>

        {/* Game Board */}
        <div className="grid grid-cols-3 gap-4 mb-8 max-w-md mx-auto">
          {gameState.board.map((cell, index) => (
            <button
              key={index}
              onClick={() => handleCellClick(index)}
              disabled={!!gameState.winner || !!cell}
              className={`
                aspect-square rounded-xl text-6xl font-bold transition-all duration-300
                flex items-center justify-center
                ${cell === 'X' ? 'text-cyan-400 glow-cyan-strong' : ''}
                ${cell === 'O' ? 'text-pink-400 glow-pink-strong' : ''}
                ${!cell && !gameState.winner ? 'bg-[#16213e] border-2 border-gray-700 hover:border-cyan-400 hover:bg-[#1e2a47] cursor-pointer hover:glow-cyan-cell' : ''}
                ${cell || gameState.winner ? 'bg-[#16213e] border-2 border-gray-700 cursor-not-allowed' : ''}
                ${isCellInWinningLine(index) ? 'winning-cell' : ''}
              `}
            >
              {cell && (
                <span className="animate-scale-in">
                  {cell}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Score Tracker */}
        <div className="grid grid-cols-3 gap-4 mb-8 max-w-md mx-auto">
          <div className="bg-cyan-500/10 border-2 border-cyan-500/30 rounded-lg p-4 text-center">
            <div className="text-cyan-400 text-sm font-semibold mb-1">Player X</div>
            <div className="text-cyan-300 text-3xl font-bold">{scores.X}</div>
          </div>
          <div className="bg-purple-500/10 border-2 border-purple-500/30 rounded-lg p-4 text-center">
            <div className="text-purple-400 text-sm font-semibold mb-1">Draws</div>
            <div className="text-purple-300 text-3xl font-bold">{scores.draws}</div>
          </div>
          <div className="bg-pink-500/10 border-2 border-pink-500/30 rounded-lg p-4 text-center">
            <div className="text-pink-400 text-sm font-semibold mb-1">Player O</div>
            <div className="text-pink-300 text-3xl font-bold">{scores.O}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleNewGame}
            className="bg-cyan-500 hover:bg-cyan-600 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/50"
          >
            New Game
          </button>
          <button
            onClick={handleResetScores}
            className="bg-transparent border-2 border-pink-500 text-pink-400 hover:bg-pink-500/10 font-semibold py-3 px-8 rounded-lg transition-all duration-300"
          >
            <FiRefreshCw className="inline mr-2" />
            Reset Scores
          </button>
        </div>
      </div>

      <style jsx>{`
        .glow-text {
          text-shadow: 0 0 10px rgba(0, 217, 255, 0.5),
                       0 0 20px rgba(0, 217, 255, 0.3),
                       0 0 30px rgba(0, 217, 255, 0.2);
        }

        .glow-cyan {
          box-shadow: 0 0 20px rgba(0, 217, 255, 0.3);
        }

        .glow-pink {
          box-shadow: 0 0 20px rgba(255, 0, 128, 0.3);
        }

        .glow-cyan-strong {
          text-shadow: 0 0 10px rgba(0, 217, 255, 0.8),
                       0 0 20px rgba(0, 217, 255, 0.5);
        }

        .glow-pink-strong {
          text-shadow: 0 0 10px rgba(255, 0, 128, 0.8),
                       0 0 20px rgba(255, 0, 128, 0.5);
        }

        .glow-cyan-cell:hover {
          box-shadow: 0 0 15px rgba(0, 217, 255, 0.4);
        }

        .winning-cell {
          animation: pulse-glow 1s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.6);
            border-color: rgba(139, 92, 246, 0.8);
          }
          50% {
            box-shadow: 0 0 30px rgba(139, 92, 246, 1);
            border-color: rgba(139, 92, 246, 1);
          }
        }

        @keyframes scale-in {
          0% {
            transform: scale(0);
            opacity: 0;
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Home;
