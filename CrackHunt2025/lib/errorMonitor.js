import fs from 'fs';
import path from 'path';
import winston from 'winston';
import { securityLogger } from './logger.js';

/**
 * Production Error Monitoring and Logging
 */
class ErrorMonitor {
    constructor() {
        this.logger = this.createLogger();
        this.errorCounts = new Map();
        this.alertThresholds = {
            errorsPerMinute: 10,
            criticalErrorsPerHour: 5,
            authFailuresPerHour: 20
        };
    }

    createLogger() {
        const isProduction = process.env.NODE_ENV === 'production';
        const logDir = path.join(process.cwd(), 'logs');

        // Ensure log directory exists (Render-safe)
        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });
        }

        const logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.errors({ stack: true }),
                winston.format.json()
            ),
            defaultMeta: { service: 'crackhunt-backend' },
            transports: []
        });

        // Console transport for development
        if (!isProduction) {
            logger.add(new winston.transports.Console({
                format: winston.format.combine(
                    winston.format.colorize(),
                    winston.format.simple()
                )
            }));
        }

        // File transport for production (safe path)
        if (isProduction) {
            logger.add(new winston.transports.File({
                filename: path.join(logDir, 'error.log'),
                level: 'error',
                maxsize: 10 * 1024 * 1024, // 10MB
                maxFiles: 5,
                tailable: true
            }));

            logger.add(new winston.transports.File({
                filename: path.join(logDir, 'combined.log'),
                maxsize: 10 * 1024 * 1024,
                maxFiles: 5,
                tailable: true
            }));
        }

        return logger;
    }

    /**
     * Log application errors with context
     */
    logError(error, context = {}) {
        const errorInfo = {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
            context,
            errorType: error.constructor.name,
            severity: this.getSeverity(error)
        };

        this.logger.error(errorInfo);

        this.trackError(error);

        if (this.isSecurityError(error)) {
            securityLogger.suspiciousActivity(
                context.userId || 'unknown',
                'APPLICATION_ERROR',
                { error: error.message, context }
            );
        }

        if (errorInfo.severity === 'critical') {
            this.sendAlert(errorInfo);
        }
    }

    /**
     * Log authentication failures
     */
    logAuthFailure(email, ip, reason, context = {}) {
        const authFailure = {
            email,
            ip,
            reason,
            timestamp: new Date().toISOString(),
            context
        };

        this.logger.warn('Authentication failure', authFailure);

        const key = `auth_failure_${new Date().toISOString().slice(0, 13)}`;
        this.errorCounts.set(key, (this.errorCounts.get(key) || 0) + 1);

        securityLogger.loginFailed(email, ip, reason);

        if (this.errorCounts.get(key) > this.alertThresholds.authFailuresPerHour) {
            this.sendAlert({
                type: 'BRUTE_FORCE_ATTEMPT',
                message: `Multiple auth failures detected from IP: ${ip}`,
                data: authFailure
            });
        }
    }

    /**
     * Log performance issues
     */
    logPerformanceIssue(operation, duration, threshold = 1000) {
        if (duration > threshold) {
            this.logger.warn('Performance issue detected', {
                operation,
                duration,
                threshold,
                timestamp: new Date().toISOString()
            });
        }
    }

    /**
     * Track error counts for alerting
     */
    trackError(error) {
        const minute = new Date().toISOString().slice(0, 16);
        const key = `error_${minute}`;
        this.errorCounts.set(key, (this.errorCounts.get(key) || 0) + 1);

        this.cleanOldEntries();

        if (this.errorCounts.get(key) > this.alertThresholds.errorsPerMinute) {
            this.sendAlert({
                type: 'HIGH_ERROR_RATE',
                message: `High error rate detected: ${this.errorCounts.get(key)} errors in the last minute`,
                data: { minute, count: this.errorCounts.get(key) }
            });
        }
    }

    /**
     * Determine error severity
     */
    getSeverity(error) {
        if (error.name === 'ValidationError') return 'low';
        if (error.name === 'UnauthorizedError') return 'medium';
        if (error.name === 'DatabaseError') return 'high';
        if (error.name === 'SecurityError') return 'critical';
        if (error.message.includes('ECONNREFUSED')) return 'critical';
        if (error.message.includes('ENOTFOUND')) return 'high';
        return 'medium';
    }

    /**
     * Check if error is security-related
     */
    isSecurityError(error) {
        const securityKeywords = [
            'unauthorized', 'forbidden', 'csrf', 'xss', 'injection',
            'brute force', 'rate limit', 'suspicious', 'malicious'
        ];

        return securityKeywords.some(keyword =>
            error.message.toLowerCase().includes(keyword)
        );
    }

    /**
     * Send alerts for critical issues
     */
    async sendAlert(alertData) {
        try {
            this.logger.error('ALERT TRIGGERED', alertData);

            if (process.env.SLACK_WEBHOOK_URL) {
                await this.sendSlackAlert(alertData);
            }

            if (process.env.EMAIL_ALERTS_ENABLED === 'true') {
                await this.sendEmailAlert(alertData);
            }

        } catch (error) {
            this.logger.error('Failed to send alert', { error: error.message, alertData });
        }
    }

    /**
     * Send Slack alert
     */
    async sendSlackAlert(alertData) {
        const { WebClient } = await import('@slack/web-api');
        const client = new WebClient(process.env.SLACK_BOT_TOKEN);

        await client.chat.postMessage({
            channel: process.env.SLACK_ALERT_CHANNEL || '#alerts',
            text: `🚨 CrackHunt Alert: ${alertData.message}`,
            blocks: [
                {
                    type: 'section',
                    text: {
                        type: 'mrkdwn',
                        text: `*Alert Type:* ${alertData.type || 'UNKNOWN'}\n*Message:* ${alertData.message}\n*Time:* ${new Date().toISOString()}`
                    }
                }
            ]
        });
    }

    /**
     * Send email alert
     */
    async sendEmailAlert(alertData) {
        const nodemailer = await import('nodemailer');

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: process.env.ALERT_EMAIL_RECIPIENTS,
            subject: `🚨 CrackHunt Alert: ${alertData.type || 'UNKNOWN'}`,
            html: `
                <h2>CrackHunt Alert</h2>
                <p><strong>Type:</strong> ${alertData.type || 'UNKNOWN'}</p>
                <p><strong>Message:</strong> ${alertData.message}</p>
                <p><strong>Time:</strong> ${new Date().toISOString()}</p>
                <pre>${JSON.stringify(alertData.data, null, 2)}</pre>
            `
        });
    }

    /**
     * Clean old error count entries
     */
    cleanOldEntries() {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString().slice(0, 16);

        for (const [key] of this.errorCounts) {
            if (key.includes('error_') && key < `error_${oneHourAgo}`) {
                this.errorCounts.delete(key);
            }
        }
    }

    /**
     * Get error statistics
     */
    getErrorStats() {
        const stats = {
            totalErrors: Array.from(this.errorCounts.values()).reduce((a, b) => a + b, 0),
            errorCounts: Object.fromEntries(this.errorCounts),
            thresholds: this.alertThresholds,
            timestamp: new Date().toISOString()
        };

        return stats;
    }

    /**
     * Health check for monitoring
     */
    getHealthStatus() {
        const recentErrors = Array.from(this.errorCounts.entries())
            .filter(([key]) => key.includes('error_'))
            .reduce((sum, [, count]) => sum + count, 0);

        return {
            status: recentErrors > this.alertThresholds.errorsPerMinute ? 'unhealthy' : 'healthy',
            recentErrors,
            timestamp: new Date().toISOString()
        };
    }
}

export const errorMonitor = new ErrorMonitor();
