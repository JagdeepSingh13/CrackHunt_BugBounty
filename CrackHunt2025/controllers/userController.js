import { db } from "../lib/db.js";
import { sanitizeInput } from "../lib/validation.js";


export const updateScore = async (req, res) => {
    try {
        const { userId } = req;
        const { level_completed, completion_time } = req.body;

        // Sanitize inputs
        const sanitizedLevelCompleted = sanitizeInput(level_completed);
        const sanitizedCompletionTime = sanitizeInput(completion_time);

        // Validation
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User not found"
            });
        }

        if (!sanitizedLevelCompleted || !sanitizedCompletionTime) {
            return res.status(400).json({
                success: false,
                message: "Level ID and completion time are required"
            });
        }

        if (sanitizedCompletionTime < 0) {
            return res.status(400).json({
                success: false,
                message: "Completion time must be positive"
            });
        }
        
        // Verify user exists
        const user = await db.user.findUnique({
            where: { id: userId },
            select: { id: true, username: true }
        });
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        // Verify level exists
        const level = await db.level.findUnique({
            where: { id: sanitizedLevelCompleted },
            select: { id: true, levelNumber: true, name: true }
        });
        
        if (!level) {
            return res.status(404).json({ 
                success: false,
                message: "Level not found" 
            });
        }
        
        // 🔒 LEVEL SEQUENCE VALIDATION - PREVENTS LEVEL SKIPPING
        // Check if user has completed all previous levels
        const previousLevels = await db.level.findMany({
            where: {
                levelNumber: {
                    lt: level.levelNumber // All levels before current level
                }
            },
            select: { id: true, levelNumber: true }
        });
        
        // Check if user has completed all previous levels
        const completedPreviousLevels = await db.userLevelProgress.findMany({
            where: {
                userId,
                levelId: {
                    in: previousLevels.map(l => l.id)
                },
                isCompleted: true
            },
            select: { levelId: true }
        });
        
        // If there are previous levels and user hasn't completed all of them
        if (previousLevels.length > 0 && completedPreviousLevels.length < previousLevels.length) {
            const missingLevels = previousLevels.filter(
                prevLevel => !completedPreviousLevels.some(
                    completed => completed.levelId === prevLevel.id
                )
            );
            
            return res.status(400).json({
                success: false,
                message: `You must complete previous levels first. Missing levels: ${missingLevels.map(l => l.levelNumber).join(', ')}`,
                missingLevels: missingLevels.map(l => l.levelNumber)
            });
        }
        
        // Check if level is already completed
        const existingProgress = await db.userLevelProgress.findUnique({
            where: {
                userId_levelId: {
                    userId,
                    levelId: sanitizedLevelCompleted
                }
            }
        });
        
        if (existingProgress && existingProgress.isCompleted) {
            return res.status(400).json({
                success: false,
                message: "This level has already been completed",
                data: {
                    previousScore: existingProgress.completedTime,
                    previousAttempts: existingProgress.attempts,
                    bestTime: existingProgress.bestTime
                }
            });
        }
        
        const score = (level.levelNumber * 1000) - completion_time;
        
        // Update or create user progress
        const progress = await db.userLevelProgress.upsert({
            where: { 
                userId_levelId: { 
                    userId, 
                    levelId: sanitizedLevelCompleted 
                } 
            },
            update: { 
                completedTime: score,
                isCompleted: true,
                attempts: { increment: 1 },
                bestTime: completion_time
            },
            create: {
                userId,
                levelId: sanitizedLevelCompleted,
                completedTime: score,
                isCompleted: true,
                attempts: 1,
                bestTime: completion_time
            }
        });
        
        res.status(200).json({
            success: true,
            message: "Score updated successfully",
            data: {
                progress,
                level: level.name,
                score,
                completionTime: completion_time,
                levelNumber: level.levelNumber
            }
        });
        
    } catch (error) {
        console.error("Score update error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while updating score"
        });
    }
};


export const getLeaderboard = async (req, res) => {
    try {
        const { limit, offset } = req.query;
        const sanitizedLimit = sanitizeInput(limit || "50");
        const sanitizedOffset = sanitizeInput(offset || "0");
        
        const users = await db.user.findMany({
            select: {
                id: true,
                username: true,
                name: true,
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
            const totalScore = user.progress
                .filter(p => p.isCompleted && p.completedTime !== null)
                .reduce((acc, level) => acc + level.completedTime, 0);
            
            const completedLevels = user.progress.filter(p => p.isCompleted).length;
            const maxLevel = user.progress.length > 0 
                ? Math.max(...user.progress.map(p => p.level.levelNumber))
                : 0;
            
            return {
                id: user.id,
                username: user.username,
                name: user.name,
                totalScore,
                completedLevels,
                maxLevel
            };
        });
        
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

export const getUserProgress = async (req, res) => {
    try {
        const { userId } = req;
        
        if (!userId) {
            return res.status(400).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                name: true,
                progress: {
                    select: {
                        completedTime: true,
                        isCompleted: true,
                        attempts: true,
                        bestTime: true,
                        level: {
                            select: {
                                levelNumber: true,
                                name: true,
                                difficulty: true
                            }
                        }
                    }
                }
            }
        });
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        const completedLevels = user.progress.filter(p => p.isCompleted);
        const totalScore = completedLevels.reduce((acc, level) => acc + (level.completedTime || 0), 0);
        const totalAttempts = user.progress.reduce((acc, level) => acc + level.attempts, 0);
        const averageTime = completedLevels.length > 0 
            ? completedLevels.reduce((acc, level) => acc + (level.bestTime || 0), 0) / completedLevels.length
            : 0;
        
        const allLevels = await db.level.findMany({
            select: { id: true, levelNumber: true, name: true },
            orderBy: { levelNumber: 'asc' }
        });
        
        const completedLevelNumbers = completedLevels.map(p => p.level.levelNumber);
        const nextLevel = allLevels.find(level => !completedLevelNumbers.includes(level.levelNumber));
        
        res.status(200).json({
            success: true,
            message: "User progress retrieved successfully",
            data: {
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name
                },
                statistics: {
                    completedLevels: completedLevels.length,
                    totalScore,
                    totalAttempts,
                    averageTime: Math.round(averageTime),
                    completionRate: allLevels.length > 0 ? (completedLevels.length / allLevels.length) * 100 : 0
                },
                nextLevel,
                progress: user.progress.map(p => ({
                    levelNumber: p.level.levelNumber,
                    levelName: p.level.name,
                    difficulty: p.level.difficulty,
                    isCompleted: p.isCompleted,
                    score: p.completedTime,
                    attempts: p.attempts,
                    bestTime: p.bestTime
                }))
            }
        });
        
    } catch (error) {
        console.error("User progress error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while fetching user progress"
        });
    }
};


export const getLevels = async (req, res) => {
    try {
        const { userId } = req; // Optional - if user is authenticated
        
        const levels = await db.level.findMany({
            select: {
                id: true,
                name: true,
                levelNumber: true,
                description: true,
                difficulty: true,
                createdAt: true
            },
            orderBy: { levelNumber: 'asc' }
        });
        
        // If user is authenticated, add completion status
        let levelsWithStatus = levels;
        if (userId) {
            const userProgress = await db.userLevelProgress.findMany({
                where: { userId },
                select: {
                    levelId: true,
                    isCompleted: true,
                    completedTime: true,
                    attempts: true,
                    bestTime: true,
                    level: {
                        select: {
                            levelNumber: true
                        }
                    }
                }
            });
            
            levelsWithStatus = levels.map(level => {
                const progress = userProgress.find(p => p.levelId === level.id);
                return {
                    ...level,
                    isCompleted: progress?.isCompleted || false,
                    score: progress?.completedTime || null,
                    attempts: progress?.attempts || 0,
                    bestTime: progress?.bestTime || null,
                    isUnlocked: level.levelNumber === 1 || // Level 1 is always unlocked
                        (progress && progress.isCompleted) || // Already completed
                        (level.levelNumber > 1 && userProgress.some(p => 
                            p.isCompleted && p.level.levelNumber === level.levelNumber - 1
                        ))
                };
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Levels retrieved successfully",
            data: { 
                levels: levelsWithStatus,
                totalLevels: levels.length
            }
        });
        
    } catch (error) {
        console.error("Levels error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while fetching levels"
        });
    }
};

/**
 * Get next available level for user
 */
export const getNextLevel = async (req, res) => {
    try {
        const { userId } = req;
        
        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User authentication required"
            });
        }
        
        // Get all levels ordered by level number
        const allLevels = await db.level.findMany({
            select: { id: true, levelNumber: true, name: true, difficulty: true },
            orderBy: { levelNumber: 'asc' }
        });
        
        // Get user's completed levels
        const completedLevels = await db.userLevelProgress.findMany({
            where: { 
                userId,
                isCompleted: true 
            },
            select: { levelId: true },
            include: {
                level: {
                    select: { levelNumber: true }
                }
            }
        });
        
        const completedLevelNumbers = completedLevels.map(p => p.level.levelNumber);
        
        // Find the next level to complete
        const nextLevel = allLevels.find(level => !completedLevelNumbers.includes(level.levelNumber));
        
        if (!nextLevel) {
            return res.status(200).json({
                success: true,
                message: "All levels completed! Congratulations!",
                data: {
                    nextLevel: null,
                    allLevelsCompleted: true,
                    totalLevels: allLevels.length,
                    completedLevels: completedLevelNumbers.length
                }
            });
        }
        
        res.status(200).json({
            success: true,
            message: "Next level retrieved successfully",
            data: {
                nextLevel,
                completedLevels: completedLevelNumbers.length,
                totalLevels: allLevels.length,
                progress: `${completedLevelNumbers.length}/${allLevels.length}`
            }
        });
        
    } catch (error) {
        console.error("Next level error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while fetching next level"
        });
    }
};
