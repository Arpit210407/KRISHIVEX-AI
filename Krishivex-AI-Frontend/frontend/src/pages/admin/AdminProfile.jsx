import { useEffect, useState } from "react";
import axios from "axios";
import {
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  BadgeCheck,
  Edit,
  Lock,
  User,
  Globe,
} from "lucide-react";

import "../../Styles/admin/AdminProfile.css";

const API = "http://localhost:5000/api/admin";

function AdminProfile() {
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);

  const [admin, setAdmin] = useState({
    _id: "",
    name: "",
    email: "",
    phone: "",
    role: "Admin",
    gender: "",
    dob: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    bio: "",
    website: "",
    profileImage: "",
    coverImage: "",
    createdAt: "",
    lastLogin: "",
  });

  const [stats, setStats] = useState({
    users: 0,
    farmers: 0,
    sellers: 0,
    products: 0,
    orders: 0,
    revenue: 0,
  });

  const [editing, setEditing] = useState(false);

  const [passwordModal, setPasswordModal] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data } = await axios.get(
        `${API}/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAdmin(data.admin);
      setStats(data.stats);

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setAdmin({
      ...admin,
      [e.target.name]: e.target.value,
    });
  };

  const saveProfile = async () => {
    try {
      await axios.put(
        `${API}/profile`,
        admin,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Profile Updated Successfully");

      setEditing(false);

    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return (
      <div className="admin-profile-loading">
        Loading Profile...
      </div>
    );
  }

  return (
    <div className="admin-profile">

      {/* Cover Image */}

      <div className="profile-cover">

        <img
          src={
            admin.coverImage ||
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"
          }
          alt=""
        />

        <button className="cover-camera">
          <Camera size={18} />
        </button>

      </div>

      {/* Profile Header */}

      <div className="profile-header">

        <div className="profile-left">

          <div className="profile-image">

            <img
              src={
                admin.profileImage ||
                "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              }
              alt=""
            />

            <button>
              <Camera size={18}/>
            </button>

          </div>

          <div>

            <h2>{admin.name}</h2>

            <p>
              <BadgeCheck size={18}/>
              Super Administrator
            </p>

            <span>
              <Mail size={15}/>
              {admin.email}
            </span>

          </div>

        </div>

        <div className="profile-actions">

          <button onClick={() => setEditing(!editing)}>
            <Edit size={18}/>
            Edit Profile
          </button>

          <button
            onClick={() => setPasswordModal(true)}
          >
            <Lock size={18}/>
            Change Password
          </button>

        </div>

      </div>
            {/* Statistics */}

      <div className="profile-stats">

        <div className="stat-card">
          <h2>{stats.users}</h2>
          <p>Total Users</p>
        </div>

        <div className="stat-card">
          <h2>{stats.farmers}</h2>
          <p>Farmers</p>
        </div>

        <div className="stat-card">
          <h2>{stats.sellers}</h2>
          <p>Sellers</p>
        </div>

        <div className="stat-card">
          <h2>{stats.products}</h2>
          <p>Products</p>
        </div>

        <div className="stat-card">
          <h2>{stats.orders}</h2>
          <p>Orders</p>
        </div>

        <div className="stat-card revenue">
          <h2>₹ {stats.revenue}</h2>
          <p>Total Revenue</p>
        </div>

      </div>

      {/* Main Grid */}

      <div className="profile-grid">

        {/* Left Card */}

        <div className="profile-card">

          <h3>Personal Information</h3>

          <div className="input-group">

            <label>
              <User size={16}/>
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={admin.name}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>
              <Mail size={16}/>
              Email
            </label>

            <input
              type="email"
              name="email"
              value={admin.email}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>
              <Phone size={16}/>
              Phone Number
            </label>

            <input
              type="text"
              name="phone"
              value={admin.phone}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>
              <Shield size={16}/>
              Role
            </label>

            <input
              value={admin.role}
              disabled
            />

          </div>

          <div className="input-group">

            <label>
              <Calendar size={16}/>
              Date of Birth
            </label>

            <input
              type="date"
              name="dob"
              value={admin.dob}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>Gender</label>

            <select
              name="gender"
              value={admin.gender}
              disabled={!editing}
              onChange={handleChange}
            >

              <option value="">Select</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>

            </select>

          </div>

        </div>

        {/* Contact Card */}

        <div className="profile-card">

          <h3>Address Information</h3>

          <div className="input-group">

            <label>
              <MapPin size={16}/>
              Address
            </label>

            <textarea
              rows="3"
              name="address"
              value={admin.address}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>City</label>

            <input
              name="city"
              value={admin.city}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>State</label>

            <input
              name="state"
              value={admin.state}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>Country</label>

            <input
              name="country"
              value={admin.country}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>Pincode</label>

            <input
              name="pincode"
              value={admin.pincode}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

        </div>

      </div>
            {/* About & Account */}

      <div className="profile-grid">

        {/* About */}

        <div className="profile-card">

          <h3>About Administrator</h3>

          <div className="input-group">

            <label>Bio</label>

            <textarea
              rows="6"
              name="bio"
              value={admin.bio}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

          <div className="input-group">

            <label>
              <Globe size={16}/>
              Website
            </label>

            <input
              type="text"
              name="website"
              value={admin.website}
              disabled={!editing}
              onChange={handleChange}
            />

          </div>

        </div>

        {/* Account */}

        <div className="profile-card">

          <h3>Account Information</h3>

          <div className="account-item">
            <span>Admin ID</span>
            <strong>{admin._id}</strong>
          </div>

          <div className="account-item">
            <span>Account Type</span>
            <strong>Super Administrator</strong>
          </div>

          <div className="account-item">
            <span>Registered On</span>

            <strong>
              {admin.createdAt
                ? new Date(admin.createdAt).toLocaleDateString()
                : "-"}
            </strong>

          </div>

          <div className="account-item">
            <span>Last Login</span>

            <strong>
              {admin.lastLogin
                ? new Date(admin.lastLogin).toLocaleString()
                : "-"}
            </strong>

          </div>

          <div className="account-item">
            <span>Account Status</span>

            <span className="status active">
              Active
            </span>

          </div>

          <div className="account-item">
            <span>Email Verification</span>

            <span className="verified">
              <BadgeCheck size={16}/>
              Verified
            </span>

          </div>

        </div>

      </div>

      {/* Save Buttons */}

      {editing && (

        <div className="profile-footer">

          <button
            className="cancel-btn"
            onClick={()=>{
              setEditing(false);
              loadProfile();
            }}
          >
            Cancel
          </button>

          <button
            className="save-btn"
            onClick={saveProfile}
          >
            Save Changes
          </button>

        </div>

      )}

      {/* Recent Activity */}

      <div className="profile-card">

        <h3>Recent Activity</h3>

        <div className="activity-list">

          <div className="activity-item">
            <BadgeCheck size={18}/>
            <div>
              <h4>Logged into Admin Panel</h4>
              <p>Today • 09:20 AM</p>
            </div>
          </div>

          <div className="activity-item">
            <Edit size={18}/>
            <div>
              <h4>Updated Marketplace Settings</h4>
              <p>Yesterday</p>
            </div>
          </div>

          <div className="activity-item">
            <Shield size={18}/>
            <div>
              <h4>Approved Seller Request</h4>
              <p>2 Days Ago</p>
            </div>
          </div>

          <div className="activity-item">
            <User size={18}/>
            <div>
              <h4>Created New Admin User</h4>
              <p>3 Days Ago</p>
            </div>
          </div>

        </div>

      </div>
            {/* Change Password Modal */}

      {passwordModal && (

        <div className="modal-overlay">

          <div className="password-modal">

            <h2>Change Password</h2>

            <div className="input-group">

              <label>Current Password</label>

              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    currentPassword: e.target.value,
                  })
                }
              />

            </div>

            <div className="input-group">

              <label>New Password</label>

              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value,
                  })
                }
              />

            </div>

            <div className="input-group">

              <label>Confirm Password</label>

              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value,
                  })
                }
              />

            </div>

            <div className="modal-buttons">

              <button
                className="cancel-btn"
                onClick={() => setPasswordModal(false)}
              >
                Cancel
              </button>

              <button
                className="save-btn"
                onClick={() => {
                  alert("Implement Change Password API");
                  setPasswordModal(false);
                }}
              >
                Update Password
              </button>

            </div>

          </div>

        </div>

      )}

      {/* Quick Actions */}

      <div className="profile-card">

        <h3>Quick Actions</h3>

        <div className="quick-actions">

          <button className="action-btn">
            Manage Users
          </button>

          <button className="action-btn">
            Seller Requests
          </button>

          <button className="action-btn">
            System Settings
          </button>

          <button className="action-btn">
            View Reports
          </button>

          <button className="action-btn">
            Analytics
          </button>

          <button className="action-btn logout">
            Logout
          </button>

        </div>

      </div>

      {/* System Information */}

      <div className="profile-card">

        <h3>System Information</h3>

        <table className="system-table">

          <tbody>

            <tr>
              <td>Application</td>
              <td>Krishivex AI</td>
            </tr>

            <tr>
              <td>Role</td>
              <td>Super Administrator</td>
            </tr>

            <tr>
              <td>Server</td>
              <td>MongoDB + Express + React + Node</td>
            </tr>

            <tr>
              <td>Environment</td>
              <td>Production</td>
            </tr>

            <tr>
              <td>Version</td>
              <td>v1.0.0</td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AdminProfile;