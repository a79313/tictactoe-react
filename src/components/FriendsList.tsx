import { useEffect, useState } from 'react';
import { getFriends } from '../api/users.js';

type Friend = {
  _id: string;
  username: string;
  wins: number;
  losses: number;
};

export default function FriendsList() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFriends()
      .then(setFriends)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading friends…</p>;
  if (!friends.length) return <p>No friends yet</p>;

  return (
    <div style={{ maxWidth: 400 }}>
      <h3>Your Friends</h3>

      {friends.map(f => (
        <div
          key={f._id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: 8,
            borderBottom: '1px solid #ddd',
          }}
        >
          <strong>{f.username}</strong>
          <span style={{ fontSize: 12, opacity: 0.7 }}>
            {f.wins}W / {f.losses}L
          </span>
        </div>
      ))}
    </div>
  );
}