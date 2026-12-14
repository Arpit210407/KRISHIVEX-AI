import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Auth.css";

function Signup() {

  const navigate = useNavigate();

  const [formData, setFormData] = useState({

    role: "farmer",

    name: "",
    email: "",
    mobile: "",

    businessName: "",
   
    gst: "",
    pan: "",
    address: "",

    password: "",
    confirmPassword: "",

  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  // =============================
  // INPUT CHANGE
  // =============================

  const handleChange = (e) => {

    setFormData({

      ...formData,

      [e.target.name]: e.target.value,

    });

    if (error) {

      setError("");

    }

  };

  // =============================
  // MOBILE
  // =============================

  const handleMobile = (e) => {

    const value = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    setFormData({

      ...formData,

      mobile: value,

    });

  };

  // =============================
  // REGISTER
  // =============================

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (formData.mobile.length !== 10) {

      return setError(
        "Enter valid mobile number."
      );

    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {

      return setError(
        "Passwords do not match."
      );

    }

    if (
      formData.password.length < 6
    ) {

      return setError(
        "Password should contain at least 6 characters."
      );

    }

    try {

      setLoading(true);

      setError("");

      const payload = {
  role: formData.role,
  name: formData.name,
  email: formData.email,
  mobile: formData.mobile,
  businessName: formData.businessName,
  gst: formData.gst,
  pan: formData.pan,
  address: formData.address,
  password: formData.password,
};

const response = await api.post("/auth/register", payload);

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

        "Registration failed."

      );

    } finally {

      setLoading(false);

    }

  };

  return (

<div className="signup-page">

<div className="signup-container">

{/* LEFT */}

<div className="signup-brand-panel">

<div className="signup-brand-content">

<div className="signup-brand-icon">

🌾

</div>

<h1>

Krishivex AI

</h1>

<p>

India's AI Powered Agriculture Platform

</p>

<div className="signup-features">

<div>✅ AI Crop Recommendation</div>

<div>✅ Disease Detection</div>

<div>✅ Smart Marketplace</div>

<div>✅ Live Weather</div>

<div>✅ Government Schemes</div>

<div>✅ Mandi Prices</div>

</div>

</div>

</div>

{/* RIGHT */}

<div className="signup-form-panel">

<div className="signup-form-box">

<div className="signup-mobile-logo">

🌱

</div>

<div className="signup-heading">

<span className="signup-label">

Join Now

</span>

<h2>

Create Account

</h2>

<p>

Register as Farmer or Seller

</p>

</div>

{error && (

<div className="signup-error">

⚠ {error}

</div>

)}

<form

className="professional-signup-form"

onSubmit={handleSubmit}

>

{/* Register As */}

<div className="signup-input-group">

<label>

Register As

</label>

<div className="role-selector">

<label className="role-card">

<input

type="radio"

name="role"

value="farmer"

checked={
formData.role==="farmer"
}

onChange={handleChange}

/>

<span>

👨‍🌾 Farmer

</span>

</label>

<label className="role-card">

<input

type="radio"

name="role"

value="seller"

checked={
formData.role==="seller"
}

onChange={handleChange}

/>

<span>

🏪 Seller

</span>

</label>

</div>

</div>

{/* Name */}

<div className="signup-input-group">

<label>

{formData.role==="seller"
? "Owner Name"
: "Farmer Name"}

</label>

<div className="signup-input-wrapper">

<span>

👤

</span>

<input

type="text"

name="name"

placeholder="Enter Name"

value={formData.name}

onChange={handleChange}

required

/>

</div>

</div>

{/* Email */}

<div className="signup-input-group">

<label>

Email

</label>

<div className="signup-input-wrapper">

<span>

✉️

</span>

<input

type="email"

name="email"

placeholder="Enter Email"

value={formData.email}

onChange={handleChange}

required

/>

</div>

</div>

{/* Mobile */}

<div className="signup-input-group">

<label>

Mobile Number

</label>

<div className="signup-input-wrapper">

<span>

📱

</span>

<input

type="tel"

name="mobile"

placeholder="10 Digit Mobile"

value={formData.mobile}

onChange={handleMobile}

required

/>

</div>

</div>

{/* ==============================
    Seller Details
============================== */}

{formData.role === "seller" && (
  <>

    <div className="signup-input-group">

      <label>Business Name</label>

      <div className="signup-input-wrapper">

        <span>🏪</span>

        <input
          type="text"
          name="businessName"
          placeholder="Business Name"
          value={formData.businessName}
          onChange={handleChange}
          required
        />

      </div>

    </div>

    <div className="signup-input-group">

      <label>GST Number</label>

      <div className="signup-input-wrapper">

        <span>🧾</span>

        <input
          type="text"
          name="gst"
          placeholder="GST Number"
          value={formData.gst}
          onChange={handleChange}
        />

      </div>

    </div>

    <div className="signup-input-group">

      <label>PAN Number</label>

      <div className="signup-input-wrapper">

        <span>💳</span>

        <input
          type="text"
          name="pan"
          placeholder="PAN Number"
          value={formData.pan}
          onChange={handleChange}
        />

      </div>

    </div>

    <div className="signup-input-group">

      <label>Business Address</label>

      <div className="signup-input-wrapper">

        <span>📍</span>

        <textarea
          name="address"
          rows="3"
          placeholder="Enter Business Address"
          value={formData.address}
          onChange={handleChange}
          required
        />

      </div>

    </div>

  </>
)}

{/* ==============================
      Password
============================== */}

<div className="signup-input-group">

<label>Password</label>

<div className="signup-input-wrapper">

<span>

🔒

</span>

<input

type={
showPassword
? "text"
: "password"
}

name="password"

placeholder="Create Password"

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

{/* Confirm Password */}

<div className="signup-input-group">

<label>

Confirm Password

</label>

<div className="signup-input-wrapper">

<span>

🔒

</span>

<input

type={
showPassword
? "text"
: "password"
}

name="confirmPassword"

placeholder="Confirm Password"

value={formData.confirmPassword}

onChange={handleChange}

required

/>

</div>

</div>

<button

type="submit"

className="professional-signup-btn"

disabled={loading}

>

{loading ? (

<>

<span className="signup-spinner"></span>

Creating Account...

</>

) : (

<>

Create Account

<span>

→

</span>

</>

)}

</button>

</form>

<div className="signup-divider">

<span>

Already have an account?

</span>

</div>

<Link

to="/login"

className="signup-login-btn"

>

Sign In

</Link>

<div className="signup-security">

🔒 Your information is securely protected

</div>

</div>

</div>

</div>

</div>

);

}

export default Signup;