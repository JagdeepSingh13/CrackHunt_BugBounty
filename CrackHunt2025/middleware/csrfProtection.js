/**
 * CSRF Protection Middleware
 * Implements Double Submit Cookie pattern for CSRF protection
 * More secure than the deprecated csurf package
 */

import crypto from 'crypto';

/**
 * Generate a CSRF token
 * @returns {string} CSRF token
 */
export const generateCsrfToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Middleware to generate and set CSRF token in cookie
 * Should be applied to routes that render forms or need CSRF protection
 */
export const setCsrfToken = (req, res, next) => {
  // Generate a new CSRF token
  const csrfToken = generateCsrfToken();
  
  // Set token in a secure, httpOnly cookie
  res.cookie('XSRF-TOKEN', csrfToken, {
    httpOnly: false, // Must be false so frontend can read it
    secure: process.env.NODE_ENV === 'production', // Only HTTPS in production
    sameSite: 'strict', // CSRF protection
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  });
  
  // Also send in response header for SPA convenience
  res.setHeader('X-CSRF-Token', csrfToken);
  
  next();
};

/**
 * Middleware to verify CSRF token on state-changing operations
 * Should be applied to POST, PUT, PATCH, DELETE routes
 */
export const verifyCsrfToken = (req, res, next) => {
  // Skip CSRF check for GET, HEAD, OPTIONS (safe methods)
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }
  
  // Skip CSRF for auth routes (they need to set tokens first)
  if (req.path.includes('/auth/login') || 
      req.path.includes('/auth/register') || 
      req.path.includes('/csrf-token') ||
      req.path.includes('/auth/refresh') ||
      req.path.includes('/auth/logout')) {
    console.log(`Skipping CSRF for auth route: ${req.path}`);
    return next();
  }
  
  // Get token from cookie
  const cookieToken = req.cookies['XSRF-TOKEN'];
  
  // Get token from header (most common for APIs)
  const headerToken = req.headers['x-csrf-token'] || 
                     req.headers['x-xsrf-token'];
  
  // Get token from body (fallback)
  const bodyToken = req.body._csrf;
  
  const requestToken = headerToken || bodyToken;
  
  // Skip CSRF for test endpoints
  if (req.path.includes('/test')) {
    console.log(`Skipping CSRF for test route: ${req.path}`);
    return next();
  }
  
  // Verify token exists in both cookie and request
  if (!cookieToken) {
    console.log(`CSRF Error: No cookie token for ${req.path}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token missing in cookie'
    });
  }
  
  if (!requestToken) {
    console.log(`CSRF Error: No request token for ${req.path}`);
    return res.status(403).json({
      success: false,
      message: 'CSRF token missing in request'
    });
  }
  
  // Compare tokens using timing-safe comparison
  if (!crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(requestToken))) {
    return res.status(403).json({
      success: false,
      message: 'Invalid CSRF token'
    });
  }
  
  // Token is valid, proceed
  next();
};

/**
 * Middleware to conditionally apply CSRF protection
 * Exempts certain routes like /auth/login (which needs to set token first)
 */
export const csrfProtection = (exemptPaths = []) => {
  return (req, res, next) => {
    // Skip CSRF for safe methods
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      return next();
    }
    
    // Check if current path is exempt
    const isExempt = exemptPaths.some(path => {
      if (typeof path === 'string') {
        return req.path === path || req.path.startsWith(path);
      }
      if (path instanceof RegExp) {
        return path.test(req.path);
      }
      return false;
    });
    
    console.log(`CSRF Check: ${req.method} ${req.path} - Exempt: ${isExempt}`);
    
    if (isExempt) {
      return next();
    }
    
    // Apply CSRF verification
    verifyCsrfToken(req, res, next);
  };
};

export default {
  generateCsrfToken,
  setCsrfToken,
  verifyCsrfToken,
  csrfProtection
};
