import { PrismaClient } from '@prisma/client';
import { errorMonitor } from './errorMonitor.js';

/**
 * Production Database Configuration
 */
class ProductionDatabase {
    constructor() {
        this.prisma = null;
        this.isConnected = false;
        this.connectionRetries = 0;
        this.maxRetries = 5;
        this.retryDelay = 5000; // 5 seconds
    }

    /**
     * Initialize database connection with production settings
     */
    async initialize() {
        try {
            this.prisma = new PrismaClient({
                log: [
                    { level: 'query', emit: 'event' },
                    { level: 'error', emit: 'event' },
                    { level: 'info', emit: 'event' },
                    { level: 'warn', emit: 'event' },
                ],
                datasources: {
                    db: {
                        url: process.env.DATABASE_URL
                    }
                },
                // Production connection settings
                __internal: {
                    engine: {
                        connectTimeout: 30000, // 30 seconds
                        queryTimeout: 30000,   // 30 seconds
                        poolTimeout: 30000,    // 30 seconds
                    }
                }
            });

            // Set up logging
            this.setupLogging();

            // Test connection
            await this.testConnection();

            // Set up connection monitoring
            this.setupConnectionMonitoring();

            console.log('✅ Production database initialized successfully');
            return this.prisma;

        } catch (error) {
            errorMonitor.logError(error, { context: 'database_initialization' });
            throw error;
        }
    }

    /**
     * Test database connection
     */
    async testConnection() {
        try {
            await this.prisma.$queryRaw`SELECT 1`;
            this.isConnected = true;
            this.connectionRetries = 0;
            console.log('✅ Database connection test successful');
        } catch (error) {
            this.isConnected = false;
            throw new Error(`Database connection test failed: ${error.message}`);
        }
    }

    /**
     * Set up database logging
     */
    setupLogging() {
        this.prisma.$on('query', (e) => {
            // Log slow queries in production
            if (e.duration > 1000) { // Queries taking more than 1 second
                errorMonitor.logPerformanceIssue('database_query', e.duration, 1000);
            }
        });

        this.prisma.$on('error', (e) => {
            errorMonitor.logError(new Error(e.message), { 
                context: 'database_error',
                target: e.target 
            });
        });

        this.prisma.$on('info', (e) => {
            console.log(`📊 Database Info: ${e.message}`);
        });

        this.prisma.$on('warn', (e) => {
            console.warn(`⚠️ Database Warning: ${e.message}`);
        });
    }

    /**
     * Set up connection monitoring
     */
    setupConnectionMonitoring() {
        // Monitor connection health every 30 seconds
        setInterval(async () => {
            try {
                await this.testConnection();
            } catch (error) {
                console.error('❌ Database connection lost:', error.message);
                await this.handleConnectionLoss();
            }
        }, 30000);
    }

    /**
     * Handle database connection loss
     */
    async handleConnectionLoss() {
        this.isConnected = false;
        this.connectionRetries++;

        if (this.connectionRetries <= this.maxRetries) {
            console.log(`🔄 Attempting to reconnect to database (attempt ${this.connectionRetries}/${this.maxRetries})`);
            
            setTimeout(async () => {
                try {
                    await this.testConnection();
                    console.log('✅ Database reconnection successful');
                } catch (error) {
                    console.error('❌ Database reconnection failed:', error.message);
                }
            }, this.retryDelay);
        } else {
            console.error('❌ Maximum database reconnection attempts reached');
            errorMonitor.logError(new Error('Database connection permanently lost'), {
                context: 'database_connection_loss',
                retries: this.connectionRetries
            });
        }
    }

    /**
     * Graceful shutdown
     */
    async shutdown() {
        try {
            if (this.prisma) {
                await this.prisma.$disconnect();
                console.log('✅ Database connection closed gracefully');
            }
        } catch (error) {
            errorMonitor.logError(error, { context: 'database_shutdown' });
        }
    }

    /**
     * Get database health status
     */
    async getHealthStatus() {
        try {
            const startTime = Date.now();
            await this.prisma.$queryRaw`SELECT 1`;
            const responseTime = Date.now() - startTime;

            return {
                status: 'healthy',
                connected: this.isConnected,
                responseTime,
                retries: this.connectionRetries,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                connected: false,
                error: error.message,
                retries: this.connectionRetries,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Get database statistics
     */
    async getDatabaseStats() {
        try {
            const [
                userCount,
                levelCount,
                progressCount
            ] = await Promise.all([
                this.prisma.user.count(),
                this.prisma.level.count(),
                this.prisma.userLevelProgress.count()
            ]);

            return {
                users: userCount,
                levels: levelCount,
                progressRecords: progressCount,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            errorMonitor.logError(error, { context: 'database_stats' });
            return null;
        }
    }

    /**
     * Backup database (production)
     */
    async backupDatabase() {
        try {
            const backupData = {
                users: await this.prisma.user.findMany(),
                levels: await this.prisma.level.findMany(),
                progress: await this.prisma.userLevelProgress.findMany(),
                timestamp: new Date().toISOString()
            };

            // In production, you would save this to a file or cloud storage
            console.log('📦 Database backup completed');
            return backupData;
        } catch (error) {
            errorMonitor.logError(error, { context: 'database_backup' });
            throw error;
        }
    }

    /**
     * Optimize database (production maintenance)
     */
    async optimizeDatabase() {
        try {
            // Run database optimization queries
            await this.prisma.$executeRaw`VACUUM ANALYZE`;
            console.log('🔧 Database optimization completed');
        } catch (error) {
            errorMonitor.logError(error, { context: 'database_optimization' });
            throw error;
        }
    }
}

// Create singleton instance
const productionDB = new ProductionDatabase();

export default productionDB;
