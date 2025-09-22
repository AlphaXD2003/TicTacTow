import React, { useState, useEffect } from 'react';
import { User, Bot, Trophy, RotateCcw, Sparkles } from 'lucide-react';

const TicTacToe = () => {
  const [username, setUsername] = useState('');
  const [gameStarted, setGameStarted] = useState(false);
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [winningLine, setWinningLine] = useState(null);
  const [score, setScore] = useState({ player: 0, computer: 0, ties: 0 });
  const [animatingCell, setAnimatingCell] = useState(null);

  const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6] // diagonals
  ];

  const checkWinner = (currentBoard) => {
    for (let i = 0; i < winPatterns.length; i++) {
      const [a, b, c] = winPatterns[i];
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line: winPatterns[i] };
      }
    }
    return null;
  };

  const getBestMove = (currentBoard) => {
    // Check if AI can win
    for (let i = 0; i < 9; i++) {
      if (!currentBoard[i]) {
        const testBoard = [...currentBoard];
        testBoard[i] = 'O';
        if (checkWinner(testBoard)?.winner === 'O') {
          return i;
        }
      }
    }

    // Check if AI needs to block player
    for (let i = 0; i < 9; i++) {
      if (!currentBoard[i]) {
        const testBoard = [...currentBoard];
        testBoard[i] = 'X';
        if (checkWinner(testBoard)?.winner === 'X') {
          return i;
        }
      }
    }

    // Take center if available
    if (!currentBoard[4]) return 4;

    // Take corners
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => !currentBoard[i]);
    if (availableCorners.length > 0) {
      return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Take any available spot
    const available = currentBoard.map((cell, i) => cell ? null : i).filter(i => i !== null);
    return available[Math.floor(Math.random() * available.length)];
  };

  const handleCellClick = (index) => {
    if (board[index] || gameOver || !isPlayerTurn) return;

    setAnimatingCell(index);
    setTimeout(() => setAnimatingCell(null), 300);

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsPlayerTurn(false);

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result.winner);
      setWinningLine(result.line);
      setGameOver(true);
      if (result.winner === 'X') {
        setScore(prev => ({ ...prev, player: prev.player + 1 }));
      }
      return;
    }

    if (newBoard.every(cell => cell)) {
      setGameOver(true);
      setScore(prev => ({ ...prev, ties: prev.ties + 1 }));
      return;
    }
  };

  useEffect(() => {
    if (!isPlayerTurn && !gameOver) {
      const timer = setTimeout(() => {
        const aiMove = getBestMove(board);
        if (aiMove !== undefined) {
          setAnimatingCell(aiMove);
          setTimeout(() => setAnimatingCell(null), 300);

          const newBoard = [...board];
          newBoard[aiMove] = 'O';
          setBoard(newBoard);

          const result = checkWinner(newBoard);
          if (result) {
            setWinner(result.winner);
            setWinningLine(result.line);
            setGameOver(true);
            if (result.winner === 'O') {
              setScore(prev => ({ ...prev, computer: prev.computer + 1 }));
            }
            return;
          }

          if (newBoard.every(cell => cell)) {
            setGameOver(true);
            setScore(prev => ({ ...prev, ties: prev.ties + 1 }));
            return;
          }

          setIsPlayerTurn(true);
        }
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, board, gameOver]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);
    setGameOver(false);
    setWinningLine(null);
    setAnimatingCell(null);
  };

  const getLineStyle = (line) => {
    switch (line.toString()) {
      case "0,1,2": return { top: "16%", left: "10%", right: "10%" }; // top row
      case "3,4,5": return { top: "50%", left: "10%", right: "10%" }; // middle row
      case "6,7,8": return { bottom: "16%", left: "10%", right: "10%" }; // bottom row
      case "0,3,6": return { left: "16%", top: "10%", bottom: "10%", width: "2px" }; // left column
      case "1,4,7": return { left: "50%", top: "10%", bottom: "10%", width: "2px" }; // middle column
      case "2,5,8": return { right: "16%", top: "10%", bottom: "10%", width: "2px" }; // right column
      case "0,4,8": return { top: "50%", left: "10%", right: "10%", transform: "rotate(45deg)" }; // diagonal \
      case "2,4,6": return { top: "50%", left: "10%", right: "10%", transform: "rotate(-45deg)" }; // diagonal /
      default: return {};
    }
  };


  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 shadow-2xl border border-white/20 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full mb-4">
              <Sparkles className="text-white text-2xl" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Tic Tac Toe</h1>
            <p className="text-white/80">Challenge the AI and show your skills!</p>
          </div>

          <div className="space-y-6">
            <div>
              <div className="block text-white/90 text-sm font-medium mb-2">
                Enter Your Username
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && username.trim() && setGameStarted(true)}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent transition-all duration-300"
                placeholder="Your awesome name..."
              />
            </div>

            <button
              onClick={() => username.trim() && setGameStarted(true)}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!username.trim()}
            >
              Start Playing!
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Tic Tac Toe Arena</h1>

          {/* Player vs AI */}
          <div className="flex items-center justify-center gap-8 mb-6">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-full px-4 py-2">
              <User className="text-blue-300" size={20} />
              <span className="text-white font-medium">{username}</span>
              <span className="text-blue-300 text-xl font-bold">X</span>
            </div>

            <div className="text-white text-2xl font-bold">VS</div>

            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-lg rounded-full px-4 py-2">
              <Bot className="text-red-300" size={20} />
              <span className="text-white font-medium">AI Computer</span>
              <span className="text-red-300 text-xl font-bold">O</span>
            </div>
          </div>

          {/* Score */}
          <div className="flex items-center justify-center gap-6 mb-4">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg px-4 py-2">
              <div className="text-blue-300 text-sm">You</div>
              <div className="text-white text-2xl font-bold">{score.player}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-lg px-4 py-2">
              <div className="text-gray-300 text-sm">Ties</div>
              <div className="text-white text-2xl font-bold">{score.ties}</div>
            </div>
            <div className="bg-white/10 backdrop-blur-lg rounded-lg px-4 py-2">
              <div className="text-red-300 text-sm">AI</div>
              <div className="text-white text-2xl font-bold">{score.computer}</div>
            </div>
          </div>

          {/* Turn Indicator */}
          {!gameOver && (
            <div className="text-white text-lg font-medium">
              {isPlayerTurn ? (
                <div className="flex items-center justify-center gap-2">
                  <User className="text-blue-300" size={20} />
                  <span>Your Turn</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Bot className="text-red-300 animate-pulse" size={20} />
                  <span>AI is thinking...</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Game Board */}
        <div className="flex flex-col items-center gap-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 shadow-2xl">
            <div className="grid grid-cols-3 gap-3 w-80 h-80">
              {board.map((cell, index) => (
                <button
                  key={index}
                  onClick={() => handleCellClick(index)}
                  className={`
                    relative w-24 h-24 bg-white/20 backdrop-blur-sm rounded-xl border-2 border-white/30
                    hover:bg-white/30 hover:scale-105 hover:border-white/50
                    transition-all duration-300 flex items-center justify-center text-4xl font-bold
                    ${!cell && isPlayerTurn && !gameOver ? 'cursor-pointer' : 'cursor-not-allowed'}
                    ${winningLine?.includes(index) ? 'bg-green-400/30 border-green-400 animate-pulse animate-drawLine' : ''}
                    ${animatingCell === index ? 'animate-bounce' : ''}
                  `}
                  disabled={cell || gameOver || !isPlayerTurn}
                >
                  {cell && (
                    <span
                      className={`
                        ${cell === 'X' ? 'text-blue-300' : 'text-red-300'}
                        animate-fadeIn
                      `}
                    >
                      {cell}
                    </span>
                  )}
                </button>
              ))}
              {/* {winningLine && (
                <div
                  className={`absolute bg-green-400 h-1 animate-drawLine`}
                  style={getLineStyle(winningLine)}
                />
              )} */}
            </div>
          </div>


          {/* Game Over Message */}
          {gameOver && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-center animate-fadeIn">
              {winner ? (
                <div className="flex items-center justify-center gap-3 mb-4">
                  <Trophy className="text-yellow-400" size={32} />
                  <div>
                    <div className="text-2xl font-bold text-white">
                      {winner === 'X' ? `🎉 ${username} Wins!` : '🤖 AI Wins!'}
                    </div>
                    <div className="text-white/70">
                      {winner === 'X' ? 'Congratulations!' : 'Better luck next time!'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-2xl font-bold text-white mb-4">🤝 It's a Tie!</div>
              )}

              <button
                onClick={resetGame}
                className="flex items-center gap-2 mx-auto px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105"
              >
                <RotateCcw size={20} />
                Play Again
              </button>
            </div>
          )}

          {/* Reset Button (during game) */}
          {!gameOver && (
            <button
              onClick={resetGame}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-all duration-300"
            >
              <RotateCcw size={16} />
              Reset Game
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes drawLine {
          0% { 
            transform: scaleX(0);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% { 
            transform: scaleX(1);
            opacity: 1;
          }
        }
        .animate-drawLine {
          animation: drawLine 1s ease-out forwards;
          animation-delay: 0.5s;
          transform: scaleX(0);
          transform-origin: left center;
        }
        
        @keyframes winningSymbol {
          0% { transform: scale(1); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .animate-winningSymbol {
          animation: winningSymbol 0.8s ease-in-out infinite;
          text-shadow: 0 0 15px currentColor;
        }
      `}</style>
    </div>
  );
};

export default TicTacToe;