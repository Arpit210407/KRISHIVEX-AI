const User = require("../models/User");

// =======================================================
// GET ALL USERS
// GET /api/admin/users
// =======================================================

exports.getUsers = async (req, res) => {
  try {
    const { search = "" } = req.query;

    const query = search
      ? {
          $or: [
            { name: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { role: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err) {
    console.error("GET USERS:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// GET USER DETAILS
// GET /api/admin/users/details/:id
// =======================================================

exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (err) {
    console.error("GET USER DETAILS:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// GET USERS BY ROLE
// GET /api/admin/users/:role
// =======================================================

exports.getByRole = async (req, res) => {
  try {
    const users = await User.find({
      role: req.params.role,
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err) {
    console.error("GET USERS BY ROLE:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// BLOCK / UNBLOCK USER
// PUT /api/admin/users/block/:id
// =======================================================

exports.toggleBlock = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot block your own account.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isBlocked = !user.isBlocked;

    await user.save();

    res.json({
      success: true,
      message: user.isBlocked
        ? "User blocked successfully"
        : "User unblocked successfully",
      user,
    });
  } catch (err) {
    console.error("BLOCK USER:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// DELETE USER
// DELETE /api/admin/users/:id
// =======================================================

exports.deleteUser = async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    console.error("DELETE USER:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =======================================================
// ADMIN USER STATISTICS
// GET /api/admin/users/statistics
// =======================================================

exports.getUserStatistics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const farmers = await User.countDocuments({
      role: "farmer",
    });

    const sellers = await User.countDocuments({
      role: "seller",
    });

    const admins = await User.countDocuments({
      role: "admin",
    });

    const blockedUsers = await User.countDocuments({
      isBlocked: true,
    });

    const activeUsers = totalUsers - blockedUsers;

    res.json({
      success: true,
      statistics: {
        totalUsers,
        farmers,
        sellers,
        admins,
        activeUsers,
        blockedUsers,
      },
    });
  } catch (err) {
    console.error("USER STATISTICS:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};