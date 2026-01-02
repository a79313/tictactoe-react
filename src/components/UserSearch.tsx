import { useEffect, useState } from "react";
import { searchUsers } from "../api/users";
import { sendFriendRequest } from "../api/users";
import type { SearchUser } from "../api/users";

interface Props {
  onSelect: (user: SearchUser) => void;
}

export default function UserSearch({ onSelect }: Props) {
  const [query, setQuery] = useState("");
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
      console.log("Sending friend request to:", userId);
      await sendFriendRequest(userId);

      setResults(prev =>
        prev.map(u =>
          u._id === userId ? { ...u, requestSent: true } : u
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setSending(null);
    }
  };

  const renderAction = (user: SearchUser) => {
    if (user.isFriend) return <span>Friends</span>;
    if (user.requestSent) return <span>Pending</span>;
    if (user.requestReceived) return <span>Respond</span>;

    return (
      <button
  disabled={sending === user._id}
  onClick={e => {
    e.stopPropagation();
    handleAddFriend(user._id);
  }}
>
        Add Friend
      </button>
    );
  };

  return (
    <div style={{ width: 300 }}>
      <input
        placeholder="Search users..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />

      {loading && <p>Searching...</p>}

      {results.length > 0 && (
        <ul style={{ border: "1px solid #ccc", marginTop: 4 }}>
          {results.map(user => (
            <li
              key={user._id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 6,
              }}
            >
              <div
                onClick={() => onSelect(user)}
                style={{ cursor: "pointer" }}
              >
                <strong>{user.username}</strong>{" "}
                <small>
                  ({user.wins}W / {user.losses}L)
                </small>
              </div>

              {renderAction(user)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
