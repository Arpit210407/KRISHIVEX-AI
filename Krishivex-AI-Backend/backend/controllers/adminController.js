const User = require("../models/User");

// ======================================================
// GET ALL FARMERS
// GET /api/admin/farmers
// ======================================================

exports.getFarmers = async (req, res) => {
  try {
    const farmers = await User.find({ role: "farmer" })
      .select("-password")
      .sort({ createdAt: -1 });

    const data = farmers.map((farmer) => ({
      _id: farmer._id,
      name: farmer.name,
      email: farmer.email,
      mobile: farmer.mobile,

      profilePicture:
        farmer.profilePicture || "",

      state: farmer.state,

      district: farmer.district,

      village: farmer.village,

      farmArea: farmer.farmArea,

      farmAreaUnit: farmer.farmAreaUnit,

      preferredCrops:
        farmer.preferredCrops || [],

      experience: farmer.experience,

      isActive: farmer.isActive,

      isBlocked: farmer.isBlocked,

      isApproved: farmer.isApproved,

      emailVerified:
        farmer.emailVerified,

      lastLogin: farmer.lastLogin,

      joined: farmer.createdAt,
    }));

    return res.status(200).json({
      success: true,
      total: data.length,
      farmers: data,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to load farmers.",
    });

  }
};
// ======================================================
// BLOCK FARMER
// PUT /api/admin/farmers/:id/block
// ======================================================

exports.blockFarmer = async (req, res) => {

  try {

    const farmer = await User.findOne({
      _id: req.params.id,
      role: "farmer",
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    farmer.isBlocked = true;
    farmer.isActive = false;

    await farmer.save();

    return res.status(200).json({
      success: true,
      message: "Farmer blocked successfully.",
      farmer,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to block farmer.",
    });

  }

};

// ======================================================
// UNBLOCK FARMER
// PUT /api/admin/farmers/:id/unblock
// ======================================================

exports.unblockFarmer = async (req, res) => {

  try {

    const farmer = await User.findOne({
      _id: req.params.id,
      role: "farmer",
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    farmer.isBlocked = false;
    farmer.isActive = true;

    await farmer.save();

    return res.status(200).json({
      success: true,
      message: "Farmer unblocked successfully.",
      farmer,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to unblock farmer.",
    });

  }

};

// ======================================================
// APPROVE FARMER
// PUT /api/admin/farmers/:id/approve
// ======================================================

exports.approveFarmer = async (req, res) => {

  try {

    const farmer = await User.findOne({
      _id: req.params.id,
      role: "farmer",
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    farmer.isApproved = true;

    await farmer.save();

    return res.status(200).json({
      success: true,
      message: "Farmer approved successfully.",
      farmer,
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve farmer.",
    });

  }

};

exports.getSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: "seller" })
      .select("-password")
      .sort({ createdAt: -1 });

    const stats = {
      total: await User.countDocuments({ role: "seller" }),
      pending: await User.countDocuments({
        role: "seller",
        shopStatus: "pending",
      }),
      approved: await User.countDocuments({
        role: "seller",
        shopStatus: "approved",
      }),
      rejected: await User.countDocuments({
        role: "seller",
        shopStatus: "rejected",
      }),
      blocked: await User.countDocuments({
        role: "seller",
        isBlocked: true,
      }),
    };

    res.status(200).json({
      success: true,
      sellers,
      stats,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch sellers.",
    });
  }
};
// ======================================================
// APPROVE SELLER
// PUT /api/admin/sellers/:id/approve
// ======================================================

exports.approveSeller = async (req, res) => {
  try {
    const seller = await User.findOne({
      _id: req.params.id,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    seller.shopStatus = "approved";
    seller.rejectionReason = "";
    seller.shopVerifiedAt = new Date();

    await seller.save();

    return res.status(200).json({
      success: true,
      message: "Seller approved successfully.",
      seller,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to approve seller.",
    });
  }
};
// ======================================================
// REJECT SELLER
// PUT /api/admin/sellers/:id/reject
// ======================================================

exports.rejectSeller = async (req, res) => {
  try {
    const { reason } = req.body;

    const seller = await User.findOne({
      _id: req.params.id,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    seller.shopStatus = "rejected";
    seller.rejectionReason = reason || "Rejected by Admin";

    await seller.save();

    return res.status(200).json({
      success: true,
      message: "Seller rejected successfully.",
      seller,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to reject seller.",
    });
  }
};
// ======================================================
// BLOCK SELLER
// PUT /api/admin/sellers/:id/block
// ======================================================

exports.blockSeller = async (req, res) => {
  try {
    const seller = await User.findOne({
      _id: req.params.id,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    seller.isBlocked = true;
    seller.isActive = false;

    await seller.save();

    return res.status(200).json({
      success: true,
      message: "Seller blocked successfully.",
      seller,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to block seller.",
    });
  }
};
// ======================================================
// UNBLOCK SELLER
// PUT /api/admin/sellers/:id/unblock
// ======================================================

exports.unblockSeller = async (req, res) => {
  try {
    const seller = await User.findOne({
      _id: req.params.id,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    seller.isBlocked = false;
    seller.isActive = true;

    await seller.save();

    return res.status(200).json({
      success: true,
      message: "Seller unblocked successfully.",
      seller,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to unblock seller.",
    });
  }
};
// ======================================================
// DELETE SELLER
// DELETE /api/admin/sellers/:id
// ======================================================

exports.deleteSeller = async (req, res) => {
  try {
    const seller = await User.findOne({
      _id: req.params.id,
      role: "seller",
    });

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found.",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Seller deleted successfully.",
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete seller.",
    });
  }
};
// ======================================================
// DELETE FARMER
// DELETE /api/admin/farmers/:id
// ======================================================

exports.deleteFarmer = async (req, res) => {

  try {

    const farmer = await User.findOne({
      _id: req.params.id,
      role: "farmer",
    });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Farmer deleted successfully.",
    });

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete farmer.",
    });

  }

};

