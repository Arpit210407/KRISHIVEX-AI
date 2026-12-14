import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function DiseaseInfo() {

  const navigate = useNavigate();

  return (

    <Layout>

      <div className="info-page">

        <div className="info-card">

          <div className="info-icon">🦠</div>

          <h1>AI Disease Detection</h1>

          <p className="info-desc">
            Upload a crop leaf image and our AI model will identify diseases,
            recommend treatment, pesticides and prevention methods.
          </p>

          <h2>Features</h2>

          <ul>

            <li>📷 Upload Leaf Image</li>

            <li>🤖 AI Disease Prediction</li>

            <li>🎯 Confidence Score</li>

            <li>💊 Recommended Pesticides</li>

            <li>🌿 Treatment Suggestions</li>

            <li>🛡 Prevention Tips</li>

            <li>⚡ Instant Results</li>

          </ul>

          <h2>Supported Crops</h2>

          <div className="benefits">

            <div>🍅 Tomato</div>
            <div>🥔 Potato</div>
            <div>🌽 Corn</div>
            <div>🍎 Apple</div>
            <div>🍇 Grape</div>
            <div>🍑 Peach</div>

          </div>

          <button
            className="start-btn"
            onClick={() => navigate("/disease")}
          >
            🔍 Start Disease Detection
          </button>

        </div>

      </div>

    </Layout>

  );
}

export default DiseaseInfo;