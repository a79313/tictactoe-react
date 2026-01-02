import { Server } from "socket.io";
import mongoose from "mongoose";
import * as dotenv from "dotenv";
import { addWin, addLoss } from "../services/userStats.js";

dotenv.config();

mongoose
  .connect(process.env.MONGO_URI!)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB error:", err));

interface Player  {
  id: string;
  name: string;
  currentWins: number;
};

interface GameState {
  turn: "X" | "O";
  over: boolean;
}

const rooms: Record<string, Player[]> = {};
const boards: Record<string, (string | null)[]> = {};
const gameStates: Record<string, GameState> = {};
const rematchVotes: Record<string, Set<string>> = {};

const io = new Server(3000, { cors: { origin: "*" } });

io.on("connection", socket => {
  console.log("Connected:", socket.id);

  const getRoomId = () =>
    Object.keys(rooms).find(r => rooms[r].some(p => p.id === socket.id));

  const emitBoard = (roomId: string) =>
    io.to(roomId).emit("boardState", {
      board: boards[roomId],
      turn: gameStates[roomId].turn,
    });
    
  
  socket.on("createRoom", ({ roomId, playerName }) => {
    rooms[roomId] = [{ id: socket.id, name: playerName, currentWins: 0 }];
    boards[roomId] = Array(9).fill(null);
    gameStates[roomId] = { turn: "X", over: false };
    socket.join(roomId);
  });

  socket.on("joinRoom", ({ roomId, playerName }) => {
    const players = rooms[roomId];
    if (!players) return socket.emit("noSuchRoom");
    if (players.length >= 2) return socket.emit("roomFull");

    players.push({ id: socket.id, name: playerName, currentWins: 0 });
    socket.join(roomId);

    io.to(roomId).emit("playersReady", { players });
    emitBoard(roomId);
    
  });
  

  socket.on("playMove", async ({ roomId, index }) => {
    const board = boards[roomId];
    const state = gameStates[roomId];
    const players = rooms[roomId];
    if (!board || !state || state.over) return;
    if (board[index] !== null) return;

    const playerIndex = players.findIndex(p => p.id === socket.id);
    if (playerIndex === -1) return;

    const symbol: "X" | "O" = playerIndex === 0 ? "X" : "O";
    if (symbol !== state.turn) return;

    board[index] = symbol;

    const winnerSymbol = checkWinner(board);
    if (winnerSymbol) {
      state.over = true;

      const winner = players[winnerSymbol === "X" ? 0 : 1];
      const loser = players[winnerSymbol === "X" ? 1 : 0];
      winner.currentWins += 1;

      await addWin(winner.name);
      await addLoss(loser.name);

      emitBoard(roomId);
      io.to(roomId).emit("gameOver", {
        
        winner: winner.name,
        loser: loser.name,
        players,
      });
      return;
    }

    state.turn = state.turn === "X" ? "O" : "X";
    emitBoard(roomId);
  });

  socket.on("requestRematch", () => {
    const roomId = getRoomId();
    if (!roomId) return;

    rematchVotes[roomId] ??= new Set();
    rematchVotes[roomId].add(socket.id);

    socket.to(roomId).emit("rematchRequested");
  });

  socket.on("acceptRematch", () => {
  const roomId = getRoomId();
  if (!roomId) return;

  rematchVotes[roomId] ??= new Set();
  rematchVotes[roomId].add(socket.id);

  if (rematchVotes[roomId].size === 2) {
    rematchVotes[roomId].clear();

    boards[roomId] = Array(9).fill(null);
    gameStates[roomId] = { turn: "X", over: false };

    io.to(roomId).emit("startRematch", {
      board: boards[roomId],
      turn: gameStates[roomId].turn,
    });
  }
});

  socket.on("declineRematch", () => {
    const roomId = getRoomId();
    if (!roomId) return;

    rematchVotes[roomId]?.clear();
    io.to(roomId).emit("rematchDeclined");
  });

  socket.on("disconnect", () => {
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

function checkWinner(board: (string | null)[]) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6],
  ];
  return wins.find(([a,b,c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  ) ? board[wins.find(([a,b,c]) =>
    board[a] && board[a] === board[b] && board[a] === board[c]
  )![0]] : null;
}

console.log("✅ Socket.IO server running on port 3000");
