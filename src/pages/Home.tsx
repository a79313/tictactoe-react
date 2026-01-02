import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import UserSearch from "../components/UserSearch";
import IncomingFriendRequests from "../components/IncomingFriendRequests";
import FriendsList from "../components/FriendsList";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = location.state || {};
  const [joinId, setJoinId] = useState("");

  if (!user) return <p>Please login first.</p>;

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
    <div className="home">
      <h1>Tic Tac Toe</h1>

      <div className="user-bar">
        <input type="text" value={user.username} readOnly />
      </div>

      <div className="actions">
        <button onClick={createGame}>Create New Game</button>
      </div>

      <div className="join-game">
        <input
          value={joinId}
          onChange={(e) => setJoinId(e.target.value)}
          placeholder="Enter Room ID"
        />
        <button onClick={handleJoin}>Join Game</button>
      </div>

      <div className="section">
        <h2>Search Users</h2>
        <div className="card">
          <UserSearch
            onSelect={(selectedUser) =>
              alert(`Selected user: ${selectedUser.username}`)
            }
          />
        </div>
      </div>

      <div className="section social-grid">
        <div className="card">
          <h2>Friends</h2>
          <FriendsList />
        </div>

        <div className="card">
          <h2>Incoming Requests</h2>
          <IncomingFriendRequests />
        </div>
      </div>
    </div>
  );
}
