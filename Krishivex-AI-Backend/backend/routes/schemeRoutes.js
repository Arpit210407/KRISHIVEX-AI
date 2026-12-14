const express =
  require("express");

const mongoose =
  require("mongoose");

const router =
  express.Router();

const Scheme =
  require("../models/Scheme");

// ==========================================
// GET ALL FARMER SCHEMES
// GET /api/schemes
//
// Examples:
// /api/schemes
// /api/schemes?search=kisan
// /api/schemes?state=Uttar Pradesh
// /api/schemes?category=Financial Support
// ==========================================
router.get(
  "/",
  async (req, res) => {
    try {
      const {
        search = "",
        state = "",
        category = "",
        status = "Active",
      } = req.query;

      // ======================================
      // BUILD FILTER
      // ======================================
      const filter = {};

      // Status
      if (
        status &&
        status !== "All"
      ) {
        filter.status =
          status;
      }

      // ======================================
      // SEARCH
      // ======================================
      if (search.trim()) {
        const searchText =
          search.trim();

        filter.$or = [
          {
            name: {
              $regex:
                searchText,

              $options:
                "i",
            },
          },

          {
            description: {
              $regex:
                searchText,

              $options:
                "i",
            },
          },

          {
            ministry: {
              $regex:
                searchText,

              $options:
                "i",
            },
          },

          {
            category: {
              $regex:
                searchText,

              $options:
                "i",
            },
          },

          {
            benefits: {
              $regex:
                searchText,

              $options:
                "i",
            },
          },
        ];
      }

      // ======================================
      // STATE FILTER
      // ======================================
      if (
        state &&
        state !== "All"
      ) {
        filter.state = {
          $in: [
            state,
            "All India",
          ],
        };
      }

      // ======================================
      // CATEGORY FILTER
      // ======================================
      if (
        category &&
        category !== "All"
      ) {
        filter.category =
          category;
      }

      // ======================================
      // FETCH SCHEMES
      // ======================================
      const schemes =
        await Scheme.find(
          filter
        )
          .sort({
            isFeatured: -1,
            updatedAt: -1,
          })
          .lean();

      // ======================================
      // GET ACTUAL LAST UPDATE TIME
      // ======================================
      const latestScheme =
        await Scheme.findOne()
          .sort({
            updatedAt: -1,
          })
          .select(
            "updatedAt"
          )
          .lean();

      // ======================================
      // RESPONSE
      // ======================================
      return res
        .status(200)
        .json({
          success: true,

          count:
            schemes.length,

          lastUpdated:
            latestScheme
              ?.updatedAt ||
            null,

          schemes,
        });
    } catch (error) {
      console.error(
        "GET SCHEMES ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to load government schemes.",

          error:
            error.message,
        });
    }
  }
);

// ==========================================
// GET ONE SCHEME
// GET /api/schemes/:id
// ==========================================
router.get(
  "/:id",
  async (req, res) => {
    try {
      // ======================================
      // VALIDATE MONGODB ID
      // ======================================
      if (
        !mongoose.Types
          .ObjectId
          .isValid(
            req.params.id
          )
      ) {
        return res
          .status(400)
          .json({
            success: false,

            message:
              "Invalid scheme ID.",
          });
      }

      // ======================================
      // FIND SCHEME
      // ======================================
      const scheme =
        await Scheme.findById(
          req.params.id
        ).lean();

      if (!scheme) {
        return res
          .status(404)
          .json({
            success: false,

            message:
              "Scheme not found.",
          });
      }

      // ======================================
      // RESPONSE
      // ======================================
      return res
        .status(200)
        .json({
          success: true,

          scheme,
        });
    } catch (error) {
      console.error(
        "GET SINGLE SCHEME ERROR:",
        error
      );

      return res
        .status(500)
        .json({
          success: false,

          message:
            "Unable to load scheme.",

          error:
            error.message,
        });
    }
  }
);

module.exports = router;