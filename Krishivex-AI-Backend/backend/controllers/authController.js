const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// =====================================================
// Generate JWT Token
// =====================================================
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      adminLevel: user.adminLevel || "none",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d",
    }
  );
};

// =====================================================
// Remove Sensitive Fields
// =====================================================
const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  businessName: user.businessName,
  email: user.email,
  mobile: user.mobile,
  role: user.role,

  shopStatus: user.shopStatus,
  rejectionReason: user.rejectionReason,

  adminLevel: user.adminLevel,
  permissions: user.permissions,

  profilePicture: user.profilePicture,
  coverImage: user.coverImage,

  address: user.address,
  city: user.city,
  state: user.state,
  pincode: user.pincode,

  bio: user.bio,

  isApproved: user.isApproved,
  isBlocked: user.isBlocked,
  isActive: user.isActive,

  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
});
// =====================================================
// Email Validation
// =====================================================
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// =====================================================
// Mobile Validation
// =====================================================
const isValidMobile = (mobile) => {
  return /^[6-9]\d{9}$/.test(mobile);
};

// =====================================================
// Password Validation
// =====================================================
const validatePassword = (password) => {
  if (!password)
    return "Password is required.";

  if (password.length < 6)
    return "Password must be at least 6 characters.";

  return null;
};

// =====================================================
// Find User By Email / Mobile
// =====================================================
const findUser = async (identifier) => {
  return await User.findOne({
    $or: [
      {
        email: identifier.toLowerCase(),
      },
      {
        mobile: identifier,
      },
    ],
  });
};

// =====================================================
// Response Helper
// =====================================================
const sendSuccess = (
  res,
  message,
  user,
  token = null,
  status = 200
) => {
  return res.status(status).json({
    success: true,
    message,
    token,
    user: sanitizeUser(user),
  });
};

const sendError = (
  res,
  message,
  status = 400,
  error = null
) => {
  return res.status(status).json({
    success: false,
    message,
    error,
  });
};
// =====================================================
// REGISTER
// =====================================================
exports.register = async (req, res) => {
  try {
    let {
      name,
      businessName,
      email,
      mobile,
      password,
      role,
    } = req.body;

    //---------------------------------------
    // Basic Validation
    //---------------------------------------

    if (!name || !email || !mobile || !password) {
      return sendError(
        res,
        "Name, Email, Mobile and Password are required.",
        400
      );
    }

    name = name.trim();
    email = email.trim().toLowerCase();
    mobile = mobile.trim();

    if (!isValidEmail(email)) {
      return sendError(
        res,
        "Invalid email address.",
        400
      );
    }

    if (!isValidMobile(mobile)) {
      return sendError(
        res,
        "Invalid mobile number.",
        400
      );
    }

    const passwordError =
      validatePassword(password);

    if (passwordError) {
      return sendError(
        res,
        passwordError,
        400
      );
    }

    //---------------------------------------
    // Default Role
    //---------------------------------------

    if (!role) role = "farmer";

    //---------------------------------------
    // Valid Roles
    //---------------------------------------

    const validRoles = [
      "farmer",
      "seller",
      "admin",
    ];

    if (!validRoles.includes(role)) {
      return sendError(
        res,
        "Invalid role selected.",
        400
      );
    }

    //---------------------------------------
    // Existing Email
    //---------------------------------------

    const emailExists =
      await User.findOne({
        email,
      });

    if (emailExists) {
      return sendError(
        res,
        "Email already registered.",
        400
      );
    }

    //---------------------------------------
    // Existing Mobile
    //---------------------------------------

    const mobileExists =
      await User.findOne({
        mobile,
      });

    if (mobileExists) {
      return sendError(
        res,
        "Mobile number already registered.",
        400
      );
    }

    //---------------------------------------
    // Encrypt Password
    //---------------------------------------

    const hashedPassword =
      await bcrypt.hash(password, 10);

    //---------------------------------------
    // Permissions
    //---------------------------------------

    let permissions = {};

    if (role === "admin") {
      permissions = {
        manageUsers: false,
        manageSellers: false,
        manageProducts: false,
        manageOrders: false,
        manageWallet: false,
        manageReports: false,
        manageSettings: false,
        manageAdmins: false,
      };
    }

    //---------------------------------------
    // Seller Approval
    //---------------------------------------

   const isApproved = true;
    //---------------------------------------
    // Create User
    //---------------------------------------
const user = await User.create({
  name,
  businessName: businessName || "",
  email,
  mobile,
  password: hashedPassword,

  role,

  shopStatus:
      role === "seller"
          ? "pending"
          : "approved",

  rejectionReason: "",

  adminLevel:
      role === "admin"
          ? "sub"
          : undefined,

  permissions,

  isApproved: true,

  isBlocked: false,

  isActive: true,
});

    //---------------------------------------
    // Token
    //---------------------------------------

    const token =
      generateToken(user);

    //---------------------------------------
    // Success
    //---------------------------------------

    return sendSuccess(
      res,
      role === "seller"
        ? "Registration successful. Waiting for admin approval."
        : "Registration successful.",
      user,
      token,
      201
    );
  } catch (error) {
    console.error(
      "REGISTER ERROR:",
      error
    );

    return sendError(
      res,
      "Registration failed.",
      500,
      error.message
    );
  }
};
// =====================================================
// LOGIN
// =====================================================
exports.login = async (req, res) => {
  try {
    let {
      identifier,
      password,
      role,
    } = req.body;

    console.log("\n========== LOGIN REQUEST ==========");
    console.log("Identifier:", identifier);
    console.log("Role:", role);

    //---------------------------------------
    // Validation
    //---------------------------------------

    if (!identifier || !password) {
      return sendError(
        res,
        "Email/Mobile and Password are required.",
        400
      );
    }

    identifier = identifier.trim();

    if (role) {
      role = role.toLowerCase();
    }

    //---------------------------------------
    // Find User
    //---------------------------------------

    const user = await findUser(identifier);

    console.log("User Found:", user ? user.email : "Not Found");

    if (!user) {
      return sendError(
        res,
        "Invalid email/mobile number or password.",
        401
      );
    }

    //---------------------------------------
    // Role Check
    //---------------------------------------

    if (role && user.role !== role) {
      return sendError(
        res,
        `This account is registered as '${user.role}'.`,
        401
      );
    }

    //---------------------------------------
    // Account Status
    //---------------------------------------

    if (user.isBlocked) {
      return sendError(
        res,
        "Your account has been blocked by the administrator.",
        403
      );
    }

    if (!user.isActive) {
      return sendError(
        res,
        "Your account is inactive.",
        403
      );
    }

   
    //---------------------------------------
    // Password Check
    //---------------------------------------

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    console.log("Password Match:", isMatch);

    if (!isMatch) {
      return sendError(
        res,
        "Invalid email/mobile number or password.",
        401
      );
    }

    //---------------------------------------
    // Last Login
    //---------------------------------------

    user.lastLogin = new Date();

    await user.save();

    //---------------------------------------
    // Generate Token
    //---------------------------------------

    const token = generateToken(user);

    //---------------------------------------
    // Success
    //---------------------------------------

    return sendSuccess(
      res,
      "Login successful.",
      user,
      token,
      200
    );

  } catch (error) {

    console.error(
      "LOGIN ERROR:",
      error
    );

    return sendError(
      res,
      "Login failed.",
      500,
      error.message
    );
  }
};
// =====================================================
// GET PROFILE
// =====================================================
exports.getProfile = async (req, res) => {
  try {
    //---------------------------------------
    // Find Logged In User
    //---------------------------------------

    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return sendError(
        res,
        "User not found.",
        404
      );
    }

    //---------------------------------------
    // Success
    //---------------------------------------

    return res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });

  } catch (error) {

    console.error(
      "GET PROFILE ERROR:",
      error
    );

    return sendError(
      res,
      "Unable to fetch profile.",
      500,
      error.message
    );
  }
};
// =====================================================
// UPDATE PROFILE
// =====================================================
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(
        res,
        "User not found.",
        404
      );
    }

    let {
      name,
      businessName,
      email,
      mobile,
      address,
      city,
      state,
      pincode,
      bio,
      profilePicture,
      coverImage,
    } = req.body;

    //---------------------------------------
    // Name
    //---------------------------------------

    if (name !== undefined) {
      user.name = name.trim();
    }

    //---------------------------------------
    // Business Name
    //---------------------------------------

    if (businessName !== undefined) {
      user.businessName = businessName.trim();
    }

    //---------------------------------------
    // Email
    //---------------------------------------

    if (
      email &&
      email.toLowerCase() !== user.email
    ) {
      email = email.toLowerCase().trim();

      if (!isValidEmail(email)) {
        return sendError(
          res,
          "Invalid email address."
        );
      }

      const emailExists =
        await User.findOne({
          email,
          _id: {
            $ne: user._id,
          },
        });

      if (emailExists) {
        return sendError(
          res,
          "Email already exists."
        );
      }

      user.email = email;
    }

    //---------------------------------------
    // Mobile
    //---------------------------------------

    if (
      mobile &&
      mobile !== user.mobile
    ) {
      mobile = mobile.trim();

      if (!isValidMobile(mobile)) {
        return sendError(
          res,
          "Invalid mobile number."
        );
      }

      const mobileExists =
        await User.findOne({
          mobile,
          _id: {
            $ne: user._id,
          },
        });

      if (mobileExists) {
        return sendError(
          res,
          "Mobile number already exists."
        );
      }

      user.mobile = mobile;
    }

    //---------------------------------------
    // Address
    //---------------------------------------

    if (address !== undefined)
      user.address = address;

    if (city !== undefined)
      user.city = city;

    if (state !== undefined)
      user.state = state;

    if (pincode !== undefined)
      user.pincode = pincode;

    if (bio !== undefined)
      user.bio = bio;

    //---------------------------------------
    // Images
    //---------------------------------------

    if (
      profilePicture !== undefined
    ) {
      user.profilePicture =
        profilePicture;
    }

    if (
      coverImage !== undefined
    ) {
      user.coverImage =
        coverImage;
    }

    //---------------------------------------
    // Save
    //---------------------------------------

    await user.save();

    return res.status(200).json({
      success: true,
      message:
        "Profile updated successfully.",
      user: sanitizeUser(user),
    });

  } catch (error) {

    console.error(
      "UPDATE PROFILE ERROR:",
      error
    );

    return sendError(
      res,
      "Unable to update profile.",
      500,
      error.message
    );
  }
};
// =====================================================
// CHANGE PASSWORD
// =====================================================
exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = req.body;

    //---------------------------------------
    // Validation
    //---------------------------------------

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return sendError(
        res,
        "All password fields are required.",
        400
      );
    }

    if (newPassword !== confirmPassword) {
      return sendError(
        res,
        "New password and confirm password do not match.",
        400
      );
    }

    const passwordError =
      validatePassword(newPassword);

    if (passwordError) {
      return sendError(
        res,
        passwordError,
        400
      );
    }

    //---------------------------------------
    // Find User
    //---------------------------------------

    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(
        res,
        "User not found.",
        404
      );
    }

    //---------------------------------------
    // Verify Current Password
    //---------------------------------------

    const isMatch =
      await bcrypt.compare(
        currentPassword,
        user.password
      );

    if (!isMatch) {
      return sendError(
        res,
        "Current password is incorrect.",
        400
      );
    }

    //---------------------------------------
    // Prevent Same Password
    //---------------------------------------

    const samePassword =
      await bcrypt.compare(
        newPassword,
        user.password
      );

    if (samePassword) {
      return sendError(
        res,
        "New password must be different from the current password.",
        400
      );
    }

    //---------------------------------------
    // Encrypt Password
    //---------------------------------------

    user.password =
      await bcrypt.hash(newPassword, 10);

    await user.save();

    //---------------------------------------
    // Success
    //---------------------------------------

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully.",
    });

  } catch (error) {

    console.error(
      "CHANGE PASSWORD ERROR:",
      error
    );

    return sendError(
      res,
      "Unable to change password.",
      500,
      error.message
    );
  }
};
// =====================================================
// FORGOT PASSWORD
// =====================================================
const crypto = require("crypto");

exports.forgotPassword = async (req, res) => {
  try {
    const { identifier } = req.body;

    //---------------------------------------
    // Validation
    //---------------------------------------

    if (!identifier) {
      return sendError(
        res,
        "Email or Mobile is required.",
        400
      );
    }

    //---------------------------------------
    // Find User
    //---------------------------------------

    const user = await findUser(identifier.trim());

    if (!user) {
      return sendError(
        res,
        "User not found.",
        404
      );
    }

    //---------------------------------------
    // Generate Reset Token
    //---------------------------------------

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpire =
      Date.now() + 15 * 60 * 1000; // 15 minutes

    await user.save();

    //---------------------------------------
    // Reset URL
    //---------------------------------------

    const resetUrl =
      `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    //---------------------------------------
    // TODO:
    // Send Email / SMS here
    //---------------------------------------

    console.log("Reset Link:", resetUrl);

    return res.status(200).json({
      success: true,
      message:
        "Password reset link generated successfully.",
      resetToken, // Remove this in production
    });

  } catch (error) {

    console.error(
      "FORGOT PASSWORD ERROR:",
      error
    );

    return sendError(
      res,
      "Unable to process request.",
      500,
      error.message
    );
  }
};
// =====================================================
// RESET PASSWORD
// =====================================================
exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;

    const {
      password,
      confirmPassword,
    } = req.body;

    //---------------------------------------
    // Validation
    //---------------------------------------

    if (!password || !confirmPassword) {
      return sendError(
        res,
        "Password and confirm password are required.",
        400
      );
    }

    if (password !== confirmPassword) {
      return sendError(
        res,
        "Passwords do not match.",
        400
      );
    }

    const passwordError =
      validatePassword(password);

    if (passwordError) {
      return sendError(
        res,
        passwordError,
        400
      );
    }

    //---------------------------------------
    // Hash Token
    //---------------------------------------

    const crypto = require("crypto");

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    //---------------------------------------
    // Find User
    //---------------------------------------

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return sendError(
        res,
        "Reset token is invalid or has expired.",
        400
      );
    }

    //---------------------------------------
    // Save New Password
    //---------------------------------------

    user.password =
      await bcrypt.hash(password, 10);

    user.resetPasswordToken =
      undefined;

    user.resetPasswordExpire =
      undefined;

    await user.save();

    //---------------------------------------
    // Generate Login Token
    //---------------------------------------

    const jwtToken =
      generateToken(user);

    //---------------------------------------
    // Success
    //---------------------------------------

    return res.status(200).json({
      success: true,
      message:
        "Password reset successful.",
      token: jwtToken,
      user: sanitizeUser(user),
    });

  } catch (error) {

    console.error(
      "RESET PASSWORD ERROR:",
      error
    );

    return sendError(
      res,
      "Unable to reset password.",
      500,
      error.message
    );
  }
};
exports.uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, "Please upload an image.", 400);
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return sendError(res, "User not found.", 404);
    }

    user.profilePicture = `/uploads/${req.file.filename}`;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully.",
      profilePicture: user.profilePicture,
    });

  } catch (error) {
    console.error(error);

    return sendError(
      res,
      "Unable to upload profile picture.",
      500,
      error.message
    );
  }
};