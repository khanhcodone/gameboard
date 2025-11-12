import React from "react";
import BoardGame from "./components/BoardGame";

export default function App() {
   return (
      <div className="App">
         <header className="app-header">
            <h1 className="app-title">Tic-Tac-Toe Game</h1>
         </header>
         <BoardGame />
      </div>
   );
}
