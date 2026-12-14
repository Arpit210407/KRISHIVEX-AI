const DiseaseHistory = require("../models/DiseaseHistory");

exports.getDashboard = async (req, res) => {
  try {
    // Latest disease detection
    const latestDisease = await DiseaseHistory.findOne().sort({
      createdAt: -1,
    });

    // Total AI predictions
    const totalPredictions = await DiseaseHistory.countDocuments();

    res.json({
      cropHealth: latestDisease
        ? latestDisease.disease
        : "No Data",

      totalPredictions,

      mandiPrice: "₹2450/q"
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({ 
      message: "Dashboard Error",
    });
  }
};