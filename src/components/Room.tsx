import { useEffect, useRef, useState, useMemo } from 'react';
import { io, Socket } from 'socket.io-client';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getMe } from '../api/auth';
import './Room.css';
import { set } from 'react-hook-form';

interface BoardState {
  board: (string | null)[];
  turn: 'X' | 'O';
}

type MeUser = {
  _id: string;
  username: string;
  wins?: number;
  losses?: number;
};

type LocationState = {
  user?: MeUser;
  action?: 'create' | 'join';
  symbol?: 'X' | 'O';
};

export default function Room() {
  const { roomId } = useParams<{ roomId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  // ✅ accept state if present (nice for navigation), but don't trust it for refresh
  const state = (location.state as LocationState | null) ?? null;

  const [user, setUser] = useState<MeUser | null>(state?.user ?? null);
  const [authChecked, setAuthChecked] = useState(false);

  // action/symbol: take from state if provided, otherwise safe defaults
  const action = state?.action ?? 'join';
  const initialSymbol = state?.symbol ?? 'O';

  const socketRef = useRef<Socket | null>(null);

  const [players, setPlayers] = useState<{ id: string; name: string; currentWins: number }[] | null>(
    null
  );
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [symbol, setSymbol] = useState<'X' | 'O'>(initialSymbol);
  const [winner, setWinner] = useState<string | null>(null);
  const [loser, setLoser] = useState<string | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [rematchPending, setRematchPending] = useState(false);
  const [incomingRematch, setIncomingRematch] = useState(false);
  const [userWins, setUserWins] = useState(0);
  const [opponentWins, setOpponentWins] = useState(0);

  // ✅ Always rehydrate user from cookie/session
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const me = await getMe();
        if (cancelled) return;

        if (!me) {
          setAuthChecked(true);
          navigate('/login', { replace: true });
          return;
        }

        setUser(me);

        // optional: repopulate state so refresh doesn't lose context
        navigate(location.pathname, { replace: true, state: { ...(state ?? {}), user: me, action, symbol: initialSymbol } });

        setAuthChecked(true);
      } catch {
        if (cancelled) return;
        setAuthChecked(true);
        navigate('/login', { replace: true });
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, location.pathname]);

  // ✅ Socket connects only once user is known
  useEffect(() => {
    if (!authChecked || !user?.username || !roomId) return;

    const socket = io('http://localhost:3000');
    socketRef.current = socket;

    socket.on('playersReady', ({ players }) => setPlayers(players));

    socket.on('connect', () => {
      if (action === 'create') socket.emit('createRoom', { roomId, playerName: user.username });
      else socket.emit('joinRoom', { roomId, playerName: user.username });
    });

    socket.on('startGame', ({ symbols, turn }) => {
      setSymbol(symbols[socket.id]);
      setTurn(turn);
    });

    socket.on('boardState', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
    });

    socket.on('gameOver', ({ winner, loser, draw }) => {
  setGameOver(true);
  setWinner(winner);
  setLoser(loser);

  if (draw) {
    alert("It's a draw!");
    return;
  }
  console.log('Game over:', { winner, loser });
  if (user.username === winner) {
    setUserWins(p => p + 1);
    alert('You win!');
  } else if (loser === loser) {
    setOpponentWins(p => p + 1);
    alert('You lose!');
  } else {
    alert('Game ended.');
  }
});


    socket.on('rematchRequested', () => setIncomingRematch(true));

    socket.on('startRematch', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
      setGameOver(false);
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on('rematchDeclined', () => {
      alert('Opponent declined the rematch.');
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on('roomFull', () => alert('Room is full!'));
    socket.on('noSuchRoom', () => alert('Room does not exist!'));

    return () => {
      socket.disconnect();
    };
  }, [authChecked, user?.username, roomId, action]);

  const handleCellClick = (index: number) => {
    if (gameOver) return;
    if (!symbol || board[index] || turn !== symbol) return;

    socketRef.current?.emit('playMove', { roomId, index, playerSymbol: symbol });
  };

 const handleRequestRematch = () => {
  socketRef.current?.emit('requestRematch', { roomId });
  setRematchPending(true);
};

const handleAcceptRematch = () => {
  socketRef.current?.emit('acceptRematch', { roomId });
  setIncomingRematch(false);
};

const handleDeclineRematch = () => {
  socketRef.current?.emit('declineRematch', { roomId });
  setIncomingRematch(false);
};


  const socketId = socketRef.current?.id;
  const opponent = players && socketId ? players.find(p => p.id !== socketId) : undefined;

  const opponentSymbol = symbol === 'X' ? 'O' : 'X';
  const waiting = !opponent?.name;

  const statusText = gameOver
    ? 'Game over'
    : waiting
      ? 'Waiting for opponent…'
      : turn === symbol
        ? 'Your turn'
        : `${opponent?.name}'s turn`;

  if (!authChecked) return <div className="room-page"><div className="room-container">Loading…</div></div>;
  if (!user) return null; // already redirected

  return (
    <div className="room-page">
      <div className="room-container">
        <header className="room-header">
          <div>
            <h1 className="room-title">Room</h1>
            <p className="room-subtitle">
              ID: <span className="room-id">{roomId}</span>
            </p>
          </div>

          <div className="room-status">
            <span className={`status-pill ${turn === symbol && !gameOver && !waiting ? 'is-yourturn' : ''}`}>
              {statusText}
            </span>
          </div>
        </header>

        <div className="room-grid">
          <section className="room-card room-card--info">
            <div className="players">
              <div className="player">
                <div className="player-name">{user.username}</div>
                <div className="player-meta">
                  You · <span className="badge">{symbol}</span>
                </div>
              </div>

              <div className="player">
                <div className="player-name">{opponent?.name ?? 'Waiting…'}</div>
                <div className="player-meta">
                  Opponent · <span className="badge">{opponentSymbol}</span>
                </div>
              </div>
            </div>

            <div className="score">
              <div className="score-item">
                <span className="score-label">You</span>
                <span className="score-value">{userWins}</span>
              </div>
              <div className="score-item">
                <span className="score-label">Opponent</span>
                <span className="score-value">{opponentWins}</span>
              </div>
            </div>

            {gameOver && !rematchPending && !incomingRematch && (
              <button className="room-btn room-btn-primary" onClick={handleRequestRematch}>
                Request Rematch
              </button>
            )}

            {rematchPending && <p className="room-note">Waiting for opponent to accept…</p>}

            {incomingRematch && (
              <div className="rematch-box">
                <p className="room-note">Opponent wants a rematch.</p>
                <div className="rematch-actions">
                  <button className="room-btn room-btn-primary" onClick={handleAcceptRematch}>
                    Accept
                  </button>
                  <button className="room-btn" onClick={handleDeclineRematch}>
                    Decline
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="room-card room-card--board">
            <div className="board" aria-label="Tic tac toe board">
              {board.map((cell, i) => {
                const disabled = !!cell || turn !== symbol || gameOver || waiting;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`cell ${disabled ? 'is-disabled' : ''} ${cell ? `is-${cell}` : ''}`}
                    onClick={() => handleCellClick(i)}
                    disabled={disabled}
                    aria-label={`Cell ${i + 1}`}
                  >
                    {cell}
                  </button>
                );
              })}
            </div>

            <p className="board-hint">
              {waiting
                ? 'Share the room ID with your opponent.'
                : turn === symbol && !gameOver
                  ? 'Pick a square.'
                  : 'Waiting for opponent move.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
