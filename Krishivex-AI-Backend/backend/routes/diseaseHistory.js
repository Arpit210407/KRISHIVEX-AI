const express = require("express");
const router = express.Router();

const DiseaseHistory =
  require("../models/DiseaseHistory");

const Activity =
  require("../models/Activity");

const {auth} =
  require("../middleware/auth");

// ==========================================
// GET LOGGED-IN FARMER'S DISEASE HISTORY
// GET /api/disease-history
// ==========================================
router.get(
  "/",
  auth,
  async (req, res) => {
    try {
      const history =
        await DiseaseHistory.find({
          user: req.user.id,
        }).sort({
          createdAt: -1,
        });

      return res
        .status(200)
        .json(history);
    } catch (error) {
      console.error(
        "GET DISEASE HISTORY ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to fetch disease history",

          error:
            error.message,
        });
    }
  }
);

// ==========================================
// DELETE ONE DISEASE HISTORY RECORD
// ONLY THE OWNER CAN DELETE IT
// DELETE /api/disease-history/:id
// ==========================================
router.delete(
  "/:id",
  auth,
  async (req, res) => {
    try {
      // Find and delete only if the
      // record belongs to logged-in farmer
      const deletedRecord =
        await DiseaseHistory
          .findOneAndDelete({
            _id:
              req.params.id,

            user:
              req.user.id,
          });

      if (!deletedRecord) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "History record not found or you do not have permission to delete it",
          });
      }

      // Delete related Recent Activity
      // for the same farmer
      await Activity.deleteMany({
        user:
          req.user.id,

        referenceId:
          deletedRecord._id,

        type:
          "Disease Detection",
      });

      return res
        .status(200)
        .json({
          success: true,

          message:
            "Disease history deleted successfully",

          deletedId:
            deletedRecord._id,
        });
    } catch (error) {
      console.error(
        "DELETE DISEASE HISTORY ERROR:",
        error
      );

      // Invalid MongoDB ObjectId
      if (
        error.name ===
        "CastError"
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Invalid disease history ID",
          });
      }

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to delete disease history",

          error:
            error.message,
        });
    }
  }
);

// ==========================================
// DELETE ALL DISEASE HISTORY
// ONLY LOGGED-IN FARMER'S RECORDS
// DELETE /api/disease-history
// ==========================================
router.delete(
  "/",
  auth,
  async (req, res) => {
    try {
      // Delete only current farmer's
      // disease history
      const result =
        await DiseaseHistory.deleteMany({
          user: req.user.id,
        });

      // Delete only current farmer's
      // disease detection activities
      await Activity.deleteMany({
        user:
          req.user.id,

        type:
          "Disease Detection",
      });

      return res
        .status(200)
        .json({
          success: true,

          message:
            "Your disease history was cleared successfully",

          deletedCount:
            result.deletedCount,
        });
    } catch (error) {
      console.error(
        "CLEAR DISEASE HISTORY ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Failed to clear disease history",

          error:
            error.message,
        });
    }
  }
);

module.exports = router;