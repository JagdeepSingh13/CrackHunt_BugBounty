import { db } from "../lib/db.js";
import { sanitizeInput } from "../lib/validation.js";
import { securityLogger } from "../lib/logger.js";

/**
 * Get leaderboard with visibility control
 */
export const getLeaderboard = async (req, res) => {
    try {
        const { limit, offset } = req.query;
        const sanitizedLimit = sanitizeInput(limit || "50");
        const sanitizedOffset = sanitizeInput(offset || "0");
        
        // Only show visible users on public leaderboard
        const users = await db.user.findMany({
            where: {
                visible: true
            },
            select: {
                id: true,
                username: true,
                name: true,
                totalScore: true,
                currentLevel: true,
                progress: {
                    select: {
                        completedTime: true,
                        isCompleted: true,
                        level: {
                            select: {
                                levelNumber: true
                            }
                        }
                    }
                }
            },
            take: parseInt(sanitizedLimit),
            skip: parseInt(sanitizedOffset)
        });
        
        const leaderboardData = users.map(user => {
            const completedLevels = user.progress.filter(p => p.isCompleted).length;
            const maxLevel = user.progress.length > 0 
                ? Math.max(...user.progress.map(p => p.level.levelNumber))
                : 0;
            
            return {
                id: user.id,
                username: user.username,
                name: user.name,
                totalScore: user.totalScore,
                completedLevels,
                maxLevel,
                currentLevel: user.currentLevel
            };
        });
        
        // Sort by total score (descending)
        leaderboardData.sort((a, b) => b.totalScore - a.totalScore);
        
        const rankedLeaderboard = leaderboardData.map((user, index) => ({
            ...user,
            rank: index + 1
        }));
        
        res.status(200).json({
            success: true,
            message: "Leaderboard retrieved successfully",
            data: {
                leaderboard: rankedLeaderboard,
                totalUsers: users.length,
                limit: parseInt(limit),
                offset: parseInt(offset)
            }
        });
        
    } catch (error) {
        console.error("Leaderboard error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while fetching leaderboard"
        });
    }
};

/**
 * Admin: Get all users (including hidden ones)
 */
export const getAllUsers = async (req, res) => {
    try {
        const { userId } = req;
        
        // Check if user is admin
        const user = await db.user.findUnique({
            where: { id: userId },
            select: { role: true }
        });
        
        if (!user || user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
        const users = await db.user.findMany({
            select: {
                id: true,
                username: true,
                name: true,
                email: true,
                role: true,
                visible: true,
                totalScore: true,
                currentLevel: true,
                createdAt: true,
                progress: {
                    select: {
                        completedTime: true,
                        isCompleted: true,
                        level: {
                            select: {
                                levelNumber: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        
        const usersWithStats = users.map(user => {
            const completedLevels = user.progress.filter(p => p.isCompleted).length;
            const maxLevel = user.progress.length > 0 
                ? Math.max(...user.progress.map(p => p.level.levelNumber))
                : 0;
            
            return {
                id: user.id,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role,
                visible: user.visible,
                totalScore: user.totalScore,
                completedLevels,
                maxLevel,
                currentLevel: user.currentLevel,
                createdAt: user.createdAt
            };
        });
        
        res.status(200).json({
            success: true,
            message: "All users retrieved successfully",
            data: {
                users: usersWithStats,
                totalUsers: users.length
            }
        });
        
    } catch (error) {
        console.error("Get all users error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while fetching users"
        });
    }
};

/**
 * Admin: Toggle user visibility
 */
export const toggleUserVisibility = async (req, res) => {
    try {
        const { userId: adminId } = req;
        const sanitizedUserId = sanitizeInput(req.params.userId);
        const { visible } = req.body;
        
        const admin = await db.user.findUnique({
            where: { id: adminId },
            select: { role: true }
        });
        
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
    
        const user = await db.user.findUnique({
            where: { id: sanitizedUserId },
            select: { id: true, username: true, visible: true }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Update visibility
        const updatedUser = await db.user.update({
            where: { id: sanitizedUserId },
            data: { visible: visible },
            select: {
                id: true,
                username: true,
                visible: true
            }
        });
        
        // Log admin action
        securityLogger.adminAction(
            adminId, 
            'TOGGLE_VISIBILITY', 
            userId, 
            { visible, username: updatedUser.username }
        );
        
        res.status(200).json({
            success: true,
            message: `User visibility ${visible ? 'enabled' : 'disabled'} successfully`,
            data: {
                user: updatedUser
            }
        });
        
    } catch (error) {
        console.error("Toggle visibility error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while updating visibility"
        });
    }
};

/**
 * Admin: Remove user (soft delete by setting visible to false)
 */
export const removeUser = async (req, res) => {
    try {
        const { userId: adminId } = req;
        const sanitizedUserId = sanitizeInput(req.params.userId);
        
        // Check if admin
        const admin = await db.user.findUnique({
            where: { id: adminId },
            select: { role: true }
        });
        
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
        // Check if user exists
        const user = await db.user.findUnique({
            where: { id: sanitizedUserId },
            select: { id: true, username: true, visible: true }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Soft delete by hiding user
        const updatedUser = await db.user.update({
            where: { id: sanitizedUserId },
            data: { visible: false },
            select: {
                id: true,
                username: true,
                visible: true
            }
        });
        
        res.status(200).json({
            success: true,
            message: "User removed from leaderboard successfully",
            data: {
                user: updatedUser
            }
        });
        
    } catch (error) {
        console.error("Remove user error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while removing user"
        });
    }
};

/**
 * Admin: Restore user (set visible to true)
 */
export const restoreUser = async (req, res) => {
    try {
        const { userId: adminId } = req;
        const sanitizedUserId = sanitizeInput(req.params.userId);
        
        // Check if admin
        const admin = await db.user.findUnique({
            where: { id: adminId },
            select: { role: true }
        });
        
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
        // Check if user exists
        const user = await db.user.findUnique({
            where: { id: sanitizedUserId },
            select: { id: true, username: true, visible: true }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Restore user
        const updatedUser = await db.user.update({
            where: { id: sanitizedUserId },
            data: { visible: true },
            select: {
                id: true,
                username: true,
                visible: true
            }
        });
        
        res.status(200).json({
            success: true,
            message: "User restored to leaderboard successfully",
            data: {
                user: updatedUser
            }
        });
        
    } catch (error) {
        console.error("Restore user error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while restoring user"
        });
    }
};

/**
 * Admin: Reset user progress
 */
export const resetUserProgress = async (req, res) => {
    try {
        const { userId: adminId } = req;
        const sanitizedUserId = sanitizeInput(req.params.userId);
        
        // Check if admin
        const admin = await db.user.findUnique({
            where: { id: adminId },
            select: { role: true }
        });
        
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
        // Check if user exists
        const user = await db.user.findUnique({
            where: { id: sanitizedUserId },
            select: { id: true, username: true }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Delete all user progress
        await db.userLevelProgress.deleteMany({
            where: { userId: sanitizedUserId }
        });
        
        // Reset user stats
        const updatedUser = await db.user.update({
            where: { id: sanitizedUserId },
            data: {
                totalScore: 0,
                currentLevel: 1
            },
            select: {
                id: true,
                username: true,
                totalScore: true,
                currentLevel: true
            }
        });
        
        // Log admin action
        securityLogger.adminAction(
            adminId,
            'RESET_PROGRESS',
            userId,
            { username: updatedUser.username }
        );
        
        res.status(200).json({
            success: true,
            message: "User progress reset successfully",
            data: {
                user: updatedUser
            }
        });
        
    } catch (error) {
        console.error("Reset progress error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while resetting progress"
        });
    }
};

/**
 * Admin: Lock/Unlock levels
 */
export const toggleLevelLock = async (req, res) => {
    try {
        const { userId: adminId } = req;
        const sanitizedLevelId = sanitizeInput(req.params.levelId);
        const { isLocked } = req.body;
        
        // Check if admin
        const admin = await db.user.findUnique({
            where: { id: adminId },
            select: { role: true }
        });
        
        if (!admin || admin.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }
        
        // Check if level exists
        const level = await db.level.findUnique({
            where: { id: sanitizedLevelId },
            select: { id: true, name: true, levelNumber: true, isLocked: true }
        });
        
        if (!level) {
            return res.status(404).json({
                success: false,
                message: "Level not found"
            });
        }
        
        // Update level lock status
        const updatedLevel = await db.level.update({
            where: { id: sanitizedLevelId },
            data: { isLocked: isLocked },
            select: {
                id: true,
                name: true,
                levelNumber: true,
                isLocked: true
            }
        });
        
        res.status(200).json({
            success: true,
            message: `Level ${isLocked ? 'locked' : 'unlocked'} successfully`,
            data: {
                level: updatedLevel
            }
        });
        
    } catch (error) {
        console.error("Toggle level lock error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while updating level lock"
        });
    }
};
