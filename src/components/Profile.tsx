import { getMe } from '../api/auth';
import UserSearch from './UserSearch';
import { getSocket } from '../lib/socket';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import LeaderboardPage from './LeaderBoardPage';
import FriendsList from './FriendsList';
import './Profile.css';

type User = {
  _id: string;
  username: string;
  userId: string;
  avatarUrl?: string | null;
  wins?: number;
  losses?: number;
};

type Friend = {
  _id: string;
  username: string;
  wins: number;
  losses: number;
  avatarUrl?: string | null;
};

const socket = getSocket();

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  function inviteFriendToNewGame(friend: Friend) {
    if (!user) return;
    const roomId = Math.random().toString(36).substring(2, 10);

    socket.emit('inviteToGame', {
      toUserId: friend._id,
      roomId,
      fromUser: { id: user._id, username: user.username },
    });

    navigate(`/game/${roomId}`, {
      state: { action: 'create', user: { ...user }, symbol: 'X' as const },
    });
  }

  useEffect(() => {
    (async () => {
      const me = await getMe();
      setUser(me);
      console.log('Profile loaded user:', me.wins);
    })();
  }, []);

  const initials = useMemo(() => {
    const name = user?.username?.trim() ?? '';
    return name ? name.slice(0, 2).toUpperCase() : '?';
  }, [user?.username]);

  if (!user) return <div className="profile-state">Loading profile…</div>;

  const avatarSrc = `http://localhost:3001/uploads/avatars/${user._id}.webp`;

  return (
    
  <div className="profile-content">
    

    <div className="profile-grid">
      <section className="profile-card profile-card--main">
        <header className="profile-header">
      <h1 className="profile-title">Profile</h1>
      <p className="profile-subtitle">Invite friends, manage requests, and play.</p>
    </header>
        <div className="profile-center">
          {!avatarError ? (
            <img
              className="profile-avatar"
              src={avatarSrc}
              alt="User avatar"
              onError={() => setAvatarError(true)}
            />
          ) : (
            <div className="profile-avatarFallback" aria-label="Profile initials">
              {initials}
            </div>
          )}

          <h2 className="profile-username">{user.username}</h2>

          <div className="profile-statsRow">
            <div className="profile-stat">
              <span className="profile-statLabel">Wins</span>
              <span className="profile-statValue">{user.wins ?? 0}</span>
            </div>
            <div className="profile-stat">
              <span className="profile-statLabel">Losses</span>
              <span className="profile-statValue">{user.losses ?? 0}</span>
            </div>
          </div>
          <FriendsList onInvite={inviteFriendToNewGame} />
        </div>

        <div className="profile-divider" />

        <div className="profile-search">
          <h3 className="section-title">Search users</h3>
          <UserSearch onSelect={() => {}} />
        </div>
      </section>

      <section className="profile-card profile-card--friends">
        
        <LeaderboardPage />
      </section>
    </div>
  </div>
);
}
