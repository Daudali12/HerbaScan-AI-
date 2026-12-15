import { ClipboardList, Leaf, LogOut } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLandingPage = pathname === '/';
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const headerClass = [
    'site-header',
    isLandingPage && 'landing-header',
    isAuthPage && 'auth-header',
  ].filter(Boolean).join(' ');

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className={headerClass}>
      <div className="header-inner">
        <Link className="brand" to={user ? '/scan' : '/'} aria-label="HerbaScan AI home">
          <span className="brand-mark"><Leaf size={19} strokeWidth={2.2} /></span>
          <span>herba<span className="brand-light">scan</span><sup>AI</sup></span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {user ? (
            <>
              <NavLink to="/scan" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Scan dashboard
              </NavLink>
              <NavLink to="/allergies" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Allergy profile
              </NavLink>
              <NavLink
                to="/prescription"
                aria-label="Prescription and reminder history"
                className={({ isActive }) => isActive ? 'nav-link nav-prescription active' : 'nav-link nav-prescription'}
              >
                <ClipboardList size={15} />
                <span>Care plan</span>
              </NavLink>
              <button className="button button-quiet nav-logout" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Log out</span>
              </button>
            </>
          ) : (
            <>
              {isLandingPage && <a className="nav-link landing-nav-how" href="#how-it-works">How it works</a>}
              <NavLink to="/login" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Sign in
              </NavLink>
              <Link className="button button-small button-primary landing-nav-cta" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}