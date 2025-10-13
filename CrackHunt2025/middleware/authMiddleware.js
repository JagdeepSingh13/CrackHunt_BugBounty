import jwt from "jsonwebtoken";
import { db } from "../lib/db.js";
import bcrypt from "bcryptjs";

// Middleware to verify JWT token
export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is required",
      });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        console.error("Token verification error:", err.message);

        if (err.name === "TokenExpiredError") {
          return res.status(401).json({
            success: false,
            message: "Access token has expired",
          });
        }
    
        // Verify token synchronously
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            console.error('Token verification error:', err.message);
            
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Access token has expired'
                });
            }
            
            if (err.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid access token'
                });
            }
            
            return res.status(401).json({
                success: false,
                message: 'Token verification failed'
            });
        }
        
        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
        
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(500).json({
            success: false,
            message: "Invalid access token",
          });
        }

        return res.status(401).json({
          success: false,
          message: "Token verification failed",
        });
      }

      req.userId = decoded.id;
      req.userRole = decoded.role;
      next();
    });
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error in authentication",
    });
  }
};

export const verifyRefreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });
    }

    jwt.verify(token, process.env.JWT_REFRESH_SECRET, async (err, decoded) => {
      if (err) {
        console.error("Refresh token verification error:", err.message);
        // clear cookie to avoid reuse
        try {
          res.clearCookie("refreshToken");
        } catch (e) {}
        if (err.name === "TokenExpiredError") {
          return res
            .status(401)
            .json({ success: false, message: "Refresh token has expired" });
        }
        
        // Verify refresh token synchronously
        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            console.error('Refresh token verification error:', err.message);
            
            if (err.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Refresh token has expired'
                });
            }
            
            if (err.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid refresh token'
                });
            }
            
            return res.status(401).json({
                success: false,
                message: 'Refresh token verification failed'
            });
        }
        
        req.userId = decoded.id;
        next();
        
    } catch (error) {
        console.error('Refresh token middleware error:', error);
        return res.status(500).json({
            success: false,
            message: "Refresh token verification failed",
          });
      }

      // Verify token matches stored value (support hashed storage)
      const user = await db.user.findUnique({
        where: { id: decoded.id },
        select: { id: true, refreshToken: true },
      });

      if (!user || !user.refreshToken) {
        try {
          res.clearCookie("refreshToken");
        } catch (e) {}
        return res
          .status(401)
          .json({ success: false, message: "Refresh token not recognized" });
      }

      let matches = false;
      if (user.refreshToken.startsWith("$2")) {
        matches = await bcrypt.compare(token, user.refreshToken);
      } else {
        matches = token === user.refreshToken;
      }

      if (!matches) {
        // revoke stored token, clear cookie
        await db.user.update({
          where: { id: user.id },
          data: { refreshToken: null },
        });
        try {
          res.clearCookie("refreshToken");
        } catch (e) {}
        console.warn(`Refresh token mismatch for user ${user.id}`);
        return res
          .status(401)
          .json({ success: false, message: "Refresh token mismatch" });
      }

      req.userId = decoded.id;
      next();
    });
  } catch (error) {
    console.error("Refresh token middleware error:", error);
    try {
      res.clearCookie("refreshToken");
    } catch (e) {}
    res.status(500).json({
      success: false,
      message: "Internal server error in refresh token verification",
    });
  }
};

// Optional Token Verification Middleware
export const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        
        if (!authHeader) {
            return next(); 
        }
        
        const token = authHeader.split(' ')[1];
        
        if (!token) {
            return next(); 
        }
        
        // Verify token synchronously
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            // If token is invalid/expired, just continue without authentication
            return next(); 
        }
        
        // Get user details from database
        const user = await db.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                username: true,
                email: true,
                role: true,
                visible: true
            }
        });
        
        if (user) {
            req.userId = user.id;
            req.user = user;
        }
        next();
        
    } catch (error) {
        console.error('Optional auth middleware error:', error);
        next(); 
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next();
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        return next();
      }

      // Get user details from database
      const user = await db.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          visible: true,
        },
      });

      if (user) {
        req.userId = user.id;
        req.user = user;
      }
      next();
    });
  } catch (error) {
    console.error("Optional auth middleware error:", error);
    next();
  }
};

// Admin role check middleware
export const requireAdmin = async (req, res, next) => {
  try {
    // Check if user is authenticated first
    if (!req.userId || !req.userRole) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Verify admin role from token
    if (req.userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    // Double-check with database for extra security
    const user = await db.user.findUnique({
      where: { id: req.userId },
      select: { role: true },
    });

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    next();
  } catch (error) {
    console.error("Admin verification error:", error);
    res.status(500).json({
      success: false,
      message: "Error verifying admin access",
    });
  }
};
