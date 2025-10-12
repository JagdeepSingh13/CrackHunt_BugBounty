import dotenv from 'dotenv';
dotenv.config();

export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    
    let error = {
        success: false,
        message: 'Internal Server Error'
    };
    
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error.message = message;
        error.statusCode = 400;
    }
    
    
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        error.message = `${field} already exists`;
        error.statusCode = 400;
    }
    
if (err.name === 'CastError') {
        error.message = 'Resource not found';
        error.statusCode = 404;
    }
    
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error.message = 'Invalid token';
        error.statusCode = 401;
    }
    
    if (err.name === 'TokenExpiredError') {
        error.message = 'Token expired';
        error.statusCode = 401;
    }
    
    // Prisma errors
    if (err.code === 'P2002') {
        error.message = 'Unique constraint violation';
        error.statusCode = 400;
    }
    
    if (err.code === 'P2025') {
        error.message = 'Record not found';
        error.statusCode = 404;
    }
    
    if (err.statusCode) {
        error.statusCode = err.statusCode;
        error.message = err.message;
    }
    
    res.status(error.statusCode || 500).json({
        success: false,
        message: error.message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
};


export const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};
// Request logger middleware
export const requestLogger = (req, res, next) => {
    const start = Date.now();
    
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`);
    });
    
    next();
};
