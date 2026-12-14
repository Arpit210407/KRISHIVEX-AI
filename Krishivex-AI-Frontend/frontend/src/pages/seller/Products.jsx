import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Eye,
  Edit3,
  Trash2,
  Package,
  IndianRupee,
  Boxes,
  MapPin,
  Truck,
  User,
  CheckCircle,
  Clock,
  XCircle,
  X,
  Tag,
} from "lucide-react";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/Products.css";

function Products() {
  const navigate = useNavigate();

  // =====================================================
  // STATE
  // =====================================================

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");
  const [view, setView] = useState("table");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductDetails, setShowProductDetails] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // =====================================================
  // LOAD PRODUCTS
  // =====================================================

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const { data } = await api.get(
        "/products/seller/my-products"
      );

      setProducts(data.products || []);
    } catch (error) {
      console.error("FETCH PRODUCTS ERROR:", error);

      alert(
        error.response?.data?.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // DELETE
  // =====================================================

  const deleteProduct = async (id) => {
    const ok = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!ok) return;

    try {
      await api.delete(`/products/${id}`);

      setProducts((previous) =>
        previous.filter(
          (product) => product._id !== id
        )
      );
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
          "Unable to delete product."
      );
    }
  };

  // =====================================================
  // VIEW PRODUCT
  // =====================================================

  const handleViewProduct = async (product) => {
    setSelectedProduct(product);
    setShowProductDetails(true);

    try {
      setDetailsLoading(true);

      const { data } = await api.get(
        `/products/${product._id}`
      );

      if (data?.success && data?.product) {
        setSelectedProduct(data.product);
      }
    } catch (error) {
      console.warn(
        "PRODUCT DETAILS ERROR:",
        error
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeProductDetails = () => {
    setShowProductDetails(false);
    setSelectedProduct(null);
  };

  // =====================================================
  // FILTER
  // =====================================================

  const filteredProducts = useMemo(() => {
    let data = [...products];

    if (search.trim()) {
      const text = search.toLowerCase().trim();

      data = data.filter((product) => {
        const name =
          product.name?.toLowerCase() || "";

        const brand =
          product.brand?.toLowerCase() || "";

        return (
          name.includes(text) ||
          brand.includes(text)
        );
      });
    }

    if (category !== "All") {
      data = data.filter(
        (product) =>
          product.category === category
      );
    }

    if (stockFilter !== "All") {
      data = data.filter((product) => {
        const stock = Number(
          product.stock || 0
        );

        if (stockFilter === "In Stock") {
          return stock > 10;
        }

        if (stockFilter === "Low Stock") {
          return stock > 0 && stock <= 10;
        }

        if (stockFilter === "Out of Stock") {
          return stock === 0;
        }

        return true;
      });
    }

    switch (sortBy) {
      case "Price Low":
        data.sort(
          (a, b) =>
            Number(a.price || 0) -
            Number(b.price || 0)
        );
        break;

      case "Price High":
        data.sort(
          (a, b) =>
            Number(b.price || 0) -
            Number(a.price || 0)
        );
        break;

      case "Stock":
        data.sort(
          (a, b) =>
            Number(b.stock || 0) -
            Number(a.stock || 0)
        );
        break;

      default:
        data.sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );
    }

    return data;
  }, [
    products,
    search,
    category,
    stockFilter,
    sortBy,
  ]);

  // =====================================================
  // IMAGE
  // =====================================================

  const getImageUrl = (
    product,
    fallback = "https://placehold.co/350x250?text=No+Image"
  ) => {
    const image =
      product?.images?.length
        ? product.images[0]
        : product?.image;

    if (!image) return fallback;

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  // =====================================================
  // STATUS ICON
  // =====================================================

  const getStatusIcon = (status) => {
    const value = status?.toLowerCase();

    if (value === "active") {
      return <CheckCircle size={14} />;
    }

    if (value === "rejected") {
      return <XCircle size={14} />;
    }

    return <Clock size={14} />;
  };

  // =====================================================
  // SELLER
  // =====================================================

  const getSellerName = (product) => {
    return (
      product?.seller?.businessName ||
      product?.seller?.name ||
      product?.sellerName ||
      "Seller"
    );
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="seller-dashboard-layout">

      {/* =================================================
          SIDEBAR
          ================================================= */}

      <aside className="seller-sidebar-wrapper">
        <Sidebar />
      </aside>

      {/* =================================================
          RIGHT SIDE
          ================================================= */}

      <div className="seller-main-wrapper">

        {/* =================================================
            NAVBAR
            ================================================= */}

        <div className="seller-navbar-wrapper">
          <Navbar />
        </div>

        {/* =================================================
            PRODUCT CONTENT
            ================================================= */}

        <main className="products-page">

          {/* HEADER */}

          <div className="products-header">

            <div>
              <h1>My Products</h1>

              <p>
                Manage all your uploaded
                marketplace products.
              </p>
            </div>

            <Link
              to="/seller/upload"
              className="add-product-btn"
            >
              + Add Product
            </Link>

          </div>


          {/* TOOLBAR */}

          <div className="products-toolbar">

            <div className="toolbar-left">

              <input
                type="text"
                className="search-input"
                placeholder="Search products..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
              >
                <option>All</option>
                <option>Seeds</option>
                <option>Fertilizer</option>
                <option>Pesticide</option>
                <option>Equipment</option>
              </select>

              <select
                value={stockFilter}
                onChange={(e) =>
                  setStockFilter(e.target.value)
                }
              >
                <option>All</option>
                <option>In Stock</option>
                <option>Low Stock</option>
                <option>Out of Stock</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
              >
                <option>Newest</option>
                <option>Price Low</option>
                <option>Price High</option>
                <option>Stock</option>
              </select>

            </div>


            <div className="toolbar-right">

              <button
                type="button"
                className={
                  view === "table"
                    ? "view-btn active-view"
                    : "view-btn"
                }
                onClick={() => setView("table")}
              >
                📋 Table
              </button>

              <button
                type="button"
                className={
                  view === "grid"
                    ? "view-btn active-view"
                    : "view-btn"
                }
                onClick={() => setView("grid")}
              >
                ⬜ Grid
              </button>

            </div>

          </div>


          {/* COUNT */}

          <div className="product-count">

            <h3>
              Total Products :
              <span>
                {" "}
                {filteredProducts.length}
              </span>
            </h3>

          </div>


          {/* LOADING */}

          {loading ? (

            <div className="loading-products">

              <Package size={35} />

              <h2>
                Loading Products...
              </h2>

            </div>

          ) : filteredProducts.length === 0 ? (

            <div className="empty-products">

              <Package size={50} />

              <h2>
                No Products Uploaded
              </h2>

              <p>
                Upload your first product
                to start selling.
              </p>

              <Link
                to="/seller/upload"
                className="add-product-btn"
              >
                + Upload Product
              </Link>

            </div>

          ) : view === "table" ? (

            /* =================================================
               TABLE
               ================================================= */

            <div className="product-table-container">

              <table className="product-table">

                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredProducts.map(
                    (product) => (

                      <tr key={product._id}>

                        <td>
                          <img
                            className="table-product-image"
                            src={getImageUrl(
                              product,
                              "https://placehold.co/80x80?text=No+Image"
                            )}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://placehold.co/80x80?text=No+Image";
                            }}
                          />
                        </td>


                        <td>

                          <div className="product-name-cell">

                            <strong>
                              {product.name ||
                                "Unnamed Product"}
                            </strong>

                            {product.brand && (
                              <small>
                                {product.brand}
                              </small>
                            )}

                          </div>

                        </td>


                        <td>
                          {product.category ||
                            "N/A"}
                        </td>


                        <td>
                          <strong>
                            ₹
                            {Number(
                              product.price || 0
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>
                        </td>


                        <td>
                          <span
                            className={
                              Number(
                                product.stock || 0
                              ) === 0
                                ? "stock-out"
                                : Number(
                                    product.stock || 0
                                  ) <= 10
                                ? "stock-low"
                                : "stock-good"
                            }
                          >
                            {product.stock ?? 0}
                          </span>
                        </td>


                        <td>

                          <span
                            className={`status-badge ${
                              product.status?.toLowerCase() ||
                              "pending"
                            }`}
                          >
                            {getStatusIcon(
                              product.status
                            )}

                            {product.status ||
                              "Pending"}
                          </span>

                        </td>


                        {/* ACTIONS */}

                        <td>

                          <div className="seller-product-actions">

                            {/* EYE */}

                            <button
                              type="button"
                              className="seller-product-eye-btn"
                              onClick={() =>
                                handleViewProduct(
                                  product
                                )
                              }
                              title="View Product"
                            >
                              <Eye size={17} />
                            </button>


                            {/* EDIT */}

                            <button
                              type="button"
                              className="seller-product-edit-btn"
                              onClick={() =>
                                navigate(
                                  `/seller/products/edit/${product._id}`
                                )
                              }
                              title="Edit Product"
                            >
                              <Edit3 size={16} />
                            </button>


                            {/* DELETE */}

                            <button
                              type="button"
                              className="seller-product-delete-btn"
                              onClick={() =>
                                deleteProduct(
                                  product._id
                                )
                              }
                              title="Delete Product"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          ) : (

            /* =================================================
               GRID
               ================================================= */

            <div className="products-grid">

              {filteredProducts.map(
                (product) => (

                  <div
                    className="product-card"
                    key={product._id}
                  >

                    <div className="product-card-image-wrapper">

                      <img
                        className="card-product-image"
                        src={getImageUrl(product)}
                        alt={product.name}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/350x250?text=No+Image";
                        }}
                      />

                      <span
                        className={`status-badge card-status ${
                          product.status?.toLowerCase() ||
                          "pending"
                        }`}
                      >
                        {product.status ||
                          "Pending"}
                      </span>

                    </div>


                    <div className="product-card-body">

                      <div className="product-card-category">

                        <Tag size={13} />

                        {product.category ||
                          "Other"}

                      </div>


                      <h3>
                        {product.name ||
                          "Unnamed Product"}
                      </h3>


                      <div className="product-card-price">

                        <IndianRupee size={17} />

                        {Number(
                          product.price || 0
                        ).toLocaleString(
                          "en-IN"
                        )}

                        <span>
                          /{" "}
                          {product.unit ||
                            "piece"}
                        </span>

                      </div>


                      <div className="product-card-stock">

                        <Boxes size={15} />

                        Stock :
                        {" "}
                        {product.stock ?? 0}

                      </div>


                      <div className="product-card-actions">

                        <button
                          className="card-view-btn"
                          onClick={() =>
                            handleViewProduct(
                              product
                            )
                          }
                        >
                          <Eye size={15} />
                          View
                        </button>

                        <button
                          className="card-edit-btn"
                          onClick={() =>
                            navigate(
                              `/seller/products/edit/${product._id}`
                            )
                          }
                        >
                          <Edit3 size={15} />
                          Edit
                        </button>

                        <button
                          className="card-delete-btn"
                          onClick={() =>
                            deleteProduct(
                              product._id
                            )
                          }
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>

                )
              )}

            </div>

          )}

        </main>

      </div>


      {/* =====================================================
          PRODUCT DETAILS MODAL
          ===================================================== */}

      {showProductDetails &&
        selectedProduct && (

          <div
            className="product-details-overlay"
            onClick={(e) => {
              if (
                e.target ===
                e.currentTarget
              ) {
                closeProductDetails();
              }
            }}
          >

            <div
              className="product-details-modal"
              onClick={(e) =>
                e.stopPropagation()
              }
            >

              <div className="product-details-header">

                <div className="product-details-title">

                  <div className="product-details-title-icon">
                    <Package size={20} />
                  </div>

                  <div>
                    <h2>
                      Product Details
                    </h2>

                    <p>
                      Important product information
                    </p>
                  </div>

                </div>


                <button
                  className="product-details-close"
                  onClick={
                    closeProductDetails
                  }
                >
                  <X size={20} />
                </button>

              </div>


              <div className="product-details-body">

                {detailsLoading && (
                  <div className="product-details-loading">
                    Loading latest information...
                  </div>
                )}


                <div className="product-details-top">

                  <div className="product-details-image">

                    <img
                      src={getImageUrl(
                        selectedProduct
                      )}
                      alt={
                        selectedProduct.name
                      }
                    />

                  </div>


                  <div className="product-details-main-info">

                    <h1>
                      {selectedProduct.name}
                    </h1>

                    <div className="product-details-badges">

                      <span className="product-category-badge">
                        <Tag size={12} />
                        {selectedProduct.category ||
                          "Other"}
                      </span>

                      <span
                        className={`product-status-badge ${
                          selectedProduct.status?.toLowerCase() ||
                          "pending"
                        }`}
                      >
                        {getStatusIcon(
                          selectedProduct.status
                        )}

                        {selectedProduct.status ||
                          "Pending"}
                      </span>

                    </div>


                    <div className="product-price">

                      <IndianRupee size={20} />

                      {Number(
                        selectedProduct.price || 0
                      ).toLocaleString(
                        "en-IN"
                      )}

                      <span>
                        /{" "}
                        {selectedProduct.unit ||
                          "piece"}
                      </span>

                    </div>

                  </div>

                </div>


                <div className="product-info-grid">

                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <Tag size={17} />
                    </div>

                    <div>
                      <span>Category</span>

                      <strong>
                        {selectedProduct.category ||
                          "N/A"}
                      </strong>
                    </div>

                  </div>


                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <Boxes size={17} />
                    </div>

                    <div>
                      <span>Stock</span>

                      <strong>
                        {selectedProduct.stock ??
                          0}
                      </strong>
                    </div>

                  </div>


                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <MapPin size={17} />
                    </div>

                    <div>
                      <span>Location</span>

                      <strong>
                        {selectedProduct.location ||
                          "Not specified"}
                      </strong>
                    </div>

                  </div>


                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <Truck size={17} />
                    </div>

                    <div>
                      <span>Delivery</span>

                      <strong>
                        {selectedProduct.deliveryAvailable ===
                        false
                          ? "Not Available"
                          : selectedProduct.estimatedDelivery ||
                            "Available"}
                      </strong>
                    </div>

                  </div>


                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <User size={17} />
                    </div>

                    <div>
                      <span>Seller</span>

                      <strong>
                        {getSellerName(
                          selectedProduct
                        )}
                      </strong>
                    </div>

                  </div>


                  <div className="product-info-item">

                    <div className="product-info-icon">
                      <Package size={17} />
                    </div>

                    <div>
                      <span>Brand</span>

                      <strong>
                        {selectedProduct.brand ||
                          "No brand"}
                      </strong>
                    </div>

                  </div>

                </div>


                {selectedProduct.description && (

                  <div className="product-description-box">

                    <h3>
                      Product Description
                    </h3>

                    <p>
                      {
                        selectedProduct.description
                      }
                    </p>

                  </div>

                )}


                <div
                  className={`product-approval-box ${
                    selectedProduct.status?.toLowerCase() ||
                    "pending"
                  }`}
                >

                  {getStatusIcon(
                    selectedProduct.status
                  )}

                  <div>

                    <strong>

                      {selectedProduct.status?.toLowerCase() ===
                      "active"
                        ? "Product Approved"
                        : selectedProduct.status?.toLowerCase() ===
                          "rejected"
                        ? "Product Rejected"
                        : "Awaiting Admin Approval"}

                    </strong>

                    <p>

                      {selectedProduct.status?.toLowerCase() ===
                      "active"
                        ? "This product is live and available in the marketplace."
                        : selectedProduct.status?.toLowerCase() ===
                          "rejected"
                        ? "This product is not currently available in the marketplace."
                        : "This product will become visible to farmers after administrator approval."}

                    </p>

                  </div>

                </div>

              </div>


              <div className="product-details-footer">

                <button
                  className="product-details-close-btn"
                  onClick={
                    closeProductDetails
                  }
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        )}

    </div>
  );
}

export default Products;