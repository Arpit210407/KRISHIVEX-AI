import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MapPin,
  CreditCard,
  Banknote,
  QrCode,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./Checkout.css";

// ======================================================
// CART KEY
// ======================================================

const CART_KEY = "krishivex_cart";

// ======================================================
// IMAGE URL
// ======================================================

function getImageUrl(image) {
  if (!image) {
    return "";
  }

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:image/")
  ) {
    return image;
  }

  const base = (
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api"
  )
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  return `${base}/${String(image)
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")}`;
}

// ======================================================
// READ CART
// ======================================================

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);

    console.log("CHECKOUT RAW CART:", raw);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item) =>
        item &&
        (
          item.productId ||
          item._id ||
          item.product
        )
    );
  } catch (error) {
    console.error(
      "CHECKOUT CART ERROR:",
      error
    );

    return [];
  }
}

// ======================================================
// NORMALIZE CART
// ======================================================

function normalizeCart(items) {
  return items
    .map((item) => {
      const productId =
        item.productId ||
        item.product?._id ||
        item.product ||
        item._id;

      const price = Number(
        item.price ??
        item.sellingPrice ??
        item.product?.price ??
        0
      );

      const quantity = Math.max(
        1,
        Number(
          item.quantity ??
          item.qty ??
          1
        )
      );

      return {
        ...item,

        productId: productId
          ? String(productId)
          : "",

        name:
          item.name ||
          item.productName ||
          item.product?.name ||
          "Agricultural Product",

        price: Number.isFinite(price)
          ? price
          : 0,

        quantity: Number.isFinite(quantity)
          ? quantity
          : 1,

        image:
          item.image ||
          item.product?.image ||
          item.product?.images?.[0] ||
          "",

        seller:
          item.seller ||
          item.sellerId ||
          item.product?.seller ||
          "",
      };
    })
    .filter(
      (item) => item.productId
    );
}

// ======================================================
// CHECKOUT
// ======================================================

function Checkout() {
  const navigate = useNavigate();

  // ====================================================
  // CART
  // ====================================================

  const [
    cartLoaded,
    setCartLoaded,
  ] = useState(false);

  const [
    cart,
    setCart,
  ] = useState([]);

  // ====================================================
  // PAYMENT
  // ====================================================

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("cod");

  const [
    paymentReference,
    setPaymentReference,
  ] = useState("");

  const [
    paymentConfirmed,
    setPaymentConfirmed,
  ] = useState(false);

  // ====================================================
  // ORDER
  // ====================================================

  const [
    order,
    setOrder,
  ] = useState(null);

  // ====================================================
  // UI
  // ====================================================

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState(false);

  // ====================================================
  // ADDRESS
  // ====================================================

  const [
    form,
    setForm,
  ] = useState({
    fullName: "",
    mobile: "",
    email: "",
    address: "",
    village: "",
    town: "",
    district: "",
    state: "",
    pincode: "",
  });

  // ====================================================
  // LOAD CART
  // ====================================================

  useEffect(() => {
    const loadCart = () => {
      const savedCart =
        normalizeCart(
          readCart()
        );

      console.log(
        "CHECKOUT CART:",
        savedCart
      );

      setCart(savedCart);
      setCartLoaded(true);
    };

    loadCart();

    const handleCartUpdate = () => {
      loadCart();
    };

    window.addEventListener(
      "cartUpdated",
      handleCartUpdate
    );

    window.addEventListener(
      "storage",
      handleCartUpdate
    );

    return () => {
      window.removeEventListener(
        "cartUpdated",
        handleCartUpdate
      );

      window.removeEventListener(
        "storage",
        handleCartUpdate
      );
    };
  }, []);

  // ====================================================
  // SUBTOTAL
  // ====================================================

  const subtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) => {
        const price =
          Number(item.price) || 0;

        const quantity =
          Number(item.quantity) || 1;

        return (
          sum +
          price * quantity
        );
      },
      0
    );
  }, [cart]);

  // ====================================================
  // DELIVERY
  // ====================================================

  const delivery = useMemo(() => {
    if (subtotal <= 0) {
      return 0;
    }

    if (subtotal >= 1000) {
      return 0;
    }

    return 60;
  }, [subtotal]);

  // ====================================================
  // DISCOUNT
  // ====================================================

  const discount = 0;

  // ====================================================
  // CUSTOMER TOTAL
  // ====================================================
  //
  // IMPORTANT:
  //
  // There is NO platform fee here.
  //
  // Customer pays:
  //
  // subtotal
  // + delivery
  // - discount
  //
  // Example:
  // ₹500 + ₹60 = ₹560
  //
  // The seller/platform fee is handled
  // separately by the backend.
  // ====================================================

  const total = useMemo(() => {
    return Math.max(
      0,
      Number(
        (
          subtotal +
          delivery -
          discount
        ).toFixed(2)
      )
    );
  }, [
    subtotal,
    delivery,
    discount,
  ]);

  // ====================================================
  // FORM UPDATE
  // ====================================================

  const updateField = (
    field,
    value
  ) => {
    setForm(
      (previous) => ({
        ...previous,
        [field]: value,
      })
    );

    setError("");
  };

  // ====================================================
  // CREATE ORDER
  // ====================================================

  const submitOrder = async (
    event
  ) => {
    event.preventDefault();

    setError("");

    // -----------------------------------------------
    // READ CART AGAIN
    // -----------------------------------------------

    const latestCart =
      normalizeCart(
        readCart()
      );

    console.log(
      "FINAL CART BEFORE ORDER:",
      latestCart
    );

    if (
      latestCart.length === 0
    ) {
      setError(
        "Your cart is empty. Please add a product before placing the order."
      );

      return;
    }

    // -----------------------------------------------
    // VALIDATE ADDRESS
    // -----------------------------------------------

    const requiredFields = [
      "fullName",
      "mobile",
      "address",
      "town",
      "state",
      "pincode",
    ];

    for (
      const field of requiredFields
    ) {
      if (
        !String(
          form[field] || ""
        ).trim()
      ) {
        setError(
          "Please complete all required delivery address fields."
        );

        return;
      }
    }

    // -----------------------------------------------
    // ITEMS
    // -----------------------------------------------

    const items =
      latestCart.map(
        (item) => ({
          productId:
            item.productId,

          quantity:
            Number(
              item.quantity
            ),
        })
      );

    console.log(
      "ORDER ITEMS:",
      items
    );

    // -----------------------------------------------
    // PAYLOAD
    // -----------------------------------------------
    //
    // Do NOT send platformFee from frontend.
    //
    // Backend should calculate:
    // subtotal
    // delivery
    // platform fee
    // seller payout
    // total
    //
    // Customer-facing total must NOT contain
    // the ₹50 platform deduction.
    // -----------------------------------------------

    const payload = {
      items,

      shippingAddress: {
        fullName:
          form.fullName.trim(),

        mobile:
          form.mobile.trim(),

        email:
          form.email.trim(),

        address:
          form.address.trim(),

        village:
          form.village.trim(),

        town:
          form.town.trim(),

        district:
          form.district.trim(),

        state:
          form.state.trim(),

        pincode:
          form.pincode.trim(),
      },

      paymentMethod:
        paymentMethod,
    };

    console.log(
      "================================="
    );

    console.log(
      "CREATE ORDER PAYLOAD"
    );

    console.log(
      JSON.stringify(
        payload,
        null,
        2
      )
    );

    console.log(
      "FRONTEND CUSTOMER TOTAL:",
      total
    );

    console.log(
      "================================="
    );

    try {
      setSubmitting(true);

      const response =
        await api.post(
          "/orders",
          payload
        );

      console.log(
        "CREATE ORDER RESPONSE:",
        response.data
      );

      const data =
        response.data;

      if (
        !data?.success
      ) {
        throw new Error(
          data?.message ||
            "Unable to create order."
        );
      }

      // -----------------------------------------------
      // SAVE CREATED ORDER
      // -----------------------------------------------

      const createdOrder =
        data.order;

      setOrder(
        createdOrder
      );

      // -----------------------------------------------
      // IMPORTANT:
      //
      // Verify backend total.
      // -----------------------------------------------

      console.log(
        "BACKEND TOTAL:",
        createdOrder?.totalAmount
      );

      console.log(
        "FRONTEND EXPECTED TOTAL:",
        total
      );

      // -----------------------------------------------
      // CLEAR CART AFTER SUCCESS
      // -----------------------------------------------

      localStorage.removeItem(
        CART_KEY
      );

      window.dispatchEvent(
        new Event(
          "cartUpdated"
        )
      );

      // -----------------------------------------------
      // COD
      // -----------------------------------------------

      if (
        paymentMethod ===
        "cod"
      ) {
        setSuccess(true);
        return;
      }

      // -----------------------------------------------
      // ONLINE PAYMENT
      // -----------------------------------------------

      setPaymentConfirmed(
        false
      );

      setPaymentReference("");
    } catch (err) {
      console.error(
        "CREATE ORDER ERROR:",
        err
      );

      setError(
        err?.response?.data
          ?.message ||
          err?.message ||
          "Failed to place order."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ====================================================
  // CONFIRM ONLINE PAYMENT
  // ====================================================

  const confirmPayment =
    async () => {
      if (
        !order?.orderId
      ) {
        setError(
          "Order has not been created yet."
        );

        return;
      }

      if (
        !paymentReference.trim()
      ) {
        setError(
          "Please enter your UPI / transaction reference."
        );

        return;
      }

      try {
        setSubmitting(true);
        setError("");

        const response =
          await api.post(
            `/orders/${order.orderId}/payment/confirm`,
            {
              paymentReference:
                paymentReference.trim(),

              paymentProof:
                "",

              razorpayPaymentId:
                "",
            }
          );

        if (
          !response?.data
            ?.success
        ) {
          throw new Error(
            response?.data
              ?.message ||
              "Payment confirmation failed."
          );
        }

        setOrder(
          response.data.order
        );

        setPaymentConfirmed(
          true
        );

        setSuccess(true);
      } catch (err) {
        console.error(
          "PAYMENT CONFIRM ERROR:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            err?.message ||
            "Payment confirmation failed."
        );
      } finally {
        setSubmitting(false);
      }
    };

  // ====================================================
  // LOADING
  // ====================================================

  if (!cartLoaded) {
    return (
      <div className="checkout-layout">
        <Sidebar />

        <div className="checkout-main">
          <Navbar />

          <main className="checkout-content">
            <div className="order-success">
              <Loader2
                size={40}
                className="spin"
              />

              <h2>
                Loading your cart...
              </h2>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ====================================================
  // EMPTY CART
  // ====================================================

  if (
    cartLoaded &&
    cart.length === 0 &&
    !order
  ) {
    return (
      <div className="checkout-layout">
        <Sidebar />

        <div className="checkout-main">
          <Navbar />

          <main className="checkout-content">
            <div className="order-success">

              <div className="success-icon">
                🛒
              </div>

              <h1>
                Your Cart Is Empty
              </h1>

              <p>
                Add products from the
                marketplace before
                proceeding to checkout.
              </p>

              <button
                onClick={() =>
                  navigate(
                    "/marketplace"
                  )
                }
              >
                Go To Marketplace
              </button>

            </div>
          </main>
        </div>
      </div>
    );
  }

  // ====================================================
  // SUCCESS
  // ====================================================

  if (
    success &&
    order
  ) {
    return (
      <div className="checkout-layout">
        <Sidebar />

        <div className="checkout-main">
          <Navbar />

          <main className="checkout-content">

            <div className="order-success">

              <div className="success-icon">
                <CheckCircle2
                  size={48}
                />
              </div>

              <h1>
                Order Placed Successfully
              </h1>

              <p>
                Your order has been
                received successfully.
              </p>

              {order.orderNumber && (
                <div className="success-order-id">
                  Order Number:
                  <strong>
                    {order.orderNumber}
                  </strong>
                </div>
              )}

              {order.orderId && (
                <div className="success-order-id">
                  Order ID:
                  <strong>
                    {order.orderId}
                  </strong>
                </div>
              )}

              <div className="success-actions">

                <button
                  onClick={() =>
                    navigate(
                      "/my-orders"
                    )
                  }
                >
                  View My Orders
                </button>

                <button
                  className="secondary-success"
                  onClick={() =>
                    navigate(
                      "/marketplace"
                    )
                  }
                >
                  Continue Shopping
                </button>

              </div>

            </div>

          </main>
        </div>
      </div>
    );
  }

  // ====================================================
  // NORMAL CHECKOUT
  // ====================================================

  return (
    <div className="checkout-layout">

      <Sidebar />

      <div className="checkout-main">

        <Navbar />

        <main className="checkout-content">

          {/* BACK */}

          <button
            type="button"
            className="checkout-back"
            onClick={() =>
              navigate("/cart")
            }
          >
            <ArrowLeft
              size={17}
            />

            Back to Cart
          </button>

          {/* TITLE */}

          <div className="checkout-title">

            <div>
              <span>
                SECURE CHECKOUT
              </span>

              <h1>
                Place Your Order
              </h1>
            </div>

            <div className="checkout-secure">
              <ShieldCheck
                size={18}
              />

              Secure Checkout
            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div className="checkout-error">
              ⚠️ {error}
            </div>
          )}

          <form
            className="checkout-grid"
            onSubmit={
              submitOrder
            }
          >

            {/* =================================================
                LEFT
            ================================================= */}

            <div className="checkout-left">

              {/* ADDRESS */}

              <section className="checkout-card">

                <div className="checkout-card-heading">

                  <div className="checkout-icon">
                    <MapPin
                      size={19}
                    />
                  </div>

                  <div>
                    <h2>
                      Delivery Address
                    </h2>

                    <p>
                      Where should we
                      deliver your order?
                    </p>
                  </div>

                </div>

                <div className="form-grid">

                  <label>
                    Full Name *

                    <input
                      value={
                        form.fullName
                      }
                      onChange={(e) =>
                        updateField(
                          "fullName",
                          e.target.value
                        )
                      }
                      placeholder="Enter full name"
                    />
                  </label>

                  <label>
                    Mobile *

                    <input
                      value={
                        form.mobile
                      }
                      onChange={(e) =>
                        updateField(
                          "mobile",
                          e.target.value
                        )
                      }
                      placeholder="10 digit mobile number"
                    />
                  </label>

                  <label>
                    Email

                    <input
                      type="email"
                      value={
                        form.email
                      }
                      onChange={(e) =>
                        updateField(
                          "email",
                          e.target.value
                        )
                      }
                      placeholder="Email address"
                    />
                  </label>

                  <label>
                    Village

                    <input
                      value={
                        form.village
                      }
                      onChange={(e) =>
                        updateField(
                          "village",
                          e.target.value
                        )
                      }
                      placeholder="Village"
                    />
                  </label>

                  <label className="full-field">
                    Complete Address *

                    <textarea
                      value={
                        form.address
                      }
                      onChange={(e) =>
                        updateField(
                          "address",
                          e.target.value
                        )
                      }
                      placeholder="House number, street, landmark..."
                      rows="3"
                    />
                  </label>

                  <label>
                    Town / City *

                    <input
                      value={
                        form.town
                      }
                      onChange={(e) =>
                        updateField(
                          "town",
                          e.target.value
                        )
                      }
                      placeholder="City"
                    />
                  </label>

                  <label>
                    District

                    <input
                      value={
                        form.district
                      }
                      onChange={(e) =>
                        updateField(
                          "district",
                          e.target.value
                        )
                      }
                      placeholder="District"
                    />
                  </label>

                  <label>
                    State *

                    <input
                      value={
                        form.state
                      }
                      onChange={(e) =>
                        updateField(
                          "state",
                          e.target.value
                        )
                      }
                      placeholder="State"
                    />
                  </label>

                  <label>
                    Pincode *

                    <input
                      value={
                        form.pincode
                      }
                      onChange={(e) =>
                        updateField(
                          "pincode",
                          e.target.value
                        )
                      }
                      placeholder="6 digit pincode"
                    />
                  </label>

                </div>

              </section>

              {/* PAYMENT */}

              <section className="checkout-card">

                <div className="checkout-card-heading">

                  <div className="checkout-icon">
                    <CreditCard
                      size={19}
                    />
                  </div>

                  <div>
                    <h2>
                      Payment Method
                    </h2>

                    <p>
                      Choose how you want
                      to pay.
                    </p>
                  </div>

                </div>

                <div className="payment-options">

                  {/* COD */}

                  <button
                    type="button"
                    className={`payment-option ${
                      paymentMethod ===
                      "cod"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setPaymentMethod(
                        "cod"
                      );

                      setPaymentConfirmed(
                        false
                      );

                      setError("");
                    }}
                  >

                    <div className="payment-option-icon">
                      <Banknote
                        size={22}
                      />
                    </div>

                    <div>
                      <strong>
                        Cash on Delivery
                      </strong>

                      <span>
                        Pay when your order
                        arrives.
                      </span>
                    </div>

                    <div className="payment-radio">
                      {paymentMethod ===
                        "cod" &&
                        "✓"}
                    </div>

                  </button>

                  {/* ONLINE */}

                  <button
                    type="button"
                    className={`payment-option ${
                      paymentMethod ===
                      "online"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setPaymentMethod(
                        "online"
                      );

                      setPaymentConfirmed(
                        false
                      );

                      setError("");
                    }}
                  >

                    <div className="payment-option-icon">
                      <QrCode
                        size={22}
                      />
                    </div>

                    <div>
                      <strong>
                        Online Payment
                      </strong>

                      <span>
                        Pay using UPI / QR.
                      </span>
                    </div>

                    <div className="payment-radio">
                      {paymentMethod ===
                        "online" &&
                        "✓"}
                    </div>

                  </button>

                </div>

                {/* =================================================
                    ONLINE PAYMENT
                ================================================= */}

                {paymentMethod ===
                  "online" && (
                  <div className="online-payment-box">

                    {!order ? (
                      <div className="qr-missing">

                        <QrCode
                          size={45}
                        />

                        <strong>
                          First click
                          "Create Order"
                        </strong>

                        <small>
                          Your order must be
                          created before the
                          payment QR can be
                          generated.
                        </small>

                      </div>
                    ) : (
                      <>

                        <div className="qr-heading">

                          <QrCode
                            size={20}
                          />

                          <div>
                            <h3>
                              Admin Payment QR
                            </h3>

                            <p>
                              Scan and pay the
                              exact order amount.
                            </p>
                          </div>

                        </div>

                        <div className="qr-wrapper">

                          {order.paymentQrImage ? (
                            <img
                              src={getImageUrl(
                                order.paymentQrImage
                              )}
                              alt="Admin Payment QR"
                            />
                          ) : order.qrCodeUrl ? (
                            <img
                              src={
                                order.qrCodeUrl
                              }
                              alt="Admin Payment QR"
                            />
                          ) : order.paymentQr ? (
                            <img
                              src={
                                order.paymentQr
                              }
                              alt="Admin Payment QR"
                            />
                          ) : (
                            <div className="qr-missing">

                              <QrCode
                                size={50}
                              />

                              <strong>
                                Payment QR
                                not available
                              </strong>

                              <small>
                                The backend did
                                not return an
                                admin payment QR.
                              </small>

                            </div>
                          )}

                        </div>

                        {/* PAYMENT AMOUNT */}

                        <div className="payment-amount">

                          <span>
                            Pay exactly:
                          </span>

                          <strong>
                            ₹
                            {Number(
                              order?.totalAmount ??
                              total
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </div>

                        <label className="payment-reference">

                          UPI / Transaction
                          Reference *

                          <input
                            value={
                              paymentReference
                            }
                            onChange={(e) =>
                              setPaymentReference(
                                e.target.value
                              )
                            }
                            placeholder="Enter UPI transaction ID"
                          />

                        </label>

                        {!paymentConfirmed ? (
                          <button
                            type="button"
                            className="confirm-payment-button"
                            disabled={
                              submitting
                            }
                            onClick={
                              confirmPayment
                            }
                          >

                            {submitting ? (
                              <>
                                <Loader2
                                  size={17}
                                  className="spin"
                                />

                                Confirming...
                              </>
                            ) : (
                              <>
                                <CheckCircle2
                                  size={17}
                                />

                                I Have Completed
                                Payment
                              </>
                            )}

                          </button>
                        ) : (
                          <div className="payment-confirmed">

                            <CheckCircle2
                              size={18}
                            />

                            Payment confirmed

                          </div>
                        )}

                      </>
                    )}

                  </div>
                )}

              </section>

            </div>

            {/* =================================================
                RIGHT SUMMARY
            ================================================= */}

            <aside className="checkout-summary">

              <h2>
                Order Summary
              </h2>

              {/* ITEMS */}

              <div className="checkout-items">

                {cart.map(
                  (item) => (
                    <div
                      className="checkout-item"
                      key={
                        item.productId
                      }
                    >

                      <div className="checkout-item-image">

                        {item.image ? (
                          <img
                            src={getImageUrl(
                              item.image
                            )}
                            alt={
                              item.name
                            }
                          />
                        ) : (
                          <PackageIcon />
                        )}

                        <span>
                          {
                            item.quantity
                          }
                        </span>

                      </div>

                      <div>

                        <strong>
                          {item.name}
                        </strong>

                        <small>
                          ₹
                          {Number(
                            item.price
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </small>

                      </div>

                    </div>
                  )
                )}

              </div>

              {/* SUBTOTAL */}

              <div className="checkout-summary-line">

                <span>
                  Subtotal
                </span>

                <strong>
                  ₹
                  {subtotal.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>

              {/* DELIVERY */}

              <div className="checkout-summary-line">

                <span>
                  Delivery
                </span>

                <strong>
                  {delivery === 0
                    ? "FREE"
                    : `₹${delivery.toLocaleString(
                        "en-IN"
                      )}`}
                </strong>

              </div>

              {/* DISCOUNT */}

              {discount > 0 && (
                <div className="checkout-summary-line">

                  <span>
                    Discount
                  </span>

                  <strong className="discount-value">
                    -₹
                    {discount.toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                </div>
              )}

              <div className="checkout-summary-divider" />

              {/* TOTAL */}

              <div className="checkout-total">

                <span>
                  Total
                </span>

                <strong>
                  ₹
                  {total.toLocaleString(
                    "en-IN"
                  )}
                </strong>

              </div>

              {/* CREATE ORDER */}

              {!order && (
                <button
                  className="place-order-final"
                  type="submit"
                  disabled={
                    submitting
                  }
                >

                  {submitting ? (
                    <>
                      <Loader2
                        size={18}
                        className="spin"
                      />

                      Creating Order...
                    </>
                  ) : paymentMethod ===
                    "online" ? (
                    <>
                      Create Order & Continue

                      <CheckCircle2
                        size={18}
                      />
                    </>
                  ) : (
                    <>
                      Place Order

                      <CheckCircle2
                        size={18}
                      />
                    </>
                  )}

                </button>
              )}

              {/* ONLINE WARNING */}

              {order &&
                paymentMethod ===
                  "online" &&
                !paymentConfirmed && (
                  <p className="payment-warning">
                    Scan the QR, complete
                    payment, enter your
                    transaction ID, and confirm
                    payment.
                  </p>
                )}

            </aside>

          </form>

        </main>

      </div>

    </div>
  );
}

// ======================================================
// PACKAGE ICON
// ======================================================

function PackageIcon() {
  return (
    <span
      style={{
        fontSize: "24px",
      }}
    >
      📦
    </span>
  );
}

export default Checkout;