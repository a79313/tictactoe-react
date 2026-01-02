// api/friends.js
const API_BASE = 'http://localhost:3001/friends';



export const sendFriendRequest = (recipientId) =>
  fetch('http://localhost:3001/friends/request', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // 🔴 REQUIRED
    body: JSON.stringify({ recipientId }),
  }).then(r => r.json());
export const getPendingRequests = () =>
  fetch(`${API_BASE}/pending`, {
    
    credentials: 'include',
  }).then(r => r.json());

export const acceptFriendRequest = (requestId) =>
  fetch(`${API_BASE}/accept`, {
    method: 'POST',
    
    body: JSON.stringify({ requestId }),
    credentials: 'include',
  }).then(r => r.json());

export const rejectFriendRequest = (requestId) =>
  fetch(`${API_BASE}/reject`, {
    method: 'POST',
    
    body: JSON.stringify({ requestId }),
    credentials: 'include',
  }).then(r => r.json());

  export const searchUsers = (query) =>
 fetch(`http://localhost:3001/api/users/search?q=${encodeURIComponent(query)}`, {
  credentials: 'include',
})
.then( r => r.json());

  export const searchUser = (username) =>
  fetch(`http://localhost:3001/api/users/${encodeURIComponent(username)}`, {
    credentials: 'include',
    
  }).then(r => r.json());

  export const getFriends = () =>
    fetch(`http://localhost:3001/api/users/friends`, {
      credentials: 'include',

    }).then(r => r.json());