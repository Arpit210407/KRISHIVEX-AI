function Hero() {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1>Smart Farming for Better Tomorrow</h1>

        <p>
          AI-powered crop recommendation, weather forecasting,
          disease detection, and marketplace for farmers.
        </p>

        <div className="hero-buttons">
          <button className="btn-primary">Get Started</button>
          <button className="btn-secondary">Learn More</button>
        </div>
      </div>

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800"
          alt="Agriculture"
        />
      </div>
    </section>
  );
}

export default Hero;