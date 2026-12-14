import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    role: "farmer",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // ==========================
  // Handle Input
  // ==========================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    if (error) {
      setError("");
    }
  };

  // ==========================
  // Login
  // ==========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/auth/login", {
  identifier: formData.identifier.trim(),
  password: formData.password,
  role: formData.role,
});
console.log("LOGIN RESPONSE:", response.data);

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      const role = response.data.user.role;

switch (role) {

  case "farmer":
    navigate("/dashboard");
    break;

  case "seller":
    navigate("/seller/dashboard");
    break;

  case "admin":
    navigate("/admin/dashboard");
    break;

  default:
    navigate("/login");
}
    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to login."
      );

    } finally {

      setLoading(false);

    }
  };

  return (

<div className="login-page">

<div className="login-container">

{/* LEFT PANEL */}

<div className="login-brand-panel">

<div className="login-brand-content">

<div className="login-brand-icon">
🌾
</div>

<h1>Krishivex AI</h1>

<p>

Empowering Farmers with Artificial Intelligence,
Smart Marketplace, Disease Detection,
Crop Recommendation and Weather Intelligence.

</p>

<div className="login-features">

<div>✅ AI Crop Recommendation</div>

<div>✅ Disease Detection</div>

<div>✅ Smart Marketplace</div>

<div>✅ Government Schemes</div>

<div>✅ Weather Forecast</div>

<div>✅ Mandi Prices</div>

</div>

</div>

</div>

{/* RIGHT PANEL */}

<div className="login-form-panel">

<div className="login-form-box">

<div className="login-mobile-logo">

🌱

</div>

<div className="login-heading">

<span className="login-welcome-label">

Welcome Back

</span>

<h2>

Sign in to Krishivex AI

</h2>

<p>

Login as Farmer,
Seller or Administrator.

</p>

</div>

{error && (

<div className="login-error">

⚠ {error}

</div>

)}

<form
className="professional-login-form"
onSubmit={handleSubmit}
>

{/* Email */}

<div className="login-input-group">

<label>

Email / Mobile

</label>

<div className="login-input-wrapper">

<span className="login-input-icon">

👤

</span>

<input
type="text"
name="identifier"
value={formData.identifier}
onChange={handleChange}
placeholder="Enter Email or Mobile"
required
/>

</div>

</div>
{/* ==========================
    Login Role
========================== */}

<div className="login-input-group">

  <label>Login As</label>

  <div className="role-selector">

    <label className="role-card">

      <input
        type="radio"
        name="role"
        value="farmer"
        checked={formData.role === "farmer"}
        onChange={handleChange}
      />

      <span>👨‍🌾 Farmer</span>

    </label>

    <label className="role-card">

      <input
        type="radio"
        name="role"
        value="seller"
        checked={formData.role === "seller"}
        onChange={handleChange}
      />

      <span>🏪 Seller</span>

    </label>

    <label className="role-card">

      <input
        type="radio"
        name="role"
        value="admin"
        checked={formData.role === "admin"}
        onChange={handleChange}
      />

      <span>👨‍💼 Admin</span>

    </label>

  </div>

</div>

{/* ==========================
    Password
========================== */}

<div className="login-input-group">

<label>Password</label>


<div className="login-input-wrapper">

<span className="login-input-icon">

🔒

</span>

<input

type={
showPassword
? "text"
: "password"
}

name="password"

placeholder="Enter Password"

value={formData.password}

onChange={handleChange}

required

/>

<button

type="button"

className="password-toggle-btn"

onClick={() =>
setShowPassword(!showPassword)
}

>

{showPassword ? "🙈" : "👁"}

</button>

</div>

</div>

{/* ==========================
      Login Button
========================== */}

<button

type="submit"

className="professional-login-btn"

disabled={loading}

>

{loading ? (

<>

<span className="login-spinner"></span>

Signing In...

</>

) : (

<>

Sign In

<span>

→

</span>

</>

)}

</button>

</form>

{/* Divider */}

<div className="login-divider">

<span>

New to Krishivex AI?

</span>

</div>

<Link

to="/signup"

className="create-account-btn"

>

Create New Account

</Link>

<p className="login-signup-text">

Join India's AI-powered farming platform.

</p>

<div className="login-security">

🔒 Secure Login • JWT Authentication • Encrypted Password

</div>
          </div>

        </div>

      </div>

    </div>

  );
}

export default Login;