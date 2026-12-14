import { useEffect, useMemo, useState } from "react";

import {
  Search,
  Filter,
  Eye,
  Trash2,
  CheckCircle,
  Ban,
  UserCheck,
  Users,
  MapPin,
  RefreshCw,
  X,
  Mail,
  Phone,
  Map,
  Wheat,
  Ruler,
  CalendarDays,
  ShieldCheck,
  User,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";

import "../../Styles/admin/Farmers.css";


function Farmers() {

  /* =========================================================
     STATE
  ========================================================= */

  const [farmers, setFarmers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedFarmer, setSelectedFarmer] = useState(null);

  const [showDetails, setShowDetails] = useState(false);


  /* =========================================================
     LOAD FARMERS
  ========================================================= */

  const loadFarmers = async () => {

    try {

      setLoading(true);

      const res = await api.get("/admin/farmers");

      setFarmers(res.data.farmers || []);

    } catch (err) {

      console.error("Failed to load farmers:", err);

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadFarmers();

  }, []);


  /* =========================================================
     SEARCH + FILTER
  ========================================================= */

  const filteredFarmers = useMemo(() => {

    return farmers.filter((farmer) => {

      const text = (

        (farmer.name || "") +
        (farmer.email || "") +
        (farmer.mobile || "") +
        (farmer.state || "") +
        (farmer.district || "") +
        (farmer.village || "")

      ).toLowerCase();


      const matchSearch =
        text.includes(search.toLowerCase());


      let matchStatus = true;


      if (statusFilter === "active") {

        matchStatus = farmer.isActive === true;

      }


      if (statusFilter === "blocked") {

        matchStatus = farmer.isBlocked === true;

      }


      if (statusFilter === "approved") {

        matchStatus = farmer.isApproved === true;

      }


      return matchSearch && matchStatus;

    });

  }, [farmers, search, statusFilter]);


  /* =========================================================
     STATISTICS
  ========================================================= */

  const totalFarmers = farmers.length;

  const activeFarmers = farmers.filter(
    (farmer) => farmer.isActive
  ).length;

  const blockedFarmers = farmers.filter(
    (farmer) => farmer.isBlocked
  ).length;

  const approvedFarmers = farmers.filter(
    (farmer) => farmer.isApproved
  ).length;


  /* =========================================================
     VIEW FARMER
  ========================================================= */

  const viewFarmer = (farmer) => {

    setSelectedFarmer(farmer);

    setShowDetails(true);

  };


  /* =========================================================
     CLOSE MODAL
  ========================================================= */

  const closeDetails = () => {

    setShowDetails(false);

    setSelectedFarmer(null);

  };


  /* =========================================================
     BLOCK FARMER
  ========================================================= */

  const blockFarmer = async (id) => {

    try {

      await api.put(`/admin/farmers/${id}/block`);

      await loadFarmers();

      if (selectedFarmer?._id === id) {

        setSelectedFarmer((previous) => ({
          ...previous,
          isBlocked: true,
        }));

      }

    } catch (err) {

      console.error("Block farmer error:", err);

    }

  };


  /* =========================================================
     UNBLOCK FARMER
  ========================================================= */

  const unblockFarmer = async (id) => {

    try {

      await api.put(`/admin/farmers/${id}/unblock`);

      await loadFarmers();

      if (selectedFarmer?._id === id) {

        setSelectedFarmer((previous) => ({
          ...previous,
          isBlocked: false,
        }));

      }

    } catch (err) {

      console.error("Unblock farmer error:", err);

    }

  };


  /* =========================================================
     APPROVE FARMER
  ========================================================= */

  const approveFarmer = async (id) => {

    try {

      await api.put(`/admin/farmers/${id}/approve`);

      await loadFarmers();

      if (selectedFarmer?._id === id) {

        setSelectedFarmer((previous) => ({
          ...previous,
          isApproved: true,
        }));

      }

    } catch (err) {

      console.error("Approve farmer error:", err);

    }

  };


  /* =========================================================
     DELETE FARMER
  ========================================================= */

  const deleteFarmer = async (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this farmer?"
    );

    if (!confirmed) return;


    try {

      await api.delete(`/admin/farmers/${id}`);

      if (selectedFarmer?._id === id) {

        closeDetails();

      }

      await loadFarmers();

    } catch (err) {

      console.error("Delete farmer error:", err);

    }

  };


  /* =========================================================
     DATE FORMAT
  ========================================================= */

  const formatDate = (date) => {

    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  };


  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {

    return (

      <AdminLayout>

        <div className="farmers-loading-page">

          <div className="farmers-loader"></div>

          <p>Loading Farmers...</p>

        </div>

      </AdminLayout>

    );

  }


  /* =========================================================
     PAGE
  ========================================================= */

  return (

    <AdminLayout>

      <div className="farmers-page">


        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="farmers-page-header">

          <div>

            <h1>Farmer Management</h1>

            <p>
              Manage all registered farmers
            </p>

          </div>


          <button
            className="farmers-refresh-btn"
            onClick={loadFarmers}
          >

            <RefreshCw size={18} />

            Refresh

          </button>

        </div>


        {/* ===================================================
            STATISTICS
        =================================================== */}

        <div className="farmers-stats">


          <div className="farmer-stat-card">

            <Users size={31} />

            <div>

              <h2>{totalFarmers}</h2>

              <p>Total Farmers</p>

            </div>

          </div>


          <div className="farmer-stat-card">

            <UserCheck size={31} />

            <div>

              <h2>{activeFarmers}</h2>

              <p>Active</p>

            </div>

          </div>


          <div className="farmer-stat-card">

            <Ban size={31} />

            <div>

              <h2>{blockedFarmers}</h2>

              <p>Blocked</p>

            </div>

          </div>


          <div className="farmer-stat-card">

            <CheckCircle size={31} />

            <div>

              <h2>{approvedFarmers}</h2>

              <p>Approved</p>

            </div>

          </div>


        </div>


        {/* ===================================================
            SEARCH / FILTER
        =================================================== */}

        <div className="farmers-toolbar">


          <div className="farmer-search-box">

            <Search size={19} />

            <input
              type="text"
              placeholder="Search farmer..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


          <div className="farmer-filter-box">

            <Filter size={18} />

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >

              <option value="all">
                All
              </option>

              <option value="active">
                Active
              </option>

              <option value="blocked">
                Blocked
              </option>

              <option value="approved">
                Approved
              </option>

            </select>

          </div>


        </div>


        {/* ===================================================
            TABLE
        =================================================== */}

        <div className="farmers-table-wrapper">

          <div className="farmers-table-scroll">

            <table className="farmers-table">

              <thead>

                <tr>

                  <th>Farmer</th>

                  <th>Contact</th>

                  <th>Location</th>

                  <th>Farm</th>

                  <th>Crops</th>

                  <th>Status</th>

                  <th>Action</th>

                </tr>

              </thead>


              <tbody>


                {filteredFarmers.length === 0 ? (

                  <tr>

                    <td
                      colSpan="7"
                      className="farmers-no-data"
                    >

                      No farmers found.

                    </td>

                  </tr>

                ) : (

                  filteredFarmers.map((farmer) => (

                    <tr key={farmer._id}>


                      {/* FARMER */}

                      <td>

                        <div className="farmer-info">

                          <img
                            src={
                              farmer.profilePicture ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                farmer.name || "Farmer"
                              )}&background=16a34a&color=fff&size=128`
                            }
                            alt={farmer.name}
                            className="farmer-avatar"
                          />


                          <div>

                            <h4>
                              {farmer.name || "Unknown Farmer"}
                            </h4>

                            <span>
                              Joined{" "}
                              {formatDate(
                                farmer.joined
                              )}
                            </span>

                          </div>

                        </div>

                      </td>


                      {/* CONTACT */}

                      <td>

                        <div className="farmer-contact">

                          <strong>
                            {farmer.email || "-"}
                          </strong>

                          <span>
                            {farmer.mobile || "-"}
                          </span>

                        </div>

                      </td>


                      {/* LOCATION */}

                      <td>

                        <div className="farmer-location">

                          <MapPin size={17} />

                          <div>

                            <strong>
                              {farmer.state || "-"}
                            </strong>

                            <span>
                              {farmer.district || "-"}
                            </span>

                            <small>
                              {farmer.village || "-"}
                            </small>

                          </div>

                        </div>

                      </td>


                      {/* FARM */}

                      <td>

                        <div className="farmer-farm">

                          <strong>

                            {farmer.farmArea || 0}{" "}

                            {farmer.farmAreaUnit || "Acres"}

                          </strong>

                          <span>

                            {farmer.experience || 0} Years

                          </span>

                        </div>

                      </td>


                      {/* CROPS */}

                      <td>

                        <div className="farmer-crops">

                          {farmer.preferredCrops?.length ? (

                            farmer.preferredCrops.map(
                              (crop, index) => (

                                <span
                                  key={index}
                                  className="crop-badge"
                                >
                                  {crop}
                                </span>

                              )
                            )

                          ) : (

                            <span className="crop-badge">
                              No Crops
                            </span>

                          )}

                        </div>

                      </td>


                      {/* STATUS */}

                      <td>

                        <div className="farmer-status-group">


                          <span
                            className={
                              farmer.isActive
                                ? "farmer-badge green"
                                : "farmer-badge gray"
                            }
                          >

                            {farmer.isActive
                              ? "Active"
                              : "Inactive"}

                          </span>


                          <span
                            className={
                              farmer.isBlocked
                                ? "farmer-badge red"
                                : "farmer-badge green"
                            }
                          >

                            {farmer.isBlocked
                              ? "Blocked"
                              : "Normal"}

                          </span>


                          <span
                            className={
                              farmer.isApproved
                                ? "farmer-badge blue"
                                : "farmer-badge orange"
                            }
                          >

                            {farmer.isApproved
                              ? "Approved"
                              : "Pending"}

                          </span>


                        </div>

                      </td>


                      {/* ACTIONS */}

                      <td>

                        <div className="farmer-actions">


                          {/* VIEW */}

                          <button
                            type="button"
                            className="farmer-view-btn"
                            title="View Farmer"
                            onClick={() =>
                              viewFarmer(farmer)
                            }
                          >

                            <Eye size={17} />

                          </button>


                          {/* APPROVE */}

                          {!farmer.isApproved && (

                            <button
                              type="button"
                              className="farmer-approve-btn"
                              title="Approve Farmer"
                              onClick={() =>
                                approveFarmer(
                                  farmer._id
                                )
                              }
                            >

                              <CheckCircle size={17} />

                            </button>

                          )}


                          {/* BLOCK / UNBLOCK */}

                          {farmer.isBlocked ? (

                            <button
                              type="button"
                              className="farmer-unblock-btn"
                              title="Unblock Farmer"
                              onClick={() =>
                                unblockFarmer(
                                  farmer._id
                                )
                              }
                            >

                              Unblock

                            </button>

                          ) : (

                            <button
                              type="button"
                              className="farmer-block-btn"
                              title="Block Farmer"
                              onClick={() =>
                                blockFarmer(
                                  farmer._id
                                )
                              }
                            >

                              Block

                            </button>

                          )}


                          {/* DELETE */}

                          <button
                            type="button"
                            className="farmer-delete-btn"
                            title="Delete Farmer"
                            onClick={() =>
                              deleteFarmer(
                                farmer._id
                              )
                            }
                          >

                            <Trash2 size={17} />

                          </button>


                        </div>

                      </td>


                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </div>


        {/* ===================================================
            FARMER DETAILS MODAL
        =================================================== */}

        {showDetails && selectedFarmer && (

          <div
            className="farmer-modal-overlay"
            onMouseDown={(e) => {

              if (
                e.target === e.currentTarget
              ) {
                closeDetails();
              }

            }}
          >

            <div className="farmer-details-modal">


              {/* CLOSE */}

              <button
                type="button"
                className="farmer-modal-close"
                onClick={closeDetails}
                title="Close"
              >

                <X size={21} />

              </button>


              {/* PROFILE HEADER */}

              <div className="farmer-modal-profile">

                <img
                  src={
                    selectedFarmer.profilePicture ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      selectedFarmer.name || "Farmer"
                    )}&background=16a34a&color=fff&size=256`
                  }
                  alt={selectedFarmer.name}
                  className="farmer-modal-avatar"
                />


                <div>

                  <h2>
                    {selectedFarmer.name ||
                      "Farmer"}
                  </h2>

                  <p>
                    Farmer Account
                  </p>


                  <div className="farmer-modal-statuses">

                    <span
                      className={
                        selectedFarmer.isActive
                          ? "farmer-badge green"
                          : "farmer-badge gray"
                      }
                    >

                      {selectedFarmer.isActive
                        ? "Active"
                        : "Inactive"}

                    </span>


                    <span
                      className={
                        selectedFarmer.isBlocked
                          ? "farmer-badge red"
                          : "farmer-badge green"
                      }
                    >

                      {selectedFarmer.isBlocked
                        ? "Blocked"
                        : "Normal"}

                    </span>


                    <span
                      className={
                        selectedFarmer.isApproved
                          ? "farmer-badge blue"
                          : "farmer-badge orange"
                      }
                    >

                      {selectedFarmer.isApproved
                        ? "Approved"
                        : "Pending"}

                    </span>

                  </div>

                </div>

              </div>


              {/* DETAILS */}

              <div className="farmer-details-grid">


                <div className="farmer-detail-card">

                  <Mail size={20} />

                  <div>

                    <label>Email</label>

                    <p>
                      {selectedFarmer.email || "-"}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <Phone size={20} />

                  <div>

                    <label>Mobile</label>

                    <p>
                      {selectedFarmer.mobile || "-"}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <Map size={20} />

                  <div>

                    <label>State</label>

                    <p>
                      {selectedFarmer.state || "-"}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <MapPin size={20} />

                  <div>

                    <label>District</label>

                    <p>
                      {selectedFarmer.district || "-"}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <MapPin size={20} />

                  <div>

                    <label>Village</label>

                    <p>
                      {selectedFarmer.village || "-"}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <Ruler size={20} />

                  <div>

                    <label>Farm Area</label>

                    <p>

                      {selectedFarmer.farmArea || 0}{" "}

                      {selectedFarmer.farmAreaUnit ||
                        "Acres"}

                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <CalendarDays size={20} />

                  <div>

                    <label>Experience</label>

                    <p>

                      {selectedFarmer.experience || 0} Years

                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card">

                  <User size={20} />

                  <div>

                    <label>Joined</label>

                    <p>
                      {formatDate(
                        selectedFarmer.joined
                      )}
                    </p>

                  </div>

                </div>


                <div className="farmer-detail-card farmer-detail-wide">

                  <Wheat size={20} />

                  <div>

                    <label>Preferred Crops</label>

                    <div className="modal-crop-list">

                      {selectedFarmer.preferredCrops?.length ? (

                        selectedFarmer.preferredCrops.map(
                          (crop, index) => (

                            <span
                              key={index}
                              className="modal-crop-badge"
                            >
                              {crop}
                            </span>

                          )
                        )

                      ) : (

                        <span className="no-crops">
                          No crops selected
                        </span>

                      )}

                    </div>

                  </div>

                </div>


                <div className="farmer-detail-wide farmer-account-status">

                  <ShieldCheck size={20} />

                  <div>

                    <label>Account Status</label>

                    <p>

                      {selectedFarmer.isApproved
                        ? "This farmer is approved."
                        : "This farmer is awaiting approval."}

                    </p>

                  </div>

                </div>


              </div>


              {/* MODAL ACTIONS */}

              <div className="farmer-modal-actions">


                {!selectedFarmer.isApproved && (

                  <button
                    type="button"
                    className="modal-approve-btn"
                    onClick={() =>
                      approveFarmer(
                        selectedFarmer._id
                      )
                    }
                  >

                    <CheckCircle size={17} />

                    Approve Farmer

                  </button>

                )}


                {selectedFarmer.isBlocked ? (

                  <button
                    type="button"
                    className="modal-unblock-btn"
                    onClick={() =>
                      unblockFarmer(
                        selectedFarmer._id
                      )
                    }
                  >

                    Unblock Farmer

                  </button>

                ) : (

                  <button
                    type="button"
                    className="modal-block-btn"
                    onClick={() =>
                      blockFarmer(
                        selectedFarmer._id
                      )
                    }
                  >

                    <Ban size={17} />

                    Block Farmer

                  </button>

                )}


                <button
                  type="button"
                  className="modal-delete-btn"
                  onClick={() =>
                    deleteFarmer(
                      selectedFarmer._id
                    )
                  }
                >

                  <Trash2 size={17} />

                  Delete

                </button>


                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={closeDetails}
                >

                  Close

                </button>


              </div>


            </div>

          </div>

        )}


      </div>

    </AdminLayout>

  );

}


export default Farmers;