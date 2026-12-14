import { useEffect, useState } from "react";
import api from "../services/api";

function WeatherWidget() {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    getWeather();

    const interval = setInterval(() => {
      getWeather();
    }, 600000); // Refresh every 10 minutes

    return () => clearInterval(interval);
  }, []);

  const getWeather = () => {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;

          const res = await api.get(
            `/weather/location?lat=${latitude}&lon=${longitude}`
          );

          setWeather(res.data);
        } catch (err) {
          console.error(err);
        }
      },
      (err) => console.log(err)
    );
  };

  if (!weather) {
    return (
      <div className="weather-widget">
        <h3>🌦 Loading Weather...</h3>
      </div>
    );
  }

  return (
    <div className="weather-widget">
      <div className="weather-top">
        <div>
          <h2>{weather.main.temp}°C</h2>
          <p>{weather.weather[0].main}</p>
        </div>

        <div className="weather-icon">
          🌤
        </div>
      </div>

      <hr />

      <p>📍 {weather.name}</p>
      <p>💧 Humidity: {weather.main.humidity}%</p>
      <p>🌬 Wind: {weather.wind.speed} m/s</p>
      <p>🌡 Feels Like: {weather.main.feels_like}°C</p>
    </div>
  );
}

export default WeatherWidget;