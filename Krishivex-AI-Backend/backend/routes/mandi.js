const express = require("express");
const router = express.Router();

const MandiPrice = require("../models/MandiPrice");

/*
=====================================
GET ALL MANDI DATA
=====================================
*/
router.get("/", async (req, res) => {
  try {
    const prices = await MandiPrice.find().sort({
      arrival_date: -1,
    });

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
=====================================
SEARCH BY CROP
/api/mandi/search?crop=wheat
=====================================
*/
router.get("/search", async (req, res) => {
  try {
    const crop = req.query.crop || "";

    const prices = await MandiPrice.find({
      commodity: {
        $regex: crop,
        $options: "i",
      },
    });

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
=====================================
FILTER BY STATE
/api/mandi/state/Uttar Pradesh
=====================================
*/
router.get("/state/:state", async (req, res) => {
  try {
    const prices = await MandiPrice.find({
      state: req.params.state,
    });

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
=====================================
FILTER BY DISTRICT
=====================================
*/
router.get("/district/:district", async (req, res) => {
  try {
    const prices = await MandiPrice.find({
      district: req.params.district,
    });

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
=====================================
FILTER BY MARKET
=====================================
*/
router.get("/market/:market", async (req, res) => {
  try {
    const prices = await MandiPrice.find({
      market: req.params.market,
    });

    res.json(prices);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
=====================================
GET SINGLE RECORD
=====================================
*/
router.get("/:id", async (req, res) => {
  try {
    const price = await MandiPrice.findById(req.params.id);

    if (!price) {
      return res.status(404).json({
        message: "Record not found",
      });
    }

    res.json(price);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

module.exports = router;