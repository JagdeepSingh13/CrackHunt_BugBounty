import { db } from "../lib/db.js";
import { sanitizeInput } from "../lib/validation.js";

const ensurePreviousLevelCompleted = async (userId, currentLevelNumber) => {
    if (currentLevelNumber <= 1) {
        return null;
    }

    const previousLevel = await db.level.findFirst({
        where: { levelNumber: currentLevelNumber - 1 },
        select: { id: true, levelNumber: true, name: true }
    });

    if (!previousLevel) {
        return null;
    }

    const previousProgress = await db.userLevelProgress.findUnique({
        where: {
            userId_levelId: {
                userId,
                levelId: previousLevel.id
            }
        },
        select: { isCompleted: true }
    });

    if (!previousProgress?.isCompleted) {
        return previousLevel;
    }

    return null;
};


export const startLevel = async (req, res) => {
    try {
        const { userId } = req;
        const sanitizedLevelId = sanitizeInput(req.params.levelId);
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }
        
        // Get level details
        const level = await db.level.findUnique({
            where: { id: sanitizedLevelId },
            select: {
                id: true,
                name: true,
                levelNumber: true,
                difficulty: true,
                gameType: true,
                description: true,
                isLocked: true
            }
        });
        
        if (!level) {
            return res.status(404).json({
                success: false,
                message: "Level not found"
            });
        }
        
        // Get user details
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                currentLevel: true,
                role: true
            }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // SECURITY: Check if user can access this level
        // Admin can access any level
        if (user.role !== "admin") {
            if (level.isLocked) {
                return res.status(403).json({
                    success: false,
                    message: "This level is currently locked"
                });
            }

            const lockedByProgress = await ensurePreviousLevelCompleted(userId, level.levelNumber);
            if (lockedByProgress) {
                return res.status(403).json({
                    success: false,
                    message: `You must complete Level ${lockedByProgress.levelNumber} (${lockedByProgress.name}) before attempting this challenge.`,
                    requiredLevel: lockedByProgress.levelNumber
                });
            }
        }
        
        // Check if user already has progress on this level
        const existingProgress = await db.userLevelProgress.findUnique({
            where: {
                userId_levelId: {
                    userId,
                    levelId
                }
            },
            select: {
                isCompleted: true,
                attempts: true,
                bestTime: true,
                completedTime: true
            }
        });
        
        res.status(200).json({
            success: true,
            message: "Level access granted",
            data: {
                level: {
                    id: level.id,
                    name: level.name,
                    levelNumber: level.levelNumber,
                    difficulty: level.difficulty,
                    gameType: level.gameType,
                    description: level.description
                },
                progress: existingProgress || {
                    isCompleted: false,
                    attempts: 0,
                    bestTime: null,
                    completedTime: null
                },
                canReplay: existingProgress?.isCompleted || false
            }
        });
        
    } catch (error) {
        console.error("Start level error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while starting level"
        });
    }
};

/**
 * validates completion and unlocks next level
 */
export const completeLevel = async (req, res) => {
    try {
        const { userId } = req;
        const sanitizedLevelId = sanitizeInput(req.params.levelId);
        const { completionTime, gameData } = req.body;
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }
        
        if (!completionTime || typeof completionTime !== 'number') {
            return res.status(400).json({
                success: false,
                message: "Valid completion time is required"
            });
        }
        
        // Prevent negative or zero completion times
        if (completionTime <= 0) {
            return res.status(400).json({
                success: false,
                message: "Completion time must be positive"
            });
        }
        
        // Prevent suspiciously fast completions (less than 5 seconds)
        if (completionTime < 15000) { // 15 seconds in milliseconds
            console.warn(`⚠️ Suspicious fast completion detected - User: ${userId}, Level: ${levelId}, Time: ${completionTime}ms`);
            return res.status(400).json({
                success: false,
                message: "Completion time too short. Please play the game properly."
            });
        }
        
        // Prevent unrealistic long times (more than 1 hour = 3600000ms)
        if (completionTime > 3600000) {
            return res.status(400).json({
                success: false,
                message: "Completion time too long. Maximum time is 1 hour per level."
            });
        }
        
        // Basic game data validation (if provided)
        if (gameData) {
            if (typeof gameData !== 'object') {
                return res.status(400).json({
                    success: false,
                    message: "Invalid game data format"
                });
            }
            
            // Check if game data has minimum required fields
            if (gameData.moves && (!Array.isArray(gameData.moves) || gameData.moves.length < 3)) {
                console.warn(`⚠️ Suspicious game data - User: ${userId}, Level: ${levelId}, Moves: ${gameData.moves?.length || 0}`);
                return res.status(400).json({
                    success: false,
                    message: "Invalid game data. Minimum 3 moves required."
                });
            }
        }
        
        // Get level details
        const level = await db.level.findUnique({
            where: { id: sanitizedLevelId },
            select: {
                id: true,
                name: true,
                levelNumber: true,
                difficulty: true
            }
        });
        
        if (!level) {
            return res.status(404).json({
                success: false,
                message: "Level not found"
            });
        }
        
        // Get user details
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                username: true,
                currentLevel: true,
                totalScore: true,
                role: true
            }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // 🔒 SECURITY: Validate level access (same logic as startLevel)
        if (user.role !== "admin") {
            const lockedByProgress = await ensurePreviousLevelCompleted(userId, level.levelNumber);
            if (lockedByProgress) {
                return res.status(403).json({
                    success: false,
                    message: `You must complete Level ${lockedByProgress.levelNumber} (${lockedByProgress.name}) before submitting this score.`
                });
            }
        }
        
        // Check existing progress
        const existingProgress = await db.userLevelProgress.findUnique({
            where: {
                userId_levelId: {
                    userId,
                    levelId: sanitizedLevelId
                }
            }
        });
        
        // Calculate score: (levelNumber * 1000) - completion_time
        const score = (level.levelNumber * 1000) - completionTime;
        
        // If level already completed, don't update score (prevent replay exploitation)
        if (existingProgress && existingProgress.isCompleted) {
            console.warn(`⚠️ Attempted replay - User: ${userId}, Level: ${levelId}, Level: ${level.name}`);
            return res.status(400).json({
                success: false,
                message: "You have already completed this level. Replays do not add to your score.",
                data: {
                    level: level.name,
                    previousScore: existingProgress.completedTime,
                    previousBestTime: existingProgress.bestTime,
                    attempts: existingProgress.attempts,
                    alreadyCompleted: true
                }
            });
        }
        
        // Update or create progress
        const progress = await db.userLevelProgress.upsert({
            where: {
                userId_levelId: {
                    userId,
                    levelId
                }
            },
            update: {
                completedTime: score,
                isCompleted: true,
                attempts: { increment: 1 },
                bestTime: existingProgress?.bestTime ? 
                    Math.min(existingProgress.bestTime, completionTime) : 
                    completionTime
            },
            create: {
                userId,
                levelId,
                completedTime: score,
                isCompleted: true,
                attempts: 1,
                bestTime: completionTime
            }
        });
        
        // Update user's total score and current level
        const newTotalScore = user.totalScore + score;
        const nextLevel = level.levelNumber + 1;
        
        await db.user.update({
            where: { id: userId },
            data: {
                totalScore: newTotalScore,
                currentLevel: Math.max(user.currentLevel, nextLevel)
            }
        });
        
        // Get next level info
        const nextLevelData = await db.level.findFirst({
            where: {
                levelNumber: nextLevel
            },
            select: {
                id: true,
                name: true,
                levelNumber: true,
                difficulty: true
            }
        });
        
        res.status(200).json({
            success: true,
            message: "Level completed successfully!",
            data: {
                level: {
                    id: level.id,
                    name: level.name,
                    levelNumber: level.levelNumber,
                    difficulty: level.difficulty
                },
                score,
                completionTime,
                totalScore: newTotalScore,
                nextLevel: nextLevelData,
                progress: {
                    completedLevels: await db.userLevelProgress.count({
                        where: { userId, isCompleted: true }
                    }),
                    totalLevels: await db.level.count()
                }
            }
        });
        
    } catch (error) {
        console.error("Complete level error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error while completing level"
        });
    }
};

/**
 * Get all available levels with user progress
 */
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
                gameType: true,
                isLocked: true,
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
