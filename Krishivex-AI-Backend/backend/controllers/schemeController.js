const Scheme = require("../models/Scheme");

// ===============================
// Get All Schemes
// ===============================
exports.getAllSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find().sort({ title: 1 });

    res.status(200).json(schemes);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Get Featured Schemes
// ===============================
exports.getFeaturedSchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find({ featured: true });

    res.status(200).json(schemes);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Search Scheme
// ===============================
exports.searchSchemes = async (req, res) => {
  try {
    const keyword = req.query.q || "";

    const schemes = await Scheme.find({
      title: {
        $regex: keyword,
        $options: "i",
      },
    });

    res.status(200).json(schemes);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Get Schemes By Category
// ===============================
exports.getCategorySchemes = async (req, res) => {
  try {
    const schemes = await Scheme.find({
      category: req.params.category,
    });

    res.status(200).json(schemes);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Get Scheme By ID
// ===============================
exports.getSchemeById = async (req, res) => {
  try {
    const scheme = await Scheme.findById(req.params.id);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    res.status(200).json(scheme);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Add New Scheme
// ===============================
exports.createScheme = async (req, res) => {
  try {
    const scheme = await Scheme.create(req.body);

    res.status(201).json({
      success: true,
      message: "Scheme created successfully",
      scheme,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Update Scheme
// ===============================
exports.updateScheme = async (req, res) => {
  try {
    const scheme = await Scheme.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Scheme updated",
      scheme,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Delete Scheme
// ===============================
exports.deleteScheme = async (req, res) => {
  try {
    const scheme = await Scheme.findByIdAndDelete(req.params.id);

    if (!scheme) {
      return res.status(404).json({
        success: false,
        message: "Scheme not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Scheme deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};