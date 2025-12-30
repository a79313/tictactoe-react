import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = location.state || {}; // <--- destructure correctly
  const [joinId, setJoinId] = useState("");

  if (!user) return <p>Please login first.</p>; // optional safeguard

  function handleJoin() {
    if (joinId.trim()) {
      navigate(`/game/${joinId}`, {
        state: { action: "join", user: { ...user }, symbol: "O" },
      });
    }
  }

  function createGame() {
    const roomId = Math.random().toString(36).substring(2, 10);
    navigate(`/game/${roomId}`, {
      state: { action: "create", user: { ...user }, symbol: "X" },
    });
  }

  return (
    <div>
      <h1>Tic Tac Toe</h1>
      <input type="text" value={user?.username || ""} readOnly />

      <button onClick={createGame}>Create New Game</button>

      <div style={{ marginTop: "1rem" }}>
        <input
          value={joinId}
          onChange={(e) => setJoinId(e.target.value)}
          placeholder="Enter Room ID"
        />
        <button onClick={handleJoin}>Join Game</button>
      </div>
    </div>
  );
}
