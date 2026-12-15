import "./features.css";
import { useNavigate } from "react-router-dom";

function Features() {
  const navigate = useNavigate();

  const services = [
    {
      icon: "\u{1F33E}",
      title: "Crop Recommendation",
      desc: "AI-powered crop suggestions using soil, weather and season.",
      path: "/crop",
    },
    {
      icon: "\u{1F9A0}",
      title: "Disease Detection",
      desc: "Upload crop images and detect diseases instantly using AI.",
      path: "/disease",
    },
    {
      icon: "\u{1F326}\u{FE0F}",
      title: "Weather Forecast",
      desc: "Real-time weather updates for better farming decisions.",
      path: "/weather",
    },
    {
      icon: "\u{1F6D2}",
      title: "Marketplace",
      desc: "Buy and sell seeds, fertilizers and farming equipment.",
      path: "/marketplace",
    },
    {
      icon: "\u{1F4C8}",
      title: "Yield Prediction",
      desc: "Estimate crop production using AI and historical data.",
      path: "/dashboard",
    },
    {
      icon: "\u{1F3DB}\u{FE0F}",
      title: "Government Schemes",
      desc: "Explore government schemes and subsidies for farmers.",
      path: "/schemes",
    },
  ];

  return (
    <section className="services">
      <div className="services-heading">
        <h2>
          {"\u{1F331}"} Our Services
        </h2>
        <p>Everything a farmer needs in one intelligent platform.</p>
      </div>

      <div className="services-grid">
        {services.map((service) => (
          <div className="service-card" key={service.path}>
            <div className="icon">{service.icon}</div>

            <h3>{service.title}</h3>

            <p>{service.desc}</p>

            <button onClick={() => navigate(service.path)}>
              Learn More {"\u2192"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;