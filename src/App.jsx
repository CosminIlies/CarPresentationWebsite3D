import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollControls, Scroll } from '@react-three/drei';
import * as THREE from 'three';
import Scene from './Scene';
import Overlay from './Overlay';
import './App.css';

function App() {
  const [paintColor, setPaintColor] = useState('#b0b3bf');
  const [rimType, setRimType] = useState('sport');
  const [loading, setLoading] = useState(true);

  // Handle a simulated luxury loader for assets caching / compilation
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="app-container">
      {/* Premium Dark Loading Screen */}
      <div className={`loading-screen ${!loading ? 'fade-out' : ''}`}>
        <div className="loading-logo">S15 SILVIA</div>
        <div className="loading-bar-container">
          <div className="loading-bar"></div>
        </div>
      </div>

      {/* Floating Modern Header */}
      <header className="nav-header">
        <div className="logo">
          <svg className="logo-icon" viewBox="0 0 24 24">
            <polygon points="12,2 22,22 12,17 2,22" />
          </svg>
          S15 SILVIA
        </div>
        <nav>
          {/* <ul className="nav-links">
            <li><a href="#hero">Design</a></li>
            <li><a href="#aero">Aerodynamics</a></li>
            <li><a href="#power">Power</a></li>
            <li><a href="#tech">Technology</a></li>
          </ul> */}
        </nav>
        <button className="nav-cta" onClick={() => alert('This is not a real website. It is just a portfolio project.')}>
          Reserve Now
        </button>
      </header>

      {/* 3D Canvas Layer */}
      <div className="canvas-container">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          camera={{ position: [3.5, 0.8, 5], fov: 40 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          {/* ScrollControls binds R3F frame updates to scroll events */}
          <ScrollControls pages={5} damping={0.24}>
            {/* The 3D Scene containing model & lighting */}
            <Scene paintColor={paintColor} rimType={rimType} />

            {/* The synchronized DOM elements containing typography & UI */}
            <Scroll html style={{ width: '100%' }}>
              <Overlay
                paintColor={paintColor}
                setPaintColor={setPaintColor}
                rimType={rimType}
                setRimType={setRimType}
              />
            </Scroll>
          </ScrollControls>
        </Canvas>
      </div>
    </div>
  );
}

export default App;
