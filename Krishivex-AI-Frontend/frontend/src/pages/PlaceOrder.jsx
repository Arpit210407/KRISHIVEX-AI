import React, {
  useMemo,
  useState,
} from "react";

import {
  ArrowLeft,
  ShoppingBag,
  MapPin,
  CreditCard,
  Truck,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

import "./PlaceOrder.css";

const CART_KEY =
  "krishivex_cart";

/* =========================================================
   IMAGE / FILE URL
   ========================================================= */

const getFileUrl = (file) => {
  if (!file) {
    return null;
  }

  if (
    file.startsWith("http://") ||
    file.startsWith("https://") ||
    file.startsWith("data:")
  ) {
    return file;
  }

  let path = String(file)
    .replace(/\\/g, "/")
    .replace(/^\.\/+/, "")
    .replace(/^\/+/, "");

  let baseURL =
    api?.defaults?.baseURL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

  baseURL =
    baseURL.replace(/\/+$/, "");

  baseURL =
    baseURL.replace(
      /\/api$/,
      ""
    );

  return `${baseURL}/${path}`;
};

/* =========================================================
   SELLER QR
   ========================================================= */

const getSellerQr = (item) => {
  const qr =
    item?.sellerQrCode ||
    item?.paymentQr ||
    item?.upiQrCode ||
    item?.qrCode ||
    item?.seller?.qrCode ||
    item?.seller?.paymentQr ||
    item?.seller?.upiQrCode;

  return getFileUrl(qr);
};

/* =========================================================
   PLACE ORDER
   ========================================================= */

function PlaceOrder() {
  const navigate =
    useNavigate();

  const [cart, setCart] =
    useState(() => {
      try {
        return (
          JSON.parse(
            localStorage.getItem(
              CART_KEY
            )
          ) || []
        );
      } catch {
        return [];
      }
    });

  const [address, setAddress] =
    useState({
      name: "",
      mobile: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    });

  /*
    IMPORTANT:

    Backend enum:
    "cod"
    "online"
  */

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("cod");

  const [
    placingOrder,
    setPlacingOrder,
  ] = useState(false);

  const [error, setError] =
    useState("");

  const [
    paymentConfirmed,
    setPaymentConfirmed,
  ] = useState(false);

  /* =======================================================
     CART
     ======================================================= */

  const saveCart = (
    newCart
  ) => {
    setCart(newCart);

    localStorage.setItem(
      CART_KEY,
      JSON.stringify(newCart)
    );
  };

  const increaseQuantity = (
    productId
  ) => {
    saveCart(
      cart.map((item) =>
        item.productId ===
        productId
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (
    productId
  ) => {
    saveCart(
      cart
        .map((item) =>
          item.productId ===
          productId
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  };

  const removeItem = (
    productId
  ) => {
    saveCart(
      cart.filter(
        (item) =>
          item.productId !==
          productId
      )
    );
  };

  /* =======================================================
     TOTAL
     ======================================================= */

  const subtotal =
    useMemo(() => {
      return cart.reduce(
        (total, item) =>
          total +
          Number(item.price) *
            item.quantity,
        0
      );
    }, [cart]);

  const deliveryCharge =
    subtotal >= 1000
      ? 0
      : 60;

  const total =
    subtotal +
    deliveryCharge;

  /* =======================================================
     SELLER QR

     For the current cart we display the QR
     belonging to the seller.

     If multiple sellers are in the cart,
     all available seller QR codes are shown.
     ======================================================= */

  const sellerPayments =
    useMemo(() => {
      const result = [];

      cart.forEach((item) => {
        const qr =
          getSellerQr(item);

        if (!qr) {
          return;
        }

        const alreadyExists =
          result.some(
            (entry) =>
              entry.qr === qr
          );

        if (!alreadyExists) {
          result.push({
            qr,
            seller:
              item.seller ||
              "Seller",
          });
        }
      });

      return result;
    }, [cart]);

  /* =======================================================
     PLACE ORDER
     ======================================================= */

  const handlePlaceOrder =
    async (event) => {
      event.preventDefault();

      setError("");

      if (!cart.length) {
        setError(
          "Your cart is empty."
        );
        return;
      }

      if (
        !address.name ||
        !address.mobile ||
        !address.address ||
        !address.city ||
        !address.state ||
        !address.pincode
      ) {
        setError(
          "Please complete all delivery address fields."
        );

        return;
      }

      /*
        If Online Payment is selected,
        require QR payment confirmation.
      */

      if (
        paymentMethod ===
          "online" &&
        sellerPayments.length >
          0 &&
        !paymentConfirmed
      ) {
        setError(
          "Please complete the online payment and confirm it before placing the order."
        );

        return;
      }

      try {
        setPlacingOrder(true);

        const orderData = {
          items: cart.map(
            (item) => ({
              product:
                item.productId,

              quantity:
                item.quantity,

              price:
                Number(
                  item.price
                ),
            })
          ),

          shippingAddress: {
            name:
              address.name,

            mobile:
              address.mobile,

            address:
              address.address,

            city:
              address.city,

            state:
              address.state,

            pincode:
              address.pincode,
          },

          /*
            IMPORTANT:

            Send exactly:
            cod
            OR
            online
          */

          paymentMethod,

          subtotal,

          deliveryCharge,

          total,
        };

        console.log(
          "ORDER DATA:",
          orderData
        );

        const response =
          await api.post(
            "/orders",
            orderData
          );

        console.log(
          "ORDER RESPONSE:",
          response.data
        );

        const order =
          response?.data?.order ||
          response?.data?.data ||
          response?.data;

        localStorage.removeItem(
          CART_KEY
        );

        navigate(
          "/order-success",
          {
            state: {
              order,
            },
          }
        );
      } catch (err) {
        console.error(
          "PLACE ORDER ERROR:",
          err
        );

        setError(
          err?.response?.data
            ?.message ||
            "Unable to place order. Please try again."
        );
      } finally {
        setPlacingOrder(false);
      }
    };

  /* =======================================================
     RETURN
     ======================================================= */

  return (
    <div className="place-order-root">

      {/* =================================================
          TOP BAR
          ================================================= */}

      <header className="place-order-navbar">

        <button
          type="button"
          onClick={() =>
            navigate(
              "/marketplace"
            )
          }
        >
          <ArrowLeft
            size={18}
          />

          Back to Marketplace
        </button>

        <strong>
          Place Your Order
        </strong>

        <span>
          Secure Checkout
        </span>

      </header>

      {/* =================================================
          CONTENT
          ================================================= */}

      <main className="place-order-content">

        <div className="place-order-heading">

          <h1>
            Complete Your Order
          </h1>

          <p>
            Review your products,
            enter delivery details
            and choose your payment
            method.
          </p>

        </div>

        {error && (
          <div className="place-order-error">
            {error}
          </div>
        )}

        {!cart.length ? (
          <div className="place-order-empty">

            <div>
              🛒
            </div>

            <h2>
              Your cart is empty
            </h2>

            <p>
              Add products from the
              marketplace first.
            </p>

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/marketplace"
                )
              }
            >
              Go to Marketplace
            </button>

          </div>
        ) : (
          <form
            className="place-order-grid"
            onSubmit={
              handlePlaceOrder
            }
          >

            {/* =================================================
                LEFT
                ================================================= */}

            <div className="place-order-left">

              {/* =================================================
                  PRODUCTS
                  ================================================= */}

              <section className="order-box">

                <div className="order-box-title">

                  <div className="order-title-icon">
                    <ShoppingBag
                      size={18}
                    />
                  </div>

                  <div>
                    <h2>
                      Order Items
                    </h2>

                    <p>
                      {cart.length}{" "}
                      products
                    </p>
                  </div>

                </div>

                <div className="order-items">

                  {cart.map(
                    (item) => (
                      <div
                        className="order-item"
                        key={
                          item.productId
                        }
                      >

                        <img
                          src={
                            item.image
                          }
                          alt={
                            item.name
                          }
                        />

                        <div className="order-product-info">

                          <h3>
                            {item.name}
                          </h3>

                          <span>
                            {
                              item.category
                            }
                          </span>

                          <strong>
                            ₹
                            {Number(
                              item.price
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </div>

                        <div className="order-item-controls">

                          <div className="order-quantity">

                            <button
                              type="button"
                              onClick={() =>
                                decreaseQuantity(
                                  item.productId
                                )
                              }
                            >
                              <Minus
                                size={14}
                              />
                            </button>

                            <span>
                              {
                                item.quantity
                              }
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                increaseQuantity(
                                  item.productId
                                )
                              }
                            >
                              <Plus
                                size={14}
                              />
                            </button>

                          </div>

                          <button
                            type="button"
                            className="order-delete"
                            onClick={() =>
                              removeItem(
                                item.productId
                              )
                            }
                          >
                            <Trash2
                              size={15}
                            />
                          </button>

                        </div>

                      </div>
                    )
                  )}

                </div>

              </section>

              {/* =================================================
                  DELIVERY ADDRESS
                  ================================================= */}

              <section className="order-box">

                <div className="order-box-title">

                  <div className="order-title-icon">
                    <MapPin
                      size={18}
                    />
                  </div>

                  <div>
                    <h2>
                      Delivery Address
                    </h2>

                    <p>
                      Enter where you
                      want your products
                      delivered.
                    </p>
                  </div>

                </div>

                <div className="order-form">

                  <div className="form-grid">

                    <div className="order-field">

                      <label>
                        Full Name *
                      </label>

                      <input
                        value={
                          address.name
                        }
                        onChange={(
                          event
                        ) =>
                          setAddress({
                            ...address,
                            name:
                              event
                                .target
                                .value,
                          })
                        }
                        placeholder="Enter full name"
                      />

                    </div>

                    <div className="order-field">

                      <label>
                        Mobile Number *
                      </label>

                      <input
                        value={
                          address.mobile
                        }
                        onChange={(
                          event
                        ) =>
                          setAddress({
                            ...address,
                            mobile:
                              event
                                .target
                                .value,
                          })
                        }
                        placeholder="Enter mobile number"
                      />

                    </div>

                  </div>

                  <div className="order-field">

                    <label>
                      Complete Address *
                    </label>

                    <textarea
                      rows="3"
                      value={
                        address.address
                      }
                      onChange={(
                        event
                      ) =>
                        setAddress({
                          ...address,
                          address:
                            event
                              .target
                              .value,
                        })
                      }
                      placeholder="House number, village, street, landmark..."
                    />

                  </div>

                  <div className="form-grid three">

                    <div className="order-field">

                      <label>
                        City *
                      </label>

                      <input
                        value={
                          address.city
                        }
                        onChange={(
                          event
                        ) =>
                          setAddress({
                            ...address,
                            city:
                              event
                                .target
                                .value,
                          })
                        }
                        placeholder="City"
                      />

                    </div>

                    <div className="order-field">

                      <label>
                        State *
                      </label>

                      <input
                        value={
                          address.state
                        }
                        onChange={(
                          event
                        ) =>
                          setAddress({
                            ...address,
                            state:
                              event
                                .target
                                .value,
                          })
                        }
                        placeholder="State"
                      />

                    </div>

                    <div className="order-field">

                      <label>
                        Pincode *
                      </label>

                      <input
                        value={
                          address.pincode
                        }
                        onChange={(
                          event
                        ) =>
                          setAddress({
                            ...address,
                            pincode:
                              event
                                .target
                                .value,
                          })
                        }
                        placeholder="Pincode"
                      />

                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  PAYMENT
                  ================================================= */}

              <section className="order-box">

                <div className="order-box-title">

                  <div className="order-title-icon">
                    <CreditCard
                      size={18}
                    />
                  </div>

                  <div>
                    <h2>
                      Payment Method
                    </h2>

                    <p>
                      Choose your
                      preferred payment
                      method.
                    </p>
                  </div>

                </div>

                <div className="payment-list">

                  {/* COD */}

                  <label
                    className={
                      paymentMethod ===
                      "cod"
                        ? "payment-card active"
                        : "payment-card"
                    }
                  >

                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={
                        paymentMethod ===
                        "cod"
                      }
                      onChange={() => {
                        setPaymentMethod(
                          "cod"
                        );

                        setPaymentConfirmed(
                          false
                        );

                        setError("");
                      }}
                    />

                    <div className="payment-icon">
                      <Truck
                        size={18}
                      />
                    </div>

                    <div className="payment-details">

                      <strong>
                        Cash on Delivery
                      </strong>

                      <span>
                        Pay when your
                        order arrives.
                      </span>

                    </div>

                    {paymentMethod ===
                      "cod" && (
                      <CheckCircle2
                        className="payment-selected"
                        size={19}
                      />
                    )}

                  </label>

                  {/* ONLINE */}

                  <label
                    className={
                      paymentMethod ===
                      "online"
                        ? "payment-card active"
                        : "payment-card"
                    }
                  >

                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={
                        paymentMethod ===
                        "online"
                      }
                      onChange={() => {
                        setPaymentMethod(
                          "online"
                        );

                        setPaymentConfirmed(
                          false
                        );

                        setError("");
                      }}
                    />

                    <div className="payment-icon">
                      <Smartphone
                        size={18}
                      />
                    </div>

                    <div className="payment-details">

                      <strong>
                        Online Payment
                      </strong>

                      <span>
                        Pay using the
                        seller's UPI QR.
                      </span>

                    </div>

                    {paymentMethod ===
                      "online" && (
                      <CheckCircle2
                        className="payment-selected"
                        size={19}
                      />
                    )}

                  </label>

                </div>

                {/* =================================================
                    ONLINE QR
                    ================================================= */}

                {paymentMethod ===
                  "online" && (
                  <div className="seller-payment-section">

                    <div className="seller-payment-header">

                      <div className="online-payment-icon">
                        <Smartphone
                          size={20}
                        />
                      </div>

                      <div>
                        <h3>
                          Pay Online
                        </h3>

                        <p>
                          Scan the QR code
                          uploaded by the
                          seller.
                        </p>
                      </div>

                    </div>

                    {sellerPayments.length >
                    0 ? (
                      <div className="seller-qr-list">

                        {sellerPayments.map(
                          (
                            payment,
                            index
                          ) => (
                            <div
                              className="seller-qr-card"
                              key={
                                payment.qr
                              }
                            >

                              <div className="seller-qr-title">

                                <span>
                                  Seller
                                </span>

                                <strong>
                                  {
                                    payment.seller
                                  }
                                </strong>

                              </div>

                              <div className="qr-image-wrapper">

                                <img
                                  src={
                                    payment.qr
                                  }
                                  alt={`Payment QR for ${payment.seller}`}
                                />

                              </div>

                              <p className="qr-instruction">
                                Open your UPI
                                app and scan
                                this QR code.
                              </p>

                            </div>
                          )
                        )}

                      </div>
                    ) : (
                      <div className="qr-not-available">

                        <CreditCard
                          size={30}
                        />

                        <h3>
                          QR code not
                          available
                        </h3>

                        <p>
                          The seller has
                          not uploaded a
                          payment QR code
                          yet.
                        </p>

                      </div>
                    )}

                    {sellerPayments.length >
                      0 && (
                      <label className="payment-confirmation">

                        <input
                          type="checkbox"
                          checked={
                            paymentConfirmed
                          }
                          onChange={(
                            event
                          ) =>
                            setPaymentConfirmed(
                              event
                                .target
                                .checked
                            )
                          }
                        />

                        <span>
                          I have completed
                          the payment using
                          the seller QR code.
                        </span>

                      </label>
                    )}

                  </div>
                )}

              </section>

            </div>

            {/* =================================================
                SUMMARY
                ================================================= */}

            <aside className="order-summary">

              <div className="summary-box">

                <h2>
                  Order Summary
                </h2>

                <div className="summary-row">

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

                <div className="summary-row">

                  <span>
                    <Truck
                      size={15}
                    />

                    Delivery
                  </span>

                  <strong>
                    {deliveryCharge ===
                    0
                      ? "FREE"
                      : `₹${deliveryCharge}`}
                  </strong>

                </div>

                <div className="summary-line" />

                <div className="summary-total">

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

                <button
                  className="place-order-button"
                  type="submit"
                  disabled={
                    placingOrder
                  }
                >
                  {placingOrder
                    ? "Placing Order..."
                    : paymentMethod ===
                      "online"
                    ? "Confirm Payment & Place Order"
                    : "Place Order"}
                </button>

                <div className="secure-checkout">

                  <ShieldCheck
                    size={15}
                  />

                  Secure and
                  protected checkout

                </div>

              </div>

            </aside>

          </form>
        )}

      </main>

    </div>
  );
}

export default PlaceOrder;