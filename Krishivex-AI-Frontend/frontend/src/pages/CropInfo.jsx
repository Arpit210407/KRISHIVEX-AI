import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function CropInfo() {

    const navigate = useNavigate();

    return (

        <Layout>

            <div className="info-page">

                <div className="info-card">

                    <div className="info-icon">
                        🌾
                    </div>

                    <h1>AI Crop Recommendation</h1>

                    <p className="info-desc">
                        Our Artificial Intelligence analyzes your farm conditions
                        and recommends the most profitable crop for maximum yield.
                    </p>

                    <h2>What AI Analyzes?</h2>

                    <ul>

                        <li>🌱 Soil Type</li>

                        <li>🌦 Season</li>

                        <li>🌡 Temperature</li>

                        <li>🌧 Rainfall</li>

                        <li>🧪 Nitrogen (N)</li>

                        <li>🧪 Phosphorus (P)</li>

                        <li>🧪 Potassium (K)</li>

                        <li>📍 District & State</li>

                    </ul>

                    <h2>Benefits</h2>

                    <div className="benefits">

                        <div>✅ Higher Crop Yield</div>

                        <div>💰 Better Profit</div>

                        <div>🌿 Healthy Farming</div>

                        <div>🤖 AI Powered Analysis</div>

                    </div>

                    <button
                        className="start-btn"
                        onClick={() => navigate("/crop")}
                    >
                        🚀 Start Crop Recommendation
                    </button>

                </div>

            </div>

        </Layout>

    );

}

export default CropInfo;