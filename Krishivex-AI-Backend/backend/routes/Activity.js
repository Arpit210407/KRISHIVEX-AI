const express = require("express");
const router = express.Router();

const Activity = require("../models/Activity");
const  { auth } = require("../middleware/auth");

// ==========================================
// GET LOGGED-IN FARMER'S ACTIVITIES
// GET /api/activity
// ==========================================
router.get(
  "/",
  auth,
  async (req, res) => {
    try {
      const activities =
        await Activity.find({
          user: req.user.id,
        })
          .sort({
            createdAt: -1,
          })
          .limit(50);

      return res
        .status(200)
        .json(activities);
    } catch (error) {
      console.error(
        "GET ACTIVITIES ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to fetch activities",
          error: error.message,
        });
    }
  }
);

// ==========================================
// CREATE ACTIVITY FOR LOGGED-IN FARMER
// POST /api/activity
// ==========================================
router.post(
  "/",
  auth,
  async (req, res) => {
    try {
      const {
        type,
        message,
        icon,
        referenceId,
      } = req.body;

      // Validate required fields
      if (!type || !message) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Activity type and message are required",
          });
      }

      const activity =
        await Activity.create({
          // Automatically assign
          // logged-in farmer
          user: req.user.id,

          type: type.trim(),

          message:
            message.trim(),

          icon:
            icon || "📌",

          referenceId:
            referenceId || null,
        });

      return res
        .status(201)
        .json({
          success: true,
          message:
            "Activity created successfully",
          activity,
        });
    } catch (error) {
      console.error(
        "CREATE ACTIVITY ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to create activity",
          error: error.message,
        });
    }
  }
);

// ==========================================
// DELETE ONE SPECIFIC ACTIVITY
// ONLY OWNER CAN DELETE
// DELETE /api/activity/:id
// ==========================================
router.delete(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const activity =
        await Activity.findOneAndDelete({
          _id: req.params.id,

          // Important security check:
          // activity must belong to
          // logged-in farmer
          user: req.user.id,
        });

      if (!activity) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Activity not found or you do not have permission to delete it",
          });
      }

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Activity deleted successfully",
          deletedId:
            activity._id,
        });
    } catch (error) {
      console.error(
        "DELETE ACTIVITY ERROR:",
        error
      );

      // Invalid MongoDB ID
      if (
        error.name ===
        "CastError"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid activity ID",
          });
      }

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to delete activity",
          error: error.message,
        });
    }
  }
);

// ==========================================
// DELETE ALL ACTIVITIES
// ONLY LOGGED-IN FARMER'S ACTIVITIES
// DELETE /api/activity
// ==========================================
router.delete(
  "/",
  auth,
  async (req, res) => {
    try {
      const result =
        await Activity.deleteMany({
          user: req.user.id,
        });

      return res
        .status(200)
        .json({
          success: true,

          message:
            "Your activity history was cleared successfully",

          deletedCount:
            result.deletedCount,
        });
    } catch (error) {
      console.error(
        "DELETE ALL ACTIVITIES ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to clear activity history",
          error: error.message,
        });
    }
  }
);

module.exports = router;