// src/api/leaderboard.ts

export type LeaderboardRow = {
  username: string;
  wins: number;
};

export async function fetchLeaderboard(baseUrl: string, token: string) {
  const res = await fetch(`${baseUrl}/leaderboard`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Leaderboard failed: ${res.status} ${text}`);
  }

  const json = (await res.json()) as { data: LeaderboardRow[] };
  return json.data ?? [];
}
