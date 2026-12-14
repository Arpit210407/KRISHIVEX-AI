const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const { auth } = require("../middleware/auth");

const router = express.Router();


// ==========================================================
// JWT TOKEN
// ==========================================================

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};


// ==========================================================
// SEND USER TO FRONTEND
// ==========================================================

const sanitizeUser = (user) => {
  return {
    id: user._id,

    name: user.name,

    email: user.email,

    mobile: user.mobile,

    role: user.role,

    adminLevel: user.adminLevel || "",

    profilePicture: user.profilePicture || "",

    state: user.state || "",

    district: user.district || "",

    village: user.village || "",

    farmArea: user.farmArea || 0,

    farmAreaUnit: user.farmAreaUnit || "Acres",

    experience: user.experience || 0,

    preferredCrops: user.preferredCrops || [],

    isApproved: user.isApproved,

    isBlocked: user.isBlocked,

    isActive: user.isActive,

    lastLogin: user.lastLogin,

    createdAt: user.createdAt,

    updatedAt: user.updatedAt,
  };
};


// ==========================================================
// EMAIL VALIDATION
// ==========================================================

const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};


// ==========================================================
// MOBILE VALIDATION
// ==========================================================

const validateMobile = (mobile) => {
  return /^[6-9]\d{9}$/.test(mobile);
};


// ==========================================================
// PASSWORD VALIDATION
// ==========================================================

const validatePassword = (password) => {

  if (!password)
    return "Password is required.";

  if (password.length < 8)
    return "Password must be at least 8 characters.";

  if (!/[A-Z]/.test(password))
    return "Password must contain one uppercase letter.";

  if (!/[a-z]/.test(password))
    return "Password must contain one lowercase letter.";

  if (!/[0-9]/.test(password))
    return "Password must contain one number.";

  if (!/[!@#$%^&*]/.test(password))
    return "Password must contain one special character.";

  return null;
};


// ==========================================================
// FIND USER USING EMAIL OR MOBILE
// ==========================================================

const findUser = async (identifier) => {

  identifier = String(identifier).trim().toLowerCase();

  const mobile = identifier.replace(/\D/g, "");

  return await User.findOne({
    $or: [
      {
        email: identifier,
      },
      {
        mobile: mobile,
      },
    ],
  });
};


// ==========================================================
// CREATE PASSWORD RESET TOKEN
// ==========================================================

const generateResetToken = () => {

  return crypto.randomBytes(32).toString("hex");

};


// ==========================================================
// SUCCESS RESPONSE
// ==========================================================

const success = (
  res,
  message,
  data = {}
) => {

  return res.status(200).json({

    success: true,

    message,

    ...data,

  });

};


// ==========================================================
// ERROR RESPONSE
// ==========================================================

const failure = (
  res,
  code,
  message
) => {

  return res.status(code).json({

    success: false,

    message,

  });

};
// ==========================================================
// REGISTER
// POST /api/auth/register
// ==========================================================

router.post("/register", async (req, res) => {
  try {
    let {
      name,
      email,
      mobile,
      password,
      confirmPassword,
      role,
    } = req.body;

    // ==========================================
    // REQUIRED FIELDS
    // ==========================================

    if (!name || !email || !mobile || !password) {
      return failure(
        res,
        400,
        "All required fields must be provided."
      );
    }

    // ==========================================
    // CLEAN INPUT
    // ==========================================

    name = String(name).trim();

    email = String(email)
      .trim()
      .toLowerCase();

    mobile = String(mobile)
      .replace(/\D/g, "")
      .trim();

    password = String(password);

    confirmPassword = String(
      confirmPassword || password
    );

    role = String(role || "farmer")
      .trim()
      .toLowerCase();

    // ==========================================
    // VALIDATIONS
    // ==========================================

    if (name.length < 2) {
      return failure(
        res,
        400,
        "Name must contain at least 2 characters."
      );
    }

    if (!validateEmail(email)) {
      return failure(
        res,
        400,
        "Invalid email address."
      );
    }

    if (!validateMobile(mobile)) {
      return failure(
        res,
        400,
        "Invalid mobile number."
      );
    }

    const passwordError =
      validatePassword(password);

    if (passwordError) {
      return failure(
        res,
        400,
        passwordError
      );
    }

    if (password !== confirmPassword) {
      return failure(
        res,
        400,
        "Passwords do not match."
      );
    }

    // ==========================================
    // ROLE VALIDATION
    // ==========================================

    const allowedRoles = [
      "farmer",
      "seller",
      "admin",
    ];

    if (!allowedRoles.includes(role)) {
      return failure(
        res,
        400,
        "Invalid account type."
      );
    }

    // ==========================================
    // CHECK EXISTING ACCOUNT
    // ==========================================

    const existingUser =
      await User.findOne({
        $or: [
          { email },
          { mobile },
        ],
      });

    if (existingUser) {
      return failure(
        res,
        409,
        "Email or mobile already registered."
      );
    }

    // ==========================================
    // HASH PASSWORD
    // ==========================================

    const hashedPassword =
      await bcrypt.hash(password, 12);

    // ==========================================
    // CREATE USER
    // ==========================================

    const user = new User({
      name,
      email,
      mobile,

      password: hashedPassword,

      role,

      adminLevel:
        role === "admin"
          ? "super"
          : undefined,

      isApproved: true,

      isBlocked: false,

      isActive: true,

      profilePicture: "",

      state: "",

      district: "",

      village: "",

      farmArea: 0,

      farmAreaUnit: "Acres",

      experience: 0,

      preferredCrops: [],

      lastLogin: new Date(),
    });

    await user.save();

    // ==========================================
    // JWT TOKEN
    // ==========================================

    const token =
      generateToken(user);

    return res.status(201).json({
      success: true,

      message:
        "Account created successfully.",

      token,

      user: sanitizeUser(user),
    });

  } catch (error) {

    console.error(
      "REGISTER ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Failed to create account."
    );
  }
});
// ==========================================================
// LOGIN
// POST /api/auth/login
// ==========================================================

router.post("/login", async (req, res) => {
  try {
    let {
      identifier,
      password,
      role,
    } = req.body;

    // ==========================================
    // REQUIRED FIELDS
    // ==========================================

    if (!identifier || !password) {
      return failure(
        res,
        400,
        "Email/mobile and password are required."
      );
    }

    identifier = String(identifier)
      .trim()
      .toLowerCase();

    password = String(password);

    role = role
      ? String(role).trim().toLowerCase()
      : null;

    console.log("\n================ LOGIN =================");
    console.log("Identifier :", identifier);
    console.log("Role       :", role);

    // ==========================================
    // FIND USER
    // ==========================================

    const user = await findUser(identifier);

    console.log(
      "User Found :",
      user ? user.email : "NOT FOUND"
    );

    if (!user) {
      return failure(
        res,
        401,
        "Invalid email/mobile or password."
      );
    }

    // ==========================================
    // ROLE CHECK
    // ==========================================

    if (role && user.role !== role) {
      return failure(
        res,
        401,
        `This account is registered as ${user.role}.`
      );
    }

    // ==========================================
    // ACCOUNT STATUS
    // ==========================================

    if (user.isBlocked) {
      return failure(
        res,
        403,
        "Your account has been blocked."
      );
    }

    if (user.isApproved === false) {
      return failure(
        res,
        403,
        "Your account is awaiting approval."
      );
    }

    if (user.isActive === false) {
      return failure(
        res,
        403,
        "Your account is inactive."
      );
    }

    // ==========================================
    // PASSWORD CHECK
    // ==========================================

    const passwordMatched =
      await bcrypt.compare(
        password,
        user.password
      );

    console.log(
      "Password Match:",
      passwordMatched
    );

    if (!passwordMatched) {
      return failure(
        res,
        401,
        "Invalid email/mobile or password."
      );
    }

    // ==========================================
    // UPDATE LOGIN TIME
    // ==========================================

    user.lastLogin = new Date();

    await user.save();

    // ==========================================
    // JWT
    // ==========================================

    const token = generateToken(user);

    console.log(
      "Login Success:",
      user.email
    );

    return success(
      res,
      "Login successful.",
      {
        token,
        user: sanitizeUser(user),
      }
    );

  } catch (error) {

    console.error(
      "LOGIN ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Internal server error."
    );
  }
});
// ==========================================================
// GET CURRENT USER
// GET /api/auth/me
// ==========================================================

router.get("/me", auth, async (req, res) => {
  try {

    const user = await User.findById(req.user.id);

    if (!user) {
      return failure(
        res,
        404,
        "User not found."
      );
    }

    return success(
      res,
      "Profile loaded successfully.",
      {
        user: sanitizeUser(user),
      }
    );

  } catch (error) {

    console.error(
      "GET PROFILE ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Unable to fetch profile."
    );
  }
});



// ==========================================================
// UPDATE PROFILE
// PUT /api/auth/profile
// ==========================================================

router.put("/profile", auth, async (req, res) => {

  try {

    const {
      name,
      mobile,
      state,
      district,
      village,
      farmArea,
      farmAreaUnit,
      experience,
      preferredCrops,
      profilePicture,
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return failure(
        res,
        404,
        "User not found."
      );
    }

    // ==========================================
    // NAME
    // ==========================================

    if (name !== undefined) {

      if (String(name).trim().length < 2) {
        return failure(
          res,
          400,
          "Name must contain at least 2 characters."
        );
      }

      user.name = String(name).trim();
    }

    // ==========================================
    // MOBILE
    // ==========================================

    if (mobile !== undefined) {

      const cleanMobile = String(mobile)
        .replace(/\D/g, "")
        .trim();

      if (!validateMobile(cleanMobile)) {
        return failure(
          res,
          400,
          "Invalid mobile number."
        );
      }

      const existing = await User.findOne({
        mobile: cleanMobile,
        _id: { $ne: user._id },
      });

      if (existing) {
        return failure(
          res,
          409,
          "Mobile number already in use."
        );
      }

      user.mobile = cleanMobile;
    }

    // ==========================================
    // ADDRESS
    // ==========================================

    if (state !== undefined)
      user.state = String(state).trim();

    if (district !== undefined)
      user.district = String(district).trim();

    if (village !== undefined)
      user.village = String(village).trim();

    // ==========================================
    // FARM AREA
    // ==========================================

    if (farmArea !== undefined) {

      const area = Number(farmArea);

      if (isNaN(area) || area < 0) {
        return failure(
          res,
          400,
          "Invalid farm area."
        );
      }

      user.farmArea = area;
    }

    // ==========================================
    // FARM UNIT
    // ==========================================

    if (farmAreaUnit !== undefined) {

      const units = [
        "Acres",
        "Hectares",
        "Bigha",
      ];

      if (!units.includes(farmAreaUnit)) {
        return failure(
          res,
          400,
          "Invalid farm area unit."
        );
      }

      user.farmAreaUnit = farmAreaUnit;
    }

    // ==========================================
    // EXPERIENCE
    // ==========================================

    if (experience !== undefined) {

      const exp = Number(experience);

      if (isNaN(exp) || exp < 0) {
        return failure(
          res,
          400,
          "Invalid farming experience."
        );
      }

      user.experience = exp;
    }

    // ==========================================
    // PREFERRED CROPS
    // ==========================================

    if (preferredCrops !== undefined) {

      if (Array.isArray(preferredCrops)) {

        user.preferredCrops =
          preferredCrops
            .map(crop => String(crop).trim())
            .filter(Boolean);

      } else {

        user.preferredCrops =
          String(preferredCrops)
            .split(",")
            .map(crop => crop.trim())
            .filter(Boolean);
      }
    }

    // ==========================================
    // PROFILE PHOTO
    // ==========================================

    if (profilePicture !== undefined) {

      user.profilePicture =
        String(profilePicture).trim();

    }

    await user.save();

    return success(
      res,
      "Profile updated successfully.",
      {
        user: sanitizeUser(user),
      }
    );

  } catch (error) {

    console.error(
      "UPDATE PROFILE ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Unable to update profile."
    );
  }
});
// ==========================================================
// CHANGE PASSWORD
// PUT /api/auth/change-password
// ==========================================================

router.put("/change-password", auth, async (req, res) => {

  try {

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return failure(
        res,
        400,
        "All password fields are required."
      );
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return failure(
        res,
        404,
        "User not found."
      );
    }

    const matched = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!matched) {
      return failure(
        res,
        401,
        "Current password is incorrect."
      );
    }

    const passwordError =
      validatePassword(newPassword);

    if (passwordError) {
      return failure(
        res,
        400,
        passwordError
      );
    }

    if (newPassword !== confirmPassword) {
      return failure(
        res,
        400,
        "Passwords do not match."
      );
    }

    user.password = await bcrypt.hash(
      newPassword,
      12
    );

    await user.save();

    return success(
      res,
      "Password changed successfully."
    );

  } catch (error) {

    console.error(
      "CHANGE PASSWORD ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Unable to change password."
    );
  }
});


// ==========================================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// ==========================================================

router.post("/forgot-password", async (req, res) => {

  try {

    const { email } = req.body;

    if (!email) {
      return failure(
        res,
        400,
        "Email is required."
      );
    }

    const user = await User.findOne({
      email: String(email)
        .trim()
        .toLowerCase(),
    });

    if (!user) {
      return failure(
        res,
        404,
        "No account found."
      );
    }

    const resetToken =
      generateResetToken();

    user.resetPasswordToken = resetToken;

    user.resetPasswordExpires =
      Date.now() + 1000 * 60 * 30;

    await user.save();

    return success(
      res,
      "Password reset token generated.",
      {
        resetToken,
      }
    );

  } catch (error) {

    console.error(
      "FORGOT PASSWORD ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Unable to process request."
    );
  }
});


// ==========================================================
// RESET PASSWORD
// POST /api/auth/reset-password
// ==========================================================

router.post("/reset-password", async (req, res) => {

  try {

    const {
      token,
      password,
      confirmPassword,
    } = req.body;

    if (
      !token ||
      !password ||
      !confirmPassword
    ) {
      return failure(
        res,
        400,
        "All fields are required."
      );
    }

    if (password !== confirmPassword) {
      return failure(
        res,
        400,
        "Passwords do not match."
      );
    }

    const passwordError =
      validatePassword(password);

    if (passwordError) {
      return failure(
        res,
        400,
        passwordError
      );
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return failure(
        res,
        400,
        "Invalid or expired reset token."
      );
    }

    user.password = await bcrypt.hash(
      password,
      12
    );

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return success(
      res,
      "Password reset successful."
    );

  } catch (error) {

    console.error(
      "RESET PASSWORD ERROR:",
      error
    );

    return failure(
      res,
      500,
      "Unable to reset password."
    );
  }
});


// ==========================================================
// VERIFY TOKEN
// GET /api/auth/verify
// ==========================================================

router.get("/verify", auth, async (req, res) => {

  try {

    const user = await User.findById(req.user.id);

    if (!user) {
      return failure(
        res,
        404,
        "User not found."
      );
    }

    return success(
      res,
      "Token verified.",
      {
        user: sanitizeUser(user),
      }
    );

  } catch (error) {

    return failure(
      res,
      401,
      "Unauthorized."
    );
  }
});


// ==========================================================
// LOGOUT
// POST /api/auth/logout
// ==========================================================

router.post("/logout", auth, async (req, res) => {

  return success(
    res,
    "Logged out successfully."
  );

});


// ==========================================================
// TEST ROUTE
// GET /api/auth
// ==========================================================

router.get("/", (req, res) => {

  res.json({
    success: true,
    message: "KrishiMitra Enterprise Authentication API",
    version: "2.0.0",
    status: "Running",
  });

});


// ==========================================================
// EXPORT
// ==========================================================

module.exports = router;