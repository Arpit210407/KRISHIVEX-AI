import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Leaf,
} from "lucide-react";

import api from "../../services/api";
import "../../Styles/admin/AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      return alert("Please fill all fields");
    }

    try {
      setLoading(true);

      const { data } = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
        role: "admin",
      });

      if (!data.success) {
        alert(data.message);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/admin/dashboard");

    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Unable to login."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      <div className="admin-login-card">

        <div className="admin-logo">

          <Leaf size={50} />

          <h1>Krishivex AI</h1>

          <p>Administrator Panel</p>

        </div>

        <form onSubmit={handleLogin}>

          <div className="input-group">

            <Mail size={18} />

            <input
              type="email"
              name="email"
              placeholder="Admin Email"
              value={form.email}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <Lock size={18} />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() =>
                setShowPassword(!showPassword)
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>

          </div>

          <button
            className="login-btn"
            disabled={loading}
          >
            <ShieldCheck size={18} />

            {loading
              ? "Signing In..."
              : "Admin Login"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default AdminLogin;