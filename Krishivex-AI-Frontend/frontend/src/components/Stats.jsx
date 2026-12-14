function Stats() {
  const stats = [
    {
      number: "10,000+",
      title: "Farmers Registered",
      icon: "👨‍🌾"
    },
    {
      number: "500+",
      title: "Crop Recommendations",
      icon: "🌾"
    },
    {
      number: "50+",
      title: "Districts Covered",
      icon: "🌍"
    },
    {
      number: "98%",
      title: "Customer Satisfaction",
      icon: "⭐"
    }
  ];

  return (
    <section className="stats">
      <h2>Our Impact</h2>

      <div className="stats-grid">
        {stats.map((item, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-icon">{item.icon}</div>
            <h1>{item.number}</h1>
            <p>{item.title}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Stats;