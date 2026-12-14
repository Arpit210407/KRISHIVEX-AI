const jwt = require("jsonwebtoken");
const User = require("../models/User");

/* ======================================================
   AUTHENTICATE USER
====================================================== */

const auth = async (req, res, next) => {
  try {
    let token = req.header("Authorization");

    /* ====================================================
       CHECK TOKEN
    ==================================================== */

    if (
      !token ||
      !token.startsWith("Bearer ")
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Access denied. No token provided.",
      });
    }

    /* ====================================================
       REMOVE BEARER
    ==================================================== */

    token = token
      .replace(/^Bearer\s+/i, "")
      .trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message:
          "Access denied. Invalid token.",
      });
    }

    /* ====================================================
       CHECK JWT SECRET
    ==================================================== */

    if (!process.env.JWT_SECRET) {
      console.error(
        "JWT_SECRET is missing from .env"
      );

      return res.status(500).json({
        success: false,
        message:
          "Server authentication configuration error.",
      });
    }

    /* ====================================================
       VERIFY JWT
    ==================================================== */

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    /* ====================================================
       GET USER ID

       Your login token should contain:
       {
         id: user._id
       }
    ==================================================== */

    const userId =
      decoded.id ||
      decoded._id ||
      decoded.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid token: user ID missing.",
      });
    }

    /* ====================================================
       FIND USER
    ==================================================== */

    const user =
      await User.findById(userId)
        .select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "User not found.",
      });
    }

    /* ====================================================
       BLOCKED ACCOUNT
    ==================================================== */

    if (user.isBlocked === true) {
      return res.status(403).json({
        success: false,
        message:
          "Your account has been blocked.",
      });
    }

    /* ====================================================
       INACTIVE ACCOUNT
    ==================================================== */

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message:
          "Your account is inactive.",
      });
    }

    /* ====================================================
       APPROVAL CHECK

       Only enforce this for sellers.
       Farmers/admins can continue normally.
    ==================================================== */

    if (
      user.role === "seller" &&
      user.isApproved === false
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your seller account has not been approved yet.",
      });
    }

    /* ====================================================
       ATTACH USER TO REQUEST
    ==================================================== */

    req.user = user;

    /* Useful aliases for controllers */
    req.userId = user._id;

    /* ====================================================
       CONTINUE
    ==================================================== */

    next();

  } catch (error) {
    console.error(
      "AUTH ERROR:",
      error.message
    );

    if (
      error.name ===
      "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Token expired. Please login again.",
      });
    }

    if (
      error.name ===
      "JsonWebTokenError"
    ) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid authentication token.",
      });
    }

    return res.status(401).json({
      success: false,
      message:
        "Authentication failed.",
    });
  }
};


/* ======================================================
   REQUIRE ADMIN
====================================================== */

const isAdmin = (
  req,
  res,
  next
) => {
  try {

    if (
      !req.user ||
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Admin access required.",
      });
    }

    next();

  } catch (error) {

    console.error(
      "ADMIN AUTH ERROR:",
      error
    );

    return res.status(403).json({
      success: false,
      message:
        "Admin authorization failed.",
    });
  }
};


/* ======================================================
   REQUIRE SUPER ADMIN
====================================================== */

const isSuperAdmin = (
  req,
  res,
  next
) => {
  try {

    if (
      !req.user ||
      req.user.role !== "admin" ||
      req.user.adminLevel !== "super"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Super Admin access required.",
      });
    }

    next();

  } catch (error) {

    console.error(
      "SUPER ADMIN AUTH ERROR:",
      error
    );

    return res.status(403).json({
      success: false,
      message:
        "Super Admin authorization failed.",
    });
  }
};


/* ======================================================
   DYNAMIC PERMISSION
====================================================== */

const hasPermission = (
  permission
) => {

  return (
    req,
    res,
    next
  ) => {

    try {

      /* ==================================================
         CHECK AUTH
      ================================================== */

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message:
            "Authentication required.",
        });
      }

      /* ==================================================
         SUPER ADMIN
         Super Admin gets all permissions
      ================================================== */

      if (
        req.user.role === "admin" &&
        req.user.adminLevel === "super"
      ) {
        return next();
      }

      /* ==================================================
         ADMIN PERMISSION
      ================================================== */

      if (
        req.user.role !== "admin"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Admin access required.",
        });
      }

      if (
        !req.user.permissions ||
        req.user.permissions[
          permission
        ] !== true
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Permission denied.",
        });
      }

      next();

    } catch (error) {

      console.error(
        "PERMISSION ERROR:",
        error
      );

      return res.status(403).json({
        success: false,
        message:
          "Permission check failed.",
      });
    }
  };
};


/* ======================================================
   EXPORT
====================================================== */

module.exports = {
  auth,
  isAdmin,
  isSuperAdmin,
  hasPermission,
};