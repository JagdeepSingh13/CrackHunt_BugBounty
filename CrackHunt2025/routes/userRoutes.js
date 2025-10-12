import { Router } from "express";
import { 
    updateScore, 
    getLeaderboard, 
    getUserProgress,
    getLevels,
    getNextLevel 
} from "../controllers/userController.js";
import { verifyToken, optionalAuth } from "../middleware/authMiddleware.js";

const router = Router();

/**
 * @route   POST /api/user/update-score
 * @desc    Update user score for completed level
 * @access  Private
 */
router.post('/update-score', verifyToken, updateScore);

/**
 * @route   GET /api/user/progress
 * @desc    Get user progress and statistics
 * @access  Private
 */
router.get('/progress', verifyToken, getUserProgress);

/**
 * @route   GET /api/user/leaderboard
 * @desc    Get leaderboard with rankings
 * @access  Private
 */
router.get('/leaderboard', verifyToken, getLeaderboard);

/**
 * @route   GET /api/user/levels
 * @desc    Get all available levels
 * @access  Public (optional auth for personalized data)
 */
router.get('/levels', optionalAuth, getLevels);

/**
 * @route   GET /api/user/next-level
 * @desc    Get next available level for user
 * @access  Private
 */
router.get('/next-level', verifyToken, getNextLevel);

export default router;
