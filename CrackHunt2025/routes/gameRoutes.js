import express from 'express';
import { verifyToken, optionalAuth, requireAdmin } from '../middleware/authMiddleware.js';
import { 
    startLevel, 
    completeLevel, 
    getLevels, 
    getNextLevel 
} from '../controllers/gameController.js';
import { 
    getLeaderboard, 
    getAllUsers, 
    toggleUserVisibility, 
    removeUser, 
    restoreUser, 
    resetUserProgress,
    toggleLevelLock 
} from '../controllers/leaderboardController.js';
import { updateScore, getUserProgress } from '../controllers/userController.js';
import { gameCompletionLimiter, apiLimiter, adminLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Game Routes
router.post('/start/:levelId', verifyToken, startLevel);
router.post('/complete/:levelId', gameCompletionLimiter, verifyToken, completeLevel);
router.get('/levels', optionalAuth, getLevels);
router.get('/next-level', verifyToken, getNextLevel);

// Test endpoint (no database required)
router.get('/test', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Backend is working correctly!",
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Leaderboard Routes
router.get('/leaderboard', getLeaderboard);

// User Routes
router.patch('/user/score', verifyToken, updateScore);
router.get('/user/progress', verifyToken, getUserProgress);

// Admin Routes (with admin-specific rate limiting)
router.get('/admin/users', adminLimiter, verifyToken, requireAdmin, getAllUsers);
router.patch('/admin/users/:userId/visibility', adminLimiter, verifyToken, requireAdmin, toggleUserVisibility);
router.delete('/admin/users/:userId', adminLimiter, verifyToken, requireAdmin, removeUser);
router.patch('/admin/users/:userId/restore', adminLimiter, verifyToken, requireAdmin, restoreUser);
router.delete('/admin/users/:userId/progress', adminLimiter, verifyToken, requireAdmin, resetUserProgress);
router.patch('/admin/levels/:levelId/lock', adminLimiter, verifyToken, requireAdmin, toggleLevelLock);

export default router;
