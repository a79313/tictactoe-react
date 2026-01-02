import './Navbar.css';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { me, loading, logout } = useAuth();

  const go = (to: string) => () => navigate(to);
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));
  const itemClass = (to: string) => `nav-item ${isActive(to) ? 'is-active' : ''}`;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="navbar-container">
      <nav className="navbar">
        <div className="navbar-left-container">
          <div className="navbar-left">
            <button type="button" className={itemClass('/')} onClick={go('/')}>Home</button>
          </div>
        </div>

        <div className="navbar-center-container">
          <div className="navbar-center">
            <button type="button" className="brand" onClick={go('/')}>TicT̶a̶c̶Toe</button>
          </div>
        </div>

        <div className="navbar-right-container">
          <div className="navbar-right">
            <button type="button" className={itemClass('/leaderboard')} onClick={go('/leaderboard')}>
              Leaderboard
            </button>

            {me ? (
              <button type="button" className="nav-item nav-item-primary" onClick={handleLogout}>
                Logout
              </button>
            ) : (
              <button
                type="button"
                className="nav-item nav-item-primary"
                onClick={go('/login')}
                disabled={loading}
              >
                {loading ? '...' : 'Login'}
              </button>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}
