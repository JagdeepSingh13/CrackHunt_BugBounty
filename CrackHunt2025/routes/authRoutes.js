import { Router } from "express";
import { 
    registerUser, 
    loginUser, 
    logoutUser, 
    refreshToken,
    getCurrentUser 
} from "../controllers/authController.js";
import { verifyToken, verifyRefreshToken } from "../middleware/authMiddleware.js";
import { loginLimiter, registerLimiter, authLimiter } from "../middleware/rateLimiter.js";

const router = Router();

// Test endpoint to debug
router.get('/test', (req, res) => {
    res.json({ message: 'Auth routes working', timestamp: new Date().toISOString() });
});

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', loginUser);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', verifyToken, logoutUser);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', authLimiter, verifyRefreshToken, refreshToken);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user info
 * @access  Private
 */
router.get('/me', verifyToken, getCurrentUser);

export default router;
