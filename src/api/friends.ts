// api/friends.ts
export const getPendingFriendRequests = async () => {
  const res = await fetch('http://localhost:3001/friends/pending', {
    credentials: 'include',
  });

  if (!res.ok) throw new Error('Failed to load requests');
  return res.json();
};

export const acceptFriendRequest = async (requestId: string) => {
  const res = await fetch('http://localhost:3001/friends/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ requestId }),
  });

  if (!res.ok) throw new Error('Failed to accept request');
};

export const rejectFriendRequest = async (requestId: string) => {
  const res = await fetch('http://localhost:3001/friends/reject', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ requestId }),
  });

  if (!res.ok) throw new Error('Failed to reject request');
};
