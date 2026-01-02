// components/IncomingFriendRequests.tsx
import { useEffect, useState } from 'react';
import {
  getPendingFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
} from '../api/friends.ts';

type FriendRequest = {
  _id: string;
  requester: {
    _id: string;
    username: string;
    wins?: number;
    losses?: number;
  };
};

export default function IncomingFriendRequests() {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => {
    getPendingFriendRequests()
      .then(setRequests)
      .finally(() => setLoading(false));
  }, []);

  const accept = async (id: string) => {
    try {
      setActing(id);
      await acceptFriendRequest(id);
      setRequests(prev => prev.filter(r => r._id !== id));
    } finally {
      setActing(null);
    }
  };

  const reject = async (id: string) => {
    try {
      setActing(id);
      await rejectFriendRequest(id);
      setRequests(prev => prev.filter(r => r._id !== id));
    } finally {
      setActing(null);
    }
  };

  if (loading) return <p>Loading friend requests…</p>;
  if (!requests.length) return <p>No incoming friend requests</p>;

  return (
    <div style={{ maxWidth: 400 }}>
      <h3>Incoming Friend Requests</h3>

      {requests.map(r => (
        <div
          key={r._id}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 8,
            borderBottom: '1px solid #ddd',
          }}
        >
          <div>
            <strong>{r.requester.username}</strong>
            {r.requester.wins !== undefined && (
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {r.requester.wins}W / {r.requester.losses}L
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              disabled={acting === r._id}
              onClick={() => accept(r._id)}
            >
              Accept
            </button>
            <button
              disabled={acting === r._id}
              onClick={() => reject(r._id)}
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
