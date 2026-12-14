import { useEffect, useMemo, useState } from "react";

import {
  Package,
  Search,
  RefreshCw,
  CheckCircle,
  Clock,
  XCircle,
  IndianRupee,
  X,
  Check,
  User,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";
import Navbar from "../../components/admin/Navbar";

import api from "../../services/api";

import "../../Styles/admin/Products.css";


function Products() {

  // ======================================================
  // STATE
  // ======================================================

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [processingId, setProcessingId] =
    useState(null);


  // ======================================================
  // LOAD REAL PRODUCTS
  // ======================================================

  const loadProducts = async () => {

    try {

      setLoading(true);

      const response =
        await api.get(
          "/products/admin/all"
        );


      console.log(
        "ADMIN PRODUCTS:",
        response.data
      );


      if (
        response.data?.success
      ) {

        setProducts(
          response.data.products ||
          []
        );

      } else {

        setProducts([]);

        console.error(
          response.data?.message ||
          "Unable to load products."
        );

      }

    } catch (error) {

      console.error(
        "ADMIN PRODUCTS ERROR:",
        error
      );

      setProducts([]);

    } finally {

      setLoading(false);

    }

  };


  // ======================================================
  // FIRST LOAD
  // ======================================================

  useEffect(() => {

    loadProducts();

  }, []);


  // ======================================================
  // REFRESH
  // ======================================================

  const handleRefresh = async () => {

    try {

      setRefreshing(true);

      await loadProducts();

    } finally {

      setRefreshing(false);

    }

  };


  // ======================================================
  // APPROVE PRODUCT
  // ======================================================

  const approveProduct =
    async (productId) => {

      try {

        setProcessingId(
          productId
        );


        const response =
          await api.put(
            `/products/admin/${productId}/approve`
          );


        console.log(
          "APPROVE RESPONSE:",
          response.data
        );


        if (
          response.data?.success
        ) {

          /*
           * Update the product immediately
           * without waiting for another request.
           */

          setProducts(
            previousProducts =>

              previousProducts.map(
                product => {

                  if (
                    product._id !==
                    productId
                  ) {

                    return product;

                  }


                  return {

                    ...product,

                    status:
                      "Active",

                    isApproved:
                      true,

                    approvedAt:
                      new Date()
                        .toISOString(),

                  };

                }
              )
          );


          alert(
            "Product approved successfully."
          );

        } else {

          alert(
            response.data?.message ||
            "Unable to approve product."
          );

        }

      } catch (error) {

        console.error(
          "APPROVE PRODUCT ERROR:",
          error
        );

        alert(
          error.response?.data?.message ||
          "Unable to approve product."
        );

      } finally {

        setProcessingId(
          null
        );

      }

    };


  // ======================================================
  // REJECT PRODUCT
  // ======================================================

  const rejectProduct =
    async (productId) => {

      const reason =
        window.prompt(
          "Enter rejection reason:"
        );


      if (
        reason === null
      ) {

        return;

      }


      const finalReason =
        reason.trim() ||
        "Product rejected by administrator.";


      try {

        setProcessingId(
          productId
        );


        const response =
          await api.put(

            `/products/admin/${productId}/reject`,

            {
              reason:
                finalReason,
            }

          );


        console.log(
          "REJECT RESPONSE:",
          response.data
        );


        if (
          response.data?.success
        ) {

          setProducts(
            previousProducts =>

              previousProducts.map(
                product => {

                  if (
                    product._id !==
                    productId
                  ) {

                    return product;

                  }


                  return {

                    ...product,

                    status:
                      "Rejected",

                    isApproved:
                      false,

                    rejectionReason:
                      finalReason,

                  };

                }
              )
          );


          alert(
            "Product rejected successfully."
          );

        } else {

          alert(
            response.data?.message ||
            "Unable to reject product."
          );

        }

      } catch (error) {

        console.error(
          "REJECT PRODUCT ERROR:",
          error
        );

        alert(
          error.response?.data?.message ||
          "Unable to reject product."
        );

      } finally {

        setProcessingId(
          null
        );

      }

    };


  // ======================================================
  // SEARCH + FILTER
  // ======================================================

  const filteredProducts =
    useMemo(() => {

      const keyword =
        search
          .trim()
          .toLowerCase();


      return products.filter(
        product => {

          const sellerName =

            product.seller
              ?.businessName ||

            product.seller
              ?.name ||

            product.sellerName ||

            "";


          const productName =
            product.name ||
            "";


          const category =
            product.category ||
            "";


          const matchesSearch =

            !keyword ||

            productName
              .toLowerCase()
              .includes(keyword) ||

            category
              .toLowerCase()
              .includes(keyword) ||

            sellerName
              .toLowerCase()
              .includes(keyword);


          let matchesStatus =
            true;


          if (
            statusFilter ===
            "approved"
          ) {

            matchesStatus =
              product.status ===
              "Active";

          }


          if (
            statusFilter ===
            "pending"
          ) {

            matchesStatus =
              product.status ===
              "Pending";

          }


          if (
            statusFilter ===
            "rejected"
          ) {

            matchesStatus =
              product.status ===
              "Rejected";

          }


          return (
            matchesSearch &&
            matchesStatus
          );

        }
      );

    }, [
      products,
      search,
      statusFilter,
    ]);


  // ======================================================
  // STATISTICS
  // ======================================================

  const totalProducts =
    products.length;


  const approvedProducts =
    products.filter(
      product =>
        product.status ===
        "Active" &&
        product.isApproved ===
          true
    ).length;


  const pendingProducts =
    products.filter(
      product =>
        product.status ===
        "Pending"
    ).length;


  const rejectedProducts =
    products.filter(
      product =>
        product.status ===
        "Rejected"
    ).length;


  const inventoryValue =
    products.reduce(
      (
        total,
        product
      ) => {

        return (
          total +

          Number(
            product.price || 0
          ) *

          Number(
            product.stock || 0
          )
        );

      },

      0
    );


  // ======================================================
  // PRODUCT IMAGE
  // ======================================================

  const getProductImage =
    (product) => {

      if (
        product.image
      ) {

        return product.image;

      }


      if (
        Array.isArray(
          product.images
        ) &&
        product.images.length
      ) {

        return product.images[0];

      }


      return
        "/placeholder.png";

    };


  // ======================================================
  // SELLER NAME
  // ======================================================

  const getSellerName =
    (product) => {

      return (

        product.seller
          ?.businessName ||

        product.seller
          ?.name ||

        product.sellerName ||

        "Unknown Seller"

      );

    };


  // ======================================================
  // PRODUCT STATUS
  // ======================================================

  const getStatusClass =
    (status) => {

      if (
        status ===
        "Active"
      ) {

        return "approved";

      }


      if (
        status ===
        "Pending"
      ) {

        return "pending";

      }


      if (
        status ===
        "Rejected"
      ) {

        return "rejected";

      }


      return "inactive";

    };


  const getStatusText =
    (status) => {

      if (
        status ===
        "Active"
      ) {

        return "Approved";

      }


      if (
        status ===
        "Pending"
      ) {

        return "Pending";

      }


      if (
        status ===
        "Rejected"
      ) {

        return "Rejected";

      }


      return (
        status ||
        "Unknown"
      );

    };


  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {

    return (

      <div className="admin-layout">

        <Sidebar />

        <div className="admin-content">

          <Navbar
            title="Products"
          />


          <div className="products-loading">

            <RefreshCw
              size={35}
              className="products-spin"
            />


            <h3>
              Loading Products
            </h3>


            <p>
              Getting real products
              from the database...
            </p>

          </div>

        </div>

      </div>

    );

  }


  // ======================================================
  // PAGE
  // ======================================================

  return (

    <div className="admin-layout">

      <Sidebar />


      <div className="admin-content">

        <Navbar
          title="Products"
        />


        <main className="admin-products-page">


          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="products-page-header">

            <div>

              <div className="products-breadcrumb">

                Admin

                <span>
                  /
                </span>

                Products

              </div>


              <h1>

                <Package
                  size={32}
                />

                Product Management

              </h1>


              <p>

                Manage seller products,
                approve listings and
                control marketplace
                visibility.

              </p>

            </div>


            <button
              className="products-refresh-btn"
              onClick={
                handleRefresh
              }
              disabled={
                refreshing
              }
            >

              <RefreshCw
                size={18}
                className={
                  refreshing
                    ? "products-spin"
                    : ""
                }
              />


              {refreshing
                ? "Refreshing..."
                : "Refresh"}

            </button>

          </div>


          {/* ==================================================
              SEARCH + FILTER
          ================================================== */}

          <div className="products-toolbar">


            <div className="products-search">

              <Search
                size={19}
              />


              <input
                type="text"
                placeholder="Search product or seller..."
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
              />


              {search && (

                <button
                  type="button"
                  className="clear-search"
                  onClick={() =>
                    setSearch("")
                  }
                >

                  <X
                    size={16}
                  />

                </button>

              )}

            </div>


            <select
              className="products-filter"
              value={
                statusFilter
              }
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
            >

              <option value="all">
                All Products
              </option>

              <option value="pending">
                Pending
              </option>

              <option value="approved">
                Approved
              </option>

              <option value="rejected">
                Rejected
              </option>

            </select>

          </div>


          {/* ==================================================
              STATISTICS
          ================================================== */}

          <div className="products-stats">


            <div className="product-stat-card">

              <div className="product-stat-icon green">

                <Package
                  size={23}
                />

              </div>


              <div>

                <strong>
                  {totalProducts}
                </strong>

                <span>
                  Total Products
                </span>

              </div>

            </div>


            <div className="product-stat-card">

              <div className="product-stat-icon green">

                <CheckCircle
                  size={23}
                />

              </div>


              <div>

                <strong>
                  {approvedProducts}
                </strong>

                <span>
                  Approved
                </span>

              </div>

            </div>


            <div className="product-stat-card">

              <div className="product-stat-icon orange">

                <Clock
                  size={23}
                />

              </div>


              <div>

                <strong>
                  {pendingProducts}
                </strong>

                <span>
                  Pending
                </span>

              </div>

            </div>


            <div className="product-stat-card">

              <div className="product-stat-icon red">

                <XCircle
                  size={23}
                />

              </div>


              <div>

                <strong>
                  {rejectedProducts}
                </strong>

                <span>
                  Rejected
                </span>

              </div>

            </div>

          </div>


          {/* ==================================================
              DIRECTORY HEADER
          ================================================== */}

          <div className="products-result-header">

            <div>

              <h2>
                Product Directory
              </h2>

              <p>

                Showing{" "}
                <strong>
                  {
                    filteredProducts.length
                  }
                </strong>{" "}
                of{" "}
                <strong>
                  {products.length}
                </strong>{" "}
                products

              </p>

            </div>

          </div>


          {/* ==================================================
              NO PRODUCTS
          ================================================== */}

          {filteredProducts.length ===
          0 ? (

            <div className="products-empty">

              <Package
                size={55}
              />


              <h2>
                No Products Found
              </h2>


              <p>

                No products match
                your current search
                or filter.

              </p>

            </div>

          ) : (


            /* ==================================================
               PRODUCT GRID
            ================================================== */

            <div className="admin-products-grid">

              {filteredProducts.map(
                product => {

                  const image =
                    getProductImage(
                      product
                    );


                  const sellerName =
                    getSellerName(
                      product
                    );


                  const isProcessing =
                    processingId ===
                    product._id;


                  return (

                    <div
                      className="admin-product-card"
                      key={
                        product._id
                      }
                    >


                      {/* PRODUCT IMAGE */}

                      <div className="admin-product-image">

                        <img
                          src={image}
                          alt={
                            product.name ||
                            "Product"
                          }
                          onError={(e) => {

                            e.currentTarget.src =
                              "/placeholder.png";

                          }}
                        />


                        <div
                          className={`
                            admin-product-status
                            ${getStatusClass(
                              product.status
                            )}
                          `}
                        >

                          {product.status ===
                            "Active" && (

                            <CheckCircle
                              size={14}
                            />

                          )}


                          {product.status ===
                            "Pending" && (

                            <Clock
                              size={14}
                            />

                          )}


                          {product.status ===
                            "Rejected" && (

                            <XCircle
                              size={14}
                            />

                          )}


                          {getStatusText(
                            product.status
                          )}

                        </div>

                      </div>


                      {/* PRODUCT BODY */}

                      <div className="admin-product-body">


                        {/* CATEGORY */}

                        <span className="admin-product-category">

                          {product.category ||
                            "Agriculture"}

                        </span>


                        {/* NAME */}

                        <h2>

                          {product.name ||
                            "Unnamed Product"}

                        </h2>


                        {/* SELLER */}

                        <div className="admin-product-seller">

                          <User
                            size={15}
                          />

                          <span>
                            Seller:
                          </span>

                          <strong>
                            {sellerName}
                          </strong>

                        </div>


                        {/* PRICE + STOCK */}

                        <div className="admin-product-meta">


                          <div>

                            <span>
                              Price
                            </span>

                            <strong>

                              <IndianRupee
                                size={15}
                              />

                              {Number(
                                product.price ||
                                0
                              ).toLocaleString(
                                "en-IN"
                              )}

                            </strong>

                          </div>


                          <div>

                            <span>
                              Stock
                            </span>

                            <strong>
                              {
                                product.stock ||
                                0
                              }
                            </strong>

                          </div>


                        </div>


                        {/* ==================================================
                            PENDING
                        ================================================== */}

                        {product.status ===
                          "Pending" && (

                          <div className="admin-product-actions">


                            <button
                              type="button"
                              className="approve-product-btn"
                              disabled={
                                isProcessing
                              }
                              onClick={() =>
                                approveProduct(
                                  product._id
                                )
                              }
                            >

                              {isProcessing ? (

                                <RefreshCw
                                  size={17}
                                  className="products-spin"
                                />

                              ) : (

                                <Check
                                  size={17}
                                />

                              )}


                              {isProcessing
                                ? "Processing..."
                                : "Approve"}

                            </button>


                            <button
                              type="button"
                              className="reject-product-btn"
                              disabled={
                                isProcessing
                              }
                              onClick={() =>
                                rejectProduct(
                                  product._id
                                )
                              }
                            >

                              <X
                                size={17}
                              />

                              Reject

                            </button>

                          </div>

                        )}


                        {/* ==================================================
                            APPROVED
                        ================================================== */}

                        {product.status ===
                          "Active" && (

                          <div className="admin-approved-message">

                            <CheckCircle
                              size={18}
                            />

                            <div>

                              <strong>
                                Product is Live
                              </strong>

                              <span>
                                Visible in Farmer Marketplace
                              </span>

                            </div>

                          </div>

                        )}


                        {/* ==================================================
                            REJECTED
                        ================================================== */}

                        {product.status ===
                          "Rejected" && (

                          <div className="admin-rejected-message">

                            <XCircle
                              size={18}
                            />

                            <div>

                              <strong>
                                Product Rejected
                              </strong>


                              {product.rejectionReason && (

                                <span>

                                  {
                                    product.rejectionReason
                                  }

                                </span>

                              )}

                            </div>

                          </div>

                        )}


                        {/* ==================================================
                            INACTIVE
                        ================================================== */}

                        {product.status ===
                          "Inactive" && (

                          <div className="admin-inactive-message">

                            Product is currently
                            inactive.

                          </div>

                        )}

                      </div>

                    </div>

                  );

                }
              )}

            </div>

          )}

        </main>

      </div>

    </div>

  );

}


export default Products;