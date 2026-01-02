import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import FriendsList from '../components/FriendsList';
import IncomingGameInvites from '../components/IncomingGameInvites';
import ProfileCard, { type MeUser } from '../components/ProfileCard';
import { getSocket } from '../lib/socket';
import { getMe } from '../api/auth';
import './Home.css';

const socket = getSocket();

type Friend = {
  _id: string;
  username: string;
  wins: number;
  losses: number;
};

type Invite = {
  roomId: string;
  fromUser: { id: string; username: string };
  sentAt: number;
};

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  const stateUser = useMemo(() => {
    return (location.state as { user?: MeUser } | null)?.user ?? null;
  }, [location.state]);

  const [user, setUser] = useState<MeUser | null>(stateUser);
  const [authChecked, setAuthChecked] = useState(false);

  const [joinId, setJoinId] = useState('');
  const [invites, setInvites] = useState<Invite[]>([]);
  const [inviteMsg, setInviteMsg] = useState<string | null>(null);

  // rehydrate auth
  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (stateUser?._id) {
        setAuthChecked(true);
        return;
      }

      const me = await getMe();
      if (cancelled) return;

      if (me) {
        setUser(me);
        navigate(location.pathname, { replace: true, state: { user: me } });
      }

      setAuthChecked(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [stateUser?._id, navigate, location.pathname]);

  useEffect(() => {
    if (authChecked && !user) navigate('/login', { replace: true });
  }, [authChecked, user, navigate]);

  // socket registration + invites
  useEffect(() => {
    if (!user?._id) return;

    const onConnect = () => {
      socket.emit('registerUser', { userId: user._id, username: user.username });
    };

    const onGameInvite = (payload: Invite) => setInvites(prev => [payload, ...prev]);

    const onInviteStatus = (payload: { ok: boolean; reason?: string }) => {
      setInviteMsg(payload.ok ? 'Invite sent ✅' : `Invite failed: ${payload.reason ?? 'unknown'}`);
      window.setTimeout(() => setInviteMsg(null), 2000);
    };

    socket.on('connect', onConnect);
    socket.on('gameInvite', onGameInvite);
    socket.on('inviteStatus', onInviteStatus);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('gameInvite', onGameInvite);
      socket.off('inviteStatus', onInviteStatus);
    };
  }, [user?._id, user?.username]);

  function handleJoin() {
    if (!user) return;
    if (joinId.trim()) {
      navigate(`/game/${joinId}`, {
        state: { action: 'join', user: { ...user }, symbol: 'O' as const },
      });
    }
  }

  function inviteFriendToNewGame(friend: Friend) {
    if (!user) return;
    const roomId = Math.random().toString(36).substring(2, 10);

    socket.emit('inviteToGame', {
      toUserId: friend._id,
      roomId,
      fromUser: { id: user._id, username: user.username },
    });

    navigate(`/game/${roomId}`, {
      state: { action: 'create', user: { ...user }, symbol: 'X' as const },
    });
  }

  function acceptInvite(roomId: string) {
    if (!user) return;
    navigate(`/game/${roomId}`, {
      state: { action: 'join', user: { ...user }, symbol: 'O' as const },
    });
  }

  function dismissInvite(roomId: string) {
    setInvites(prev => prev.filter(i => i.roomId !== roomId));
  }

  if (!authChecked) return <div className="home-state">Loading…</div>;
  if (!user) return <div className="home-state">Please login first.</div>;

  return (
    <div className="home-page">
      <div className="home-container">
        <header className="home-header">
          <h1 className="home-title">Tic Tac Toe</h1>
          <p className="home-subtitle">Create a room, join one, or manage friends.</p>
        </header>

        {inviteMsg && <div className="home-toast">{inviteMsg}</div>}

        <div className="home-card home-card--compact">
          <div className="home-dashboard">
            <ProfileCard user={user} />
            <div className="home-right">
              <h2 className="section-title">Friends</h2>
              <FriendsList onInvite={inviteFriendToNewGame} />
            </div>
          </div>

          <IncomingGameInvites invites={invites} onAccept={acceptInvite} onDismiss={dismissInvite} />

          <div className="join-game">
            <input
              className="home-input"
              value={joinId}
              onChange={e => setJoinId(e.target.value)}
              placeholder="Enter Room ID"
            />
            <button className="home-btn" onClick={handleJoin}>
              Join Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
