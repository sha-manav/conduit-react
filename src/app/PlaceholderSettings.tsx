import { useNavigate } from 'react-router-dom';
import { RequireAuth, useAuth } from '../shared/auth';

/**
 * Minimal stand-in so a signed-in user can always log out. router.tsx only uses it
 * when no feature registers a 'settings' route; the settings feature replaces it.
 */
export function PlaceholderSettings() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <RequireAuth>
      <div className="settings-page">
        <div className="container page">
          <h1 className="text-xs-center">Your Settings</h1>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Or click here to logout
          </button>
        </div>
      </div>
    </RequireAuth>
  );
}
