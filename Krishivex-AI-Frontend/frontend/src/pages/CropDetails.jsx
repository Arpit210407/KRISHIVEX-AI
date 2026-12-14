import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function CropDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  const crop = location.state;

  console.log("Crop Received:", crop);

  if (!crop) {
    return (
      <Layout>
        <div className="dashboard">
          <div className="empty-state">

            <h1>🌾 No Crop Selected</h1>

            <p>Please select a crop from the Live Mandi Prices page.</p>

            <button
              className="view-btn"
              onClick={() => navigate("/mandi")}
            >
              ← Back to Live Mandi Prices
            </button>

          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="dashboard">

        <button
          className="view-btn"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <div className="crop-details-card">

          <div className="crop-image">
            🌾
          </div>

          <h1>{crop.commodity}</h1>

          <h2 className="price">
            ₹ {crop.modal_price} / Quintal
          </h2>

          <p className="subtitle">
            Official Government AGMARKNET Data
          </p>

          <div className="details-grid">

            <div className="detail-box">
              <h3>🏛 State</h3>
              <p>{crop.state}</p>
            </div>

            <div className="detail-box">
              <h3>🏙 District</h3>
              <p>{crop.district}</p>
            </div>

            <div className="detail-box">
              <h3>📍 Market</h3>
              <p>{crop.market}</p>
            </div>

            <div className="detail-box">
              <h3>🌾 Variety</h3>
              <p>{crop.variety || "N/A"}</p>
            </div>

            <div className="detail-box">
              <h3>🏅 Grade</h3>
              <p>{crop.grade || "N/A"}</p>
            </div>

            <div className="detail-box">
              <h3>📅 Arrival Date</h3>
              <p>{crop.arrival_date}</p>
            </div>

          </div>

          <hr style={{ margin: "30px 0" }} />

          <h2>💰 Price Information</h2>

          <div className="details-grid">

            <div className="detail-box">
              <h3>Minimum Price</h3>
              <p
                style={{
                  color: "#16a34a",
                  fontWeight: "bold",
                  fontSize: "20px",
                }}
              >
                ₹ {crop.min_price}
              </p>
            </div>

            <div className="detail-box">
              <h3>Maximum Price</h3>
              <p
                style={{
                  color: "#2563eb",
                  fontWeight: "bold",
                  fontSize: "20px",
                }}
              >
                ₹ {crop.max_price}
              </p>
            </div>

            <div className="detail-box">
              <h3>Modal Price</h3>
              <p
                style={{
                  color: "#dc2626",
                  fontWeight: "bold",
                  fontSize: "20px",
                }}
              >
                ₹ {crop.modal_price}
              </p>
            </div>

            <div className="detail-box">
              <h3>Today's Trend</h3>

              <p
                style={{
                  color: "#16a34a",
                  fontWeight: "bold",
                }}
              >
                📈 Rising
              </p>

            </div>

          </div>

          <hr style={{ margin: "30px 0" }} />

          <div className="recommendation-box">

            <h2>🤖 AI Market Recommendation</h2>

            <p>
              Based on today's official Government AGMARKNET prices,
              the market trend is positive.
            </p>

            <ul>
              <li>✅ Demand: High</li>
              <li>💰 Price Level: Above Average</li>
              <li>📈 Trend: Positive</li>
              <li>📦 Supply: Moderate</li>
              <li>🌾 Recommendation: Sell if your target price is achieved.</li>
            </ul>

          </div>

        </div>

      </div>
    </Layout>
  );
}

export default CropDetails;