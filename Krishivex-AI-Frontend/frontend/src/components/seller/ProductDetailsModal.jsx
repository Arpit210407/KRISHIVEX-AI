import React from "react";
import {
  X,
  Package,
  Tag,
  IndianRupee,
  Boxes,
  MapPin,
  Truck,
  User,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import "./ProductDetailsModal.css";

function ProductDetailsModal({
  product,
  onClose,
}) {
  if (!product) {
    return null;
  }

  /* =========================================================
     IMAGE
     ========================================================= */

  const getImage = () => {
    const image =
      product.image ||
      product.images?.[0];

    if (!image) {
      return null;
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  const imageUrl = getImage();


  /* =========================================================
     SELLER NAME
     ========================================================= */

  const sellerName =
    product.seller?.businessName ||
    product.seller?.name ||
    product.sellerName ||
    "Seller";


  /* =========================================================
     STATUS
     ========================================================= */

  const status =
    product.status || "Pending";

  const statusLower =
    status.toLowerCase();


  /* =========================================================
     STATUS ICON
     ========================================================= */

  const StatusIcon = () => {
    if (statusLower === "active") {
      return <CheckCircle size={15} />;
    }

    if (statusLower === "rejected") {
      return <XCircle size={15} />;
    }

    return <Clock size={15} />;
  };


  /* =========================================================
     CLOSE ON BACKDROP
     ========================================================= */

  const handleOverlayClick = (e) => {
    if (
      e.target === e.currentTarget
    ) {
      onClose();
    }
  };


  return (
    <div
      className="product-details-overlay"
      onClick={handleOverlayClick}
    >

      <div className="product-details-modal">


        {/* =================================================
            HEADER
            ================================================= */}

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
            type="button"
            className="product-details-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>

        </div>


        {/* =================================================
            BODY
            ================================================= */}

        <div className="product-details-body">


          {/* =================================================
              PRODUCT TOP
              ================================================= */}

          <div className="product-details-top">

            <div className="product-details-image">

              {imageUrl ? (

                <img
                  src={imageUrl}
                  alt={product.name}
                />

              ) : (

                <div className="product-no-image">
                  <Package size={40} />
                </div>

              )}

            </div>


            <div className="product-details-main-info">

              <h1>
                {product.name ||
                  "Unnamed Product"}
              </h1>


              <div className="product-details-badges">

                <span className="product-category-badge">
                  {product.category ||
                    "Other"}
                </span>


                <span
                  className={`product-status-badge ${statusLower}`}
                >
                  <StatusIcon />

                  {status}
                </span>

              </div>


              <div className="product-price">

                <IndianRupee size={19} />

                {Number(
                  product.price || 0
                ).toLocaleString("en-IN")}

                <span>
                  / {product.unit || "piece"}
                </span>

              </div>

            </div>

          </div>


          {/* =================================================
              INFORMATION GRID
              ================================================= */}

          <div className="product-info-grid">


            {/* CATEGORY */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <Tag size={17} />
              </div>

              <div>
                <span>
                  Category
                </span>

                <strong>
                  {product.category ||
                    "N/A"}
                </strong>
              </div>

            </div>


            {/* STOCK */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <Boxes size={17} />
              </div>

              <div>
                <span>
                  Available Stock
                </span>

                <strong>
                  {product.stock ??
                    product.stockQuantity ??
                    0}{" "}
                  {product.unit ||
                    "units"}
                </strong>
              </div>

            </div>


            {/* LOCATION */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <MapPin size={17} />
              </div>

              <div>
                <span>
                  Location
                </span>

                <strong>
                  {product.location ||
                    "Not specified"}
                </strong>
              </div>

            </div>


            {/* DELIVERY */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <Truck size={17} />
              </div>

              <div>
                <span>
                  Delivery
                </span>

                <strong>
                  {product.deliveryAvailable === false
                    ? "Not Available"
                    : product.estimatedDelivery ||
                      "Available"}
                </strong>
              </div>

            </div>


            {/* SELLER */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <User size={17} />
              </div>

              <div>
                <span>
                  Seller
                </span>

                <strong>
                  {sellerName}
                </strong>
              </div>

            </div>


            {/* BRAND */}

            <div className="product-info-item">

              <div className="product-info-icon">
                <Package size={17} />
              </div>

              <div>
                <span>
                  Brand
                </span>

                <strong>
                  {product.brand ||
                    "No brand"}
                </strong>
              </div>

            </div>

          </div>


          {/* =================================================
              DESCRIPTION
              ================================================= */}

          {product.description && (
            <div className="product-description-box">

              <h3>
                Product Description
              </h3>

              <p>
                {product.description}
              </p>

            </div>
          )}


          {/* =================================================
              APPROVAL INFORMATION
              ================================================= */}

          <div
            className={`product-approval-box ${statusLower}`}
          >

            <StatusIcon />

            <div>

              <strong>
                {statusLower ===
                "active"
                  ? "Product Approved"
                  : statusLower ===
                    "rejected"
                  ? "Product Rejected"
                  : "Awaiting Admin Approval"}
              </strong>

              <p>
                {statusLower ===
                "active"
                  ? "This product is live and available in the marketplace."
                  : statusLower ===
                    "rejected"
                  ? "This product is not currently available in the marketplace."
                  : "This product will become visible to farmers after administrator approval."}
              </p>

            </div>

          </div>

        </div>


        {/* =================================================
            FOOTER
            ================================================= */}

        <div className="product-details-footer">

          <button
            type="button"
            className="product-details-close-btn"
            onClick={onClose}
          >
            Close
          </button>

        </div>

      </div>

    </div>
  );
}

export default ProductDetailsModal;