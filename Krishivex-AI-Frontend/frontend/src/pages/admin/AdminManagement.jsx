import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Edit,
  ShieldCheck,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";
import Navbar from "../../components/admin/Navbar";

import AddAdminModal from "./AddAdminModal";
import EditAdminModal from "./EditAdminModal";

import api from "../../services/api";

import "../../Styles/admin/AdminManagement.css";

function AdminManagement() {

  const [admins, setAdmins] = useState([]);
  const [statistics, setStatistics] = useState({});

  const [loading, setLoading] = useState(true);

  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState(null);

  const [search, setSearch] = useState("");

  useEffect(() => {

    loadAdmins();
    loadStatistics();

  }, []);

  const loadAdmins = async () => {

    try {

      setLoading(true);

      const { data } = await api.get("/admin/admins");

      if (data.success) {

        setAdmins(data.admins);

      }

    } catch (err) {

      console.log(err);

    } finally {

      setLoading(false);

    }

  };

  const loadStatistics = async () => {

    try {

      const { data } = await api.get(
        "/admin/admins/statistics"
      );

      if (data.success) {

        setStatistics(data.statistics);

      }

    } catch (err) {

      console.log(err);

    }

  };

  const deleteAdmin = async (id) => {

    if (!window.confirm("Delete Admin ?")) return;

    try {

      await api.delete(`/admin/admins/${id}`);

      loadAdmins();
      loadStatistics();

    } catch (err) {

      alert(
        err.response?.data?.message
      );

    }

  };

  const toggleBlock = async (id) => {

    try {

      await api.put(
        `/admin/admins/${id}/block`
      );

      loadAdmins();
      loadStatistics();

    } catch (err) {

      alert(
        err.response?.data?.message
      );

    }

  };

  const filteredAdmins = admins.filter((admin) => {

    return (

      admin.name
        .toLowerCase()
        .includes(search.toLowerCase())

      ||

      admin.email
        .toLowerCase()
        .includes(search.toLowerCase())

      ||

      admin.mobile
        .toLowerCase()
        .includes(search.toLowerCase())

    );

  });

  return (

    <div className="admin-layout">

      <Sidebar />

      <div className="admin-content">

        <Navbar title="Admin Management" />

        <div className="admin-page">

          <div className="top-bar">

            <h2>

              <ShieldCheck size={28} />

              Admin Management

            </h2>

            <button
              className="add-btn"
              onClick={() =>
                setShowAdd(true)
              }
            >
              <Plus size={18} />

              Add Admin

            </button>

          </div>

          <div className="stats-grid">

            <div className="card">
              <h3>Total Admins</h3>
              <h1>{statistics.totalAdmins || 0}</h1>
            </div>

            <div className="card">
              <h3>Active</h3>
              <h1>{statistics.activeAdmins || 0}</h1>
            </div>

            <div className="card">
              <h3>Blocked</h3>
              <h1>{statistics.blockedAdmins || 0}</h1>
            </div>

            <div className="card">
              <h3>Super Admin</h3>
              <h1>{statistics.superAdmins || 0}</h1>
            </div>

          </div>

          <input
            className="search-box"
            placeholder="Search Admin..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          {loading ? (

            <h3>Loading...</h3>

          ) : (

            <table className="admin-table">

              <thead>

                <tr>

                  <th>Name</th>

                  <th>Email</th>

                  <th>Mobile</th>

                  <th>Level</th>

                  <th>Status</th>

                  <th>Actions</th>

                </tr>

              </thead>

              <tbody>

                {

                  filteredAdmins.map((admin) => (

                    <tr key={admin._id}>

                      <td>{admin.name}</td>

                      <td>{admin.email}</td>

                      <td>{admin.mobile}</td>

                      <td>

                        {

                          admin.adminLevel === "super"

                            ?

                            "👑 Super Admin"

                            :

                            "🛡️ Admin"

                        }

                      </td>

                      <td>

                        {

                          admin.isBlocked

                            ?

                            <span className="blocked">

                              Blocked

                            </span>

                            :

                            <span className="active">

                              Active

                            </span>

                        }

                      </td>

                      <td>

                        {

                          admin.adminLevel !== "super"

                          &&

                          <>

                            <button
                              className="block-btn"
                              onClick={() =>
                                toggleBlock(admin._id)
                              }
                            >

                              {

                                admin.isBlocked

                                  ?

                                  "Unblock"

                                  :

                                  "Block"

                              }

                            </button>

                            <button
                              className="edit-btn"
                              onClick={() =>
                                setEditId(admin._id)
                              }
                            >

                              <Edit size={18} />

                            </button>

                            <button
                              className="delete-btn"
                              onClick={() =>
                                deleteAdmin(admin._id)
                              }
                            >

                              <Trash2 size={18} />

                            </button>

                          </>

                        }

                      </td>

                    </tr>

                  ))

                }

              </tbody>

            </table>

          )}

          {

            showAdd &&

            <AddAdminModal
              close={() =>
                setShowAdd(false)
              }
              reload={() => {
                loadAdmins();
                loadStatistics();
              }}
            />

          }

          {

            editId &&

            <EditAdminModal
              id={editId}
              close={() =>
                setEditId(null)
              }
              reload={() => {
                loadAdmins();
                loadStatistics();
              }}
            />

          }

        </div>

      </div>

    </div>

  );

}

export default AdminManagement;