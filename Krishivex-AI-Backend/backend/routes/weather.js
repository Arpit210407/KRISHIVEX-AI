const express = require("express");

const router = express.Router();

const {
  getWeatherByLocation,
  getForecastByLocation,
} = require("../controllers/weatherController");

router.get("/location", getWeatherByLocation);

router.get("/forecast/location", getForecastByLocation);

module.exports = router;