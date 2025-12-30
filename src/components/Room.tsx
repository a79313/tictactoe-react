import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useLocation, useParams } from "react-router-dom";
import { set } from "react-hook-form";


interface BoardState {
  board: (string | null)[];
  turn: "X" | "O";
}



interface LocationState {
  user: { username: string };
  action: "create" | "join";
  symbol: "X" | "O";
}

export default function Room() {
  const { roomId } = useParams<{ roomId: string }>();
  const location = useLocation();
  const { user, action, symbol: initialSymbol } = location.state as LocationState;
  
  const socketRef = useRef<Socket | null>(null);
  const [players, setPlayers] = useState<{ id: string; name: string, currentWins: number }[] | null>(null);
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [symbol, setSymbol] = useState<"X" | "O">(initialSymbol);
  // 🔹 NEW STATES (minimal + safe)
  const [gameOver, setGameOver] = useState(false);
  const [rematchPending, setRematchPending] = useState(false);
  const [incomingRematch, setIncomingRematch] = useState(false);
  const [userWins, setUserWins] = useState(0);
  const [opponentWins, setOpponentWins] = useState(0);
  

  useEffect(() => {
    const socket = io("http://localhost:3000");
    socketRef.current = socket;
 socket.on("playersReady", ({ players }) => {
    setPlayers(players);
  });
    socket.on("connect", () => {
      if (action === "create") {
        socket.emit("createRoom", { roomId, playerName: user.username });
      } else {
        socket.emit("joinRoom", { roomId, playerName: user.username });
      }
    });
    
    
    socket.on("startGame", ({ symbols, turn }) => {
      setSymbol(symbols[socket.id]);
      setTurn(turn);
      

    });

    socket.on("boardState", ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
    });

    socket.on("gameOver", ({ winner, loser, players }) => {
      setGameOver(true);
      
      
      
      if (user.username === winner){
        alert("You win!");
        setUserWins(prev => prev + 1);
      } 
      else if (user.username === loser){
        setOpponentWins(prev => prev + 1);
        alert("You lose!");
      } 
      else alert("It's a draw!");
    });

    // 🔹 REMATCH EVENTS
    socket.on("rematchRequested", () => {
      setIncomingRematch(true);
    });

    socket.on("startRematch", ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
      setGameOver(false);
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on("rematchDeclined", () => {
      alert("Opponent declined the rematch.");
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on("roomFull", () => alert("Room is full!"));
    socket.on("noSuchRoom", () => alert("Room does not exist!"));

    return () => {
      socket.disconnect();
    };
  }, [roomId, action, user.username]);

  const handleCellClick = (index: number) => {
    if (gameOver) return;
    if (!symbol || board[index] || turn !== symbol) return;

    socketRef.current?.emit("playMove", {
      roomId,
      index,
      playerSymbol: symbol,
    });
  };

  const handleRequestRematch = () => {
    socketRef.current?.emit("requestRematch");
    setRematchPending(true);
  };

  const handleAcceptRematch = () => {
    socketRef.current?.emit("acceptRematch");
    setIncomingRematch(false);
  };

  const handleDeclineRematch = () => {
    socketRef.current?.emit("declineRematch");
    setIncomingRematch(false);
  };
  const socketId = socketRef.current?.id;

const me =
  players && socketId
    ? players.find(p => p.id === socketId)
    : undefined;

const opponent =
  players && socketId
    ? players.find(p => p.id !== socketId)
    : undefined;
  return (
    
    <div style={{ padding: "20px" }}>
      <h2>Room: {roomId}</h2>
      <p>
  {user?.username + ":" + symbol  }  {opponent?.name ? opponent.name + ":" + (symbol === "X" ? "O" : "X")  : "waiting for opponent..."}
</p>
<p> Wins - You: {userWins} Opponent: {opponentWins} </p>
      {/* <p>
        Player: {user.username} | Your Symbol: {symbol} | Turn: {turn}
      </p> */}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 60px)", gap: "5px" }}>
        {board.map((cell, i) => (
          <div
            key={i}
            onClick={() => handleCellClick(i)}
            style={{
              width: 60,
              height: 60,
              border: "1px solid black",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 24,
              backgroundColor: cell ? "#f0f0f0" : "#fff",
              cursor: cell || turn !== symbol || gameOver ? "not-allowed" : "pointer",
            }}
          >
            {cell}
          </div>
        ))}
      </div>

      {/* 🔹 REQUEST REMATCH */}
      {gameOver && !rematchPending && !incomingRematch && (
        <button
          onClick={handleRequestRematch}
          style={{ marginTop: 20, padding: "10px 20px", fontSize: 16 }}
        >
          Request Rematch
        </button>
      )}

      {/* 🔹 WAITING */}
      {rematchPending && (
        <p style={{ marginTop: 20 }}>Waiting for opponent to accept...</p>
      )}

      {/* 🔹 ACCEPT / DECLINE */}
      {incomingRematch && (
        <div style={{ marginTop: 20 }}>
          <p>Opponent wants a rematch.</p>
          <button onClick={handleAcceptRematch}>Accept</button>
          <button onClick={handleDeclineRematch} style={{ marginLeft: 10 }}>
            Decline
          </button>
        </div>
      )}
    </div>
  );
}
