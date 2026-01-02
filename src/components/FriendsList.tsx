import { useEffect, useState } from 'react';
import { getFriends } from '../api/users.js';
import UserSearch from './UserSearch.js';
import IncomingFriendRequests from './IncomingFriendRequests.js';
import './FriendsList.css';
import Leaderboard from './Leaderboard.js';
type Friend = {
  _id: string;
  username: string;
  wins: number;
  losses: number;
};

export default function FriendsList({
  onInvite,
}: {
  onInvite: (friend: Friend) => void;
}) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFriends()
      .then(setFriends)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="list-state">Loading friends…</p>;
  if (!friends.length) return <Leaderboard />;

  return (
    <>
    
    <div className="list">
      <h1 style={{textAlign: 'center', color: 'var(--secondary)', padding: '12px 0'}}>Friends List</h1>
      {friends.map((f) => (
        <div key={f._id} className="list-row">
          <div className="list-left">
            <strong className="list-name">{f.username}</strong>
            <span className="list-meta">
              {f.wins}W / {f.losses}L
            </span>
          </div>

          <button
  className="list-inviteBtn"
  type="button"
  onClick={() => onInvite(f)}
  title={`Invite ${f.username} to a game`}
>
  Invite to Play
</button>
        </div>
      ))}
      
      
    </div>
    <IncomingFriendRequests />
    </>
  );
}
