const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const YieldRecord =
  require("../models/YieldRecord");

const { auth }=
  require("../middleware/auth");

// ==========================================
// TEST YIELD API
// GET /api/yield
// LOGGED-IN USER ONLY
// ==========================================
router.get(
  "/",
  auth,
  (req, res) => {
    res.json({
      success: true,
      message:
        "Yield API is working",
      userId:
        req.user.id,
    });
  }
);

// ==========================================
// GET CURRENT FARMER'S YIELD RECORDS
// GET /api/yield/records
// ==========================================
router.get(
  "/records",
  auth,
  async (req, res) => {
    try {
      const records =
        await YieldRecord.find({
          user: req.user.id,
        }).sort({
          createdAt: -1,
        });

      return res
        .status(200)
        .json(records);
    } catch (error) {
      console.error(
        "GET YIELD RECORDS ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to load yield records",
          error:
            error.message,
        });
    }
  }
);

// ==========================================
// CURRENT FARMER'S CROP-WISE ANALYSIS
// GET /api/yield/crop-analysis
// ==========================================
router.get(
  "/crop-analysis",
  auth,
  async (req, res) => {
    try {
      // Convert logged-in user's ID
      // to MongoDB ObjectId for aggregation
      const userObjectId =
        new mongoose.Types.ObjectId(
          req.user.id
        );

      const analysis =
        await YieldRecord.aggregate([
          // IMPORTANT:
          // Only current farmer's records
          {
            $match: {
              user:
                userObjectId,
            },
          },

          // Group farmer's records
          // crop-wise
          {
            $group: {
              _id: "$crop",

              averageYield: {
                $avg:
                  "$predictedYield",
              },

              highestYield: {
                $max:
                  "$predictedYield",
              },

              lowestYield: {
                $min:
                  "$predictedYield",
              },

              predictions: {
                $sum: 1,
              },

              totalArea: {
                $sum: "$area",
              },
            },
          },

          // Highest average yield first
          {
            $sort: {
              averageYield: -1,
            },
          },
        ]);

      return res
        .status(200)
        .json(analysis);
    } catch (error) {
      console.error(
        "YIELD ANALYSIS ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to load crop analysis",
          error:
            error.message,
        });
    }
  }
);

// ==========================================
// SAVE NEW CROP YIELD RECORD
// POST /api/yield
// CURRENT FARMER ONLY
// ==========================================
router.post(
  "/",
  auth,
  async (req, res) => {
    try {
      console.log(
        "Yield data received:",
        req.body
      );

      console.log(
        "Logged-in farmer:",
        req.user.id
      );

      const {
        crop,
        state,
        district,
        season,
        area,
        predictedYield,
        unit,
      } = req.body;

      // ======================================
      // REQUIRED FIELD VALIDATION
      // ======================================
      if (
        !crop ||
        !season ||
        area === undefined ||
        predictedYield ===
          undefined
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Crop, season, area and predicted yield are required",
          });
      }

      const numericArea =
        Number(area);

      const numericYield =
        Number(
          predictedYield
        );

      // ======================================
      // AREA VALIDATION
      // ======================================
      if (
        Number.isNaN(
          numericArea
        ) ||
        numericArea <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Farm area must be a valid number greater than 0",
          });
      }

      // ======================================
      // YIELD VALIDATION
      // ======================================
      if (
        Number.isNaN(
          numericYield
        ) ||
        numericYield < 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Expected yield must be a valid number",
          });
      }

      // ======================================
      // CREATE FARMER-SPECIFIC RECORD
      // ======================================
      const record =
        await YieldRecord.create({
          // Owner
          user:
            req.user.id,

          crop:
            crop.trim(),

          state:
            state?.trim() ||
            "",

          district:
            district?.trim() ||
            "",

          season:
            season.trim(),

          area:
            numericArea,

          predictedYield:
            numericYield,

          unit:
            unit ||
            "quintal/hectare",
        });

      return res
        .status(201)
        .json({
          success: true,
          message:
            "Crop yield data saved successfully",
          record,
        });
    } catch (error) {
      console.error(
        "SAVE YIELD ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to save crop yield data",
          error:
            error.message,
        });
    }
  }
);

// ==========================================
// UPDATE ONE YIELD RECORD
// PUT /api/yield/:id
// ONLY OWNER CAN UPDATE
// ==========================================
router.put(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const {
        crop,
        state,
        district,
        season,
        area,
        predictedYield,
        unit,
      } = req.body;

      // ======================================
      // REQUIRED FIELD VALIDATION
      // ======================================
      if (
        !crop ||
        !season ||
        area === undefined ||
        predictedYield ===
          undefined
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Crop, season, area and predicted yield are required",
          });
      }

      const numericArea =
        Number(area);

      const numericYield =
        Number(
          predictedYield
        );

      // ======================================
      // AREA VALIDATION
      // ======================================
      if (
        Number.isNaN(
          numericArea
        ) ||
        numericArea <= 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Farm area must be greater than 0",
          });
      }

      // ======================================
      // YIELD VALIDATION
      // ======================================
      if (
        Number.isNaN(
          numericYield
        ) ||
        numericYield < 0
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Expected yield must be a valid number",
          });
      }

      // ======================================
      // UPDATE ONLY CURRENT FARMER'S RECORD
      // ======================================
      const updatedRecord =
        await YieldRecord
          .findOneAndUpdate(
            {
              _id:
                req.params.id,

              // Security:
              // must belong to
              // current farmer
              user:
                req.user.id,
            },

            {
              crop:
                crop.trim(),

              state:
                state?.trim() ||
                "",

              district:
                district?.trim() ||
                "",

              season:
                season.trim(),

              area:
                numericArea,

              predictedYield:
                numericYield,

              unit:
                unit ||
                "quintal/hectare",
            },

            {
              new: true,
              runValidators: true,
            }
          );

      if (!updatedRecord) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Yield record not found or you do not have permission to update it",
          });
      }

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Yield record updated successfully",
          record:
            updatedRecord,
        });
    } catch (error) {
      console.error(
        "UPDATE YIELD ERROR:",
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
              "Invalid yield record ID",
          });
      }

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to update yield record",
          error:
            error.message,
        });
    }
  }
);

// ==========================================
// DELETE ONE YIELD RECORD
// DELETE /api/yield/:id
// ONLY OWNER CAN DELETE
// ==========================================
router.delete(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const deletedRecord =
        await YieldRecord
          .findOneAndDelete({
            _id:
              req.params.id,

            // Security:
            // must belong to
            // current farmer
            user:
              req.user.id,
          });

      if (!deletedRecord) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Yield record not found or you do not have permission to delete it",
          });
      }

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Yield record deleted successfully",
          deletedId:
            deletedRecord._id,
        });
    } catch (error) {
      console.error(
        "DELETE YIELD ERROR:",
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
              "Invalid yield record ID",
          });
      }

      return res
        .status(500)
        .json({
          success: false,
          message:
            "Failed to delete yield record",
          error:
            error.message,
        });
    }
  }
);

module.exports = router;