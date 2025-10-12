import React from "react";

export default function PirateMap() {
  return (
    <div className="pirate-map-container">
      <img src="/pirate-map.jpg" alt="Pirate Map" className="pirate-map" />
      <div className="map-overlay">
        <div className="title">CRACKHUNT: TREASURE FLEET</div>
        
        {/* Decorative Elements */}
        <div className="ship-decoration">
          <svg width="200" height="150" viewBox="0 0 200 150">
            {/* Pirate Ship */}
            <path d="M30 120L170 120C175 120 180 115 180 110L185 95L185 80L180 65C177 62 170 60 165 60L35 60C30 60 25 62 22 65L17 80L17 95L22 110C22 115 27 120 30 120Z" fill="#4A4A4A" stroke="#2F2F2F" strokeWidth="2"/>
            <rect x="98" y="20" width="4" height="80" fill="#8B4513"/>
            <path d="M70 30L130 30L130 70L70 70Z" fill="#F5F5DC" stroke="#D2B48C" strokeWidth="2"/>
            <circle cx="100" cy="45" r="6" fill="black"/>
            <circle cx="96" cy="43" r="1.5" fill="white"/>
            <circle cx="104" cy="43" r="1.5" fill="white"/>
          </svg>
        </div>

        <div className="compass-decoration">
          <svg width="80" height="80" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#8B4513" strokeWidth="2"/>
            <polygon points="50,15 53,25 50,22 47,25" fill="#8B4513"/>
            <polygon points="85,50 75,47 78,50 75,53" fill="#8B4513"/>
            <text x="50" y="25" textAnchor="middle" fontSize="12" fill="#8B4513">N</text>
            <text x="80" y="55" textAnchor="middle" fontSize="12" fill="#8B4513">E</text>
          </svg>
        </div>

        <div className="treasure-marks">
          <div className="x-mark x-1">✕</div>
          <div className="x-mark x-2">✕</div>
          <div className="x-mark x-3">✕</div>
        </div>
      </div>
    </div>
  );
}
