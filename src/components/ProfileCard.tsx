import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfileCard.css';

export type MeUser = {
  _id: string;
  username: string;
  avatarUrl?: string | null;
  wins?: number;
  losses?: number;
};

export default function ProfileCard({ user }: { user: MeUser }) {
  const navigate = useNavigate();
  const [avatarError, setAvatarError] = useState(false);

  const initials = useMemo(() => {
    const name = user?.username?.trim() ?? '';
    return name ? name.slice(0, 2).toUpperCase() : '?';
  }, [user?.username]);

  const avatarSrc = `http://localhost:3001/uploads/avatars/${user._id}.webp`;

  function createGame() {
    const roomId = Math.random().toString(36).substring(2, 10);
    navigate(`/game/${roomId}`, {
      state: { action: 'create', user: { ...user }, symbol: 'X' as const },
    });
  }

  return (
    <section className="profileCard">
      <div className="profileCard-center">
        <h2 className="profileCard-username">{user.username}</h2>

        {!avatarError ? (
          <img
            className="profileCard-avatar"
            src={avatarSrc}
            alt="User avatar"
            onError={() => setAvatarError(true)}
          />
        ) : (
          <div className="profileCard-avatarFallback" aria-label="Profile initials">
            {initials}
          </div>
        )}

        <div className="profileCard-statsRow">
          <div className="profileCard-stat">
            <span className="profileCard-statLabel">Wins</span>
            <span className="profileCard-statValue">{user.wins ?? 0}</span>
          </div>

          <div className="profileCard-stat">
            <span className="profileCard-statLabel">Losses</span>
            <span className="profileCard-statValue">{user.losses ?? 0}</span>
          </div>
        </div>

        <button className="profileCard-createGameButton" type="button" onClick={createGame}>
          Create New Game Room
        </button>
      </div>
    </section>
  );
}
