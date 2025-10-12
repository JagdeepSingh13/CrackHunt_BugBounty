import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import gameRoutes from './routes/gameRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiLimiter, loginLimiter, registerLimiter, authLimiter, gameCompletionLimiter } from './middleware/rateLimiter.js';
import { setCsrfToken, csrfProtection } from './middleware/csrfProtection.js';
import { createSSLServer, httpsRedirect, securityHeaders, checkSSLCertificate } from './lib/ssl.js';
import { errorMonitor } from './lib/errorMonitor.js';


dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// HTTPS Redirect (Production)
app.use(httpsRedirect);

// Security Headers - Apply helmet first
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    crossOriginEmbedderPolicy: false, // Allow embedding if needed
}));

// Additional Security Headers
app.use(securityHeaders);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser()); // Parse cookies for CSRF tokens

// CORS configuration
const allowedOrigins = process.env.NODE_ENV === 'production' 
    ? (process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : [
        'https://crackhunt3-0.vercel.app',
        'https://crackhunt3-0-git-main.vercel.app',
        'https://crackhunt3-0-git-develop.vercel.app',
        'https://crackhunt3-0-git-staging.vercel.app',
        'https://crackhunt.com',
        'https://www.crackhunt.com',
        'https://app.crackhunt.com'
    ])
    : [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3000',
        'https://crack-hunt2-0-zeta.vercel.app',
        'https://crack-hunt2-0-beta.vercel.app'
    ];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) return callback(null, true);
        
        // Normalize the origin for comparison (remove trailing slashes)
        const normalizedOrigin = origin.replace(/\/$/, '');
        
        // Check if origin is in allowed list (with normalization)
        const isAllowed = allowedOrigins.some(allowedOrigin => {
            const normalizedAllowed = allowedOrigin.replace(/\/$/, '');
            return normalizedOrigin === normalizedAllowed;
        });
        
        if (isAllowed) {
            callback(null, true);
        } else {
            console.warn(`🚫 CORS blocked origin: ${origin}`);
            callback(new Error(`CORS policy: The origin '${origin}' is not allowed to access this resource.`));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true, // Allow cookies for CSRF tokens
    exposedHeaders: ['set-cookie', 'X-CSRF-Token'], // Expose CSRF token header
    optionsSuccessStatus: 200,
    preflightContinue: false
}));


app.use(express.static('public'));

// Apply general rate limiting to all API routes
app.use('/api', apiLimiter);

// CSRF protection middleware
app.get('/api/csrf-token', setCsrfToken, (req, res) => {
    res.json({
        success: true,
        message: 'CSRF token generated'
    });
});

// Apply CSRF protection to all API routes except auth routes (which need to set tokens first)
app.use('/api', csrfProtection([
    '/api/auth/login',
    '/api/auth/register',
    '/api/csrf-token',
    '/api/auth/refresh',
    '/api/auth/logout'
]));

// Health check endpoints (before other routes)
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'Server is running' });
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'API is running' });
});

// Apply stricter rate limiting to auth routes
app.use('/api/auth', authLimiter);
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/register', registerLimiter);

// Apply game completion rate limiting
app.use('/api/game/complete', gameCompletionLimiter);

// All routes without CSRF protection
app.use('/api/auth', authRoutes);

// Other routes
app.use('/api/user', userRoutes);
app.use('/api/game', gameRoutes);
// Detailed health check endpoint
app.get('/health/detailed', (req, res) => {
    const health = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        ssl: checkSSLCertificate(),
        errors: errorMonitor.getHealthStatus()
    };
    
    res.status(200).json(health);
});

// Error statistics endpoint (admin only)
app.get('/api/admin/error-stats', (req, res) => {
    // This would need admin authentication in production
    res.json(errorMonitor.getErrorStats());
});

// 404 handler for unmatched routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found",
        path: req.originalUrl
    });
});

// Root endpoint removed to prevent interference with API routes

app.use(errorHandler);

// Create SSL server for production
const sslServer = createSSLServer(app);

// Start server
if (sslServer) {
    // HTTPS server
    sslServer.listen(PORT, () => {
        console.log(`🔒 CrackHunt Backend Server running on HTTPS port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`SSL Certificate Status: ${checkSSLCertificate().status}`);
    });
} else {
    // HTTP server (development)
    app.listen(PORT, () => {
        console.log(`🚀 CrackHunt Backend Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}


process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('SIGINT received, shutting down gracefully');
    process.exit(0);
});