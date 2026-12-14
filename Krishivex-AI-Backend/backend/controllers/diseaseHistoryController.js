const DiseaseHistory = require("../models/DiseaseHistory");

// Get all history
exports.getHistory = async (req, res) => {
  try {
    const history = await DiseaseHistory.find().sort({
      createdAt: -1,
    });

    res.json(history);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// Delete history
exports.deleteHistory = async (req, res) => {
  try {
    await DiseaseHistory.findByIdAndDelete(req.params.id);

    res.json({
      message: "Deleted Successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};