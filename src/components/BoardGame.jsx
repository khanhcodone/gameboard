import React, { useState, useEffect, useRef } from "react";

function calculateWinner(squares) {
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
   for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (
         squares[a] &&
         squares[a] === squares[b] &&
         squares[a] === squares[c]
      ) {
         return { winner: squares[a], line: [a, b, c] };
      }
   }
   return null;
}

function Square({ value, onClick, isWinning }) {
   return (
      <button className={`square ${isWinning ? "win" : ""}`} onClick={onClick}>
         {value}
      </button>
   );
}

export default function BoardGame() {
   const [history, setHistory] = useState([
      { squares: Array(9).fill(null), pos: null },
   ]);
   const [step, setStep] = useState(0);
   const [xIsNext, setXIsNext] = useState(true);
   const [ascending, setAscending] = useState(true);
   const [resultDismissed, setResultDismissed] = useState(false);

   const current = history[step];
   const winnerInfo = calculateWinner(current.squares);

   const handleClick = (i) => {
      const newHistory = history.slice(0, step + 1);
      const currentBoard = newHistory[newHistory.length - 1];
      const squares = currentBoard.squares.slice();

      if (winnerInfo || squares[i]) return;
      squares[i] = xIsNext ? "X" : "O";

      setHistory(newHistory.concat([{ squares, pos: i }]));
      setStep(newHistory.length);
      setXIsNext(!xIsNext);
   };

   const jumpTo = (move) => {
      setStep(move);
      setXIsNext(move % 2 === 0);
   };

   const renderBoard = () => {
      // Generate squares using two loops (rows and columns)
      const nodes = [];
      for (let row = 0; row < 3; row++) {
         for (let col = 0; col < 3; col++) {
            const i = row * 3 + col;
            const isWinning = winnerInfo ? winnerInfo.line.includes(i) : false;
            nodes.push(
               <Square
                  key={i}
                  value={current.squares[i]}
                  onClick={() => handleClick(i)}
                  isWinning={isWinning}
               />
            );
         }
      }
      // Return a flat array so CSS grid lays them out as 3x3
      return nodes;
   };

   const moves = history.map((stepObj, move) => {
      const pos = stepObj.pos;
      const row = pos !== null ? Math.floor(pos / 3) + 1 : null;
      const col = pos !== null ? (pos % 3) + 1 : null;
      const desc = move ? `Go to move #${move} (${row}, ${col})` : "Play again";

      if (move === step) {
         return (
            <li key={move} className="move current-move">
               🕹️ You are at move #{move}
            </li>
         );
      }

      return (
         <li key={move} className="move">
            <button onClick={() => jumpTo(move)}>{desc}</button>
         </li>
      );
   });

   // Keep the "game start" item fixed at the top when toggling sort.
   // moves[0] is the start; rest are historical moves.
   const startMove = moves[0];
   const restMoves = moves.slice(1);
   const sortedRest = ascending ? restMoves : restMoves.slice().reverse();
   const sortedMoves = [startMove, ...sortedRest];

   const movesListRef = useRef(null);
   const movesRestRef = useRef(null);

   // When step or ascending changes, ensure the current move is visible in the scrollable moves area.
   useEffect(() => {
      // if current move is the start (0), scroll to top of the moves list
      if (!movesListRef.current) return;

      if (step === 0) {
         movesListRef.current.scrollTop = 0;
         return;
      }

      // find .current-move inside the overall movesList container (covers start + rest)
      const listContainer = movesListRef.current;
      if (!listContainer) return;
      const currentEl = listContainer.querySelector(".current-move");
      if (currentEl) {
         // scroll the parent container so that the element is visible
         currentEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
   }, [step, ascending]);

   const isDraw = !winnerInfo && current.squares.every(Boolean);
   const statusText = winnerInfo
      ? `🏆 Winner: ${winnerInfo.winner}`
      : isDraw
      ? "🤝 Draw!"
      : `Next player: ${xIsNext ? "X" : "O"}`;

   const statusClass = winnerInfo
      ? "winner"
      : isDraw
      ? "draw"
      : xIsNext
      ? "next-x"
      : "next-o";

   const resetGame = () => {
      setHistory([{ squares: Array(9).fill(null), pos: null }]);
      setStep(0);
      setXIsNext(true);
      setAscending(true);
      setResultDismissed(false);
   };

   // Ensure the result modal appears again for a new end-of-game.
   const prevEndedRef = useRef(false);
   useEffect(() => {
      const ended = Boolean(winnerInfo || isDraw);
      if (ended && !prevEndedRef.current) {
         // Just transitioned into an end state: make sure modal is not dismissed.
         setResultDismissed(false);
      }
      // Track the current ended state for next render.
      prevEndedRef.current = ended;
   }, [winnerInfo, isDraw]);

   return (
      <div className="game">
         <header className="game-header">
            <p className="subtitle">
               Small, fast, and fun — play with a friend
            </p>
         </header>

         <div className="game-content">
            <div className="left-panel">
               <div className={`status ${statusClass}`}>{statusText}</div>

               <div className="game-board">{renderBoard()}</div>
            </div>

            <aside className="game-info">
               <button
                  className="toggle-btn"
                  onClick={() => setAscending(!ascending)}
               >
                  Sort ({ascending ? "asc" : "desc"})
               </button>

               <div className="moves-list" ref={movesListRef}>
                  <div className="moves-start">{startMove}</div>
                  <div className="moves-rest" ref={movesRestRef}>
                     <ul>{sortedRest}</ul>
                  </div>
               </div>
            </aside>
         </div>

         {/* Result modal overlay for win/draw */}
         {(winnerInfo || isDraw) && !resultDismissed && (
            <div
               className="result-modal-overlay"
               role="dialog"
               aria-modal="true"
            >
               <div className="result-modal">
                  <div
                     className={`result-icon ${
                        winnerInfo
                           ? winnerInfo.winner === "X"
                              ? "icon-x"
                              : "icon-o"
                           : "icon-draw"
                     }`}
                  >
                     {winnerInfo ? winnerInfo.winner : "="}
                  </div>
                  <h3 className="result-title">
                     {winnerInfo
                        ? `Player ${winnerInfo.winner} Wins!`
                        : "Draw!"}
                  </h3>
                  <div className="result-actions">
                     <button className="primary-btn" onClick={resetGame}>
                        Play Again
                     </button>
                     <button
                        className="secondary-btn"
                        onClick={() => setResultDismissed(true)}
                     >
                        View Result
                     </button>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
}
