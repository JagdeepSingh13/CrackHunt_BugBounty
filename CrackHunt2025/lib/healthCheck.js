// Error checking and validation script for CrackHunt Backend
// Run this to check for common issues before starting the server

import { db } from './db.js';
import dotenv from 'dotenv';

dotenv.config();

const checkEnvironmentVariables = () => {
    console.log('Checking environment variables...');
    
    const requiredVars = [
        'DATABASE_URL',
        'JWT_SECRET', 
        'JWT_REFRESH_SECRET'
    ];
    
    const missing = requiredVars.filter(varName => !process.env[varName]);
    
    if (missing.length > 0) {
        console.error('Missing required environment variables:', missing);
        return false;
    }
    
    // Check JWT secret strength
    if (process.env.JWT_SECRET.length < 32) {
        console.warn('JWT_SECRET should be at least 32 characters long');
    }
    
    if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
        console.error('JWT_SECRET and JWT_REFRESH_SECRET must be different');
        return false;
    }
    
    console.log('Environment variables check passed');
    return true;
};

const checkDatabaseConnection = async () => {
    console.log('Checking database connection...');
    
    try {
        await db.$connect();
        console.log('Database connection successful');
        
        // Check if tables exist
        const userCount = await db.user.count();
        const levelCount = await db.level.count();
        
        console.log(`Database stats: ${userCount} users, ${levelCount} levels`);
        
        if (levelCount === 0) {
            console.warn('No levels found. Run "npm run db:seed" to populate levels');
        }
        
        return true;
    } catch (error) {
        console.error('Database connection failed:', error.message);
        
        if (error.message.includes('ECONNREFUSED')) {
            console.log('Solution: Start PostgreSQL service and ensure database exists');
            console.log('   - Start PostgreSQL: sudo service postgresql start');
            console.log('   - Create database: createdb crackhunt_db');
        } else if (error.message.includes('relation') && error.message.includes('does not exist')) {
            console.log('Solution: Push Prisma schema to database');
            console.log('   - Run: npm run db:push');
            console.log('   - Then: npm run db:seed');
        } else if (error.message.includes('authentication')) {
            console.log('Solution: Check DATABASE_URL in .env file');
            console.log('   - Format: postgresql://username:password@localhost:5432/database_name');
        }
        
        return false;
    }
};

const checkPrismaSchema = async () => {
    console.log('Checking Prisma schema...');
    
    try {
        // Test basic queries
        await db.user.findMany({ take: 1 });
        await db.level.findMany({ take: 1 });
        await db.userLevelProgress.findMany({ take: 1 });
        
        console.log('Prisma schema validation passed');
        return true;
    } catch (error) {
        console.error('Prisma schema validation failed:', error.message);
        return false;
    }
};

const main = async () => {
    console.log('CrackHunt Backend Health Check\n');
    
    const checks = [
        checkEnvironmentVariables(),
        await checkDatabaseConnection(),
        await checkPrismaSchema()
    ];
    
    const allPassed = checks.every(check => check === true);
    
    if (allPassed) {
        console.log('\nAll checks passed! Backend is ready to run.');
        console.log('Run "npm run dev" to start the server.');
    } else {
        console.log('\nSome checks failed. Please fix the issues above.');
        process.exit(1);
    }
    
    await db.$disconnect();
};

main().catch(console.error);
