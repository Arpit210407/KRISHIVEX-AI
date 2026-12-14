import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./OrderDetails.css";

/* ======================================================
   IMAGE URL HELPER
====================================================== */

const getImageUrl = (image) => {
  if (!image) {
    return "";
  }

  /* ------------------------------------------------------
     Already a complete URL
  ------------------------------------------------------ */

  if (
    typeof image === "string" &&
    (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:image/")
    )
  ) {
    return image;
  }

  /* ------------------------------------------------------
     Image object
     
     Supports:
     {
       url: "...",
       path: "...",
       secure_url: "...",
       src: "..."
     }
  ------------------------------------------------------ */

  if (
    typeof image === "object"
  ) {
    image =
      image.url ||
      image.path ||
      image.secure_url ||
      image.src ||
      "";
  }

  if (!image) {
    return "";
  }

  /* ------------------------------------------------------
     Normalize path
  ------------------------------------------------------ */

  let imagePath =
    String(image)
      .replace(/\\/g, "/")
      .replace(/^\.\/+/, "")
      .replace(/^\/+/, "");

  /* ------------------------------------------------------
     Get backend URL

     Example:
     http://localhost:5000/api

     becomes:
     http://localhost:5000
  ------------------------------------------------------ */

  let baseURL =
    api?.defaults?.baseURL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

  baseURL =
    String(baseURL)
      .replace(/\/+$/, "");

  baseURL =
    baseURL.replace(/\/api$/, "");

  return `${baseURL}/${imagePath}`;
};


/* ======================================================
   GET PRODUCT IMAGE FROM ORDER ITEM
====================================================== */

const getOrderProductImage = (item) => {
  if (!item) {
    return "";
  }

  /* ------------------------------------------------------
     1. image
  ------------------------------------------------------ */

  if (item.image) {
    return getImageUrl(item.image);
  }

  /* ------------------------------------------------------
     2. productImage
  ------------------------------------------------------ */

  if (item.productImage) {
    return getImageUrl(
      item.productImage
    );
  }

  /* ------------------------------------------------------
     3. imageUrl
  ------------------------------------------------------ */

  if (item.imageUrl) {
    return getImageUrl(
      item.imageUrl
    );
  }

  /* ------------------------------------------------------
     4. images array
  ------------------------------------------------------ */

  if (
    Array.isArray(item.images) &&
    item.images.length > 0
  ) {
    const first =
      item.images[0];

    if (
      typeof first === "string"
    ) {
      return getImageUrl(first);
    }

    return getImageUrl(
      first?.url ||
      first?.path ||
      first?.secure_url ||
      first?.src
    );
  }

  /* ------------------------------------------------------
     5. Populated product.image
  ------------------------------------------------------ */

  if (
    item.product &&
    item.product.image
  ) {
    return getImageUrl(
      item.product.image
    );
  }

  /* ------------------------------------------------------
     6. Populated product.images
  ------------------------------------------------------ */

  if (
    item.product &&
    Array.isArray(
      item.product.images
    ) &&
    item.product.images.length > 0
  ) {
    const first =
      item.product.images[0];

    if (
      typeof first === "string"
    ) {
      return getImageUrl(first);
    }

    return getImageUrl(
      first?.url ||
      first?.path ||
      first?.secure_url ||
      first?.src
    );
  }

  return "";
};


/* ======================================================
   ORDER DETAILS
====================================================== */

function OrderDetails() {

  const {
    orderId
  } = useParams();

  const navigate =
    useNavigate();

  const [
    order,
    setOrder
  ] = useState(null);

  const [
    loading,
    setLoading
  ] = useState(true);

  const [
    error,
    setError
  ] = useState("");


  /* ====================================================
     LOAD ORDER
  ==================================================== */

  useEffect(() => {
    loadOrder();
  }, [orderId]);


  const loadOrder =
    async () => {

      try {

        setLoading(true);
        setError("");

        const response =
          await api.get(
            `/orders/${orderId}`
          );

        console.log(
          "ORDER DETAILS RESPONSE:",
          response.data
        );

        const orderData =
          response.data?.order ||
          response.data?.data ||
          response.data;

        console.log(
          "ORDER:",
          orderData
        );

        console.log(
          "ORDER ITEMS:",
          orderData?.items
        );

        orderData?.items?.forEach(
          (item) => {

            console.log(
              "PRODUCT:",
              item.productName
            );

            console.log(
              "IMAGE:",
              item.image
            );

            console.log(
              "IMAGE URL:",
              getOrderProductImage(item)
            );
          }
        );

        setOrder(
          orderData
        );

      } catch (err) {

        console.error(
          "Order loading error:",
          err
        );

        setError(
          err.response?.data?.message ||
          "Unable to load order details."
        );

      } finally {

        setLoading(false);

      }
    };


  /* ====================================================
     DOWNLOAD INVOICE
  ==================================================== */

  const downloadInvoice =
    async () => {

      try {

        const response =
          await api.get(
            `/orders/${orderId}/invoice`,
            {
              responseType:
                "blob",
            }
          );

        const blob =
          new Blob(
            [response.data],
            {
              type:
                "application/pdf",
            }
          );

        const url =
          window.URL.createObjectURL(
            blob
          );

        const link =
          document.createElement(
            "a"
          );

        link.href = url;

        link.download =
          `${
            order?.invoice
              ?.invoiceNumber ||
            orderId
          }.pdf`;

        document.body.appendChild(
          link
        );

        link.click();

        link.remove();

        window.URL.revokeObjectURL(
          url
        );

      } catch (err) {

        console.error(
          "Invoice download error:",
          err
        );

        alert(
          err.response?.data?.message ||
          "Invoice is not available yet."
        );

      }
    };


  /* ====================================================
     STATUS CLASS
  ==================================================== */

  const getStatusClass =
    (status) => {

      return (
        status
          ?.toLowerCase()
          .replaceAll(
            "_",
            "-"
          ) ||
        "placed"
      );

    };


  /* ====================================================
     LOADING
  ==================================================== */

  if (loading) {

    return (

      <div
        className="order-details-page"
      >

        <div
          className="order-loading"
        >
          Loading order details...
        </div>

      </div>

    );

  }


  /* ====================================================
     ERROR
  ==================================================== */

  if (
    error ||
    !order
  ) {

    return (

      <div
        className="order-details-page"
      >

        <div
          className="order-error"
        >

          <h2>
            Order Not Found
          </h2>

          <p>
            {error ||
              "The requested order could not be found."}
          </p>

          <button
            onClick={() =>
              navigate("/orders")
            }
          >
            Go to My Orders
          </button>

        </div>

      </div>

    );

  }


  /* ====================================================
     HISTORY
  ==================================================== */

  const history =
    order.statusHistory || [];


  /* ====================================================
     STATUS LIST
  ==================================================== */

  const statusList = [
    "PLACED",
    "ACCEPTED",
    "PROCESSING",
    "PACKED",
    "DISPATCHED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
  ];


  const currentIndex =
    statusList.indexOf(
      order.orderStatus
    );


  /* ====================================================
     RENDER
  ==================================================== */

  return (

    <div
      className="order-details-page"
    >

      {/* ==================================================
          HEADER
      ================================================== */}

      <div
        className="order-details-header"
      >

        <button
          className="back-button"
          onClick={() =>
            navigate(-1)
          }
        >
          ← Back
        </button>

        <div>

          <h1>
            Order Details
          </h1>

          <p>

            Order ID:

            <strong>
              {order.orderId}
            </strong>

          </p>

        </div>

        {order.invoice?.generated && (

          <button
            className="invoice-button"
            onClick={
              downloadInvoice
            }
          >
            📄 Download Bill
          </button>

        )}

      </div>


      {/* ==================================================
          ORDER STATUS
      ================================================== */}

      <section
        className="order-card"
      >

        <div
          className="section-heading"
        >

          <div>

            <h2>
              Order Status
            </h2>

            <p>
              Track the complete process
              of your order.
            </p>

          </div>

          <span
            className={`order-status ${getStatusClass(
              order.orderStatus
            )}`}
          >

            {order.orderStatus?.replaceAll(
              "_",
              " "
            )}

          </span>

        </div>


        <div
          className="status-timeline"
        >

          {statusList.map(
            (
              status,
              index
            ) => {

              const completed =
                currentIndex >=
                index;

              return (

                <div
                  className={`timeline-step ${
                    completed
                      ? "completed"
                      : ""
                  }`}
                  key={status}
                >

                  <div
                    className="timeline-dot"
                  >

                    {completed
                      ? "✓"
                      : index + 1}

                  </div>

                  <div>

                    <strong>
                      {status.replaceAll(
                        "_",
                        " "
                      )}
                    </strong>

                  </div>

                </div>

              );

            }
          )}

        </div>

      </section>


      {/* ==================================================
          ORDERED PRODUCTS
      ================================================== */}

      <section
        className="order-card"
      >

        <h2>
          Ordered Products
        </h2>


        <div
          className="order-products"
        >

          {order.items &&
          order.items.length > 0 ? (

            order.items.map(
              (
                item,
                index
              ) => {

                const imageUrl =
                  getOrderProductImage(
                    item
                  );

                const productName =
                  item.productName ||
                  item.product?.name ||
                  item.name ||
                  "Agricultural Product";

                const sellerName =
                  item.sellerName ||
                  item.seller?.name ||
                  "Seller";

                const quantity =
                  Number(
                    item.quantity || 1
                  );

                const price =
                  Number(
                    item.price || 0
                  );

                const itemTotal =
                  Number(
                    item.total ??
                    price *
                      quantity
                  );


                return (

                  <div
                    className="order-product"
                    key={
                      item._id ||
                      item.product?._id ||
                      item.product ||
                      index
                    }
                  >

                    {/* ==================================
                        PRODUCT IMAGE
                    ================================== */}

                    <div
                      className="order-product-image"
                    >

                      {imageUrl ? (

                        <img
                          src={imageUrl}
                          alt={productName}

                          onLoad={() => {

                            console.log(
                              "PRODUCT IMAGE LOADED:",
                              imageUrl
                            );

                          }}

                          onError={(e) => {

                            console.error(
                              "PRODUCT IMAGE FAILED:",
                              imageUrl
                            );

                            e.currentTarget.style.display =
                              "none";

                            const fallback =
                              e.currentTarget
                                .parentElement
                                ?.querySelector(
                                  ".order-product-image-fallback"
                                );

                            if (
                              fallback
                            ) {

                              fallback.style.display =
                                "flex";

                            }

                          }}
                        />

                      ) : null}


                      <div
                        className="order-product-image-fallback"
                        style={{
                          display:
                            imageUrl
                              ? "none"
                              : "flex",
                        }}
                      >
                        📦
                      </div>

                    </div>


                    {/* ==================================
                        PRODUCT INFORMATION
                    ================================== */}

                    <div
                      className="product-info"
                    >

                      <h3>
                        {productName}
                      </h3>

                      <p>

                        Seller:{" "}

                        <strong>
                          {sellerName}
                        </strong>

                      </p>

                      <p>

                        Quantity:{" "}

                        {quantity}

                      </p>

                    </div>


                    {/* ==================================
                        PRICE
                    ================================== */}

                    <div
                      className="product-price"
                    >

                      <span>

                        ₹
                        {price.toLocaleString(
                          "en-IN"
                        )}

                      </span>

                      <strong>

                        ₹
                        {itemTotal.toLocaleString(
                          "en-IN"
                        )}

                      </strong>

                    </div>

                  </div>

                );

              }
            )

          ) : (

            <div
              className="empty-products"
            >
              No products found
              in this order.
            </div>

          )}

        </div>

      </section>


      {/* ==================================================
          DELIVERY ADDRESS
      ================================================== */}

      <section
        className="order-card"
      >

        <h2>
          Delivery Address
        </h2>

        <div
          className="address-box"
        >

          <strong>

            {order.shippingAddress
              ?.fullName ||
              order.buyerName}

          </strong>


          <p>

            {order.shippingAddress
              ?.address}

          </p>


          <p>

            {order.shippingAddress
              ?.village &&
              `${order.shippingAddress.village}, `}

            {order.shippingAddress
              ?.town &&
              `${order.shippingAddress.town}, `}

            {order.shippingAddress
              ?.district &&
              `${order.shippingAddress.district}, `}

            {order.shippingAddress
              ?.state}

          </p>


          <p>

            PIN:{" "}

            {order.shippingAddress
              ?.pincode}

          </p>


          <p>

            Mobile:{" "}

            {order.shippingAddress
              ?.mobile ||
              order.buyerMobile}

          </p>

        </div>

      </section>


      {/* ==================================================
          PAYMENT SUMMARY
      ================================================== */}

      <section
        className="order-card"
      >

        <h2>
          Payment Summary
        </h2>

        <div
          className="payment-summary"
        >

          <div>

            <span>
              Subtotal
            </span>

            <strong>

              ₹
              {Number(
                order.subtotal || 0
              ).toLocaleString(
                "en-IN"
              )}

            </strong>

          </div>


          <div>

            <span>
              Delivery
            </span>

            <strong>

              ₹
              {Number(
                order.deliveryCharge ||
                0
              ).toLocaleString(
                "en-IN"
              )}

            </strong>

          </div>


          <div>

            <span>
              Discount
            </span>

            <strong>

              - ₹
              {Number(
                order.discount || 0
              ).toLocaleString(
                "en-IN"
              )}

            </strong>

          </div>


          <div
            className="total-row"
          >

            <span>
              Total
            </span>

            <strong>

              ₹
              {Number(
                order.totalAmount || 0
              ).toLocaleString(
                "en-IN"
              )}

            </strong>

          </div>


          <div>

            <span>
              Payment Method
            </span>

            <strong>
              {order.paymentMethod}
            </strong>

          </div>


          <div>

            <span>
              Payment Status
            </span>

            <strong>
              {order.paymentStatus}
            </strong>

          </div>

        </div>

      </section>


      {/* ==================================================
          ORDER ACTIVITY
      ================================================== */}

      <section
        className="order-card"
      >

        <h2>
          Order Activity
        </h2>

        <div
          className="order-history"
        >

          {history.length === 0 ? (

            <p>
              No status history
              available.
            </p>

          ) : (

            history
              .slice()
              .reverse()
              .map(
                (
                  entry,
                  index
                ) => (

                  <div
                    className="history-item"
                    key={index}
                  >

                    <div
                      className="history-dot"
                    >
                      ✓
                    </div>

                    <div>

                      <h3>

                        {entry.status?.replaceAll(
                          "_",
                          " "
                        )}

                      </h3>

                      <p>
                        {entry.message}
                      </p>

                      <small>

                        {entry.date
                          ? new Date(
                              entry.date
                            ).toLocaleString(
                              "en-IN"
                            )
                          : ""}

                      </small>

                    </div>

                  </div>

                )
              )

          )}

        </div>

      </section>


      {/* ==================================================
          INVOICE
      ================================================== */}

      {order.invoice?.generated && (

        <section
          className="invoice-ready"
        >

          <div>

            <h2>
              Bill Available
            </h2>

            <p>
              Your order invoice has
              been generated.
            </p>

            {order.invoice
              .invoiceNumber && (

              <p>

                Invoice No:{" "}

                <strong>
                  {
                    order.invoice
                      .invoiceNumber
                  }
                </strong>

              </p>

            )}

          </div>


          <button
            onClick={
              downloadInvoice
            }
          >
            Download Bill
          </button>

        </section>

      )}

    </div>

  );
}


export default OrderDetails;