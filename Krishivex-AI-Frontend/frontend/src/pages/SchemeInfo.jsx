import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function SchemeInfo() {

    const navigate = useNavigate();

    return (

        <Layout>

            <div className="info-page">

                <div className="info-card">

                    <div className="info-icon">
                        🏛
                    </div>

                    <h1>Government Schemes</h1>

                    <p className="info-desc">
                        Explore Central and State Government schemes designed
                        to support farmers with financial assistance, insurance,
                        subsidies, and modern farming resources.
                    </p>

                    <h2>Available Schemes</h2>

                    <ul>

                        <li>🌾 PM-KISAN Samman Nidhi</li>

                        <li>💳 Kisan Credit Card (KCC)</li>

                        <li>🌧 PM Fasal Bima Yojana</li>

                        <li>🚜 Farm Machinery Subsidy</li>

                        <li>🌱 Soil Health Card</li>

                        <li>💧 Irrigation Schemes</li>

                        <li>🏦 Agricultural Loan Schemes</li>

                    </ul>

                    <h2>Benefits</h2>

                    <div className="benefits">

                        <div>💰 Financial Support</div>

                        <div>🌾 Crop Insurance</div>

                        <div>🚜 Equipment Subsidies</div>

                        <div>📄 Easy Application</div>

                    </div>

                    <button
                        className="start-btn"
                        onClick={() => navigate("/schemes")}
                    >
                        🏛 View Government Schemes
                    </button>

                </div>

            </div>

        </Layout>

    );

}

export default SchemeInfo;