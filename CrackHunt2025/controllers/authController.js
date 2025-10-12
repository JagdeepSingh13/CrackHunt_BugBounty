import { db } from "../lib/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validateRegistrationData, sanitizeInput } from "../lib/validation.js";

/**
 * Register a new user
 */
export const registerUser = async (req, res) => {
    try {
        const { username, email, password, name } = req.body;
        
        // Comprehensive validation and sanitization
        const validation = validateRegistrationData({ username, email, password, name });
        
        if (!validation.isValid) {
            return res.status(400).json({ 
                success: false,
                message: "Validation failed",
                errors: validation.errors
            });
        }
        
        // Use sanitized data
        const sanitizedData = validation.sanitizedData;
        
        // Check if user already exists
        const existingUser = await db.user.findFirst({
            where: {
                OR: [
                    { email: sanitizedData.email },
                    { username: sanitizedData.username.toLowerCase() }
                ]
            }
        });
        
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                message: "User with this email or username already exists" 
            });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(sanitizedData.password, 12);
        
        // Create user
        const newUser = await db.user.create({
            data: {
                username: sanitizedData.username,
                email: sanitizedData.email,
                password: hashedPassword,
                name: sanitizedData.name || sanitizedData.username
            },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                createdAt: true
            }
        });
        
        // Generate access token
        const accessToken = jwt.sign(
            { id: newUser.id }, 
            process.env.JWT_SECRET, 
            { expiresIn: "1d" }
        );
        
        // Generate refresh token
        const refreshToken = jwt.sign(
            { id: newUser.id }, 
            process.env.JWT_REFRESH_SECRET, 
            { expiresIn: "7d" }
        );
        
        // Store refresh token in database
        await db.user.update({
            where: { id: newUser.id },
            data: { refreshToken }
        });
        
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                user: newUser,
                accessToken,
                refreshToken
            }
        });
        
    } catch (error) {
        // Log error securely without exposing sensitive data
        console.error("Registration error occurred");
        res.status(500).json({
            success: false,
            message: "Internal server error during registration"
        });
    }
};

/**
 * Login user
 */
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validation
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: "Email and password are required" 
            });
        }
        
        // Find user
        const user = await db.user.findUnique({ 
            where: { email },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                password: true
            }
        });
        
        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: "Invalid email or password" 
            });
        }
        
        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false,
                message: "Invalid email or password" 
            });
        }
        
        // Generate tokens
        const accessToken = jwt.sign(
            { id: user.id }, 
            process.env.JWT_SECRET, 
            { expiresIn: "1d" }
        );
        
        const refreshToken = jwt.sign(
            { id: user.id }, 
            process.env.JWT_REFRESH_SECRET, 
            { expiresIn: "7d" }
        );
        
        // Store refresh token in database
        await db.user.update({
            where: { id: user.id },
            data: { refreshToken }
        });
        
        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: userWithoutPassword,
                accessToken,
                refreshToken
            }
        });
        
    } catch (error) {
        // Log error securely without exposing sensitive data
        console.error("Login error occurred");
        res.status(500).json({
            success: false,
            message: "Internal server error during login"
        });
    }
};

/**
 * Logout user
 */
export const logoutUser = async (req, res) => {
    try {
        const { userId } = req;
        
        if (!userId) {
            return res.status(400).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        // Remove refresh token from database
        await db.user.update({
            where: { id: userId },
            data: { refreshToken: null }
        });
        
        res.status(200).json({
            success: true,
            message: "Logout successful"
        });
        
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during logout"
        });
    }
};

/**
 * Refresh access token
 */
export const refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;
        
        if (!refreshToken) {
            return res.status(403).json({ 
                success: false,
                message: "Refresh token is required" 
            });
        }
        
        // Find user by refresh token
        const user = await db.user.findFirst({ 
            where: { refreshToken },
            select: { id: true }
        });
        
        if (!user) {
            return res.status(403).json({ 
                success: false,
                message: "Invalid refresh token" 
            });
        }
        
        // Verify refresh token
        jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
            if (err) {
                return res.status(403).json({ 
                    success: false,
                    message: "Invalid refresh token" 
                });
            }
            
            // Generate new access token
            const newAccessToken = jwt.sign(
                { id: user.id }, 
                process.env.JWT_SECRET, 
                { expiresIn: "1d" }
            );
            
            res.status(200).json({
                success: true,
                message: "Token refreshed successfully",
                data: {
                    accessToken: newAccessToken
                }
            });
        });
        
    } catch (error) {
        console.error("Token refresh error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error during token refresh"
        });
    }
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = async (req, res) => {
    try {
        // req.userId is set by verifyToken middleware
        const user = await db.user.findUnique({
            where: { id: req.userId },
            select: {
                id: true,
                username: true,
                email: true,
                name: true,
                role: true,
                createdAt: true
            }
        });
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        res.status(200).json({
            success: true,
            data: {
                user
            }
        });
    } catch (error) {
        console.error("Get current user error:", error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
