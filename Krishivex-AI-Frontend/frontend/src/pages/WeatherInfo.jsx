import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function WeatherInfo() {

  const navigate = useNavigate();

  return (
    <Layout>

      <div className="info-page">

        <div className="info-card">

          <div className="info-icon">🌦</div>

          <h1>Live Weather Forecast</h1>

          <p className="info-desc">
            Get real-time weather updates using your current location to help you
            make better farming decisions.
          </p>

          <h2>Features</h2>

          <ul>
            <li>📍 Auto Location Detection</li>
            <li>🌡 Current Temperature</li>
            <li>💧 Humidity</li>
            <li>🌬 Wind Speed</li>
            <li>☁ Weather Description</li>
            <li>📅 5-Day Weather Forecast</li>
            <li>🌧 Rain Prediction</li>
          </ul>

          <h2>Benefits</h2>

          <div className="benefits">

            <div>🌾 Better Crop Planning</div>
            <div>🌧 Rain Alerts</div>
            <div>💰 Reduce Crop Loss</div>
            <div>📊 Smart Farming Decisions</div>

          </div>

          <button
            className="start-btn"
            onClick={() => navigate("/weather")}
          >
            🌤 View Live Weather
          </button>

        </div>

      </div>

    </Layout>
  );
}

export default WeatherInfo;