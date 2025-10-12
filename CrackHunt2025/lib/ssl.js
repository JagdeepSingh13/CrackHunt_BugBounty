import express from 'express';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * SSL/TLS Configuration for Production
 */
export const createSSLServer = (app) => {
    const isProduction = process.env.NODE_ENV === 'production';
    const forceHTTPS = process.env.FORCE_HTTPS === 'true';
    
    if (!isProduction || !forceHTTPS) {
        return null; // Use HTTP in development
    }
    
    try {
        const sslCertPath = process.env.SSL_CERT_PATH || '/etc/ssl/certs/crackhunt.crt';
        const sslKeyPath = process.env.SSL_KEY_PATH || '/etc/ssl/private/crackhunt.key';
        
        // Check if SSL certificates exist
        if (!fs.existsSync(sslCertPath) || !fs.existsSync(sslKeyPath)) {
            console.warn('⚠️ SSL certificates not found. Falling back to HTTP.');
            return null;
        }
        
        const sslOptions = {
            key: fs.readFileSync(sslKeyPath),
            cert: fs.readFileSync(sslCertPath),
            // Additional security options
            secureProtocol: 'TLSv1_2_method',
            ciphers: [
                'ECDHE-RSA-AES128-GCM-SHA256',
                'ECDHE-RSA-AES256-GCM-SHA384',
                'ECDHE-RSA-AES128-SHA256',
                'ECDHE-RSA-AES256-SHA384',
                'AES128-GCM-SHA256',
                'AES256-GCM-SHA384'
            ].join(':'),
            honorCipherOrder: true,
            secureOptions: require('constants').SSL_OP_NO_SSLv2 | require('constants').SSL_OP_NO_SSLv3
        };
        
        console.log('🔒 SSL/TLS server configured for production');
        return https.createServer(sslOptions, app);
        
    } catch (error) {
        console.error('❌ SSL configuration error:', error.message);
        return null;
    }
};

/**
 * HTTPS Redirect Middleware
 */
export const httpsRedirect = (req, res, next) => {
    const isProduction = process.env.NODE_ENV === 'production';
    const forceHTTPS = process.env.FORCE_HTTPS === 'true';
    
    if (isProduction && forceHTTPS && req.header('x-forwarded-proto') !== 'https') {
        return res.redirect(301, `https://${req.header('host')}${req.url}`);
    }
    
    next();
};

/**
 * Security Headers for HTTPS
 */
export const securityHeaders = (req, res, next) => {
    const isProduction = process.env.NODE_ENV === 'production';
    
    if (isProduction) {
        // Strict Transport Security
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
        
        // Content Security Policy
        res.setHeader('Content-Security-Policy', 
            "default-src 'self'; " +
            "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; " +
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
            "font-src 'self' https://fonts.gstatic.com; " +
            "img-src 'self' data: https:; " +
            "connect-src 'self' https://api.crackhunt.com; " +
            "frame-ancestors 'none'; " +
            "base-uri 'self'; " +
            "form-action 'self'"
        );
        
        // Additional security headers
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('X-XSS-Protection', '1; mode=block');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
    }
    
    next();
};

/**
 * Certificate Health Check
 */
export const checkSSLCertificate = () => {
    const isProduction = process.env.NODE_ENV === 'production';
    
    if (!isProduction) {
        return { status: 'development', message: 'SSL not required in development' };
    }
    
    try {
        const sslCertPath = process.env.SSL_CERT_PATH || '/etc/ssl/certs/crackhunt.crt';
        
        if (!fs.existsSync(sslCertPath)) {
            return { status: 'error', message: 'SSL certificate not found' };
        }
        
        const cert = fs.readFileSync(sslCertPath);
        const x509 = require('crypto').X509Certificate;
        const certificate = new x509(cert);
        
        const now = new Date();
        const notAfter = new Date(certificate.notAfter);
        const notBefore = new Date(certificate.notBefore);
        
        if (now < notBefore) {
            return { status: 'warning', message: 'Certificate not yet valid' };
        }
        
        if (now > notAfter) {
            return { status: 'error', message: 'Certificate expired' };
        }
        
        const daysUntilExpiry = Math.ceil((notAfter - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntilExpiry < 30) {
            return { 
                status: 'warning', 
                message: `Certificate expires in ${daysUntilExpiry} days` 
            };
        }
        
        return { 
            status: 'ok', 
            message: `Certificate valid until ${notAfter.toISOString()}` 
        };
        
    } catch (error) {
        return { status: 'error', message: `Certificate check failed: ${error.message}` };
    }
};
