import {
  useCallback,
  useEffect,
  useState,
} from "react";

import Layout from "../components/Layout";
import api from "../services/api";

function Weather() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  const [loadingMessage, setLoadingMessage] = useState(
    "Detecting your location"
  );

  // ==========================================
  // FORMAT DESCRIPTION
  // ==========================================
  const formatDescription = (text) => {
    if (!text) {
      return "Weather information unavailable";
    }

    return text
      .split(" ")
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(" ");
  };

  // ==========================================
  // FORMAT FORECAST DATE
  // ==========================================
  const formatForecastDate = (dateText) => {
    if (!dateText) {
      return "";
    }

    const date = new Date(dateText);

    return date.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // ==========================================
  // FORMAT LAST UPDATED TIME
  // ==========================================
  const formatLastUpdated = () => {
    if (!lastUpdated) {
      return "";
    }

    return lastUpdated.toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
      }
    );
  };

  // ==========================================
  // GET WEATHER ICON
  // ==========================================
  const getWeatherIcon = (item) => {
    const iconCode =
      item?.weather?.[0]?.icon;

    if (iconCode) {
      return (
        <img
          src={`https://openweathermap.org/img/wn/${iconCode}@2x.png`}
          alt={
            item?.weather?.[0]?.description ||
            "Weather"
          }
          className="weather-api-icon"
        />
      );
    }

    return (
      <span className="weather-fallback-icon">
        🌦️
      </span>
    );
  };

  // ==========================================
  // GET CURRENT LOCATION AND WEATHER
  // ==========================================
  const getCurrentLocation = useCallback(() => {
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    setLoadingMessage(
      "Detecting your location"
    );

    // Check browser geolocation support
    if (!navigator.geolocation) {
      setError(
        "Geolocation is not supported by your browser."
      );

      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      // ======================================
      // LOCATION SUCCESS
      // ======================================
      async (position) => {
        try {
          const {
            latitude,
            longitude,
          } = position.coords;

          setLoadingMessage(
            "Fetching local weather"
          );

          // Fetch current weather and forecast
          // simultaneously
          const [
            currentWeatherResponse,
            forecastResponse,
          ] = await Promise.all([
            api.get(
              `/weather/location?lat=${latitude}&lon=${longitude}`
            ),

            api.get(
              `/weather/forecast/location?lat=${latitude}&lon=${longitude}`
            ),
          ]);

          // ==================================
          // CURRENT WEATHER
          // ==================================
          setWeather(
            currentWeatherResponse.data
          );

          // ==================================
          // FORECAST
          // ==================================
          const forecastList =
            forecastResponse.data?.list || [];

          setForecast(
            forecastList.slice(0, 5)
          );

          // Save update time
          setLastUpdated(new Date());
        } catch (requestError) {
          console.error(
            "WEATHER API ERROR:",
            requestError.response?.data ||
              requestError.message
          );

          setError(
            requestError.response?.data?.message ||
              "Unable to fetch weather information. Please check that the backend weather API is running."
          );
        } finally {
          setLoading(false);
        }
      },

      // ======================================
      // LOCATION ERROR
      // ======================================
      (locationError) => {
        console.error(
          "LOCATION ERROR:",
          locationError
        );

        let message =
          "Unable to detect your current location.";

        if (
          locationError.code ===
          locationError.PERMISSION_DENIED
        ) {
          message =
            "Location permission was denied. Please allow location access in your browser and try again.";
        } else if (
          locationError.code ===
          locationError.POSITION_UNAVAILABLE
        ) {
          message =
            "Your current location is unavailable. Please check your device location settings.";
        } else if (
          locationError.code ===
          locationError.TIMEOUT
        ) {
          message =
            "Location detection timed out. Please try again.";
        }

        setError(message);
        setLoading(false);
      },

      // ======================================
      // GEOLOCATION OPTIONS
      // ======================================
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 300000,
      }
    );
  }, []);

  // ==========================================
  // LOAD WEATHER WHEN PAGE OPENS
  // ==========================================
  useEffect(() => {
    getCurrentLocation();
  }, [getCurrentLocation]);

  // ==========================================
  // PAGE
  // ==========================================
  return (
    <Layout>
      <div className="weather-page">

        {/* ==================================
            PAGE HEADER
        ================================== */}
        <div className="weather-page-header">

          <div className="weather-page-header-left">

            <div className="weather-header-icon">
              🌦️
            </div>

            <div>
              <span className="weather-page-label">
                KRISHIMITRA AI WEATHER
              </span>

              <h1>
                Live Weather
              </h1>

              <p>
                Real-time local weather insights
                to help you make smarter farming
                decisions.
              </p>
            </div>

          </div>

          {!loading && weather && (
            <button
              type="button"
              className="weather-refresh-btn"
              onClick={getCurrentLocation}
            >
              <span>↻</span>
              Refresh Weather
            </button>
          )}

        </div>

        {/* ==================================
            PROFESSIONAL LOADING STATE
        ================================== */}
        {loading && (
          <div className="weather-loading-wrapper">

            <div className="weather-loading-card">

              {/* Animated Icon */}
              <div className="weather-loader-animation">

                <div className="weather-loader-ring">

                  <div className="weather-loader-inner">

                    <span>
                      {loadingMessage ===
                      "Detecting your location"
                        ? "📍"
                        : "🌦️"}
                    </span>

                  </div>

                </div>

              </div>

              {/* Loading Information */}
              <div className="weather-loading-content">

                <div className="weather-loading-top">

                  <span className="weather-loading-badge">
                    <span className="weather-live-dot" />
                    LIVE WEATHER
                  </span>

                </div>

                <h2>
                  {loadingMessage}

                  <span className="loading-dots">
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </span>
                </h2>

                <p>
                  {loadingMessage ===
                  "Detecting your location"
                    ? "Krishivex AI is securely detecting your current location to provide accurate local weather information."
                    : "Location detected successfully. We are retrieving the latest weather conditions and forecast for your area."}
                </p>

                {/* Progress Bar */}
                <div className="weather-loading-progress">

                  <div className="weather-loading-progress-bar" />

                </div>

                {/* Loading Status */}
                <div className="weather-loading-status">

                  <span>
                    {loadingMessage ===
                    "Detecting your location"
                      ? "📡 Requesting location data"
                      : "☁️ Connecting to weather service"}
                  </span>

                  <span className="weather-fetching-status">

                    <span className="weather-live-dot" />

                    Fetching

                  </span>

                </div>

              </div>

            </div>

            {/* Loading Skeleton */}
            <div className="weather-skeleton-grid">

              {[1, 2, 3, 4].map(
                (item) => (
                  <div
                    className="weather-skeleton-card"
                    key={item}
                  >
                    <div className="weather-skeleton-icon" />

                    <div className="weather-skeleton-content">

                      <div className="weather-skeleton-line large" />

                      <div className="weather-skeleton-line small" />

                    </div>
                  </div>
                )
              )}

            </div>

          </div>
        )}

        {/* ==================================
            ERROR STATE
        ================================== */}
        {!loading && error && (
          <div className="weather-error-card">

            <div className="weather-error-icon">
              📍
            </div>

            <div className="weather-error-content">

              <span className="weather-error-label">
                LOCATION OR WEATHER ERROR
              </span>

              <h2>
                Weather Unavailable
              </h2>

              <p>
                {error}
              </p>

              <button
                type="button"
                onClick={getCurrentLocation}
                className="weather-retry-btn"
              >
                <span>↻</span>
                Try Again
              </button>

            </div>

          </div>
        )}

        {/* ==================================
            WEATHER CONTENT
        ================================== */}
        {!loading &&
          !error &&
          weather && (
            <>

              {/* ==============================
                  CURRENT WEATHER CARD
              ============================== */}
              <div className="current-weather-card">

                <div className="current-weather-main">

                  {/* Location */}
                  <div className="current-weather-location">

                    <span className="weather-location-label">
                      <span className="weather-live-dot" />
                      CURRENT LOCATION
                    </span>

                    <h2>
                      📍{" "}
                      {weather.name ||
                        "Your Location"}

                      {weather.sys?.country && (
                        <span className="weather-country">
                          , {weather.sys.country}
                        </span>
                      )}
                    </h2>

                    <div className="weather-condition-row">

                      <div className="current-weather-icon">
                        {getWeatherIcon(weather)}
                      </div>

                      <div>
                        <p className="weather-description">
                          {formatDescription(
                            weather.weather?.[0]
                              ?.description
                          )}
                        </p>

                        {lastUpdated && (
                          <span className="weather-updated-time">
                            Updated at{" "}
                            {formatLastUpdated()}
                          </span>
                        )}
                      </div>

                    </div>

                  </div>

                  {/* Temperature */}
                  <div className="weather-temperature">

                    <span>
                      {Math.round(
                        weather.main?.temp ?? 0
                      )}
                    </span>

                    <sup>
                      °C
                    </sup>

                  </div>

                </div>

                {/* ==============================
                    WEATHER DETAILS
                ============================== */}
                <div className="weather-details-grid">

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      🌡️
                    </span>

                    <div>
                      <p>
                        Feels Like
                      </p>

                      <strong>
                        {Math.round(
                          weather.main
                            ?.feels_like ?? 0
                        )}
                        °C
                      </strong>
                    </div>

                  </div>

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      💧
                    </span>

                    <div>
                      <p>
                        Humidity
                      </p>

                      <strong>
                        {weather.main
                          ?.humidity ?? "--"}
                        %
                      </strong>
                    </div>

                  </div>

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      🌬️
                    </span>

                    <div>
                      <p>
                        Wind Speed
                      </p>

                      <strong>
                        {weather.wind
                          ?.speed ?? "--"}{" "}
                        m/s
                      </strong>
                    </div>

                  </div>

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      🌤️
                    </span>

                    <div>
                      <p>
                        Condition
                      </p>

                      <strong>
                        {formatDescription(
                          weather.weather?.[0]
                            ?.main
                        )}
                      </strong>
                    </div>

                  </div>

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      🧭
                    </span>

                    <div>
                      <p>
                        Pressure
                      </p>

                      <strong>
                        {weather.main
                          ?.pressure ?? "--"}{" "}
                        hPa
                      </strong>
                    </div>

                  </div>

                  <div className="weather-detail-box">

                    <span className="weather-detail-icon">
                      👁️
                    </span>

                    <div>
                      <p>
                        Visibility
                      </p>

                      <strong>
                        {weather.visibility
                          ? `${(
                              weather.visibility /
                              1000
                            ).toFixed(1)} km`
                          : "--"}
                      </strong>
                    </div>

                  </div>

                </div>

              </div>

              {/* ==============================
                  FARMING WEATHER INSIGHT
              ============================== */}
              <div className="weather-farming-insight">

                <div className="weather-insight-icon">
                  🌱
                </div>

                <div>
                  <span>
                    FARMING WEATHER INSIGHT
                  </span>

                  <h3>
                    Current conditions in{" "}
                    {weather.name ||
                      "your area"}
                  </h3>

                  <p>
                    Monitor temperature,
                    humidity, wind and upcoming
                    weather conditions before
                    planning irrigation, spraying
                    or other field activities.
                  </p>
                </div>

              </div>

              {/* ==============================
                  FORECAST
              ============================== */}
              {forecast.length > 0 && (
                <section className="weather-forecast-section">

                  <div className="weather-section-heading">

                    <div>
                      <span>
                        WEATHER OUTLOOK
                      </span>

                      <h2>
                        Upcoming Forecast
                      </h2>
                    </div>

                    <p>
                      Latest forecast for your
                      detected location
                    </p>

                  </div>

                  <div className="forecast-grid">

                    {forecast.map(
                      (item, index) => (
                        <div
                          className="forecast-card"
                          key={
                            item.dt || index
                          }
                        >

                          <div className="forecast-card-top">

                            <span className="forecast-number">
                              {String(
                                index + 1
                              ).padStart(
                                2,
                                "0"
                              )}
                            </span>

                            <span className="forecast-status-dot" />

                          </div>

                          <p className="forecast-date">
                            {formatForecastDate(
                              item.dt_txt
                            )}
                          </p>

                          <div className="forecast-weather-icon">
                            {getWeatherIcon(
                              item
                            )}
                          </div>

                          <h2>
                            {Math.round(
                              item.main?.temp ??
                                0
                            )}
                            °C
                          </h2>

                          <p className="forecast-description">
                            {formatDescription(
                              item.weather?.[0]
                                ?.description
                            )}
                          </p>

                          <div className="forecast-divider" />

                          <div className="forecast-humidity">

                            <span>
                              💧 Humidity
                            </span>

                            <strong>
                              {item.main
                                ?.humidity ??
                                "--"}
                              %
                            </strong>

                          </div>

                          <div className="forecast-wind">

                            <span>
                              🌬️ Wind
                            </span>

                            <strong>
                              {item.wind
                                ?.speed ??
                                "--"}{" "}
                              m/s
                            </strong>

                          </div>

                        </div>
                      )
                    )}

                  </div>

                </section>
              )}

            </>
          )}

      </div>
    </Layout>
  );
}

export default Weather;