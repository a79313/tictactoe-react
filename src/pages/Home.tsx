import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import UserSearch from '../components/UserSearch';
import IncomingFriendRequests from '../components/IncomingFriendRequests';
import FriendsList from '../components/FriendsList';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = location.state || {};
  const [joinId, setJoinId] = useState('');

  if (!user) return <div className="home-state">Please login first.</div>;

  function handleJoin() {
    if (joinId.trim()) {
      navigate(`/game/${joinId}`, {
        state: { action: 'join', user: { ...user }, symbol: 'O' },
      });
    }
  }

  function createGame() {
    const roomId = Math.random().toString(36).substring(2, 10);
    navigate(`/game/${roomId}`, {
      state: { action: 'create', user: { ...user }, symbol: 'X' },
    });
  }

  return (
    <div className="home-page">
      <div className="home-container">
        <header className="home-header">
          <h1 className="home-title">Tic Tac Toe</h1>
          <p className="home-subtitle">Create a room, join one, or manage friends.</p>
        </header>

       <div className="home-card home-card--compact">
  <div className="home-top">
    <div className="user-bar">
      <span className="user-label">Logged in as</span>
      <input className="home-input" type="text" value={user.username} readOnly />
    </div>

    <button className="home-btn home-btn-primary" onClick={createGame}>
      Create New Game
    </button>

    <div className="join-game">
      <input
        className="home-input"
        value={joinId}
        onChange={(e) => setJoinId(e.target.value)}
        placeholder="Enter Room ID"
      />
      <button className="home-btn" onClick={handleJoin}>
        Join Game
      </button>
    </div>
  </div>
</div>


        <section className="section">
          <h2 className="section-title">Search Users</h2>
          <div className="home-card">
            <UserSearch onSelect={selectedUser => alert(`Selected user: ${selectedUser.username}`)} />
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Social</h2>

          <div className="social-grid">
            <div className="home-card">
              <h3 className="card-title">Friends</h3>
              <FriendsList onInvite={inviteFriendToNewGame} />
            </div>

            <div className="home-card">
              <h3 className="card-title">Incoming Requests</h3>
              <IncomingFriendRequests />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
