import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Package,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./Cart.css";

// ======================================================
// CART STORAGE KEY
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
    const raw =
      localStorage.getItem(CART_KEY);

    if (!raw) {
      return [];
    }

    const parsed =
      JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed;
  } catch (error) {
    console.error(
      "CART READ ERROR:",
      error
    );

    return [];
  }
}

// ======================================================
// NORMALIZE CART
// ======================================================

function normalizeCart(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item) => {
      const productId =
        item.productId ||
        item.product?._id ||
        item.product ||
        item._id ||
        item.id;

      const quantity =
        Number(
          item.quantity ||
          item.qty ||
          1
        );

      const price =
        Number(
          item.price ||
          item.sellingPrice ||
          item.product?.price ||
          0
        );

      return {
        ...item,

        productId: productId
          ? String(productId)
          : "",

        quantity:
          quantity > 0
            ? quantity
            : 1,

        price:
          price >= 0
            ? price
            : 0,

        name:
          item.name ||
          item.productName ||
          item.product?.name ||
          "Agricultural Product",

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
      (item) =>
        item.productId
    );
}

// ======================================================
// CART COMPONENT
// ======================================================

function Cart() {
  const navigate =
    useNavigate();

  const [
    cart,
    setCart,
  ] = useState(() =>
    normalizeCart(
      readCart()
    )
  );

  // ====================================================
  // SAVE CART
  // ====================================================

  const saveCart = (items) => {
    const normalized =
      normalizeCart(items);

    localStorage.setItem(
      CART_KEY,
      JSON.stringify(
        normalized
      )
    );

    setCart(normalized);

    window.dispatchEvent(
      new Event("cartUpdated")
    );
  };

  // ====================================================
  // RELOAD CART
  // ====================================================

  useEffect(() => {
    const reloadCart = () => {
      const latest =
        normalizeCart(
          readCart()
        );

      console.log(
        "CART RELOADED:",
        latest
      );

      setCart(latest);
    };

    window.addEventListener(
      "cartUpdated",
      reloadCart
    );

    window.addEventListener(
      "storage",
      reloadCart
    );

    window.addEventListener(
      "focus",
      reloadCart
    );

    return () => {
      window.removeEventListener(
        "cartUpdated",
        reloadCart
      );

      window.removeEventListener(
        "storage",
        reloadCart
      );

      window.removeEventListener(
        "focus",
        reloadCart
      );
    };
  }, []);

  // ====================================================
  // UPDATE QUANTITY
  // ====================================================

  const updateQuantity = (
    productId,
    change
  ) => {
    const updated =
      cart
        .map((item) => {
          if (
            String(
              item.productId
            ) !==
            String(productId)
          ) {
            return item;
          }

          const quantity =
            Number(
              item.quantity
            ) + change;

          if (quantity <= 0) {
            return null;
          }

          return {
            ...item,
            quantity,
          };
        })
        .filter(Boolean);

    saveCart(updated);
  };

  // ====================================================
  // REMOVE
  // ====================================================

  const removeItem = (
    productId
  ) => {
    const updated =
      cart.filter(
        (item) =>
          String(
            item.productId
          ) !==
          String(productId)
      );

    saveCart(updated);
  };

  // ====================================================
  // SUBTOTAL
  // ====================================================

  const subtotal =
    useMemo(() => {
      return cart.reduce(
        (sum, item) => {
          return (
            sum +
            Number(
              item.price || 0
            ) *
              Number(
                item.quantity || 1
              )
          );
        },
        0
      );
    }, [cart]);

  // ====================================================
  // DELIVERY
  // ====================================================

  const delivery =
    subtotal >= 1000
      ? 0
      : subtotal > 0
      ? 60
      : 0;

  // ====================================================
  // TOTAL
  // ====================================================

  const total =
    subtotal + delivery;

  // ====================================================
  // CHECKOUT
  // ====================================================

  const goToCheckout = () => {
    // Read directly from storage.
    // Do NOT depend only on React state.

    const latest =
      normalizeCart(
        readCart()
      );

    console.log(
      "================================"
    );

    console.log(
      "CART BEFORE CHECKOUT:"
    );

    console.log(
      JSON.stringify(
        latest,
        null,
        2
      )
    );

    console.log(
      "CART KEY:",
      CART_KEY
    );

    console.log(
      "================================"
    );

    if (
      !latest.length
    ) {
      alert(
        "Your cart is empty. Please add a product first."
      );

      return;
    }

    // Make absolutely sure the
    // latest cart is persisted.

    localStorage.setItem(
      CART_KEY,
      JSON.stringify(
        latest
      )
    );

    // Tell Checkout that the cart
    // has been updated.

    window.dispatchEvent(
      new Event("cartUpdated")
    );

    navigate("/checkout");
  };

  // ====================================================
  // EMPTY CART
  // ====================================================

  if (!cart.length) {
    return (
      <div className="cart-layout">

        <Sidebar />

        <div className="cart-main">

          <Navbar />

          <main className="cart-content">

            <button
              type="button"
              className="back-marketplace"
              onClick={() =>
                navigate(
                  "/marketplace"
                )
              }
            >
              <ArrowLeft size={17} />
              Continue Shopping
            </button>

            <div className="empty-cart">

              <ShoppingCart
                size={60}
              />

              <h2>
                Your cart is empty
              </h2>

              <p>
                Add agricultural
                products from the
                marketplace.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    "/marketplace"
                  )
                }
              >
                Browse Marketplace
              </button>

            </div>

          </main>

        </div>

      </div>
    );
  }

  // ====================================================
  // PAGE
  // ====================================================

  return (
    <div className="cart-layout">

      <Sidebar />

      <div className="cart-main">

        <Navbar />

        <main className="cart-content">

          {/* ============================================
              BACK
          ============================================ */}

          <button
            type="button"
            className="back-marketplace"
            onClick={() =>
              navigate(
                "/marketplace"
              )
            }
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </button>

          {/* ============================================
              HEADER
          ============================================ */}

          <div className="cart-heading">

            <div>

              <span>
                YOUR SHOPPING CART
              </span>

              <h1>
                Cart
              </h1>

            </div>

            <div className="cart-count">

              <ShoppingCart
                size={18}
              />

              {cart.length} item
              {cart.length !== 1
                ? "s"
                : ""}

            </div>

          </div>

          {/* ============================================
              CART
          ============================================ */}

          <div className="cart-grid">

            {/* ==========================================
                ITEMS
            ========================================== */}

            <section className="cart-items">

              {cart.map(
                (item) => (
                  <article
                    className="cart-item"
                    key={
                      item.productId
                    }
                  >

                    <div className="cart-item-image">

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
                        <Package
                          size={35}
                        />
                      )}

                    </div>

                    <div className="cart-item-info">

                      <h3>
                        {item.name}
                      </h3>

                      <p>
                        ₹
                        {Number(
                          item.price
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </p>

                      <div className="cart-quantity">

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              -1
                            )
                          }
                        >
                          <Minus
                            size={15}
                          />
                        </button>

                        <strong>
                          {
                            item.quantity
                          }
                        </strong>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              1
                            )
                          }
                        >
                          <Plus
                            size={15}
                          />
                        </button>

                      </div>

                    </div>

                    <div className="cart-item-right">

                      <strong>
                        ₹
                        {(
                          Number(
                            item.price
                          ) *
                          Number(
                            item.quantity
                          )
                        ).toLocaleString(
                          "en-IN"
                        )}
                      </strong>

                      <button
                        type="button"
                        className="delete-cart"
                        onClick={() =>
                          removeItem(
                            item.productId
                          )
                        }
                      >
                        <Trash2
                          size={17}
                        />
                      </button>

                    </div>

                  </article>
                )
              )}

            </section>

            {/* ==========================================
                SUMMARY
            ========================================== */}

            <aside className="cart-summary">

              <h2>
                Order Summary
              </h2>

              <div className="summary-line">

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

              <div className="summary-line">

                <span>
                  Delivery
                </span>

                <strong>
                  {delivery === 0
                    ? "FREE"
                    : `₹${delivery}`}
                </strong>

              </div>

              <div className="summary-divider" />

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

              {/* IMPORTANT:
                  This now calls goToCheckout
                  and does not clear the cart.
              */}

              <button
                type="button"
                className="checkout-button"
                onClick={
                  goToCheckout
                }
              >
                Place Order

                <ArrowRight
                  size={18}
                />

              </button>

              <p className="secure-note">
                Secure checkout •
                COD & Online Payment
              </p>

            </aside>

          </div>

        </main>

      </div>

    </div>
  );
}

export default Cart;