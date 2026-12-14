import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

/* ======================================================
   PUBLIC PAGES
====================================================== */

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

/* ======================================================
   FARMER PAGES
====================================================== */

import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";

import CropRecommendation from "./pages/CropRecommendation";
import DiseaseDetection from "./pages/DiseaseDetection";
import Weather from "./pages/Weather";
import Marketplace from "./pages/Marketplace";
import GovernmentSchemes from "./pages/GovernmentSchemes";

import RecommendationHistory from "./pages/RecommendationHistory";
import DiseaseHistory from "./pages/DiseaseHistory";

import CropInfo from "./pages/CropInfo";
import DiseaseInfo from "./pages/DiseaseInfo";
import WeatherInfo from "./pages/WeatherInfo";
import MarketplaceInfo from "./pages/MarketplaceInfo";
import SchemeInfo from "./pages/SchemeInfo";

import MandiPrices from "./pages/MandiPrices";
import CropDetails from "./pages/CropDetails";
import YieldAnalysis from "./pages/YieldAnalysis";

/* ======================================================
   PRODUCT / ORDER PAGES
====================================================== */

import ProductDetails from "./pages/ProductDetails";
import PlaceOrder from "./pages/PlaceOrder";

import Checkout from "./pages/Checkout";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";

import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import OrderSuccess from "./pages/OrderSuccess";
import ReturnOrder from "./pages/ReturnOrder";

/* ======================================================
   SELLER PAGES
====================================================== */

import SellerDashboard from "./pages/seller/Dashboard";
import UploadProduct from "./pages/seller/UploadProduct";
import SellerProducts from "./pages/seller/Products";
import SellerOrders from "./pages/seller/Orders";
import Customers from "./pages/seller/Customers";
import Analytics from "./pages/seller/Analytics";
import Inventory from "./pages/seller/Inventory";
import EditProduct from "./pages/seller/EditProducts";
import SellerWallet from "./pages/seller/SellerWallet";
import SellerProfile from "./pages/seller/SellerProfile";
import SellerSettings from "./pages/seller/Settings";
import SellerOrderDetails from "./pages/seller/SellerOrderDetails";

/* ======================================================
   ADMIN PAGES
====================================================== */

import AdminDashboard from "./pages/admin/AdminDashboard";
import Users from "./pages/admin/Users";
import UserDetails from "./pages/admin/UsersDetails";
import AdminProducts from "./pages/admin/Products";
import AdminSellers from "./pages/admin/Sellers";
import AdminOrders from "./pages/admin/Orders";
import AdminManagement from "./pages/admin/AdminManagement";

import Farmers from "./pages/admin/Farmers";
import Wallet from "./pages/admin/Wallet";
import AdminAnalytics from "./pages/admin/Analytics";
import Reports from "./pages/admin/Reports";
import Notifications from "./pages/admin/Notifications";
import Settings from "./pages/admin/Settings";

/* ======================================================
   COMPONENTS
====================================================== */

import ProtectedRoute from "./components/ProtectedRoute";
import Chatbot from "./components/Chatbot";

/* ======================================================
   APP
====================================================== */

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ==================================================
            PUBLIC ROUTES
        ================================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />


        {/* ==================================================
            FARMER DASHBOARD
        ================================================== */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="farmer">
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ==================================================
            PROFILE
        ================================================== */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute role="farmer">
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/edit"
          element={
            <ProtectedRoute role="farmer">
              <EditProfile />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            CROP RECOMMENDATION
        ================================================== */}

        <Route
          path="/crop"
          element={
            <ProtectedRoute role="farmer">
              <CropRecommendation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/crop-info"
          element={<CropInfo />}
        />
       <Route
  path="/yield"
  element={<YieldAnalysis />}
/>


        {/* ==================================================
            DISEASE
        ================================================== */}

        <Route
          path="/disease"
          element={
            <ProtectedRoute role="farmer">
              <DiseaseDetection />
            </ProtectedRoute>
          }
        />

        <Route
          path="/disease-info"
          element={<DiseaseInfo />}
        />

        <Route
          path="/disease-history"
          element={<DiseaseHistory />}
        />


        {/* ==================================================
            WEATHER
        ================================================== */}

        <Route
          path="/weather"
          element={
            <ProtectedRoute role="farmer">
              <Weather />
            </ProtectedRoute>
          }
        />

        <Route
          path="/weather-info"
          element={<WeatherInfo />}
        />


        {/* ==================================================
            MARKETPLACE
        ================================================== */}

        <Route
          path="/marketplace"
          element={
            <ProtectedRoute role="farmer">
              <Marketplace />
            </ProtectedRoute>
          }
        />

        <Route
          path="/marketplace-info"
          element={<MarketplaceInfo />}
        />

        {/* ==================================================
            PRODUCT DETAILS
        ================================================== */}

        <Route
          path="/product/:id"
          element={
            <ProtectedRoute role="farmer">
              <ProductDetails />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            CART
        ================================================== */}

        <Route
          path="/cart"
          element={
            <ProtectedRoute role="farmer">
              <Cart />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            CHECKOUT
        ================================================== */}

        <Route
          path="/checkout"
          element={
            <ProtectedRoute role="farmer">
              <Checkout />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            MY ORDERS
        ================================================== */}

        <Route
          path="/my-orders"
          element={
            <ProtectedRoute role="farmer">
              <MyOrders />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            PLACE ORDER
        ================================================== */}

        <Route
          path="/place-order"
          element={
            <ProtectedRoute role="farmer">
              <PlaceOrder />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            ORDER SUCCESS
            /order-success/KRM-XXXXXXXX
        ================================================== */}

        <Route
          path="/order-success/:orderId"
          element={
            <ProtectedRoute role="farmer">
              <OrderSuccess />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            ORDER DETAILS
            /orders/KRM-XXXXXXXX
        ================================================== */}

        <Route
          path="/orders/:orderId"
          element={
            <ProtectedRoute role="farmer">
              <OrderDetails />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            RETURN ORDER
            /orders/KRM-XXXXXXXX/return
        ================================================== */}

        <Route
          path="/orders/:orderId/return"
          element={
            <ProtectedRoute role="farmer">
              <ReturnOrder />
            </ProtectedRoute>
          }
        />
<Route
  path="/seller/orders/:orderId"
  element={
    <ProtectedRoute role="seller">
      <SellerOrderDetails />
    </ProtectedRoute>
  }
/>

        {/* ==================================================
            WISHLIST
        ================================================== */}

        <Route
          path="/wishlist"
          element={
            <ProtectedRoute role="farmer">
              <Wishlist />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            GOVERNMENT SCHEMES
        ================================================== */}

        <Route
          path="/schemes"
          element={
            <ProtectedRoute role="farmer">
              <GovernmentSchemes />
            </ProtectedRoute>
          }
        />

        <Route
          path="/scheme-info"
          element={<SchemeInfo />}
        />


        {/* ==================================================
            RECOMMENDATION HISTORY
        ================================================== */}

        <Route
          path="/history"
          element={
            <ProtectedRoute role="farmer">
              <RecommendationHistory />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            MANDI PRICES
        ================================================== */}

        <Route
          path="/mandi"
          element={
            <ProtectedRoute role="farmer">
              <MandiPrices />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mandi/details"
          element={<CropDetails />}
        />


        {/* ==================================================
            SELLER ROUTES
        ================================================== */}

        <Route
          path="/seller/dashboard"
          element={
            <ProtectedRoute role="seller">
              <SellerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/profile"
          element={
            <ProtectedRoute role="seller">
              <SellerProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/upload"
          element={
            <ProtectedRoute role="seller">
              <UploadProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/add-product"
          element={
            <ProtectedRoute role="seller">
              <UploadProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/products"
          element={
            <ProtectedRoute role="seller">
              <SellerProducts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/edit-product/:id"
          element={
            <ProtectedRoute role="seller">
              <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/orders"
          element={
            <ProtectedRoute role="seller">
              <SellerOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/customers"
          element={
            <ProtectedRoute role="seller">
              <Customers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/inventory"
          element={
            <ProtectedRoute role="seller">
              <Inventory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/analytics"
          element={
            <ProtectedRoute role="seller">
              <Analytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/wallet"
          element={
            <ProtectedRoute role="seller">
              <SellerWallet />
            </ProtectedRoute>
          }
        />

        <Route
          path="/seller/settings"
          element={
            <ProtectedRoute role="seller">
              <SellerSettings />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            ADMIN ROUTES
        ================================================== */}

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* USERS */}

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <Users />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users/:id"
          element={
            <ProtectedRoute role="admin">
              <UserDetails />
            </ProtectedRoute>
          }
        />

        {/* FARMERS */}

        <Route
          path="/admin/farmers"
          element={
            <ProtectedRoute role="admin">
              <Farmers />
            </ProtectedRoute>
          }
        />

        {/* SELLERS */}

        <Route
          path="/admin/sellers"
          element={
            <ProtectedRoute role="admin">
              <AdminSellers />
            </ProtectedRoute>
          }
        />

        {/* PRODUCTS */}

        <Route
          path="/admin/products"
          element={
            <ProtectedRoute role="admin">
              <AdminProducts />
            </ProtectedRoute>
          }
        />

        {/* ORDERS */}

        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute role="admin">
              <AdminOrders />
            </ProtectedRoute>
          }
        />

        {/* WALLET */}

        <Route
          path="/admin/wallet"
          element={
            <ProtectedRoute role="admin">
              <Wallet />
            </ProtectedRoute>
          }
        />

        {/* ANALYTICS */}

        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute role="admin">
              <AdminAnalytics />
            </ProtectedRoute>
          }
        />

        {/* REPORTS */}

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute role="admin">
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* NOTIFICATIONS */}

        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute role="admin">
              <Notifications />
            </ProtectedRoute>
          }
        />

        {/* SETTINGS */}

        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute role="admin">
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* ADMIN MANAGEMENT */}

        <Route
          path="/admin/admin-management"
          element={
            <ProtectedRoute role="admin">
              <AdminManagement />
            </ProtectedRoute>
          }
        />


        {/* ==================================================
            404
        ================================================== */}

        <Route
          path="*"
          element={
            <div
              style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                background: "#f5f7fb",
                textAlign: "center",
                padding: "40px",
              }}
            >
              <h1
                style={{
                  fontSize: "70px",
                  color: "#0f766e",
                  marginBottom: "10px",
                }}
              >
                404
              </h1>

              <h2
                style={{
                  color: "#1e293b",
                  marginBottom: "15px",
                }}
              >
                Page Not Found
              </h2>

              <p
                style={{
                  color: "#64748b",
                  maxWidth: "500px",
                  marginBottom: "30px",
                }}
              >
                The page you are looking for
                doesn't exist or has been moved.
              </p>

              <Link
                to="/"
                style={{
                  background: "#16a34a",
                  color: "#fff",
                  padding: "12px 25px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  fontWeight: "600",
                }}
              >
                Go to Home
              </Link>
            </div>
          }
        />

      </Routes>

      {/* ==================================================
          GLOBAL CHATBOT
      ================================================== */}

      <Chatbot />

    </BrowserRouter>
  );
}

export default App;