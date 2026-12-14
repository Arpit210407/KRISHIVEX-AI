const axios = require("axios");

const API_KEY = process.env.OPENWEATHER_API_KEY;

// Current Weather
exports.getWeatherByLocation = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          lat,
          lon,
          units: "metric",
          appid: API_KEY,
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Weather Error",
    });
  }
};

// 5 Day Forecast
exports.getForecastByLocation = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          lat,
          lon,
          units: "metric",
          appid: API_KEY,
        },
      }
    );

    res.json(response.data);
  } catch (err) {
    console.log(err.message);

    res.status(500).json({
      message: "Forecast Error",
    });
  }
};