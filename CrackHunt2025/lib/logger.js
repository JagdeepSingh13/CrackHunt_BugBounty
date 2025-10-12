// Security logging utility
class SecurityLogger {
  constructor() {
    this.logs = [];
  }

  // Log registration attempts
  registrationAttempt(email, username, ip, success) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'REGISTRATION_ATTEMPT',
      email,
      username,
      ip,
      success,
      userAgent: 'N/A' // Could be added from req.headers['user-agent']
    };
    
    this.logs.push(log);
    console.log(`🔐 Registration attempt: ${email} (${username}) from ${ip} - ${success ? 'SUCCESS' : 'FAILED'}`);
  }

  // Log login attempts
  loginSuccess(userId, email, ip) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'LOGIN_SUCCESS',
      userId,
      email,
      ip
    };
    
    this.logs.push(log);
    console.log(`✅ Login success: ${email} (${userId}) from ${ip}`);
  }

  loginFailed(email, ip, reason) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'LOGIN_FAILED',
      email,
      ip,
      reason
    };
    
    this.logs.push(log);
    console.log(`❌ Login failed: ${email} from ${ip} - ${reason}`);
  }

  // Log admin actions
  adminAction(adminId, action, targetId, details = {}) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'ADMIN_ACTION',
      adminId,
      action,
      targetId,
      details
    };
    
    this.logs.push(log);
    console.log(`👑 Admin action: ${action} by ${adminId} on ${targetId}`, details);
  }

  // Log suspicious activities
  suspiciousActivity(userId, activity, details = {}) {
    const log = {
      timestamp: new Date().toISOString(),
      type: 'SUSPICIOUS_ACTIVITY',
      userId,
      activity,
      details
    };
    
    this.logs.push(log);
    console.log(`⚠️ Suspicious activity: ${activity} by ${userId}`, details);
  }

  // Get recent logs
  getRecentLogs(limit = 100) {
    return this.logs
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // Get logs by type
  getLogsByType(type, limit = 50) {
    return this.logs
      .filter(log => log.type === type)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  }

  // Clear old logs (keep last 1000)
  clearOldLogs() {
    if (this.logs.length > 1000) {
      this.logs = this.logs
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 1000);
    }
  }
}

export const securityLogger = new SecurityLogger();