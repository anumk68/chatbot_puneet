import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser } from "../../redux/auth/authSlice";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import ForgotPassword from "./ForgotPassword";

const LoginSystem = ({ initialPanel = "user" }) => {
  const [activePanel, setActivePanel] = useState(initialPanel);

  // panel-specific errors
  const [panelErrors, setPanelErrors] = useState({ user: "", admin: "" });
  const [signupErrors, setSignupErrors] = useState({});
  const flipWrapperRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { status } = useSelector((state) => state.auth);
  const loading = status === "loading";

  const [userForm, setUserForm] = useState({ email: "", password: "" });
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
  });
  const [forgotForm, setForgotForm] = useState({ email: "" });

  // flip animation
  useEffect(() => {
    const wrapper = flipWrapperRef.current;
    if (!wrapper) return;
    wrapper.classList.remove("rotate-y", "rotate-x-up", "rotate-x-down");

    switch (activePanel) {
      case "admin":
        wrapper.classList.add("rotate-y");
        break;
      case "signup":
        wrapper.classList.add("rotate-x-up");
        break;
      case "forgot":
        wrapper.classList.add("rotate-x-down");
        break;
      default:
        break;
    }
  }, [activePanel]);

  /** login submit */
  const handleSubmit = async (e, formType) => {
    e.preventDefault();

    // clear error for current panel
    setPanelErrors((prev) => ({ ...prev, [formType]: "" }));

    const formData = formType === "admin" ? adminForm : userForm;

    try {
      const result = await dispatch(
        loginUser({
          ...formData,
          expectedRole: formType === "admin" ? "admin" : "user",
        })
      );

      if (loginUser.fulfilled.match(result)) {
        // redirect based on role
        if (result.payload.role === "admin") {
          navigate("/admin-Dashboard");
        } else {
          navigate("/agent-dashboard");
        }
      } else {
        const errorMessage =
          typeof result.payload === "string"
            ? result.payload
            : Object.values(result.payload).flat().join("\n");

        setPanelErrors((prev) => ({ ...prev, [formType]: errorMessage }));
      }
    } catch (err) {
      setPanelErrors((prev) => ({
        ...prev,
        [formType]: err?.message || "Something went wrong during login.",
      }));
    }
  };

  /** signup submit */
  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    if (
      !signupForm.name ||
      !signupForm.email ||
      !signupForm.password ||
      !signupForm.role
    ) {
      alert("All fields are required");
      return;
    }

    if (signupForm.password !== signupForm.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const result = await dispatch(
      registerUser({
        name: signupForm.name,
        email: signupForm.email,
        password: signupForm.password,
        role: signupForm.role,
      })
    );

    if (registerUser.fulfilled.match(result)) {
      setSignupErrors({});
      setActivePanel(signupForm.role === "admin" ? "admin" : "user");

      setSignupForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "",
      });
    } else {
      if (typeof result.payload === "object") {
        setSignupErrors(result.payload);
      } else {
        alert(result.payload || "Signup failed");
        setSignupErrors({});
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-cyan-100 to-blue-200 p-4">
      <div className="login-system-container">
        <div ref={flipWrapperRef} className="flip-wrapper">
          <LoginForm
            activePanel={activePanel}
            userForm={userForm}
            adminForm={adminForm}
            setUserForm={setUserForm}
            setAdminForm={setAdminForm}
            handleSubmit={handleSubmit}
            loading={loading}
            panelErrors={panelErrors}
            setPanelErrors={setPanelErrors}
            setActivePanel={setActivePanel}
          />

          <SignupForm
            activePanel={activePanel}
            signupForm={signupForm}
            setSignupForm={setSignupForm}
            handleSignupSubmit={handleSignupSubmit}
            setActivePanel={setActivePanel}
            errors={signupErrors}
          />

          <ForgotPassword
            activePanel={activePanel}
            forgotForm={forgotForm}
            setForgotForm={setForgotForm}
            setActivePanel={setActivePanel}
          />
        </div>
      </div>
    </div>
  );
};

export default LoginSystem;
