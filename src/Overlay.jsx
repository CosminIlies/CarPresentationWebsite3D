import React from 'react';

const COLOR_PRESETS = [
  { name: 'Midnight Black', hex: '#0a0a0a' },
  { name: 'Pearl White', hex: '#f5f5f5' },
  { name: 'Midnight Purple', hex: '#2a1a4a' },
  { name: 'Sonic Silver', hex: '#c0c0c0' },
  { name: 'Midnight Red', hex: '#8b0000' },
];

export default function Overlay({
  paintColor,
  setPaintColor,
  rimType,
  setRimType,
}) {
  return (
    <div className="scroll-overlay">
      {/* SECTION 1: HERO */}
      <section className="section left-aligned">
        <div className="hero-content">
          <div className="hero-subtitle">Precision Japanese Engineering</div>
          <h1 className="hero-title">S15 SILVIA</h1>
          <p className="hero-description">
            A legendary drift platform elevated by Garage Mak's meticulous craftsmanship.
            Twin-turbo power, razor-sharp handling, and raw driver engagement redefined.
          </p>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-val">4.3s</span>
              <span className="stat-lbl">0-60 MPH</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">380 HP</span>
              <span className="stat-lbl">Peak Power</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">170 mph</span>
              <span className="stat-lbl">Top Speed</span>
            </div>
          </div>
        </div>

        {/* Bouncing mouse scroll indicator */}
        <div className="scroll-indicator">
          <span>Scroll to explore</span>
          <div className="mouse-icon">
            <div className="mouse-wheel"></div>
          </div>
        </div>
      </section>

      {/* SECTION 2: AERODYNAMICS */}
      <section className="section right-aligned">
        <div className="section-card">
          <div className="hero-subtitle">Form Follows Function</div>
          <h2 className="sec-title">Tuned <span>Bodywork</span></h2>
          <p className="sec-desc">
            Every curve and line purposefully crafted for optimal airflow and aggressive stance.
            Carbon fiber accents, custom hood vents, and a race-spec wing work in harmony to deliver track-proven performance.
          </p>
          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-name">Front Splitter</span>
              <span className="spec-val">Carbon Fiber</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Rear Wing</span>
              <span className="spec-val">Adjustable GT Type</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Suspension Setup</span>
              <span className="spec-val">Coilover Tuned</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: DRIVETRAIN */}
      <section className="section left-aligned">
        <div className="section-card">
          <div className="hero-subtitle">Heart of the Beast</div>
          <h2 className="sec-title">Twin-Turbo <span>Power</span></h2>
          <p className="sec-desc">
            The legendary SR20DET 2.0L engine, reimagined through Garage Mak's precision engineering.
            Hand-tuned internals, upgraded turbos, and custom fuel mapping deliver relentless acceleration and visceral response.
          </p>
          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-name">Engine</span>
              <span className="spec-val">2.0L SR20DET Twin-Turbo</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Peak Torque</span>
              <span className="spec-val">385 Nm</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Transmission</span>
              <span className="spec-val">5-Speed Manual</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Cooling System</span>
              <span className="spec-val">Upgraded Intercooler</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: COCKPIT / TECH */}
      <section className="section right-aligned">
        <div className="section-card">
          <div className="hero-subtitle">Driver Focused</div>
          <h2 className="sec-title">Refined <span>Interior</span></h2>
          <p className="sec-desc">
            A minimalist, driver-centric cockpit designed for pure connection between man and machine.
            Premium leather, custom gauges, and modern tech integration create the perfect balance of classic and contemporary.
          </p>
          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-name">Steering Wheel</span>
              <span className="spec-val">Momo Racing Leather</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Seats</span>
              <span className="spec-val">Custom Bolstered Recaro</span>
            </div>
            <div className="spec-row">
              <span className="spec-name">Dashboard</span>
              <span className="spec-val">OEM with Digital Cluster</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: CONFIGURATOR & ORDER */}
      <section className="section center-aligned">
        <div className="section-card preorder-card">
          <div className="hero-subtitle">Personalize</div>
          <h2 className="sec-title">Own Your <span>Legend</span></h2>
          <p className="sec-desc">
            Customize your S15 with premium paint finishes and wheel configurations.
            Choose from exclusive Garage Mak editions and secure your build slot today.
          </p>
          <button className="preorder-btn" onClick={() => alert('This is not a real website. It is just a portfolio project.')}>
            Reserve Your Build
          </button>
        </div>

        {/* CONFIGURATOR CONTROLS */}
        <div className="configurator-panel">
          {/* Paint Selector */}
          <div className="config-group">
            <span className="config-label">Liquid Paint</span>
            <div className="color-options">
              {COLOR_PRESETS.map((preset) => (
                <div
                  key={preset.name}
                  className={`color-dot ${paintColor === preset.hex ? 'active' : ''}`}
                  style={{ backgroundColor: preset.hex }}
                  title={preset.name}
                  onClick={() => setPaintColor(preset.hex)}
                />
              ))}
            </div>
          </div>

          {/* Rims Selector */}
          <div className="config-group">
            <span className="config-label">Wheel Specs</span>
            <div className="config-options">
              <button
                className={`config-btn ${rimType === 'sport' ? 'active' : ''}`}
                onClick={() => setRimType('sport')}
              >
                Sport Alloy
              </button>
              <button
                className={`config-btn ${rimType === 'carbon' ? 'active' : ''}`}
                onClick={() => setRimType('carbon')}
              >
                Carbon Fiber
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
