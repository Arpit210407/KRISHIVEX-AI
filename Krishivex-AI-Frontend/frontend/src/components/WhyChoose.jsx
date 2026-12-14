function WhyChoose() {
  const benefits = [
    {
      icon: "🤖",
      title: "AI Crop Recommendation",
      description: "Get the best crop suggestions based on soil, weather, and season."
    },
    {
      icon: "🌦️",
      title: "Real-Time Weather",
      description: "Receive accurate weather forecasts to plan farming activities."
    },
    {
      icon: "🦠",
      title: "Disease Detection",
      description: "Upload crop images and detect diseases with AI."
    },
    {
      icon: "📈",
      title: "Yield Prediction",
      description: "Estimate crop production before harvesting."
    },
    {
      icon: "🛒",
      title: "Online Marketplace",
      description: "Buy and sell seeds, fertilizers, and equipment."
    },
    {
      icon: "🏛️",
      title: "Government Schemes",
      description: "Find and apply for the latest farmer welfare schemes."
    }
  ];

  return (
    <section className="why">
      <h2>Why Choose Krishivex AI?</h2>
      <p>Your complete digital farming assistant.</p>

      <div className="why-grid">
        {benefits.map((item, index) => (
          <div className="why-card" key={index}>
            <div className="why-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default WhyChoose;