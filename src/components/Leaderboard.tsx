// src/components/Leaderboard.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { fetchLeaderboard, type LeaderboardRow } from '../api/leaderboard';


type LeaderboardProps = {
  apiBase?: string;
  title?: string;
  subtitle?: string;
};

const DEFAULT_API_BASE = 'http://localhost:3001/api/users';

export default function Leaderboard({
  apiBase = DEFAULT_API_BASE,
  title = 'Leaderboard',
  subtitle = 'Top wins across players.',
}: LeaderboardProps) {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token = useMemo(() => localStorage.getItem('token') || '', []);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchLeaderboard(apiBase, token);
        if (!alive) return;

        setRows(data);
      } catch (e: any) {
        if (!alive) return;
        setError(e?.message ?? 'Failed to load leaderboard');
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [apiBase, token]);

  if (loading) {
    return <div className="leaderboard-state">Loading leaderboard…</div>;
  }

  if (error) {
    return (
      <div className="leaderboard-state leaderboard-error">
        {error}
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <header className="leaderboard-header">
        <h2 className="leaderboard-title">{title}</h2>
        <p className="leaderboard-subtitle">{subtitle}</p>
      </header>

      <div className="leaderboard-card">
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th className="col-rank">#</th>
              <th>Player</th>
              <th className="col-wins">Wins</th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="empty" colSpan={3}>
                  No results yet.
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={`${r.username}-${idx}`}>
                  <td className="rank">{idx + 1}</td>
                  <td className="player">{r.username}</td>
                  <td className="wins">{r.wins ?? 0}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
