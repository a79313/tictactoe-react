import { Server, Socket } from 'socket.io';
import { addWin, addLoss } from '../services/userStats.js';

// -------------------- Types --------------------
interface Player {
  id: string;
  name: string;
  currentWins: number;
}

interface GameState {
  turn: 'X' | 'O';
  over: boolean;
}

type InviteFromUser = { id: string; username: string };

// -------------------- Game state --------------------
const rooms: Record<string, Player[]> = {};
const boards: Record<string, (string | null)[]> = {};
const gameStates: Record<string, GameState> = {};
const rematchVotes: Record<string, Set<string>> = {};

// -------------------- Invite routing --------------------
// userId -> Set(socketId)
const userSockets = new Map<string, Set<string>>();
// socketId -> userId
const socketToUser = new Map<string, string>();

function addUserSocket(userId: string, socketId: string) {
  const set = userSockets.get(userId) ?? new Set();
  set.add(socketId);
  userSockets.set(userId, set);
  socketToUser.set(socketId, userId);
}

function removeUserSocket(socketId: string) {
  const userId = socketToUser.get(socketId);
  if (!userId) return;

  socketToUser.delete(socketId);
  const set = userSockets.get(userId);
  if (!set) return;

  set.delete(socketId);
  if (set.size === 0) userSockets.delete(userId);
}

function emitToUser(io: Server, userId: string, event: string, payload: any) {
  const set = userSockets.get(userId);
  if (!set) return false;

  for (const sid of set) io.to(sid).emit(event, payload);
  return true;
}

// -------------------- Helpers --------------------
function checkWinner(board: (string | null)[]) {
  const wins = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ] as const;

  for (const [a, b, c] of wins) {
    const v = board[a];
    if (v && v === board[b] && v === board[c]) return v;
  }
  return null;
}

// -------------------- Main registration --------------------
export function registerSocketHandlers(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log('Connected:', socket.id);

    const getRoomId = () =>
      Object.keys(rooms).find(r => rooms[r].some(p => p.id === socket.id));

    const emitBoard = (roomId: string) => {
      io.to(roomId).emit('boardState', {
        board: boards[roomId],
        turn: gameStates[roomId].turn,
      });
    };

    // ---------- AUTH / INVITES ----------
    socket.on('registerUser', ({ userId, username }) => {
      const uid = String(userId);
      socket.data.userId = uid;
      socket.data.username = username;
      addUserSocket(uid, socket.id);
    });

    socket.on('inviteToGame', ({ toUserId, roomId, fromUser }: {
      toUserId: string;
      roomId: string;
      fromUser: InviteFromUser;
    }) => {
      const ok = emitToUser(io, String(toUserId), 'gameInvite', {
        roomId,
        fromUser,
        sentAt: Date.now(),
      });

      socket.emit(
        'inviteStatus',
        ok ? { ok: true } : { ok: false, reason: 'User offline' }
      );
    });

    // ---------- GAME ----------
    socket.on('createRoom', ({ roomId, playerName }) => {
      rooms[roomId] = [{ id: socket.id, name: playerName, currentWins: 0 }];
      boards[roomId] = Array(9).fill(null);
      gameStates[roomId] = { turn: 'X', over: false };

      socket.join(roomId);
      socket.emit('roomCreated', { roomId });
    });

    socket.on('joinRoom', ({ roomId, playerName }) => {
      const players = rooms[roomId];
      if (!players) return socket.emit('noSuchRoom');
      if (players.length >= 2) return socket.emit('roomFull');

      players.push({ id: socket.id, name: playerName, currentWins: 0 });
      socket.join(roomId);

      io.to(roomId).emit('playersReady', { players });
      emitBoard(roomId);
    });

    socket.on('playMove', async ({ roomId, index }) => {
      const board = boards[roomId];
      const state = gameStates[roomId];
      const players = rooms[roomId];

      if (!board || !state || !players || state.over) return;
      if (board[index] !== null) return;

      const playerIndex = players.findIndex(p => p.id === socket.id);
      if (playerIndex === -1) return;

      const symbol = playerIndex === 0 ? 'X' : 'O';
      if (symbol !== state.turn) return;

      board[index] = symbol;

      const winnerSymbol = checkWinner(board);
if (winnerSymbol) {
  state.over = true;

  const winner = players.find(p => p.symbol === winnerSymbol);
const loser  = players.find(p => p.symbol !== winnerSymbol);
  emitBoard(roomId);
   if (winner?.name) await addWin(winner.name);
  if (loser?.name) await addLoss(loser.name);

if (!winner || !loser) {
  io.to(roomId).emit('gameOver', {
    winner: winner?.name ?? null,
    loser: null,
    draw: false,
    players,
  });
  return;
}

 



  io.to(roomId).emit('gameOver', {
    winner: winner.name,
    loser: loser.name,  
    draw: false,
    players,
  });
  return;
}

      state.turn = state.turn === 'X' ? 'O' : 'X';
      emitBoard(roomId);
    });

    // ---------- DISCONNECT ----------
    socket.on('disconnect', () => {
      removeUserSocket(socket.id);

      for (const roomId in rooms) {
        rooms[roomId] = rooms[roomId].filter(p => p.id !== socket.id);
        if (!rooms[roomId].length) {
          delete rooms[roomId];
          delete boards[roomId];
          delete gameStates[roomId];
          delete rematchVotes[roomId];
        }
      }
    });
  });
}
