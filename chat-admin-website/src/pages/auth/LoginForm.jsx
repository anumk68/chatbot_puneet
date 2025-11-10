<<<<<<< HEAD
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faLock } from "@fortawesome/free-solid-svg-icons";

const LoginForm = ({
  activePanel,
  adminForm,
  setAdminForm,
  handleSubmit,
  loading,
  setPanelErrors,
  setActivePanel,
}) => {
  return (
    <div
      className={`form-panel admin-panel ${
        activePanel === "admin"
          ? "opacity-100 z-10"
          : "opacity-0 pointer-events-none"
      }`}
    >
      <div>
        <img
          src="https://cdn-icons-png.flaticon.com/512/906/906343.png"
          alt="Logo"
          className="login-logo"
        />
        <h2 className="login-title">Admin Login</h2>

        <form onSubmit={(e) => handleSubmit(e, "admin")}>
          <div className="login-input-group">
            <FontAwesomeIcon icon={faEnvelope} className="login-input-icon" />
            <input
              type="email"
              placeholder="Email address"
              className="login-input"
              value={adminForm.email}
              onChange={(e) =>
                setAdminForm({ ...adminForm, email: e.target.value })
              }
              required
            />
          </div>

          <div className="login-input-group">
            <FontAwesomeIcon icon={faLock} className="login-input-icon" />
            <input
              type="password"
              placeholder="Password"
              className="login-input"
              value={adminForm.password}
              onChange={(e) =>
                setAdminForm({ ...adminForm, password: e.target.value })
              }
              required
            />
          </div>

          <button type="submit" className="login-btn login-btn-white">
            Login
          </button>

          {loading && (
            <p className="text-sm text-blue-600 mt-2">Logging in...</p>
          )}
        </form>
      </div>

      <div className="flex justify-between px-2 mt-4">
        <button
          type="button"
          onClick={() => {
            setActivePanel("forgot");
            setPanelErrors((prev) => ({ ...prev, forgot: "" }));
          }}
          className="flex items-center justify-center gap-2 text-white hover:underline text-sm"
        >
          Forgot Password?
        </button>
        <button
          type="button"
          onClick={() => {
            setActivePanel("signup");
            setPanelErrors((prev) => ({ ...prev, signup: "" }));
          }}
          className="flex items-center justify-center gap-2 text-white hover:underline text-sm"
        >
          Sign Up
        </button>
      </div>
    </div>
=======


import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faRepeat } from '@fortawesome/free-solid-svg-icons';

const LoginForm = ({
  activePanel,
  userForm,
  adminForm,
  setUserForm,
  setAdminForm,
  handleSubmit,
  loading,
  panelErrors,
  setPanelErrors,
  setActivePanel
}) => {
  return (
    <>
      {/* User Login Panel */}
      <div
        className={`form-panel user-panel ${
          activePanel === 'user' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div>
          <img src="https://cdn-icons-png.flaticon.com/512/906/906343.png" alt="Logo" className="login-logo" />
          <h2 className="login-title text-cyan-600">User Login</h2>
          <form onSubmit={(e) => handleSubmit(e, 'user')}>
            <div className="login-input-group">
              <FontAwesomeIcon icon={faEnvelope} className="login-input-icon" />
              <input
                type="email"
                placeholder="Email address"
                className="login-input"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                required
              />
            </div>
            <div className="login-input-group">
              <FontAwesomeIcon icon={faLock} className="login-input-icon" />
              <input
                type="password"
                placeholder="Password"
                className="login-input"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="login-btn login-btn-primary">Login</button>
            {loading && <p className="text-sm text-blue-600 mt-2">Logging in...</p>}
            {panelErrors.user && <p className="text-sm text-red-500 mt-2">{panelErrors.user}</p>}
            <div className="flex justify-between text-sm mt-4 px-1">
              <button
                type="button"
                onClick={() => { setActivePanel('forgot'); setPanelErrors(prev => ({ ...prev, user: '' })); }}
                className="login-link"
              >
                Forgot Password?
              </button>
              <button
                type="button"
                onClick={() => { setActivePanel('signup'); setPanelErrors(prev => ({ ...prev, user: '' })); }}
                className="login-link"
              >
                Sign Up
              </button>
            </div>
          </form>
        </div>
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => { setActivePanel('admin'); setPanelErrors(prev => ({ ...prev, admin: '' })); }}
            className="flex items-center justify-center gap-2 text-cyan-600 hover:text-cyan-800 text-sm"
          >
            <FontAwesomeIcon icon={faRepeat} className="rotate-180 cursor-pointer" />
            Login as Admin
          </button>
        </div>
      </div>

      {/* Admin Login Panel */}
      <div
        className={`form-panel admin-panel ${
          activePanel === 'admin' ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div>
          <img src="https://cdn-icons-png.flaticon.com/512/906/906343.png" alt="Logo" className="login-logo" />
          <h2 className="login-title">Admin Login</h2>
          <form onSubmit={(e) => handleSubmit(e, 'admin')}>
            <div className="login-input-group">
              <FontAwesomeIcon icon={faEnvelope} className="login-input-icon" />
              <input
                type="email"
                placeholder="Email address"
                className="login-input"
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                required
              />
            </div>
            <div className="login-input-group">
              <FontAwesomeIcon icon={faLock} className="login-input-icon" />
              <input
                type="password"
                placeholder="Password"
                className="login-input"
                value={adminForm.password}
                onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="login-btn login-btn-white">Login</button>
            {loading && <p className="text-sm text-blue-600 mt-2">Logging in...</p>}
            {panelErrors.admin && <p className="text-sm text-red-500 mt-2">{panelErrors.admin}</p>}
          </form>
        </div>
        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => { setActivePanel('user'); setPanelErrors(prev => ({ ...prev, user: '' })); }}
            className="flex items-center justify-center gap-2 text-white hover:underline text-sm"
          >
            <FontAwesomeIcon icon={faRepeat} />
            Login as Agent
          </button>
        </div>
      </div>
    </>
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  );
};

export default LoginForm;
