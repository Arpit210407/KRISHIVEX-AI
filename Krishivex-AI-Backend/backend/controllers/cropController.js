const CropRecommendation =
  require("../models/CropRecommendation");

const Activity =
  require("../models/Activity");

// ==========================================
// GET CROP RECOMMENDATION
// POST /api/crop
// LOGGED-IN FARMER ONLY
// ==========================================
exports.getRecommendation =
  async (req, res) => {
    try {
      const {
        soil,
        season,
        temperature,
        rainfall,
        state,
        district,
        area,
      } = req.body;

      // ======================================
      // VALIDATION
      // ======================================
      if (!soil || !season) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Soil and season are required.",
          });
      }

      let recommendation = {};

      // ======================================
      // WHEAT
      // ======================================
      if (
        soil === "Black Soil" &&
        season === "Rabi"
      ) {
        recommendation = {
          crop: "🌾 Wheat",
          confidence: "95%",
          profit:
            "₹45,000 / Acre",
          water: "Medium",
          duration: "120 Days",
          fertilizer:
            "NPK 20:20:0",
          irrigation:
            "Every 10 Days",
        };
      }

      // ======================================
      // RICE
      // ======================================
      else if (
        soil === "Clay Soil" &&
        Number(rainfall) > 150
      ) {
        recommendation = {
          crop: "🌾 Rice",
          confidence: "94%",
          profit:
            "₹55,000 / Acre",
          water: "High",
          duration: "135 Days",
          fertilizer:
            "Urea + DAP",
          irrigation:
            "Keep Field Wet",
        };
      }

      // ======================================
      // MAIZE
      // ======================================
      else if (
        soil === "Sandy Soil"
      ) {
        recommendation = {
          crop: "🌽 Maize",
          confidence: "90%",
          profit:
            "₹38,000 / Acre",
          water: "Low",
          duration: "95 Days",
          fertilizer:
            "NPK 10:26:26",
          irrigation:
            "Weekly",
        };
      }

      // ======================================
      // COTTON
      // ======================================
      else if (
        soil === "Loamy Soil" &&
        Number(temperature) > 25
      ) {
        recommendation = {
          crop: "🌱 Cotton",
          confidence: "92%",
          profit:
            "₹60,000 / Acre",
          water: "Medium",
          duration: "180 Days",
          fertilizer:
            "Potash + Urea",
          irrigation:
            "Every 7 Days",
        };
      }

      // ======================================
      // DEFAULT
      // ======================================
      else {
        recommendation = {
          crop:
            "🌾 Mixed Crops",
          confidence: "80%",
          profit:
            "Depends on Market",
          water: "Medium",
          duration: "120 Days",
          fertilizer:
            "Organic Compost",
          irrigation:
            "As Required",
        };
      }

      // ======================================
      // SAVE RECOMMENDATION FOR
      // CURRENT LOGGED-IN FARMER
      // ======================================
      const savedRecommendation =
        await CropRecommendation.create({
          // Farmer ownership
          user: req.user.id,

          soil,
          season,

          state:
            state || "",

          district:
            district || "",

          area:
            area || "",

          temperature:
            temperature || "",

          rainfall:
            rainfall || "",

          crop:
            recommendation.crop,

          confidence:
            recommendation.confidence,

          profit:
            recommendation.profit,

          water:
            recommendation.water,

          duration:
            recommendation.duration,

          fertilizer:
            recommendation.fertilizer,

          irrigation:
            recommendation.irrigation,
        });

      // ======================================
      // CREATE ACTIVITY FOR SAME FARMER
      // ======================================
      await Activity.create({
        user: req.user.id,

        type:
          "Crop Recommendation",

        icon: "🌾",

        message:
          `Recommended ${recommendation.crop}`,

        referenceId:
          savedRecommendation._id,
      });

      // ======================================
      // RESPONSE
      // ======================================
      return res
        .status(200)
        .json({
          ...recommendation,

          recommendationId:
            savedRecommendation._id,
        });
    } catch (error) {
      console.error(
        "CROP RECOMMENDATION ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to generate crop recommendation.",

          error:
            error.message,
        });
    }
  };

// ==========================================
// GET CURRENT FARMER'S HISTORY
// GET /api/crop/history
// ==========================================
exports.getHistory =
  async (req, res) => {
    try {
      const history =
        await CropRecommendation
          .find({
            user: req.user.id,
          })
          .sort({
            createdAt: -1,
          });

      return res
        .status(200)
        .json(history);
    } catch (error) {
      console.error(
        "GET CROP HISTORY ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to load recommendation history.",

          error:
            error.message,
        });
    }
  };

// ==========================================
// SEARCH CURRENT FARMER'S HISTORY
// GET /api/crop/search?keyword=wheat
// ==========================================
exports.searchHistory =
  async (req, res) => {
    try {
      const keyword =
        req.query.keyword?.trim() ||
        "";

      const history =
        await CropRecommendation
          .find({
            // IMPORTANT:
            // Always filter by current farmer
            user: req.user.id,

            $or: [
              {
                crop: {
                  $regex:
                    keyword,

                  $options:
                    "i",
                },
              },

              {
                soil: {
                  $regex:
                    keyword,

                  $options:
                    "i",
                },
              },

              {
                state: {
                  $regex:
                    keyword,

                  $options:
                    "i",
                },
              },

              {
                district: {
                  $regex:
                    keyword,

                  $options:
                    "i",
                },
              },
            ],
          })
          .sort({
            createdAt: -1,
          });

      return res
        .status(200)
        .json(history);
    } catch (error) {
      console.error(
        "SEARCH CROP HISTORY ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to search recommendation history.",

          error:
            error.message,
        });
    }
  };

// ==========================================
// DELETE CURRENT FARMER'S RECORD
// DELETE /api/crop/:id
// ==========================================
exports.deleteHistory =
  async (req, res) => {
    try {
      // Delete only if the record belongs
      // to the currently logged-in farmer
      const deletedRecommendation =
        await CropRecommendation
          .findOneAndDelete({
            _id:
              req.params.id,

            user:
              req.user.id,
          });

      if (
        !deletedRecommendation
      ) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Recommendation not found or you do not have permission to delete it.",
          });
      }

      // Delete the related activity
      // belonging to the same farmer
      await Activity.deleteMany({
        user:
          req.user.id,

        referenceId:
          deletedRecommendation._id,

        type:
          "Crop Recommendation",
      });

      return res
        .status(200)
        .json({
          success: true,

          message:
            "Recommendation deleted successfully.",

          deletedId:
            deletedRecommendation._id,
        });
    } catch (error) {
      console.error(
        "DELETE CROP HISTORY ERROR:",
        error
      );

      if (
        error.name ===
        "CastError"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Invalid recommendation ID.",
          });
      }

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to delete recommendation.",

          error:
            error.message,
        });
    }
  };