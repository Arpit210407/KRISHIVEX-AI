 import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";
import Navbar from "../../components/admin/Navbar";
import api from "../../services/api";
import "../../Styles/admin/UserDetails.css";

function UserDetails() {

  const { id } = useParams();

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {

      const { data } = await api.get(`/admin/users/details/${id}`);

      if (data.success) {
        setUser(data.user);
      }

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return <h2 style={{ padding: 30 }}>Loading...</h2>;

  if (!user)
    return <h2>User Not Found</h2>;

  return (
    <div className="admin-layout">

      <Sidebar />

      <div className="admin-content">

        <Navbar title="User Details" />

        <div className="profile-page">

          <div className="profile-card">

            <div className="profile-top">

              <div className="avatar">

                <User size={70} />

              </div>

              <div>

                <h2>{user.name}</h2>

                <p>{user.role}</p>

              </div>

            </div>

            <div className="info-grid">

              <div className="info-box">

                <Mail />

                <div>

                  <h4>Email</h4>

                  <span>{user.email}</span>

                </div>

              </div>

              <div className="info-box">

                <Phone />

                <div>

                  <h4>Mobile</h4>

                  <span>{user.mobile || "-"}</span>

                </div>

              </div>

              <div className="info-box">

                <MapPin />

                <div>

                  <h4>Address</h4>

                  <span>{user.address || "-"}</span>

                </div>

              </div>

              <div className="info-box">

                <Shield />

                <div>

                  <h4>Status</h4>

                  <span>
                    {user.isBlocked
                      ? "Blocked"
                      : "Active"}
                  </span>

                </div>

              </div>

              <div className="info-box">

                <Calendar />

                <div>

                  <h4>Joined</h4>

                  <span>
                    {new Date(
                      user.createdAt
                    ).toLocaleDateString()}
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default UserDetails;