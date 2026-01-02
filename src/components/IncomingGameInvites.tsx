import './IncomingGameInvites.css';

type Invite = {
  roomId: string;
  fromUser: { id: string; username: string };
  sentAt: number;
};

type Props = {
  invites: Invite[];
  onAccept: (roomId: string) => void;
  onDismiss: (roomId: string) => void;
};

export default function IncomingGameInvites({ invites, onAccept, onDismiss }: Props) {
  if (invites.length === 0) return null;

  return (
    <section className="section">
      <h2 className="section-title">Game Invites</h2>
      <div className="home-card">
        {invites.map(inv => (
          <div key={inv.roomId} className="invite-row">
            <div>
              <b>{inv.fromUser.username}</b> invited you — Room:{' '}
              <code>{inv.roomId}</code>
            </div>

            <div className="invite-actions">
              <button
                className="home-btn home-btn-primary"
                onClick={() => onAccept(inv.roomId)}
              >
                Join
              </button>

              <button
                className="home-btn"
                onClick={() => onDismiss(inv.roomId)}
              >
                Dismiss
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
