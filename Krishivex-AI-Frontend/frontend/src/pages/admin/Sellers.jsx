import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";
import "../../Styles/admin/Sellers.css";

function AdminSellers() {
  const [loading, setLoading] = useState(true);
  const [sellers, setSellers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedSeller, setSelectedSeller] = useState(null);

  useEffect(() => {
    fetchSellers();
  }, []);

  // ==================================
  // Fetch Sellers
  // ==================================

  const fetchSellers = async () => {
    try {
      setLoading(true);

      const { data } = await api.get("/admin/sellers");

      if (data.success) {
        setSellers(data.sellers || []);
      } else {
        setSellers([]);
      }
    } catch (error) {
      console.error(error);
      setSellers([]);
    } finally {
      setLoading(false);
    }
  };

  // ==================================
  // Statistics
  // ==================================

  const totalSellers = sellers.length;

  const approvedSellers = sellers.filter(
    (seller) => seller.shopStatus === "approved"
  ).length;

  const pendingSellers = sellers.filter(
    (seller) => seller.shopStatus === "pending"
  ).length;

  const rejectedSellers = sellers.filter(
    (seller) => seller.shopStatus === "rejected"
  ).length;

  const blockedSellers = sellers.filter(
    (seller) => seller.isBlocked
  ).length;

  const totalProducts = sellers.reduce(
    (sum, seller) => sum + Number(seller.productsCount || 0),
    0
  );

  const totalSales = sellers.reduce(
    (sum, seller) => sum + Number(seller.totalSales || 0),
    0
  );

  // ==================================
  // Search + Filter
  // ==================================

  const filteredSellers = useMemo(() => {
    return sellers.filter((seller) => {
      const keyword = search.toLowerCase();

      const matches =
        (seller.name || "")
          .toLowerCase()
          .includes(keyword) ||
        (seller.shopName || "")
          .toLowerCase()
          .includes(keyword) ||
        (seller.email || "")
          .toLowerCase()
          .includes(keyword);

      switch (filter) {
        case "approved":
          return matches && seller.shopStatus === "approved";

        case "pending":
          return matches && seller.shopStatus === "pending";

        case "rejected":
          return matches && seller.shopStatus === "rejected";

        case "blocked":
          return matches && seller.isBlocked;

        default:
          return matches;
      }
    });
  }, [search, filter, sellers]);

  // ==================================
  // Actions
  // ==================================

  const approveSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/approve`);
      fetchSellers();
    } catch (err) {
      console.error(err);
    }
  };

  const rejectSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/reject`, {
        reason: "Rejected by Admin",
      });
      fetchSellers();
    } catch (err) {
      console.error(err);
    }
  };

  const blockSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/block`);
      fetchSellers();
    } catch (err) {
      console.error(err);
    }
  };

  const unblockSeller = async (id) => {
    try {
      await api.put(`/admin/sellers/${id}/unblock`);
      fetchSellers();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSeller = async (id) => {
    if (!window.confirm("Delete this seller?")) return;

    try {
      await api.delete(`/admin/sellers/${id}`);
      fetchSellers();
    } catch (err) {
      console.error(err);
    }
  };

  // ==================================
  // Loading
  // ==================================

  if (loading) {
    return (
      <AdminLayout>
        <div className="admin-loading">
          <h2>Loading Sellers...</h2>
        </div>
      </AdminLayout>
    );
  }

  // PART 2 STARTS HERE
  return (
      <AdminLayout>
  <div className="admin-sellers-page">

    {/* ================= Header ================= */}

    <div className="page-header">

      <div>

        <h1>🏪 Seller Management</h1>

        <p>
          Manage all marketplace sellers, approvals,
          products and business activity.
        </p>

      </div>

      <button
        className="refresh-btn"
        onClick={fetchSellers}
      >
        🔄 Refresh
      </button>

    </div>

    {/* ================= Statistics ================= */}

    <div className="stats-grid">

      <div className="stat-card">

        <h4>Total Sellers</h4>

        <h2>{totalSellers}</h2>

      </div>

      <div className="stat-card approved">

        <h4>Approved</h4>

        <h2>{approvedSellers}</h2>

      </div>

      <div className="stat-card pending">

        <h4>Pending</h4>

        <h2>{pendingSellers}</h2>

      </div>

      <div className="stat-card rejected">

        <h4>Rejected</h4>

        <h2>{rejectedSellers}</h2>

      </div>

      <div className="stat-card blocked">

        <h4>Blocked</h4>

        <h2>{blockedSellers}</h2>

      </div>

      <div className="stat-card">

        <h4>Total Products</h4>

        <h2>{totalProducts}</h2>

      </div>

      <div className="stat-card">

        <h4>Total Sales</h4>

        <h2>
          ₹{Number(totalSales).toLocaleString()}
        </h2>

      </div>

    </div>

    {/* ================= Search ================= */}

    <div className="toolbar">

      <input
        type="text"
        placeholder="Search seller..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      <select
        value={filter}
        onChange={(e) =>
          setFilter(e.target.value)
        }
      >

        <option value="all">

          All Sellers

        </option>

        <option value="approved">

          Approved

        </option>

        <option value="pending">

          Pending

        </option>

        <option value="rejected">

          Rejected

        </option>

        <option value="blocked">

          Blocked

        </option>

      </select>

    </div>

    {/* ================= Seller Grid ================= */}

    <div className="seller-grid">

      {filteredSellers.length === 0 && (

        <div className="empty-state">

          <h2>No Sellers Found</h2>

        </div>

      )}
            {filteredSellers.map((seller) => (

        <div
          key={seller._id}
          className="seller-card"
        >

          <div className="seller-top">

            <div className="avatar">

              {seller.profileImage ? (

                <img
                  src={seller.profileImage}
                  alt={seller.name}
                />

              ) : (

                <span>👨‍🌾</span>

              )}

            </div>

            <div className="seller-details">

              <h2>

                {seller.shopName ||
                  seller.businessName ||
                  "No Shop Name"}

              </h2>

              <p>

                <strong>Owner:</strong>{" "}
                {seller.name || "N/A"}

              </p>

              <p>

                <strong>Email:</strong>{" "}
                {seller.email || "N/A"}

              </p>

              <p>

                <strong>Phone:</strong>{" "}
                {seller.phone ||
                  seller.mobile ||
                  "N/A"}

              </p>

            </div>

          </div>

          <div className="seller-body">

            <div>

              Products

              <strong>

                {seller.productsCount || 0}

              </strong>

            </div>

            <div>

              Sales

              <strong>

                ₹{Number(
                  seller.totalSales || 0
                ).toLocaleString()}

              </strong>

            </div>

            <div>

              Status

              <strong>

                {seller.shopStatus}

              </strong>

            </div>

          </div>

          <div className="seller-status">

            {seller.shopStatus === "approved" && (

              <span className="approved-badge">

                Approved

              </span>

            )}

            {seller.shopStatus === "pending" && (

              <span className="pending-badge">

                Pending

              </span>

            )}

            {seller.shopStatus === "rejected" && (

              <span className="rejected-badge">

                Rejected

              </span>

            )}

            {seller.isBlocked && (

              <span className="blocked-badge">

                Blocked

              </span>

            )}

          </div>

          <div className="seller-actions">

            {seller.shopStatus === "pending" && (

              <>

                <button
                  className="approve-btn"
                  onClick={() =>
                    approveSeller(seller._id)
                  }
                >

                  ✅ Approve

                </button>

                <button
                  className="reject-btn"
                  onClick={() =>
                    rejectSeller(seller._id)
                  }
                >

                  ❌ Reject

                </button>

              </>

            )}

            {!seller.isBlocked ? (

              <button
                className="block-btn"
                onClick={() =>
                  blockSeller(seller._id)
                }
              >

                🚫 Block

              </button>

            ) : (

              <button
                className="unblock-btn"
                onClick={() =>
                  unblockSeller(seller._id)
                }
              >

                ✅ Unblock

              </button>

            )}

            <button
              className="view-btn"
              onClick={() =>
                setSelectedSeller(seller)
              }
            >

              👁 View

            </button>

            <button
              className="delete-btn"
              onClick={() =>
                deleteSeller(seller._id)
              }
            >

              🗑 Delete

            </button>

          </div>

        </div>

      ))}

    </div>
          {/* ================= Seller Details Modal ================= */}

      {selectedSeller && (
        <div
          className="seller-modal-overlay"
          onClick={() => setSelectedSeller(null)}
        >
          <div
            className="seller-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">

              <h2>
                {selectedSeller.shopName ||
                  selectedSeller.businessName ||
                  "Seller Details"}
              </h2>

              <button
                className="close-btn"
                onClick={() => setSelectedSeller(null)}
              >
                ✕
              </button>

            </div>

            <div className="modal-body">

              <div className="modal-avatar">

                {selectedSeller.profileImage ? (

                  <img
                    src={selectedSeller.profileImage}
                    alt={selectedSeller.name}
                  />

                ) : (

                  <span>👨‍🌾</span>

                )}

              </div>

              <table className="details-table">

                <tbody>

                  <tr>
                    <td>Name</td>
                    <td>{selectedSeller.name || "N/A"}</td>
                  </tr>

                  <tr>
                    <td>Email</td>
                    <td>{selectedSeller.email || "N/A"}</td>
                  </tr>

                  <tr>
                    <td>Phone</td>
                    <td>
                      {selectedSeller.phone ||
                        selectedSeller.mobile ||
                        "N/A"}
                    </td>
                  </tr>

                  <tr>
                    <td>Shop</td>
                    <td>
                      {selectedSeller.shopName ||
                        selectedSeller.businessName ||
                        "N/A"}
                    </td>
                  </tr>

                  <tr>
                    <td>Status</td>
                    <td>{selectedSeller.shopStatus}</td>
                  </tr>

                  <tr>
                    <td>Products</td>
                    <td>
                      {selectedSeller.productsCount || 0}
                    </td>
                  </tr>

                  <tr>
                    <td>Total Sales</td>
                    <td>
                      ₹
                      {Number(
                        selectedSeller.totalSales || 0
                      ).toLocaleString()}
                    </td>
                  </tr>

                  <tr>
                    <td>Blocked</td>
                    <td>
                      {selectedSeller.isBlocked
                        ? "Yes"
                        : "No"}
                    </td>
                  </tr>

                  <tr>
                    <td>Joined</td>
                    <td>
                      {selectedSeller.createdAt
                        ? new Date(
                            selectedSeller.createdAt
                          ).toLocaleDateString()
                        : "-"}
                    </td>
                  </tr>

                </tbody>

              </table>

            </div>

            <div className="modal-footer">

              <button
                className="close-btn"
                onClick={() =>
                  setSelectedSeller(null)
                }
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

export default AdminSellers;