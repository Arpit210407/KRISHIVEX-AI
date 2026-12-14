import "./features.css";
import { useNavigate } from "react-router-dom";

function Features() {
  const navigate = useNavigate();

  const services = [
    {
      icon: "ðŸŒ¾",
      title: "Crop Recommendation",
      desc: "AI-powered crop suggestions using soil, weather and season.",
      path: "/crop",
    },
    {
      icon: "ðŸ¦ ",
      title: "Disease Detection",
      desc: "Upload crop images and detect diseases instantly using AI.",
      path: "/disease",
    },
    {
      icon: "ðŸŒ¦",
      title: "Weather Forecast",
      desc: "Real-time weather updates for better farming decisions.",
      path: "/weather",
    },
    {
      icon: "ðŸ›’",
      title: "Marketplace",
      desc: "Buy and sell seeds, fertilizers and farming equipment.",
      path: "/marketplace",
    },
    {
      icon: "ðŸ“ˆ",
      title: "Yield Prediction",
      desc: "Estimate crop production using AI and historical data.",
      path: "/dashboard",
    },
    {
      icon: "ðŸ›",
      title: "Government Schemes",
      desc: "Explore government schemes and subsidies for farmers.",
      path: "/schemes",
    },
  ];

  return (
    <section className="services">
      <div className="services-heading">
        <h2>ðŸŒ± Our Services</h2>
        <p>Everything a farmer needs in one intelligent platform.</p>
      </div>

      <div className="services-grid">
        {services.map((service, index) => (
          <div className="service-card" key={index}>
            <div className="icon">{service.icon}</div>

            <h3>{service.title}</h3>

            <p>{service.desc}</p>

            <button onClick={() => navigate(service.path)}>
              Learn More â†’
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;

