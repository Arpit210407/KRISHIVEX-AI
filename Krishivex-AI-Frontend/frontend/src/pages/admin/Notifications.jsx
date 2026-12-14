import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Notifications.css";

const API = "http://localhost:5000/api/admin";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await axios.get(`${API}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotifications(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const sendNotification = async () => {
    if (!title || !message) {
      return alert("Please fill all fields");
    }

    try {
      await axios.post(
        `${API}/notifications`,
        {
          title,
          message,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTitle("");
      setMessage("");

      fetchNotifications();

      alert("Notification Sent Successfully");
    } catch (err) {
      console.log(err);
      alert("Failed to send notification");
    }
  };

  return (
    <div className="notifications-page">

      <div className="notifications-header">
        <h1>Notification Center</h1>
      </div>

      <div className="notification-form">

        <h2>Create Notification</h2>

        <input
          type="text"
          placeholder="Notification Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Notification Message"
          rows="5"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button onClick={sendNotification}>
          Send Notification
        </button>

      </div>

      <div className="notification-list">

        <h2>Recent Notifications</h2>

        {loading ? (
          <p>Loading...</p>
        ) : notifications.length === 0 ? (
          <p>No Notifications Available</p>
        ) : (
          <table>

            <thead>
              <tr>
                <th>Title</th>
                <th>Message</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {notifications.map((item) => (

                <tr key={item._id}>

                  <td>{item.title}</td>

                  <td>{item.message}</td>

                  <td>
                    {new Date(
                      item.createdAt
                    ).toLocaleString()}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}

export default Notifications;