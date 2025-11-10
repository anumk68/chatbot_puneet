import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser } from "../../redux/auth/authSlice";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import ForgotPassword from "./ForgotPassword";
<<<<<<< HEAD
import { toast } from "react-toastify";

const LoginSystem = ({ initialPanel = "admin" }) => {
  const [activePanel, setActivePanel] = useState(initialPanel);
  const [panelErrors, setPanelErrors] = useState({
    admin: "",
    signup: "",
    forgot: "",
  });
=======

const LoginSystem = ({ initialPanel = "user" }) => {
  const [activePanel, setActivePanel] = useState(initialPanel);

  // panel-specific errors
  const [panelErrors, setPanelErrors] = useState({ user: "", admin: "" });
  const [signupErrors, setSignupErrors] = useState({});
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  const flipWrapperRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
<<<<<<< HEAD
  const { status, user, error } = useSelector((state) => state.auth);
  const loading = status === "loading";

=======
  const { status } = useSelector((state) => state.auth);
  const loading = status === "loading";

  const [userForm, setUserForm] = useState({ email: "", password: "" });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
<<<<<<< HEAD
    role: "admin",
  });

  useEffect(() => {
    const wrapper = flipWrapperRef.current;
    if (!wrapper) return;
    wrapper.classList.remove("rotate-y", "rotate-x-up");
    wrapper.classList.add(activePanel === "admin" ? "rotate-y" : "rotate-x-up");
  }, [activePanel]);

  // ---------------- LOGIN ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setPanelErrors((prev) => ({ ...prev, admin: "" }));

    try {
      const payload = await dispatch(loginUser(adminForm)).unwrap();
      toast.success(payload.message);
      localStorage.setItem("token", payload.token); // store JWT

      if (payload.role === "admin") navigate("/admin-dashboard");
      else navigate("/agent-dashboard");
    } catch (err) {
      setPanelErrors((prev) => ({ ...prev, admin: err }));
      toast.error(err);
    }
  };

  // ---------------- SIGNUP ----------------
  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setPanelErrors((prev) => ({ ...prev, signup: "" }));

    const { name, email, password, confirmPassword } = signupForm;
    if (!name.trim()) return toast.error("Name is required");
    if (!email.trim()) return toast.error("Email is required");
    if (!password.trim()) return toast.error("Password is required");
    if (!confirmPassword.trim())
      return toast.error("Confirm password is required");
    if (password.length < 6)
      return toast.error("Password must be at least 6 characters");
    if (password !== confirmPassword)
      return toast.error("Passwords do not match");

    try {
      const payload = await dispatch(
        registerUser({ name, email, password, role: "admin" })
      ).unwrap();
      toast.success(payload.message || "Signup successful");
=======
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

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
      setSignupForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
<<<<<<< HEAD
        role: "admin",
      });
      setActivePanel("admin");
    } catch (err) {
      setPanelErrors((prev) => ({ ...prev, signup: err }));
      toast.error(err);
=======
        role: "",
      });
    } else {
      if (typeof result.payload === "object") {
        setSignupErrors(result.payload);
      } else {
        alert(result.payload || "Signup failed");
        setSignupErrors({});
      }
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-cyan-100 to-blue-200 p-4">
      <div className="login-system-container">
        <div ref={flipWrapperRef} className="flip-wrapper">
          <LoginForm
            activePanel={activePanel}
<<<<<<< HEAD
            adminForm={adminForm}
=======
            userForm={userForm}
            adminForm={adminForm}
            setUserForm={setUserForm}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
            setAdminForm={setAdminForm}
            handleSubmit={handleSubmit}
            loading={loading}
            panelErrors={panelErrors}
<<<<<<< HEAD
            setActivePanel={setActivePanel}
            setPanelErrors={setPanelErrors}
=======
            setPanelErrors={setPanelErrors}
            setActivePanel={setActivePanel}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
          />

          <SignupForm
            activePanel={activePanel}
            signupForm={signupForm}
            setSignupForm={setSignupForm}
            handleSignupSubmit={handleSignupSubmit}
<<<<<<< HEAD
            panelErrors={panelErrors.signup}
            setActivePanel={setActivePanel}
=======
            setActivePanel={setActivePanel}
            errors={signupErrors}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
          />

          <ForgotPassword
            activePanel={activePanel}
<<<<<<< HEAD
=======
            forgotForm={forgotForm}
            setForgotForm={setForgotForm}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
            setActivePanel={setActivePanel}
          />
        </div>
      </div>
    </div>
  );
};

export default LoginSystem;
