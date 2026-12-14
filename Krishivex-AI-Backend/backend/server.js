const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");

// ======================================================
// LOAD ENVIRONMENT VARIABLES
// ======================================================

dotenv.config();

// ======================================================
// CREATE EXPRESS APP
// ======================================================

const app = express();

// ======================================================
// CONNECT DATABASE
// ======================================================

const connectDB = require("./config/db");

connectDB();

// ======================================================
// MIDDLEWARE
// ======================================================

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

// ======================================================
// UPLOADS FOLDER
// ======================================================

const uploadsPath = path.join(
  __dirname,
  "uploads"
);

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(
    uploadsPath,
    {
      recursive: true,
    }
  );
}

app.use(
  "/uploads",
  express.static(uploadsPath)
);

// ======================================================
// IMPORT ROUTES
// ======================================================

// ------------------------------------------------------
// AUTHENTICATION
// ------------------------------------------------------

const authRoutes =
  require("./routes/auth");

// ------------------------------------------------------
// MARKETPLACE
// ------------------------------------------------------

const productRoutes =
  require("./routes/productRoutes");

const orderRoutes =
  require("./routes/orderRoutes");

// ------------------------------------------------------
// FARMER
// ------------------------------------------------------

const cropRoutes =
  require("./routes/crop");

const weatherRoutes =
  require("./routes/weather");

const diseaseRoutes =
  require("./routes/disease");

const diseaseHistoryRoutes =
  require("./routes/diseaseHistory");

const activityRoutes =
  require("./routes/Activity");

const dashboardRoutes =
  require("./routes/dashboard");

const mandiRoutes =
  require("./routes/mandi");

const schemeRoutes =
  require("./routes/schemeRoutes");

const yieldRoutes =
  require("./routes/yield");

const chatbotRoutes =
  require("./routes/chatbotRoutes");

// ------------------------------------------------------
// SELLER
// ------------------------------------------------------

const walletRoutes =
  require("./routes/walletRoutes");

const sellerRoutes =
  require("./routes/seller");

// ------------------------------------------------------
// ADMIN
// ------------------------------------------------------

const adminRoutes =
  require("./routes/adminRoutes");

const userAdminRoutes =
  require("./routes/userAdminRoutes");

const adminManagementRoutes =
  require("./routes/adminManagementRoutes");

const adminProfileRoutes =
  require("./routes/adminProfileRoutes");

const adminOrderRoutes =
  require("./routes/adminOrderRoutes");

const adminDashboardRoutes =
  require("./routes/adminDashboardRoutes");

const reportRoutes =
  require("./routes/reportRoutes");

const exportRoutes =
  require("./routes/exportRoutes");

// ------------------------------------------------------
// NOTIFICATIONS
// ------------------------------------------------------

const notificationRoutes =
  require("./routes/notificationRoutes");

// ======================================================
// REGISTER ROUTES
// ======================================================

// ------------------------------------------------------
// AUTHENTICATION
// ------------------------------------------------------

app.use(
  "/api/auth",
  authRoutes
);

// ------------------------------------------------------
// ADMIN
// ------------------------------------------------------

app.use(
  "/api/admin",
  adminRoutes
);

app.use(
  "/api/admin/users",
  userAdminRoutes
);

app.use(
  "/api/admin/dashboard",
  adminDashboardRoutes
);

app.use(
  "/api/admin/reports",
  reportRoutes
);

app.use(
  "/api/admin/profile",
  adminProfileRoutes
);

app.use(
  "/api/admin/export",
  exportRoutes
);

app.use(
  "/api/admin/admins",
  adminManagementRoutes
);

app.use(
  "/api/admin/orders",
  adminOrderRoutes
);

// ------------------------------------------------------
// SELLER
// ------------------------------------------------------

app.use(
  "/api/seller",
  sellerRoutes
);

app.use(
  "/api/seller/wallet",
  walletRoutes
);

// ------------------------------------------------------
// PRODUCTS
// ------------------------------------------------------

app.use(
  "/api/products",
  productRoutes
);

// ------------------------------------------------------
// ORDERS
// ------------------------------------------------------
// IMPORTANT:
// This is registered ONLY ONCE.

app.use(
  "/api/orders",
  orderRoutes
);

// ------------------------------------------------------
// FARMER
// ------------------------------------------------------

app.use(
  "/api/crop",
  cropRoutes
);

app.use(
  "/api/weather",
  weatherRoutes
);

app.use(
  "/api/disease",
  diseaseRoutes
);

app.use(
  "/api/disease-history",
  diseaseHistoryRoutes
);

app.use(
  "/api/activity",
  activityRoutes
);

app.use(
  "/api/dashboard",
  dashboardRoutes
);

app.use(
  "/api/chatbot",
  chatbotRoutes
);

app.use(
  "/api/mandi",
  mandiRoutes
);

app.use(
  "/api/schemes",
  schemeRoutes
);

app.use(
  "/api/yield",
  yieldRoutes
);

// ------------------------------------------------------
// NOTIFICATIONS
// ------------------------------------------------------

app.use(
  "/api/notifications",
  notificationRoutes
);

// ======================================================
// ROOT API
// ======================================================

app.get(
  "/",
  (req, res) => {
    res.json({
      success: true,

      message:
        "Krishivex AI Backend Running",

      version: "2.0",

      apis: {
        auth:
          "/api/auth",

        admin:
          "/api/admin",

        seller:
          "/api/seller",

        wallet:
          "/api/seller/wallet",

        products:
          "/api/products",

        orders:
          "/api/orders",

        notifications:
          "/api/notifications",

        crop:
          "/api/crop",

        weather:
          "/api/weather",

        disease:
          "/api/disease",

        mandi:
          "/api/mandi",

        chatbot:
          "/api/chatbot",

        schemes:
          "/api/schemes",

        yield:
          "/api/yield",
      },
    });
  }
);

// ======================================================
// API 404 HANDLER
// ======================================================

app.use(
  (req, res) => {
    res.status(404).json({
      success: false,

      message:
        "API Not Found",

      path:
        req.originalUrl,
    });
  }
);

// ======================================================
// GLOBAL ERROR HANDLER
// ======================================================

app.use(
  (
    err,
    req,
    res,
    next
  ) => {
    console.error(
      "===================================="
    );

    console.error(
      "SERVER ERROR:"
    );

    console.error(err);

    console.error(
      "===================================="
    );

    if (res.headersSent) {
      return next(err);
    }

    res.status(
      err.status || 500
    ).json({
      success: false,

      message:
        err.message ||
        "Internal Server Error",
    });
  }
);

// ======================================================
// START SERVER
// ======================================================

const PORT =
  process.env.PORT || 5000;

app.listen(
  PORT,
  () => {
    console.log("");

    console.log(
      "===================================="
    );

    console.log(
      `🚀 Server running on http://localhost:${PORT}`
    );

    console.log(
      "===================================="
    );

    console.log(
      "🔐 Auth API         : /api/auth"
    );

    console.log(
      "👨‍💼 Admin API        : /api/admin"
    );

    console.log(
      "👨‍🌾 Seller API       : /api/seller"
    );

    console.log(
      "💰 Wallet API       : /api/seller/wallet"
    );

    console.log(
      "🛒 Products API     : /api/products"
    );

    console.log(
      "📦 Orders API       : /api/orders"
    );

    console.log(
      "🔔 Notifications    : /api/notifications"
    );

    console.log(
      "🌾 Crop API         : /api/crop"
    );

    console.log(
      "🌦 Weather API      : /api/weather"
    );

    console.log(
      "🦠 Disease API      : /api/disease"
    );

    console.log(
      "🏪 Mandi API        : /api/mandi"
    );

    console.log(
      "📜 Schemes API      : /api/schemes"
    );

    console.log(
      "📈 Yield API        : /api/yield"
    );

    console.log(
      "🤖 Chatbot API      : /api/chatbot"
    );

    console.log(
      "===================================="
    );

    console.log(
      "📡 Server is ready."
    );

    console.log("");
  }
);