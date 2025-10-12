import React from "react";

export default function Navbar({ setPage, currentPage }) {
  return (
    <nav className="navbar">
      <div className="nav-logo">
        <svg className="skull-logo" width="40" height="40" viewBox="0 0 100 100">
          <path d="M50 10C30 10 15 25 15 45C15 55 20 65 30 70L35 85L45 80L50 90L55 80L65 85L70 70C80 65 85 55 85 45C85 25 70 10 50 10Z" fill="white"/>
          <circle cx="40" cy="40" r="5" fill="black"/>
          <circle cx="60" cy="40" r="5" fill="black"/>
          <path d="M45 55L55 55L50 65Z" fill="black"/>
          <path d="M35 60L40 65L45 60" fill="black"/>
          <path d="M55 60L60 65L65 60" fill="black"/>
        </svg>
      </div>
      <div className="nav-buttons">
        <button 
          onClick={() => setPage("home")}
          className={currentPage === "home" ? "active" : ""}
        >
          HOME
        </button>
        <button 
          onClick={() => setPage("games")}
          className={currentPage === "games" ? "active leaderboard-btn" : "leaderboard-btn"}
        >
          LEADERBOARD
        </button>
      </div>
    </nav>
  );
}
