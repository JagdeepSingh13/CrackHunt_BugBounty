import React, { useState } from "react";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DOMPurify from "dompurify";
import "./Profile.css";

const Profile = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // For demo purposes, we'll use local storage
      // In production, replace with your backend API
      // const response = await axios.post("http://127.0.0.1:8000/api/users/login/", {
      //   username,
      //   password,
      // });

      // Simulate successful login
      localStorage.setItem("accessToken", "demo-token");
      localStorage.setItem("username", username);
      
      login(username);
      navigate("/");
    } catch (error) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-bg">
        <img src="/pirate-map-bg.jpg" alt="Background" className="bg-image" />
      </div>

      <div className="login-card">
        <div className="login-header">
          <svg viewBox="0 0 50 50" className="skull-icon">
            <path d="M25 5 C15 5, 10 12, 10 20 C10 25, 12 28, 12 32 L12 38 L18 38 L18 35 C18 33, 20 32, 22 32 L28 32 C30 32, 32 33, 32 35 L32 38 L38 38 L38 32 C38 28, 40 25, 40 20 C40 12, 35 5, 25 5 Z" 
                  fill="#ffe680" />
            <circle cx="18" cy="18" r="2" fill="#000" />
            <circle cx="32" cy="18" r="2" fill="#000" />
            <path d="M22 25 L22 28 L28 28 L28 25 Z" fill="#000" />
          </svg>
          <h1>PIRATE LOGIN</h1>
          <p>Enter your credentials to set sail</p>
        </div>

        <div className="login-form">
          <div className="form-group">
            <label>USERNAME</label>
            <input
              type="text"
              placeholder="Enter your pirate name"
              value={username}
              onChange={(e) => setUsername(DOMPurify.sanitize(e.target.value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }))}
              onKeyPress={handleKeyPress}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>PASSWORD</label>
            <input
              type="password"
              placeholder="Enter your secret code"
              value={password}
              onChange={(e) => setPassword(DOMPurify.sanitize(e.target.value, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }))}
              onKeyPress={handleKeyPress}
            />
          </div>

          {error && <div className="error-message">⚠️ {error}</div>}

          <button 
            className="login-button" 
            onClick={handleLogin} 
            disabled={loading}
          >
            {loading ? "BOARDING..." : "SET SAIL ⚓"}
          </button>

          <div className="register-link">
            <p>New to the crew?</p>
            <button className="register-btn" onClick={() => navigate("/register")}>
              JOIN THE FLEET
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
