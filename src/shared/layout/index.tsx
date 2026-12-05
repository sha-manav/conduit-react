import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';
import { Avatar } from '../ui/Avatar';

const navClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

function Header() {
  const { user, status, retry } = useAuth();
  return (
    <nav className="navbar navbar-light">
      <div className="container">
        <Link className="navbar-brand" to="/">
          conduit
        </Link>
        <ul className="nav navbar-nav pull-xs-right">
          <li className="nav-item">
            <NavLink className={navClass} to="/" end>
              Home
            </NavLink>
          </li>
          {status === 'authenticated' && user ? (
            <>
              <li className="nav-item">
                <NavLink className={navClass} to="/editor">
                  <i className="ion-compose"></i>&nbsp;New Article
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/settings">
                  <i className="ion-gear-a"></i>&nbsp;Settings
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to={`/profile/${encodeURIComponent(user.username)}`}>
                  <Avatar src={user.image} className="user-pic" alt="" />
                  {user.username}
                </NavLink>
              </li>
            </>
          ) : status === 'loading' ? null : (
            <>
              <li className="nav-item">
                <NavLink className={navClass} to="/login">
                  Sign in
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className={navClass} to="/register">
                  Sign up
                </NavLink>
              </li>
            </>
          )}
          {status === 'unavailable' && (
            <li className="nav-item">
              <span className="nav-link">Connecting...</span>
            </li>
          )}
          {status === 'unavailable' && (
            <li className="nav-item">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={retry}>
                Retry
              </button>
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer>
      <div className="container">
        <Link className="logo-font" to="/">
          conduit
        </Link>
        <span className="attribution">
          &copy; {new Date().getFullYear()}. An interactive learning project from{' '}
          <a href="https://thinkster.io">Thinkster</a>. Code licensed under MIT.
        </span>
      </div>
    </footer>
  );
}

export function Layout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}
