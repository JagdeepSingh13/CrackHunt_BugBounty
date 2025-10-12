/**
 * Password Validation Utility
 * Enforces strong password requirements
 */

export const validatePassword = (password) => {
    const errors = [];
    
    // Minimum length
    if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    
    // Maximum length
    if (password.length > 128) {
        errors.push('Password must be less than 128 characters');
    }
    
    // Must contain at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    
    // Must contain at least one lowercase letter
    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    
    // Must contain at least one number
    if (!/[0-9]/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    
    // Must contain at least one special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        errors.push('Password must contain at least one special character (!@#$%^&*()_+-=[]{};\':"|,.<>?/)');
    }
    
    // Check for common weak passwords
    const commonPasswords = [
        'password', 'password123', '12345678', 'qwerty', 'abc123',
        'monkey', '1234567', 'letmein', 'trustno1', 'dragon',
        'baseball', 'iloveyou', 'master', 'sunshine', 'ashley',
        'bailey', 'passw0rd', 'shadow', '123123', '654321'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
        errors.push('Password is too common. Please choose a stronger password');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Username Validation Utility
 */
export const validateUsername = (username) => {
    const errors = [];
    
    // Length check
    if (username.length < 3) {
        errors.push('Username must be at least 3 characters long');
    }
    
    if (username.length > 30) {
        errors.push('Username must be less than 30 characters');
    }
    
    // Alphanumeric and underscores only
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }
    
    // Must start with a letter
    if (!/^[a-zA-Z]/.test(username)) {
        errors.push('Username must start with a letter');
    }
    
    // Reserved usernames
    const reservedUsernames = [
        'admin', 'root', 'system', 'administrator', 'moderator',
        'mod', 'support', 'help', 'crackhunt', 'official'
    ];
    
    if (reservedUsernames.includes(username.toLowerCase())) {
        errors.push('This username is reserved');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Email Validation Utility
 */
export const validateEmail = (email) => {
    const errors = [];
    
    // Basic email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        errors.push('Invalid email format');
    }
    
    // Length check
    if (email.length > 254) {
        errors.push('Email is too long');
    }
    
    // Disposable email domains (common ones)
    const disposableDomains = [
        'tempmail.com', '10minutemail.com', 'guerrillamail.com',
        'mailinator.com', 'throwaway.email', 'temp-mail.org'
    ];
    
    const domain = email.split('@')[1]?.toLowerCase();
    if (disposableDomains.includes(domain)) {
        errors.push('Disposable email addresses are not allowed');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    
    return input
        .trim()
        .replace(/[<>]/g, '') // Remove < and > to prevent HTML injection
        .replace(/javascript:/gi, '') // Remove javascript: protocol
        .replace(/on\w+=/gi, ''); // Remove event handlers like onclick=
};

/**
 * Validate and sanitize registration data
 */
export const validateRegistrationData = (data) => {
    const errors = {};
    
    // Validate username
    if (!data.username) {
        errors.username = ['Username is required'];
    } else {
        const usernameValidation = validateUsername(data.username);
        if (!usernameValidation.isValid) {
            errors.username = usernameValidation.errors;
        }
    }
    
    // Validate email
    if (!data.email) {
        errors.email = ['Email is required'];
    } else {
        const emailValidation = validateEmail(data.email);
        if (!emailValidation.isValid) {
            errors.email = emailValidation.errors;
        }
    }
    
    // Validate password
    if (!data.password) {
        errors.password = ['Password is required'];
    } else {
        const passwordValidation = validatePassword(data.password);
        if (!passwordValidation.isValid) {
            errors.password = passwordValidation.errors;
        }
    }
    
    // Sanitize name if provided
    if (data.name) {
        data.name = sanitizeInput(data.name);
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        sanitizedData: {
            username: sanitizeInput(data.username),
            email: data.email.toLowerCase().trim(),
            password: data.password, // Don't sanitize password
            name: data.name ? sanitizeInput(data.name) : null
        }
    };
};

export default {
    validatePassword,
    validateUsername,
    validateEmail,
    sanitizeInput,
    validateRegistrationData
};
