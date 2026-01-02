import { useEffect, useState } from 'react';
import { searchUsers, sendFriendRequest } from '../api/users';
import type { SearchUser } from '../api/users';
import './UserSearch.css';

interface Props {
  onSelect: (user: SearchUser) => void;
}

export default function UserSearch({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        const users = await searchUsers(query);
        setResults(users);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  const handleAddFriend = async (userId: string) => {
    try {
      setSending(userId);
      await sendFriendRequest(userId);

      setResults(prev => prev.map(u => (u._id === userId ? { ...u, requestSent: true } : u)));
    } catch (err) {
      console.error(err);
    } finally {
      setSending(null);
    }
  };

  const renderAction = (user: SearchUser) => {
    if (user.isFriend) return <span className="pill pill-neutral">Friends</span>;
    if (user.requestSent) return <span className="pill pill-neutral">Pending</span>;
    if (user.requestReceived) return <span className="pill pill-neutral">Respond</span>;

    return (
      <button
        className="us-btn us-btn-primary"
        disabled={sending === user._id}
        onClick={e => {
          e.stopPropagation();
          handleAddFriend(user._id);
        }}
      >
        {sending === user._id ? '...' : 'Add'}
      </button>
    );
  };

  return (
    <div className="us">
      
      <div className="us-top">
                <span style={{textAlign: 'center'}} className="us-hint">{query.length < 2 ? 'Search users...' : ''}</span>

        <input
          className="us-input"
          placeholder="Search users..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {loading && <p className="us-state">Searching…</p>}

      {results.length > 0 && (
        <ul className="us-list">
          {results.map(u => (
            <li key={u._id} className="us-row" onClick={() => onSelect(u)}>
              <div className="us-left">
                <strong className="us-name">{u.username}</strong>
                <span className="us-meta">
                  {u.wins}W / {u.losses}L
                </span>
              </div>

              <div className="us-right">{renderAction(u)}</div>
            </li>
          ))}
        </ul>
      )}

      {!loading && query.length >= 2 && results.length === 0 && (
        <p className="us-state">No users found.</p>
      )}
    </div>
  );
}
