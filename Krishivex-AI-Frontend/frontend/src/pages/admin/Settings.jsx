import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Settings.css";

const API = "http://localhost:5000/api/admin";

function Settings() {
  const [settings, setSettings] = useState({
    siteName: "",
    adminEmail: "",
    commissionRate: "",
    gstRate: "",
    maintenanceMode: false,
    registrationEnabled: true,
  });

  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data } = await axios.get(`${API}/settings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSettings(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setSettings({
      ...settings,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const saveSettings = async () => {
    try {
      await axios.put(
        `${API}/settings`,
        settings,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Settings Updated Successfully");
    } catch (err) {
      console.log(err);
      alert("Unable to Update Settings");
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        Loading Settings...
      </div>
    );
  }

  return (
    <div className="settings-page">

      <div className="settings-header">
        <h1>System Settings</h1>
      </div>

      <div className="settings-card">

        <div className="form-group">
          <label>Website Name</label>

          <input
            type="text"
            name="siteName"
            value={settings.siteName}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Admin Email</label>

          <input
            type="email"
            name="adminEmail"
            value={settings.adminEmail}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Commission Rate (%)</label>

          <input
            type="number"
            name="commissionRate"
            value={settings.commissionRate}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>GST Rate (%)</label>

          <input
            type="number"
            name="gstRate"
            value={settings.gstRate}
            onChange={handleChange}
          />
        </div>

        <div className="checkbox-group">

          <label>

            <input
              type="checkbox"
              name="maintenanceMode"
              checked={settings.maintenanceMode}
              onChange={handleChange}
            />

            Maintenance Mode

          </label>

        </div>

        <div className="checkbox-group">

          <label>

            <input
              type="checkbox"
              name="registrationEnabled"
              checked={settings.registrationEnabled}
              onChange={handleChange}
            />

            Allow New Registration

          </label>

        </div>

        <button
          className="save-btn"
          onClick={saveSettings}
        >
          Save Settings
        </button>

      </div>

    </div>
  );
}

export default Settings;