import { useEffect, useState } from 'react';
import {
  getPendingFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
} from '../api/friends.ts';
import './IncomingFriendRequests.css';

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

  if (loading) return <p className="req-state">Loading friend requests…</p>;
  if (!requests.length) return <p className="req-state">No incoming friend requests</p>;

  return (
    <div className="req-list">
      {requests.map(r => (
        <div key={r._id} className="req-row">
          <div className="req-left">
            <strong className="req-name">{r.requester.username}</strong>

            {r.requester.wins !== undefined && (
              <div className="req-meta">
                {r.requester.wins}W / {r.requester.losses}L
              </div>
            )}
          </div>

          <div className="req-actions">
            <button
              className="req-btn req-btn-accept"
              disabled={acting === r._id}
              onClick={() => accept(r._id)}
            >
              {acting === r._id ? '...' : 'Accept'}
            </button>

            <button
              className="req-btn req-btn-reject"
              disabled={acting === r._id}
              onClick={() => reject(r._id)}
            >
              {acting === r._id ? '...' : 'Reject'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
