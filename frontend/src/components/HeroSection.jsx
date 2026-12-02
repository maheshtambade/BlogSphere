/*
Purpose:
Modern Hero Section for Blog Website

Features:
1. Animated heading
2. Floating background circles
3. Call To Action buttons
4. Responsive design
5. Modern blog theme
*/

import "./HeroSection.css";

function HeroSection() {

  return (

    <section className="hero-section">

      {/* Animated Background */}

      <div className="circle circle1"></div>
      <div className="circle circle2"></div>
      <div className="circle circle3"></div>

      <div className="hero-content">

        <span className="hero-badge">
          🚀 Welcome To Next Generation Blogging
        </span>

        <h1 className="hero-title">

          Discover Ideas
          <br />

          <span className="gradient-text">
            That Inspire Millions
          </span>

        </h1>

        <p className="hero-description">

          Read powerful stories, share your knowledge,
          and connect with people who love learning.
          Every blog has the power to change minds,
          inspire creativity, and build communities.

        </p>

        <div className="hero-buttons">

          <button className="btn hero-btn-primary">
            Start Reading
          </button>

          <button className="btn hero-btn-secondary">
            Write A Blog
          </button>

        </div>

      </div>

    </section>

  );

}

export default HeroSection;