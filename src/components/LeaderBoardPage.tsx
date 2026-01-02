// src/pages/LeaderboardPage.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { fetchLeaderboard, type LeaderboardRow } from '../api/leaderboard';
import './LeaderboardPage.css';

const API_BASE = 'http://localhost:3001/api/users';

export default function LeaderboardPage() {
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

        const data = await fetchLeaderboard(API_BASE, token);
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
  }, [token]);

  if (loading) return <div className="leaderboard-state">Loading leaderboard…</div>;
  if (error) return <div className="leaderboard-state leaderboard-error">{error}</div>;

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-container">
        <header className="leaderboard-header">
          <h1 className="leaderboard-title">Leaderboard</h1>
          <p className="leaderboard-subtitle">Top wins across players.</p>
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
    </div>
  );
}
