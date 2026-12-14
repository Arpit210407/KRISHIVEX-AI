import React, {
  useEffect,
  useState,
} from "react";

import {
  Package,
  Eye,
  RefreshCw,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  CreditCard,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./MyOrders.css";


/* =========================================================
   IMAGE URL BUILDER
========================================================= */

const buildImageUrl = (image) => {

  if (!image) {
    return "";
  }


  /*
    Already complete URL
  */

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


  /*
    Sometimes image can be an object
  */

  if (
    typeof image === "object"
  ) {

    image =
      image.url ||
      image.path ||
      image.src ||
      image.secure_url ||
      "";

  }


  if (!image) {
    return "";
  }


  /*
    Normalize Windows paths
  */

  let imagePath =
    String(image)
      .replace(/\\/g, "/")
      .trim();


  /*
    Remove ./ and /
    from beginning
  */

  imagePath =
    imagePath
      .replace(/^\.\/+/, "")
      .replace(/^\/+/, "");


  /*
    Get API base URL
  */

  let baseURL =
    api?.defaults?.baseURL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";


  baseURL =
    String(baseURL)
      .replace(/\/+$/, "");


  /*
    Axios usually uses:

    http://localhost:5000/api

    Static files are:

    http://localhost:5000/uploads/...
  */

  baseURL =
    baseURL.replace(
      /\/api$/,
      ""
    );


  return `${baseURL}/${imagePath}`;
};


/* =========================================================
   GET PRODUCT IMAGE
========================================================= */

const getProductImage = (item) => {

  if (!item) {
    return "";
  }


  /*
    1. IMAGE STORED IN ORDER ITEM

    This is the most important one.
  */

  if (item.image) {

    return buildImageUrl(
      item.image
    );

  }


  /*
    2. imageUrl
  */

  if (item.imageUrl) {

    return buildImageUrl(
      item.imageUrl
    );

  }


  /*
    3. productImage
  */

  if (item.productImage) {

    return buildImageUrl(
      item.productImage
    );

  }


  /*
    4. product.image
  */

  if (
    item.product?.image
  ) {

    return buildImageUrl(
      item.product.image
    );

  }


  /*
    5. product.images
  */

  if (
    Array.isArray(
      item.product?.images
    ) &&
    item.product.images.length > 0
  ) {

    const firstImage =
      item.product.images[0];


    if (
      typeof firstImage ===
      "string"
    ) {

      return buildImageUrl(
        firstImage
      );

    }


    return buildImageUrl(
      firstImage?.url ||
      firstImage?.path ||
      firstImage?.src ||
      firstImage?.secure_url ||
      ""
    );

  }


  /*
    6. images directly on item
  */

  if (
    Array.isArray(item.images) &&
    item.images.length > 0
  ) {

    const firstImage =
      item.images[0];


    if (
      typeof firstImage ===
      "string"
    ) {

      return buildImageUrl(
        firstImage
      );

    }


    return buildImageUrl(
      firstImage?.url ||
      firstImage?.path ||
      firstImage?.src ||
      firstImage?.secure_url ||
      ""
    );

  }


  return "";
};


/* =========================================================
   PRODUCT NAME
========================================================= */

const getProductName = (
  item
) => {

  return (
    item?.productName ||
    item?.product?.name ||
    item?.name ||
    "Agricultural Product"
  );

};


/* =========================================================
   QUANTITY
========================================================= */

const getQuantity = (
  item
) => {

  return Number(
    item?.quantity ||
    item?.qty ||
    1
  );

};


/* =========================================================
   PRICE
========================================================= */

const getItemPrice = (
  item
) => {

  return Number(
    item?.price ??
    item?.product?.price ??
    0
  );

};


/* =========================================================
   ORDER ITEMS
========================================================= */

const getItems = (
  order
) => {

  if (
    Array.isArray(
      order?.items
    )
  ) {

    return order.items;

  }


  if (
    Array.isArray(
      order?.products
    )
  ) {

    return order.products;

  }


  return [];
};


/* =========================================================
   ORDER ID
========================================================= */

const getOrderId = (
  order
) => {

  return (
    order?.orderId ||
    order?.orderNumber ||
    order?._id ||
    ""
  );

};


/* =========================================================
   ORDER TOTAL
========================================================= */

const getOrderTotal = (
  order
) => {

  /*
    Use backend total first.
  */

  const backendTotal =
    Number(
      order?.totalAmount ??
      order?.total ??
      0
    );


  if (
    Number.isFinite(
      backendTotal
    ) &&
    backendTotal > 0
  ) {

    return backendTotal;

  }


  /*
    Fallback calculation
  */

  return getItems(order)
    .reduce(
      (
        total,
        item
      ) => {

        return (
          total +
          (
            getItemPrice(
              item
            ) *
            getQuantity(
              item
            )
          )
        );

      },
      0
    );

};


/* =========================================================
   FORMAT DATE
========================================================= */

const formatDate = (
  date
) => {

  if (!date) {
    return "Date unavailable";
  }


  const parsed =
    new Date(date);


  if (
    Number.isNaN(
      parsed.getTime()
    )
  ) {

    return "Date unavailable";

  }


  return parsed.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );

};


/* =========================================================
   FORMAT STATUS
========================================================= */

const formatStatus = (
  status
) => {

  if (!status) {
    return "Placed";
  }


  return String(status)
    .replace(
      /_/g,
      " "
    )
    .toLowerCase()
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase()
    );

};


/* =========================================================
   STATUS CLASS
========================================================= */

const getStatusClass = (
  status
) => {

  const value =
    String(
      status || "PLACED"
    )
      .toUpperCase();


  if (
    value === "DELIVERED" ||
    value === "COMPLETED"
  ) {

    return "status-delivered";

  }


  if (
    value === "CANCELLED" ||
    value === "CANCELED" ||
    value === "REJECTED"
  ) {

    return "status-cancelled";

  }


  if (
    value === "SHIPPED" ||
    value === "DISPATCHED" ||
    value === "OUT_FOR_DELIVERY"
  ) {

    return "status-shipped";

  }


  if (
    value === "CONFIRMED" ||
    value === "ACCEPTED" ||
    value === "PROCESSING" ||
    value === "PACKED"
  ) {

    return "status-confirmed";

  }


  return "status-placed";

};


/* =========================================================
   STATUS ICON
========================================================= */

const getStatusIcon = (
  status
) => {

  const value =
    String(
      status || "PLACED"
    )
      .toUpperCase();


  if (
    value === "DELIVERED" ||
    value === "COMPLETED"
  ) {

    return (
      <CheckCircle
        size={15}
      />
    );

  }


  if (
    value === "CANCELLED" ||
    value === "CANCELED" ||
    value === "REJECTED"
  ) {

    return (
      <XCircle
        size={15}
      />
    );

  }


  if (
    value === "SHIPPED" ||
    value === "DISPATCHED" ||
    value === "OUT_FOR_DELIVERY"
  ) {

    return (
      <Truck
        size={15}
      />
    );

  }


  if (
    value === "CONFIRMED" ||
    value === "ACCEPTED" ||
    value === "PROCESSING" ||
    value === "PACKED"
  ) {

    return (
      <Package
        size={15}
      />
    );

  }


  return (
    <Clock
      size={15}
    />
  );

};


/* =========================================================
   PAYMENT METHOD
========================================================= */

const formatPaymentMethod = (
  method
) => {

  if (!method) {
    return "COD";
  }


  const value =
    String(method)
      .toUpperCase();


  if (
    value === "COD"
  ) {

    return "COD";

  }


  if (
    value === "ONLINE"
  ) {

    return "Online";

  }


  return formatStatus(
    method
  );

};


/* =========================================================
   COMPONENT
========================================================= */

function MyOrders() {

  const navigate =
    useNavigate();


  const [
    orders,
    setOrders
  ] = useState([]);


  const [
    loading,
    setLoading
  ] = useState(true);


  const [
    refreshing,
    setRefreshing
  ] = useState(false);


  const [
    error,
    setError
  ] = useState("");


  /* =======================================================
     FETCH ORDERS
  ======================================================= */

  const fetchOrders =
    async (
      showLoading = true
    ) => {

      try {

        if (
          showLoading
        ) {

          setLoading(true);

        }


        setError("");


        const response =
          await api.get(
            "/orders/my-orders"
          );


        console.log(
          "================================"
        );

        console.log(
          "MY ORDERS RESPONSE:",
          response.data
        );

        console.log(
          "================================"
        );


        if (
          !response.data?.success
        ) {

          throw new Error(
            response.data?.message ||
            "Unable to load your orders."
          );

        }


        const receivedOrders =
          Array.isArray(
            response.data.orders
          )
            ? response.data.orders
            : [];


        /*
          Debug every product image
        */

        receivedOrders.forEach(
          (
            order
          ) => {

            console.log(
              "ORDER ID:",
              getOrderId(order)
            );


            getItems(
              order
            ).forEach(
              (
                item,
                index
              ) => {

                console.log(
                  `ITEM ${index + 1}:`,
                  {
                    name:
                      getProductName(
                        item
                      ),

                    rawImage:
                      item?.image,

                    productImage:
                      item?.product
                        ?.image,

                    finalImage:
                      getProductImage(
                        item
                      ),
                  }
                );

              }
            );

          }
        );


        setOrders(
          receivedOrders
        );

      } catch (
        err
      ) {

        console.error(
          "MY ORDERS ERROR:",
          err
        );


        setError(
          err?.response
            ?.data
            ?.message ||
          err?.message ||
          "Unable to load your orders."
        );


        setOrders([]);

      } finally {

        setLoading(false);

      }

    };


  /* =======================================================
     LOAD
  ======================================================= */

  useEffect(
    () => {

      fetchOrders();

    },
    []
  );


  /* =======================================================
     REFRESH
  ======================================================= */

  const handleRefresh =
    async () => {

      try {

        setRefreshing(
          true
        );

        await fetchOrders(
          false
        );

      } finally {

        setRefreshing(
          false
        );

      }

    };


  /* =======================================================
     VIEW ORDER
  ======================================================= */

  const viewOrder =
    (
      order
    ) => {

      const id =
        getOrderId(
          order
        );


      if (!id) {

        console.error(
          "ORDER ID NOT FOUND:",
          order
        );

        return;

      }


      navigate(
        `/orders/${id}`
      );

    };


  /* =======================================================
     LOADING
  ======================================================= */

  if (
    loading
  ) {

    return (

      <div
        className="my-orders-layout"
      >

        <Sidebar />

        <div
          className="my-orders-main"
        >

          <Navbar />

          <main
            className="my-orders-content"
          >

            <div
              className="orders-loading"
            >

              <RefreshCw
                size={30}
                className="refresh-spin"
              />

              <p>
                Loading your orders...
              </p>

            </div>

          </main>

        </div>

      </div>

    );

  }


  /* =======================================================
     PAGE
  ======================================================= */

  return (

    <div
      className="my-orders-layout"
    >

      <Sidebar />


      <div
        className="my-orders-main"
      >

        <Navbar />


        <main
          className="my-orders-content"
        >

          {/* =================================================
              HEADER
          ================================================= */}

          <div
            className="my-orders-header"
          >

            <div>

              <span>
                ORDER MANAGEMENT
              </span>

              <h1>
                My Orders
              </h1>

              <p>
                Track and manage all
                your marketplace orders.
              </p>

            </div>


            <button
              className="refresh-orders"
              onClick={
                handleRefresh
              }
              disabled={
                refreshing
              }
            >

              <RefreshCw
                size={16}
                className={
                  refreshing
                    ? "refresh-spin"
                    : ""
                }
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}

            </button>

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (

            <div
              className="orders-error"
            >

              <strong>
                Unable to load orders
              </strong>

              <span>
                {error}
              </span>

              <button
                onClick={() =>
                  fetchOrders()
                }
              >
                Try Again
              </button>

            </div>

          )}


          {/* =================================================
              EMPTY
          ================================================= */}

          {!error &&
            orders.length === 0 && (

            <div
              className="empty-orders"
            >

              <div
                className="empty-orders-icon"
              >

                <ShoppingBag
                  size={48}
                />

              </div>


              <h2>
                No Orders Yet
              </h2>


              <p>
                You haven't placed any
                orders yet. Start shopping
                from the marketplace.
              </p>


              <button
                onClick={() =>
                  navigate(
                    "/marketplace"
                  )
                }
              >
                Browse Marketplace
              </button>

            </div>

          )}


          {/* =================================================
              ORDERS
          ================================================= */}

          {!error &&
            orders.length > 0 && (

            <div
              className="orders-list"
            >

              {orders.map(
                (
                  order,
                  orderIndex
                ) => {

                  const items =
                    getItems(
                      order
                    );


                  const orderId =
                    getOrderId(
                      order
                    );


                  const status =
                    order?.orderStatus ||
                    order?.status ||
                    "PLACED";


                  const total =
                    getOrderTotal(
                      order
                    );


                  const itemCount =
                    items.reduce(
                      (
                        count,
                        item
                      ) =>
                        count +
                        getQuantity(
                          item
                        ),
                      0
                    );


                  return (

                    <article
                      className="order-card"
                      key={
                        order?._id ||
                        orderId ||
                        orderIndex
                      }
                    >

                      {/* =====================================
                          HEADER
                      ===================================== */}

                      <div
                        className="order-card-header"
                      >

                        <div
                          className="order-header-left"
                        >

                          <div
                            className="order-package-icon"
                          >

                            <Package
                              size={21}
                            />

                          </div>


                          <div>

                            <h2>
                              Order{" "}

                              <strong>
                                {orderId ||
                                  "N/A"}
                              </strong>
                            </h2>


                            <p>
                              Placed on{" "}

                              {formatDate(
                                order?.createdAt
                              )}
                            </p>

                          </div>

                        </div>


                        <div
                          className={`order-status ${getStatusClass(
                            status
                          )}`}
                        >

                          {getStatusIcon(
                            status
                          )}

                          {formatStatus(
                            status
                          )}

                        </div>

                      </div>


                      {/* =====================================
                          PRODUCTS
                      ===================================== */}

                      <div
                        className="order-card-body"
                      >

                        <div
                          className="order-products"
                        >

                          {items
                            .slice(
                              0,
                              3
                            )
                            .map(
                              (
                                item,
                                itemIndex
                              ) => {

                                const image =
                                  getProductImage(
                                    item
                                  );


                                return (

                                  <div
                                    className="order-product"
                                    key={
                                      item?._id ||
                                      itemIndex
                                    }
                                  >

                                    {/* IMAGE */}

                                    <div
                                      className="order-product-image"
                                    >

                                      {image ? (

                                        <img
                                          src={
                                            image
                                          }
                                          alt={
                                            getProductName(
                                              item
                                            )
                                          }

                                          onLoad={() => {

                                            console.log(
                                              "✅ IMAGE LOADED:",
                                              image
                                            );

                                          }}

                                          onError={(
                                            event
                                          ) => {

                                            console.error(
                                              "❌ IMAGE FAILED:",
                                              image
                                            );


                                            event
                                              .currentTarget
                                              .style
                                              .display =
                                              "none";


                                            const fallback =
                                              event
                                                .currentTarget
                                                .parentElement
                                                ?.querySelector(
                                                  ".order-image-fallback"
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
                                        className="order-image-fallback"
                                        style={{
                                          display:
                                            image
                                              ? "none"
                                              : "flex",
                                        }}
                                      >

                                        <Package
                                          size={26}
                                        />

                                      </div>

                                    </div>


                                    {/* INFO */}

                                    <div
                                      className="order-product-info"
                                    >

                                      <h3>
                                        {getProductName(
                                          item
                                        )}
                                      </h3>


                                      <p>
                                        Qty:{" "}
                                        {getQuantity(
                                          item
                                        )}
                                      </p>


                                      {item?.sellerName && (

                                        <p>
                                          Seller:{" "}
                                          <strong>
                                            {
                                              item.sellerName
                                            }
                                          </strong>
                                        </p>

                                      )}

                                    </div>

                                  </div>

                                );

                              }
                            )}


                          {items.length >
                            3 && (

                            <div
                              className="more-items"
                            >

                              +
                              {items.length -
                                3}{" "}
                              more products

                            </div>

                          )}

                        </div>


                        {/* =================================
                            TOTAL
                        ================================= */}

                        <div
                          className="order-total"
                        >

                          <span>
                            Total Amount
                          </span>


                          <strong>
                            ₹
                            {total.toLocaleString(
                              "en-IN",
                              {
                                minimumFractionDigits:
                                  2,
                                maximumFractionDigits:
                                  2,
                              }
                            )}
                          </strong>


                          <small>
                            {itemCount}{" "}
                            {itemCount ===
                            1
                              ? "item"
                              : "items"}
                          </small>

                        </div>

                      </div>


                      {/* =====================================
                          FOOTER
                      ===================================== */}

                      <div
                        className="order-card-footer"
                      >

                        <div
                          className="payment-info"
                        >

                          <CreditCard
                            size={15}
                          />

                          <span>
                            Payment
                          </span>


                          <strong>
                            {formatStatus(
                              order?.paymentStatus ||
                              "PENDING"
                            )}
                          </strong>


                          <small>
                            via{" "}
                            {formatPaymentMethod(
                              order?.paymentMethod
                            )}
                          </small>

                        </div>


                        <button
                          className="view-order-button"
                          onClick={() =>
                            viewOrder(
                              order
                            )
                          }
                        >

                          <Eye
                            size={16}
                          />

                          View Order

                        </button>

                      </div>

                    </article>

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


export default MyOrders;