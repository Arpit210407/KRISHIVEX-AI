import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Star,
  Package,
  RefreshCw,
  ArrowRight,
  ShoppingBag,
  ClipboardList,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../services/api";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import "./Marketplace.css";


/* =========================================================
   CART STORAGE
========================================================= */

const CART_KEY = "krishivex_cart";


/* =========================================================
   IMAGE URL
========================================================= */

const getImageUrl = (image) => {
  if (!image) {
    return "";
  }

  const value = String(image).trim();

  if (!value) {
    return "";
  }

  /* Full URL */

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/")
  ) {
    return value;
  }

  let path = value.replace(/\\/g, "/");

  path = path.replace(/^\.\/+/, "");
  path = path.replace(/^\/+/, "");


  let baseUrl =
    api?.defaults?.baseURL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";


  baseUrl = baseUrl.replace(/\/+$/, "");

  /*
    Product images normally exist outside /api.
  */

  baseUrl = baseUrl.replace(/\/api$/, "");


  return `${baseUrl}/${path}`;
};


/* =========================================================
   REAL SELLER PRODUCT IMAGE
========================================================= */

const getProductImage = (product) => {

  /* Main image */

  if (product?.image) {
    return getImageUrl(product.image);
  }


  /* Images array */

  if (
    Array.isArray(product?.images) &&
    product.images.length > 0
  ) {

    const first =
      product.images[0];


    if (typeof first === "string") {
      return getImageUrl(first);
    }


    if (
      first &&
      typeof first === "object"
    ) {

      return getImageUrl(
        first.url ||
        first.path ||
        first.secure_url ||
        first.src
      );

    }

  }


  /* Other possible image fields */

  if (product?.productImage) {
    return getImageUrl(
      product.productImage
    );
  }


  if (product?.imageUrl) {
    return getImageUrl(
      product.imageUrl
    );
  }


  return "";
};


/* =========================================================
   MARKETPLACE
========================================================= */

function Marketplace() {

  const navigate =
    useNavigate();


  /* =======================================================
     PRODUCTS
  ======================================================= */

  const [products, setProducts] =
    useState([]);


  /* =======================================================
     CART

     IMPORTANT:
     Cart is saved in localStorage.
  ======================================================= */

  const [cart, setCart] =
    useState(() => {

      try {

        const saved =
          localStorage.getItem(
            CART_KEY
          );


        if (!saved) {
          return [];
        }


        const parsed =
          JSON.parse(saved);


        return Array.isArray(parsed)
          ? parsed
          : [];


      } catch (error) {

        console.error(
          "CART LOAD ERROR:",
          error
        );

        return [];

      }

    });


  /* =======================================================
     FILTERS
  ======================================================= */

  const [search, setSearch] =
    useState("");


  const [category, setCategory] =
    useState("All");


  const [sortBy, setSortBy] =
    useState("latest");


  /* =======================================================
     STATUS
  ======================================================= */

  const [loading, setLoading] =
    useState(true);


  const [error, setError] =
    useState("");


  /* =======================================================
     SAVE CART
  ======================================================= */

  useEffect(() => {

    try {

      localStorage.setItem(
        CART_KEY,
        JSON.stringify(cart)
      );

    } catch (error) {

      console.error(
        "CART SAVE ERROR:",
        error
      );

    }

  }, [cart]);


  /* =======================================================
     LOAD PRODUCTS
  ======================================================= */

  const fetchProducts =
    async () => {

      try {

        setLoading(true);

        setError("");


        const response =
          await api.get(
            "/products"
          );


        console.log(
          "MARKETPLACE PRODUCTS:",
          response.data
        );


        const data =
          response?.data?.products ||
          response?.data?.data ||
          response?.data ||
          [];


        if (
          !Array.isArray(data)
        ) {

          setProducts([]);

          setError(
            "Invalid product data received from server."
          );

          return;

        }


        setProducts(data);


      } catch (err) {

        console.error(
          "MARKETPLACE ERROR:",
          err
        );


        setProducts([]);


        setError(
          err?.response?.data?.message ||
          "Unable to load products."
        );


      } finally {

        setLoading(false);

      }

    };


  useEffect(() => {

    fetchProducts();

  }, []);


  /* =======================================================
     PRODUCT HELPERS
  ======================================================= */

  const getId =
    (product) => {

      return (
        product?._id ||
        product?.id ||
        ""
      );

    };


  const getName =
    (product) => {

      return (
        product?.name ||
        product?.title ||
        "Agricultural Product"
      );

    };


  const getPrice =
    (product) => {

      return Number(
        product?.price ??
        product?.sellingPrice ??
        product?.salePrice ??
        0
      );

    };


  const getStock =
    (product) => {

      return Number(
        product?.stock ??
        product?.quantity ??
        0
      );

    };


  const getCategory =
    (product) => {

      return (
        product?.category ||
        product?.type ||
        "Other"
      );

    };


  const getUnit =
    (product) => {

      return (
        product?.unit ||
        product?.unitType ||
        "kg"
      );

    };


  const getRating =
    (product) => {

      const rating =
        Number(
          product?.rating ??
          product?.averageRating ??
          4.5
        );


      return rating > 0
        ? rating.toFixed(1)
        : "4.5";

    };


  /* =======================================================
     CATEGORIES
  ======================================================= */

  const categories =
    useMemo(() => {

      const values =
        products
          .map(getCategory)
          .filter(Boolean);


      return [
        "All",
        ...new Set(values),
      ];

    }, [products]);


  /* =======================================================
     FILTER + SORT
  ======================================================= */

  const filteredProducts =
    useMemo(() => {

      let result =
        [...products];


      /* SEARCH */

      if (search.trim()) {

        const query =
          search
            .toLowerCase()
            .trim();


        result =
          result.filter(
            (product) => {

              const name =
                getName(product)
                  .toLowerCase();


              const cat =
                getCategory(product)
                  .toLowerCase();


              const description =
                String(
                  product?.description ||
                  ""
                ).toLowerCase();


              return (
                name.includes(query) ||
                cat.includes(query) ||
                description.includes(query)
              );

            }
          );

      }


      /* CATEGORY */

      if (
        category !== "All"
      ) {

        result =
          result.filter(
            (product) =>
              getCategory(
                product
              ) === category
          );

      }


      /* LOW PRICE */

      if (
        sortBy === "price-low"
      ) {

        result.sort(
          (a, b) =>
            getPrice(a) -
            getPrice(b)
        );

      }


      /* HIGH PRICE */

      if (
        sortBy === "price-high"
      ) {

        result.sort(
          (a, b) =>
            getPrice(b) -
            getPrice(a)
        );

      }


      /* LATEST */

      if (
        sortBy === "latest"
      ) {

        result.sort(
          (a, b) => {

            const dateA =
              new Date(
                a?.createdAt || 0
              ).getTime();


            const dateB =
              new Date(
                b?.createdAt || 0
              ).getTime();


            return dateB - dateA;

          }
        );

      }


      return result;

    }, [
      products,
      search,
      category,
      sortBy,
    ]);


  /* =======================================================
     CART COUNT
  ======================================================= */

  const cartCount =
    cart.reduce(
      (total, item) =>
        total +
        Number(
          item?.quantity || 0
        ),
      0
    );


  /* =======================================================
     CART TOTAL
  ======================================================= */

  const cartTotal =
    cart.reduce(
      (total, item) =>
        total +
        Number(
          item?.price || 0
        ) *
        Number(
          item?.quantity || 0
        ),
      0
    );


  /* =======================================================
     ADD TO CART
  ======================================================= */

  const addToCart =
    (product) => {

      const productId =
        getId(product);


      if (!productId) {

        console.error(
          "PRODUCT ID MISSING:",
          product
        );


        alert(
          "This product does not have a valid ID."
        );

        return;

      }


      const stock =
        getStock(product);


      if (stock <= 0) {

        alert(
          "This product is currently out of stock."
        );

        return;

      }


      setCart(
        (previousCart) => {

          const existing =
            previousCart.find(
              (item) =>
                String(
                  item.productId
                ) ===
                String(productId)
            );


          /* Existing product */

          if (existing) {

            const newQuantity =
              Number(
                existing.quantity || 0
              ) + 1;


            if (
              stock > 0 &&
              newQuantity > stock
            ) {

              return previousCart;

            }


            return previousCart.map(
              (item) =>

                String(
                  item.productId
                ) ===
                String(productId)

                  ? {
                      ...item,

                      quantity:
                        newQuantity,

                      image:
                        getProductImage(
                          product
                        ),

                      name:
                        getName(
                          product
                        ),

                      price:
                        getPrice(
                          product
                        ),
                    }

                  : item
            );

          }


          /* New product */

          return [
            ...previousCart,

            {
              productId,

              name:
                getName(product),

              price:
                getPrice(product),

              image:
                getProductImage(
                  product
                ),

              seller:
                product?.seller ||
                product?.sellerId ||
                product?.vendor ||
                null,

              quantity: 1,
            },

          ];

        }
      );

    };


  /* =======================================================
     UPDATE CART QUANTITY
  ======================================================= */

  const updateQuantity =
    (
      productId,
      change
    ) => {

      setCart(
        (previousCart) => {

          return previousCart

            .map(
              (item) => {

                if (
                  String(
                    item.productId
                  ) !==
                  String(productId)
                ) {

                  return item;

                }


                const newQuantity =
                  Number(
                    item.quantity || 0
                  ) + change;


                if (
                  newQuantity <= 0
                ) {

                  return null;

                }


                return {
                  ...item,

                  quantity:
                    newQuantity,
                };

              }
            )

            .filter(Boolean);

        }
      );

    };


  /* =======================================================
     OPEN CART
  ======================================================= */

  const openCart =
    () => {

      navigate("/cart");

    };


  /* =======================================================
     VIEW ORDERS
     
     Farmer's order history.
  ======================================================= */

  const openOrders =
    () => {

      navigate(
        "/my-orders"
      );

    };


  /* =======================================================
     VIEW REAL PRODUCT
     
     IMPORTANT:
     Uses actual MongoDB product ID.
     
     /product/:id
  ======================================================= */

  const viewProduct =
    (product) => {

      const productId =
        product?._id ||
        product?.id;


      console.log(
        "VIEW PRODUCT:",
        {
          product,
          productId,
        }
      );


      if (!productId) {

        alert(
          "Product ID is missing. Please check the product data."
        );

        return;

      }


      navigate(
        `/product/${productId}`
      );

    };


  /* =======================================================
     PAGE
  ======================================================= */

  return (

    <div
      className="marketplace-layout"
    >


      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <Sidebar />


      {/* ==================================================
          MAIN
      ================================================== */}

      <div
        className="marketplace-main"
      >


        {/* ==================================================
            NAVBAR
        ================================================== */}

        <Navbar />


        {/* ==================================================
            CONTENT
        ================================================== */}

        <main
          className="marketplace-content"
        >


          {/* ==================================================
              HEADER
          ================================================== */}

          <section
            className="marketplace-header"
          >

            <div>

              <span
                className="marketplace-eyebrow"
              >
                AGRI MARKET
              </span>


              <h1>
                Agricultural Marketplace
              </h1>


              <p>
                Buy quality agricultural
                products directly from
                verified sellers.
              </p>

            </div>


            {/* ==================================================
                HEADER ACTIONS
            ================================================== */}

            <div
              className="marketplace-header-actions"
            >


              {/* REFRESH */}

              <button
                type="button"
                className="refresh-button"
                onClick={
                  fetchProducts
                }
                disabled={
                  loading
                }
              >

                <RefreshCw
                  size={17}
                  className={
                    loading
                      ? "spin"
                      : ""
                  }
                />

                <span>
                  Refresh
                </span>

              </button>


              {/* ==================================================
                  VIEW ORDERS
              ================================================== */}

              <button
                type="button"
                className="view-orders-button"
                onClick={
                  openOrders
                }
              >

                <ClipboardList
                  size={18}
                />

                <span>
                  View Orders
                </span>

              </button>


              {/* ==================================================
                  CART
              ================================================== */}

              <button
                type="button"
                className="marketplace-cart-button"
                onClick={
                  openCart
                }
              >

                <ShoppingCart
                  size={20}
                />

                <span>
                  Cart
                </span>


                {cartCount > 0 && (

                  <b>
                    {cartCount}
                  </b>

                )}

              </button>

            </div>

          </section>


          {/* ==================================================
              FILTER BAR
          ================================================== */}

          <section
            className="marketplace-toolbar"
          >


            {/* SEARCH */}

            <div
              className="marketplace-search"
            >

              <Search
                size={19}
              />

              <input
                type="text"
                value={search}
                onChange={
                  (event) =>
                    setSearch(
                      event.target.value
                    )
                }
                placeholder="Search seeds, fertilizers, tools..."
              />

            </div>


            {/* CATEGORY */}

            <select
              value={category}
              onChange={
                (event) =>
                  setCategory(
                    event.target.value
                  )
              }
            >

              {categories.map(
                (item) => (

                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>

                )
              )}

            </select>


            {/* SORT */}

            <select
              value={sortBy}
              onChange={
                (event) =>
                  setSortBy(
                    event.target.value
                  )
              }
            >

              <option value="latest">
                Latest
              </option>

              <option value="price-low">
                Price: Low to High
              </option>

              <option value="price-high">
                Price: High to Low
              </option>

            </select>

          </section>


          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (

            <div
              className="marketplace-error"
            >

              <strong>
                Marketplace Error:
              </strong>

              <span>
                {error}
              </span>

              <button
                type="button"
                onClick={
                  fetchProducts
                }
              >
                Retry
              </button>

            </div>

          )}


          {/* ==================================================
              LOADING
          ================================================== */}

          {loading ? (

            <div
              className="marketplace-loading"
            >

              <RefreshCw
                className="spin"
                size={32}
              />

              <p>
                Loading products...
              </p>

            </div>

          ) : filteredProducts.length === 0 ? (

            /* EMPTY */

            <div
              className="marketplace-empty"
            >

              <Package
                size={50}
              />

              <h3>
                No products found
              </h3>

              <p>
                Try changing your
                search or category.
              </p>

            </div>

          ) : (

            /* ==================================================
               PRODUCT GRID
            ================================================== */

            <section
              className="product-grid"
            >

              {filteredProducts.map(
                (product) => {

                  const id =
                    getId(product);


                  const image =
                    getProductImage(
                      product
                    );


                  const name =
                    getName(product);


                  const price =
                    getPrice(product);


                  const stock =
                    getStock(product);


                  const categoryName =
                    getCategory(
                      product
                    );


                  const unit =
                    getUnit(product);


                  const rating =
                    getRating(
                      product
                    );


                  /* Cart item */

                  const cartItem =
                    cart.find(
                      (item) =>
                        String(
                          item.productId
                        ) ===
                        String(id)
                    );


                  const quantity =
                    Number(
                      cartItem?.quantity ||
                      0
                    );


                  return (

                    <article
                      className="market-product-card"
                      key={
                        id ||
                        `${name}-${price}`
                      }
                    >


                      {/* ==================================================
                          REAL SELLER IMAGE
                      ================================================== */}

                      <div
                        className="market-product-image"
                      >

                        {image ? (

                          <img
                            src={image}
                            alt={name}
                            loading="lazy"

                            onError={
                              (event) => {

                                console.error(
                                  "PRODUCT IMAGE FAILED:",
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
                                      ".market-image-fallback"
                                    );


                                if (
                                  fallback
                                ) {

                                  fallback.style.display =
                                    "flex";

                                }

                              }
                            }
                          />

                        ) : null}


                        {/* IMAGE FALLBACK */}

                        <div
                          className="market-image-fallback"
                          style={{
                            display:
                              image
                                ? "none"
                                : "flex",
                          }}
                        >

                          <Package
                            size={42}
                          />

                          <span>
                            No image
                          </span>

                        </div>


                        {/* OUT OF STOCK */}

                        {stock <= 0 && (

                          <span
                            className="stock-badge out"
                          >
                            Out of Stock
                          </span>

                        )}

                      </div>


                      {/* ==================================================
                          PRODUCT BODY
                      ================================================== */}

                      <div
                        className="market-product-body"
                      >


                        {/* CATEGORY */}

                        <span
                          className="product-category"
                        >
                          {categoryName}
                        </span>


                        {/* NAME */}

                        <h3>
                          {name}
                        </h3>


                        {/* RATING */}

                        <div
                          className="product-rating"
                        >

                          <Star
                            size={14}
                            fill="currentColor"
                          />

                          <span>
                            {rating}
                          </span>

                          <small>
                            Verified seller
                          </small>

                        </div>


                        {/* PRICE */}

                        <div
                          className="product-price-row"
                        >

                          <strong>
                            ₹
                            {price.toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                          <span>
                            / {unit}
                          </span>

                        </div>


                        {/* STOCK */}

                        <div
                          className="product-stock"
                        >

                          {stock > 0
                            ? `${stock} available`
                            : "Currently unavailable"}

                        </div>


                        {/* ==================================================
                            CART
                        ================================================== */}

                        {quantity === 0 ? (

                          <button
                            type="button"
                            className="add-cart-button"
                            disabled={
                              stock <= 0
                            }
                            onClick={() =>
                              addToCart(
                                product
                              )
                            }
                          >

                            <ShoppingBag
                              size={17}
                            />

                            Add to Cart

                          </button>

                        ) : (

                          <div
                            className="quantity-control"
                          >

                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  id,
                                  -1
                                )
                              }
                            >

                              <Minus
                                size={16}
                              />

                            </button>


                            <strong>
                              {quantity}
                            </strong>


                            <button
                              type="button"
                              disabled={
                                stock > 0 &&
                                quantity >=
                                  stock
                              }
                              onClick={() =>
                                updateQuantity(
                                  id,
                                  1
                                )
                              }
                            >

                              <Plus
                                size={16}
                              />

                            </button>

                          </div>

                        )}


                        {/* ==================================================
                            VIEW PRODUCT
                        ================================================== */}

                        <button
                          type="button"
                          className="view-product-button"
                          onClick={() =>
                            viewProduct(
                              product
                            )
                          }
                        >

                          <span>
                            View Product
                          </span>

                          <ArrowRight
                            size={16}
                          />

                        </button>

                      </div>

                    </article>

                  );

                }
              )}

            </section>

          )}

        </main>

      </div>

    </div>

  );

}


export default Marketplace;