// Security monitoring utilities for runtime security checks

interface SecurityCheck {
  name: string;
  check: () => boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
}

// Define security checks
const securityChecks: SecurityCheck[] = [
  {
    name: 'crypto-api-available',
    check: () => typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function',
    severity: 'critical',
    message: 'Web Crypto API not available - password generation is not secure'
  },
  {
    name: 'https-connection',
    check: () => location.protocol === 'https:' || location.hostname === 'localhost',
    severity: 'high',
    message: 'Not using HTTPS - passwords may be intercepted'
  },
  {
    name: 'csp-enabled',
    check: () => {
      const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      return meta !== null;
    },
    severity: 'medium',
    message: 'Content Security Policy not detected'
  },
  {
    name: 'service-worker-active',
    check: () => 'serviceWorker' in navigator && navigator.serviceWorker.controller !== null,
    severity: 'low',
    message: 'Service Worker not active - offline functionality unavailable'
  },
  {
    name: 'secure-context',
    check: () => isSecureContext,
    severity: 'high',
    message: 'Not in secure context - crypto operations may be limited'
  }
];

// Security monitoring class
export class SecurityMonitor {
  private static instance: SecurityMonitor;
  private issues: Array<{ check: SecurityCheck; timestamp: number }> = [];

  static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }

  // Run all security checks
  runChecks(): void {
    this.issues = [];
    
    for (const check of securityChecks) {
      try {
        if (!check.check()) {
          this.issues.push({
            check,
            timestamp: Date.now()
          });
          
          // Log security issues (but don't expose sensitive info)
          if (process.env.NODE_ENV === 'development') {
            console.warn(`Security Warning [${check.severity}]: ${check.message}`);
          }
        }
      } catch (error) {
        // Check failed to run - consider it a security issue
        this.issues.push({
          check: {
            ...check,
            severity: 'medium',
            message: `Security check "${check.name}" failed to execute`
          },
          timestamp: Date.now()
        });
      }
    }
  }

  // Get current security status
  getSecurityStatus(): {
    secure: boolean;
    criticalIssues: number;
    highIssues: number;
    mediumIssues: number;
    lowIssues: number;
    issues: Array<{ name: string; severity: string; message: string; timestamp: number }>;
  } {
    const issues = this.issues.map(issue => ({
      name: issue.check.name,
      severity: issue.check.severity,
      message: issue.check.message,
      timestamp: issue.timestamp
    }));

    const criticalIssues = this.issues.filter(i => i.check.severity === 'critical').length;
    const highIssues = this.issues.filter(i => i.check.severity === 'high').length;
    const mediumIssues = this.issues.filter(i => i.check.severity === 'medium').length;
    const lowIssues = this.issues.filter(i => i.check.severity === 'low').length;

    return {
      secure: criticalIssues === 0 && highIssues === 0,
      criticalIssues,
      highIssues,
      mediumIssues,
      lowIssues,
      issues
    };
  }

  // Check if it's safe to generate passwords
  isSafeToGenerate(): boolean {
    const status = this.getSecurityStatus();
    return status.criticalIssues === 0;
  }

  // Get security recommendations
  getRecommendations(): string[] {
    const recommendations: string[] = [];
    
    for (const issue of this.issues) {
      switch (issue.check.name) {
        case 'crypto-api-available':
          recommendations.push('Use a modern browser that supports Web Crypto API');
          break;
        case 'https-connection':
          recommendations.push('Access this site via HTTPS for secure password generation');
          break;
        case 'csp-enabled':
          recommendations.push('Enable Content Security Policy for enhanced protection');
          break;
        case 'service-worker-active':
          recommendations.push('Enable service worker for offline functionality');
          break;
        case 'secure-context':
          recommendations.push('Use a secure context (HTTPS or localhost)');
          break;
      }
    }
    
    return recommendations;
  }
}

// Initialize security monitoring
export const initializeSecurityMonitoring = (): void => {
  const monitor = SecurityMonitor.getInstance();
  
  // Run initial checks
  monitor.runChecks();
  
  // Run checks periodically (every 5 minutes)
  setInterval(() => {
    monitor.runChecks();
  }, 5 * 60 * 1000);
  
  // Run checks when visibility changes (user returns to tab)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      monitor.runChecks();
    }
  });
}; 