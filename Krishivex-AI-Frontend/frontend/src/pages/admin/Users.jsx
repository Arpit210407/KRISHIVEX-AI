import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Filter,
  RefreshCw,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  Users as UsersIcon,
  UserCheck,
  UserX,
  Tractor,
  Store,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Calendar,
  X,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";
import Navbar from "../../components/admin/Navbar";
import api from "../../services/api";

import "../../Styles/admin/Users.css";


function Users() {

  /* =====================================================
     MAIN STATES
  ===================================================== */

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);


  /* =====================================================
     FILTER STATES
  ===================================================== */

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] = useState("all");

  const [statusFilter, setStatusFilter] = useState("all");


  /* =====================================================
     PAGINATION
  ===================================================== */

  const [page, setPage] = useState(1);

  const pageSize = 10;


  /* =====================================================
     USER DETAILS MODAL
  ===================================================== */

  const [showUserModal, setShowUserModal] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);


  /* =====================================================
     FETCH USERS
  ===================================================== */

  useEffect(() => {
    fetchUsers();
  }, []);


  const fetchUsers = async () => {

    try {

      setLoading(true);

      const { data } = await api.get("/admin/users");

      if (data?.success) {

        setUsers(data.users || []);

      } else {

        setUsers([]);

      }

    } catch (err) {

      console.error("Error fetching users:", err);

      setUsers([]);

    } finally {

      setLoading(false);

      setRefreshing(false);

    }

  };


  /* =====================================================
     REFRESH
  ===================================================== */

  const refreshUsers = () => {

    setRefreshing(true);

    fetchUsers();

  };


  /* =====================================================
     VIEW USER
  ===================================================== */

  const handleView = (user) => {

    setSelectedUser(user);

    setShowUserModal(true);

  };


  /* =====================================================
     CLOSE MODAL
  ===================================================== */

  const closeModal = () => {

    setShowUserModal(false);

    setSelectedUser(null);

  };


  /* =====================================================
     BLOCK / UNBLOCK USER
  ===================================================== */

  const handleBlock = async (id) => {

    try {

      await api.put(`/admin/users/block/${id}`);

      await fetchUsers();

    } catch (err) {

      console.error("Unable to update user:", err);

      alert("Unable to update user.");

    }

  };


  /* =====================================================
     DELETE USER
  ===================================================== */

  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Delete this user permanently?"
    );

    if (!confirmed) return;


    try {

      await api.delete(`/admin/users/${id}`);

      await fetchUsers();

    } catch (err) {

      console.error("Unable to delete user:", err);

      alert("Unable to delete user.");

    }

  };


  /* =====================================================
     FILTER USERS
  ===================================================== */

  const filteredUsers = useMemo(() => {

    let data = [...users];


    /* ROLE */

    if (roleFilter !== "all") {

      data = data.filter(
        (user) => user.role === roleFilter
      );

    }


    /* STATUS */

    if (statusFilter === "active") {

      data = data.filter(
        (user) => !user.isBlocked
      );

    }

    if (statusFilter === "blocked") {

      data = data.filter(
        (user) => user.isBlocked
      );

    }


    /* SEARCH */

    if (search.trim()) {

      const keyword = search.toLowerCase().trim();

      data = data.filter((user) => {

        return (
          user.name?.toLowerCase().includes(keyword) ||
          user.email?.toLowerCase().includes(keyword) ||
          user.mobile?.includes(keyword) ||
          user.role?.toLowerCase().includes(keyword)
        );

      });

    }


    return data;

  }, [
    users,
    roleFilter,
    statusFilter,
    search,
  ]);


  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages = Math.ceil(
    filteredUsers.length / pageSize
  );


  const currentUsers = filteredUsers.slice(
    (page - 1) * pageSize,
    page * pageSize
  );


  /* =====================================================
     STATISTICS
  ===================================================== */

  const stats = useMemo(() => {

    return {

      total: users.length,

      farmers: users.filter(
        (user) => user.role === "farmer"
      ).length,

      sellers: users.filter(
        (user) => user.role === "seller"
      ).length,

      admins: users.filter(
        (user) => user.role === "admin"
      ).length,

      active: users.filter(
        (user) => !user.isBlocked
      ).length,

      blocked: users.filter(
        (user) => user.isBlocked
      ).length,

    };

  }, [users]);


  /* =====================================================
     RESET PAGE WHEN FILTER CHANGES
  ===================================================== */

  useEffect(() => {

    if (
      totalPages > 0 &&
      page > totalPages
    ) {

      setPage(totalPages);

    }

  }, [totalPages, page]);


  /* =====================================================
     RETURN
  ===================================================== */

  return (

    <div className="admin-layout">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <Sidebar />


      {/* =================================================
          MAIN AREA
      ================================================= */}

      <main className="admin-main">


        {/* =================================================
            NAVBAR
        ================================================= */}

        <Navbar title="Users" />


        {/* =================================================
            PAGE CONTENT
        ================================================= */}

        <div className="admin-content">

          <div className="users-page">


            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="users-page-header">

              <div>

                <h1>
                  User Management
                </h1>

                <p>
                  Manage all registered users,
                  farmers, sellers and administrators.
                </p>

              </div>

            </div>


            {/* =================================================
                STATISTICS
            ================================================= */}

            <div className="users-stats">


              {/* TOTAL USERS */}

              <div className="stat-card">

                <UsersIcon size={30} />

                <div>

                  <h2>
                    {stats.total}
                  </h2>

                  <p>
                    Total Users
                  </p>

                </div>

              </div>


              {/* FARMERS */}

              <div className="stat-card">

                <Tractor size={30} />

                <div>

                  <h2>
                    {stats.farmers}
                  </h2>

                  <p>
                    Farmers
                  </p>

                </div>

              </div>


              {/* SELLERS */}

              <div className="stat-card">

                <Store size={30} />

                <div>

                  <h2>
                    {stats.sellers}
                  </h2>

                  <p>
                    Sellers
                  </p>

                </div>

              </div>


              {/* ADMINS */}

              <div className="stat-card">

                <ShieldCheck size={30} />

                <div>

                  <h2>
                    {stats.admins}
                  </h2>

                  <p>
                    Admins
                  </p>

                </div>

              </div>


              {/* ACTIVE */}

              <div className="stat-card success">

                <UserCheck size={30} />

                <div>

                  <h2>
                    {stats.active}
                  </h2>

                  <p>
                    Active
                  </p>

                </div>

              </div>


              {/* BLOCKED */}

              <div className="stat-card danger">

                <UserX size={30} />

                <div>

                  <h2>
                    {stats.blocked}
                  </h2>

                  <p>
                    Blocked
                  </p>

                </div>

              </div>


            </div>


            {/* =================================================
                TOOLBAR
            ================================================= */}

            <div className="users-toolbar">


              {/* SEARCH */}

              <div className="search-box-user">

                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => {

                    setSearch(e.target.value);

                    setPage(1);

                  }}
                />

              </div>


              {/* FILTERS */}

              <div className="toolbar-right">


                {/* ROLE FILTER */}

                <div className="filter-box">

                  <Filter size={18} />

                  <select
                    value={roleFilter}
                    onChange={(e) => {

                      setRoleFilter(e.target.value);

                      setPage(1);

                    }}
                  >

                    <option value="all">
                      All Roles
                    </option>

                    <option value="farmer">
                      Farmer
                    </option>

                    <option value="seller">
                      Seller
                    </option>

                    <option value="admin">
                      Admin
                    </option>

                  </select>

                </div>


                {/* STATUS FILTER */}

                <div className="filter-box">

                  <select
                    value={statusFilter}
                    onChange={(e) => {

                      setStatusFilter(e.target.value);

                      setPage(1);

                    }}
                  >

                    <option value="all">
                      All Status
                    </option>

                    <option value="active">
                      Active
                    </option>

                    <option value="blocked">
                      Blocked
                    </option>

                  </select>

                </div>


                {/* REFRESH */}

                <button
                  className="refresh-btn"
                  onClick={refreshUsers}
                  disabled={refreshing}
                >

                  <RefreshCw
                    size={18}
                    className={
                      refreshing ? "spin" : ""
                    }
                  />

                  Refresh

                </button>


              </div>

            </div>


            {/* =================================================
                USERS TABLE
            ================================================= */}

            <div className="users-table-card">


              {/* TABLE HEADER */}

              <div className="table-title">

                <div>

                  <h2>
                    User Directory
                  </h2>

                  <p>
                    Manage registered users
                  </p>

                </div>

                <span>
                  {filteredUsers.length} Users Found
                </span>

              </div>


              {/* TABLE SCROLL CONTAINER */}

              <div className="table-responsive">

                <table className="users-table">


                  {/* TABLE HEAD */}

                  <thead>

                    <tr>

                      <th>
                        User
                      </th>

                      <th>
                        Role
                      </th>

                      <th>
                        Mobile
                      </th>

                      <th>
                        Status
                      </th>

                      <th>
                        Joined
                      </th>

                      <th>
                        Actions
                      </th>

                    </tr>

                  </thead>


                  {/* TABLE BODY */}

                  <tbody>


                    {/* LOADING */}

                    {loading && (

                      <tr>

                        <td
                          colSpan="6"
                          className="loading-users"
                        >
                          Loading users...
                        </td>

                      </tr>

                    )}


                    {/* EMPTY */}

                    {!loading &&
                      currentUsers.length === 0 && (

                        <tr>

                          <td
                            colSpan="6"
                            className="empty-table"
                          >

                            No users found.

                          </td>

                        </tr>

                      )}


                    {/* USERS */}

                    {!loading &&
                      currentUsers.map((user) => (

                        <tr key={user._id}>


                          {/* USER */}

                          <td>

                            <div className="user-info">

                              <img
                                src={
                                  user.profilePicture ||
                                  `https://ui-avatars.com/api/?background=22c55e&color=fff&name=${encodeURIComponent(
                                    user.name || "User"
                                  )}`
                                }
                                alt={user.name}
                                className="user-avatar"
                              />

                              <div>

                                <h4>
                                  {user.name || "Unknown User"}
                                </h4>

                                <p>
                                  {user.email || "-"}
                                </p>

                              </div>

                            </div>

                          </td>


                          {/* ROLE */}

                          <td>

                            <span
                              className={`role-badge ${
                                user.role || ""
                              }`}
                            >

                              {user.role || "-"}

                            </span>

                          </td>


                          {/* MOBILE */}

                          <td>

                            {user.mobile || "-"}

                          </td>


                          {/* STATUS */}

                          <td>

                            {user.isBlocked ? (

                              <span className="status blocked">
                                Blocked
                              </span>

                            ) : (

                              <span className="status active">
                                Active
                              </span>

                            )}

                          </td>


                          {/* JOINED */}

                          <td>

                            {user.createdAt
                              ? new Date(
                                  user.createdAt
                                ).toLocaleDateString()
                              : "-"}

                          </td>


                          {/* ACTIONS */}

                          <td>

                            <div className="table-actions">


                              {/* VIEW */}

                              <button
                                className="view-btn"
                                title="View User"
                                onClick={() =>
                                  handleView(user)
                                }
                              >

                                <Eye size={18} />

                              </button>


                              {/* BLOCK / UNBLOCK */}

                              <button
                                className={
                                  user.isBlocked
                                    ? "unblock-btn"
                                    : "block-btn"
                                }
                                title={
                                  user.isBlocked
                                    ? "Unblock User"
                                    : "Block User"
                                }
                                onClick={() =>
                                  handleBlock(user._id)
                                }
                              >

                                {user.isBlocked ? (

                                  <CheckCircle size={18} />

                                ) : (

                                  <Ban size={18} />

                                )}

                              </button>


                              {/* DELETE */}

                              <button
                                className="delete-btn"
                                title="Delete User"
                                onClick={() =>
                                  handleDelete(user._id)
                                }
                              >

                                <Trash2 size={18} />

                              </button>


                            </div>

                          </td>


                        </tr>

                      ))}


                  </tbody>

                </table>

              </div>


            </div>


            {/* =================================================
                PAGINATION
            ================================================= */}

            {totalPages > 1 && (

              <div className="pagination">


                <button
                  disabled={page === 1}
                  onClick={() =>
                    setPage((prev) => prev - 1)
                  }
                >
                  Previous
                </button>


                {Array.from(
                  { length: totalPages },
                  (_, index) => (

                    <button
                      key={index}
                      className={
                        page === index + 1
                          ? "active-page"
                          : ""
                      }
                      onClick={() =>
                        setPage(index + 1)
                      }
                    >
                      {index + 1}
                    </button>

                  )
                )}


                <button
                  disabled={page === totalPages}
                  onClick={() =>
                    setPage((prev) => prev + 1)
                  }
                >
                  Next
                </button>


              </div>

            )}


          </div>

        </div>


      </main>


      {/* =====================================================
          USER DETAILS MODAL
      ===================================================== */}

      {showUserModal && selectedUser && (

        <div
          className="modal-overlay"
          onClick={closeModal}
        >

          <div
            className="user-modal"
            onClick={(e) =>
              e.stopPropagation()
            }
          >


            {/* CLOSE */}

            <button
              className="close-modal"
              onClick={closeModal}
            >

              <X size={22} />

            </button>


            {/* PROFILE */}

            <div className="modal-top">

              <div className="profile-section">

                <img
                  className="profile-image"
                  src={
                    selectedUser.profilePicture ||
                    `https://ui-avatars.com/api/?background=16a34a&color=fff&size=256&name=${encodeURIComponent(
                      selectedUser.name || "User"
                    )}`
                  }
                  alt={selectedUser.name}
                />

                <h2>
                  {selectedUser.name}
                </h2>

                <p>
                  {selectedUser.email}
                </p>

                <span
                  className={
                    selectedUser.isBlocked
                      ? "status blocked"
                      : "status active"
                  }
                >

                  {selectedUser.isBlocked
                    ? "Blocked"
                    : "Active"}

                </span>

              </div>

            </div>


            <hr />


            {/* DETAILS */}

            <div className="details-grid">


              <div className="detail-card">

                <Mail size={20} />

                <div>

                  <h4>
                    Email
                  </h4>

                  <p>
                    {selectedUser.email || "-"}
                  </p>

                </div>

              </div>


              <div className="detail-card">

                <Phone size={20} />

                <div>

                  <h4>
                    Mobile
                  </h4>

                  <p>
                    {selectedUser.mobile || "-"}
                  </p>

                </div>

              </div>


              <div className="detail-card">

                <ShieldCheck size={20} />

                <div>

                  <h4>
                    Role
                  </h4>

                  <p>
                    {selectedUser.role || "-"}
                  </p>

                </div>

              </div>


              <div className="detail-card">

                <Calendar size={20} />

                <div>

                  <h4>
                    Joined
                  </h4>

                  <p>

                    {selectedUser.createdAt
                      ? new Date(
                          selectedUser.createdAt
                        ).toLocaleDateString()
                      : "-"}

                  </p>

                </div>

              </div>


              <div className="detail-card">

                <MapPin size={20} />

                <div>

                  <h4>
                    Address
                  </h4>

                  <p>
                    {selectedUser.address ||
                      selectedUser.city ||
                      "Not Available"}
                  </p>

                </div>

              </div>


              <div className="detail-card">

                <UsersIcon size={20} />

                <div>

                  <h4>
                    User ID
                  </h4>

                  <p>
                    {selectedUser._id}
                  </p>

                </div>

              </div>


            </div>


            {/* MODAL BUTTONS */}

            <div className="modal-buttons">


              <button
                className="secondary-btn"
                onClick={closeModal}
              >
                Close
              </button>


              <button
                className={
                  selectedUser.isBlocked
                    ? "success-btn"
                    : "danger-btn"
                }
                onClick={async () => {

                  await handleBlock(
                    selectedUser._id
                  );

                  closeModal();

                }}
              >

                {selectedUser.isBlocked
                  ? "Unblock User"
                  : "Block User"}

              </button>


            </div>


          </div>

        </div>

      )}

    </div>

  );

}


export default Users;