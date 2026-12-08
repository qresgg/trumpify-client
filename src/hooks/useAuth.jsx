import { login, logout, register } from "../services/auth.service"
import { useDispatch, useSelector } from "react-redux";
import { setAuthenticated } from "../lib/redux/data/dataSlice";
import { isValidEmail, isValidPassword, isValidUserName } from "../lib/regexp";

import { useMessage } from "./global/useMessage";
import { useNavigate } from "react-router-dom";

export function useAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated } = useSelector((state) => state.data);
  const { message, setMessage } = useMessage();

  const handleLogout = async () => {
    try {
      await logout();
      dispatch(setAuthenticated(false));
      setMessage({ success: "Logout successful" });
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handleLogin = async (data) => {
    setMessage({ success: "", error: "" });
    if (!data.password || !isValidEmail(data.email)) {
        setMessage({ error: "Enter a valid email and password." });
        return;
    }

    try {
      const response = await login(data.email, data.password);
      dispatch(setAuthenticated(true));
      setMessage({ success: response?.message || "Login successful!" });
      navigate('/')
    } catch (error) {
      setMessage({ error: error.message });
    }
  };

  const handleRegistration = async (data) => {
    setMessage({ success: "", error: "" });
    if (!isValidPassword(data.password) || !isValidEmail(data.email) || !isValidUserName(data.userName)) {
        setMessage({ error: "Check your email, username and password requirements." });
        return;
    }
    if (data.password !== data.passwordConfirm) {
        setMessage({ error: "Passwords do not match" });
        return;
    }

    try {
        await register(data.userName, data.email, data.password);
        navigate('/login', { replace: true, state: { registrationSuccess: "Account created. You can now log in." } });
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message || "Error during registration";
        setMessage({ error: errorMessage, success: "" });
    }
  };

  return { isAuthenticated, message, handleLogout, handleLogin, handleRegistration };
}
