import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";

function MarketplaceInfo() {

  const navigate = useNavigate();

  return (
    <Layout>

      <div className="info-page">

        <div className="info-card">

          <div className="info-icon">🛒</div>

          <h1>Online Marketplace</h1>

          <p className="info-desc">
            Buy and sell agricultural products securely with verified farmers,
            suppliers, and buyers across India.
          </p>

          <h2>Marketplace Features</h2>

          <ul>
            <li>🌾 Buy Seeds</li>
            <li>🌱 Fertilizers</li>
            <li>🧪 Pesticides</li>
            <li>🚜 Farming Equipment</li>
            <li>🥔 Sell Crops</li>
            <li>📦 Order Tracking</li>
            <li>💳 Secure Payments</li>
          </ul>

          <h2>Benefits</h2>

          <div className="benefits">
            <div>💰 Best Prices</div>
            <div>🚚 Fast Delivery</div>
            <div>🔒 Secure Payments</div>
            <div>⭐ Trusted Sellers</div>
          </div>

          <button
            className="start-btn"
            onClick={() => navigate("/marketplace")}
          >
            🛒 Open Marketplace
          </button>

        </div>

      </div>

    </Layout>
  );
}

export default MarketplaceInfo;