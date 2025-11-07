import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faLock, faUser } from "@fortawesome/free-solid-svg-icons";

const SignupForm = ({
  activePanel,
  signupForm,
  setSignupForm,
  handleSignupSubmit,
  setActivePanel,
  errors = {},
}) => {
  return (
    <div
      className={`form-panel signup-panel ${
        activePanel === "signup"
          ? "opacity-100 z-10"
          : "opacity-0 pointer-events-none"
      }`}
    >
      <img
        src="https://cdn-icons-png.flaticon.com/512/906/906343.png"
        alt="Logo"
        className="login-logo"
      />

      <h2 className="login-title text-cyan-600">Sign Up</h2>

      <form onSubmit={handleSignupSubmit}>
        {/* Full Name */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faUser} className="login-input-icon" />
          <input
            type="text"
            placeholder="Full Name"
            className="login-input"
            value={signupForm.name}
            onChange={(e) =>
              setSignupForm({ ...signupForm, name: e.target.value })
            }
            required
          />
        </div>
        {errors.name && (
          <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>
        )}

        {/* Email */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faEnvelope} className="login-input-icon" />
          <input
            type="email"
            placeholder="Email address"
            className="login-input"
            value={signupForm.email}
            onChange={(e) =>
              setSignupForm({ ...signupForm, email: e.target.value })
            }
            required
          />
        </div>
        {errors.email && (
          <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>
        )}

        {/* Password */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faLock} className="login-input-icon" />
          <input
            type="password"
            placeholder="Password"
            className="login-input"
            value={signupForm.password}
            onChange={(e) =>
              setSignupForm({ ...signupForm, password: e.target.value })
            }
            required
          />
        </div>
        {errors.password && (
          <p className="text-red-500 text-xs mt-1">{errors.password[0]}</p>
        )}

        {/* Confirm Password */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faLock} className="login-input-icon" />
          <input
            type="password"
            placeholder="Confirm Password"
            className="login-input"
            value={signupForm.confirmPassword}
            onChange={(e) =>
              setSignupForm({
                ...signupForm,
                confirmPassword: e.target.value,
              })
            }
            required
          />
        </div>

        {/* Role Dropdown */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faUser} className="login-input-icon" />
          <select
            className="login-input"
            value={signupForm.role}
            onChange={(e) =>
              setSignupForm({ ...signupForm, role: e.target.value })
            }
            required
          >
            <option value="">Select Role</option>
            <option value="admin">Admin</option>
            <option value="agent">Agent</option>
          </select>
        </div>
        {errors.role && (
          <p className="text-red-500 text-xs mt-1">{errors.role[0]}</p>
        )}

        {/* Status */}
        <div className="login-input-group">
          <FontAwesomeIcon icon={faUser} className="login-input-icon" />
          <select
            className="login-input"
            value={signupForm.status}
            onChange={(e) =>
              setSignupForm({ ...signupForm, status: e.target.value })
            }
            required
          >
            <option value="">Select Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        {errors.status && (
          <p className="text-red-500 text-xs mt-1">{errors.status[0]}</p>
        )}

        {/* Submit */}
        <button type="submit" className="login-btn login-btn-primary">
          Create Account
        </button>

        <div className="text-center mt-4 pt-4">
          <button
            type="button"
            onClick={() => setActivePanel("user")}
            className="login-link text-sm"
          >
            Back to Login
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignupForm;
  