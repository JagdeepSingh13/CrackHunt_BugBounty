import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/profile");
  };

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <svg viewBox="0 0 50 50" className="skull-logo">
          <path d="M25 5 C15 5, 10 12, 10 20 C10 25, 12 28, 12 32 L12 38 L18 38 L18 35 C18 33, 20 32, 22 32 L28 32 C30 32, 32 33, 32 35 L32 38 L38 38 L38 32 C38 28, 40 25, 40 20 C40 12, 35 5, 25 5 Z" 
                fill="currentColor" />
          <circle cx="18" cy="18" r="2" fill="#000" />
          <circle cx="32" cy="18" r="2" fill="#000" />
          <path d="M22 25 L22 28 L28 28 L28 25 Z" fill="#000" />
        </svg>
        <span className="nav-title">CRACKHUNT</span>
      </div>
      <ul className="nav-links">
        <li><Link to="/">HOME</Link></li>
        <li><Link to="/games">GAMES</Link></li>
        <li><Link to="/leaderboard" className="leaderboard-link">LEADERBOARD</Link></li>
        {user ? (
          <>
            <li className="user-info">⚓ {user.username}</li>
            <li><button onClick={handleLogout} className="logout-btn">LOGOUT</button></li>
          </>
        ) : (
          <li><Link to="/profile">LOGIN</Link></li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
