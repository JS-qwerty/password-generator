# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

We take the security of this password generator seriously. If you discover a security vulnerability, please follow these steps:

### 🔒 **Private Reporting (Preferred)**

1. **Use GitHub Security Advisory**: Go to the [Security tab](https://github.com/jobless/password-generator/security/advisories/new) and create a private vulnerability report
2. **Provide Details**: Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if known)

### 📧 **Alternative Contact**

If GitHub Security Advisory is not available, you can reach out through the contact information in our `.well-known/security.txt` file.

### ⚡ **What to Expect**

- **Acknowledgment**: Within 48 hours
- **Initial Assessment**: Within 1 week
- **Status Updates**: Weekly until resolved
- **Resolution**: Critical issues within 30 days, others within 90 days

### 🏆 **Recognition**

We maintain a security hall of fame for researchers who responsibly disclose vulnerabilities. Contributors will be credited (with permission) in:
- Release notes
- Security advisory
- README acknowledgments

## Security Features

This password generator implements multiple security layers:

- ✅ Cryptographically secure random generation (Web Crypto API)
- ✅ Client-side rate limiting
- ✅ Content Security Policy (CSP)
- ✅ Security headers (X-Frame-Options, X-Content-Type-Options, etc.)
- ✅ Service Worker with request filtering
- ✅ Automated dependency scanning
- ✅ No data transmission (fully client-side)

## Security Best Practices

When using this password generator:

1. **Use HTTPS**: Always access via secure connection
2. **Offline Mode**: Use service worker cache for sensitive environments
3. **Regular Updates**: Keep dependencies updated via automated Dependabot
4. **Audit Regularly**: Monitor security advisories

## Scope

This security policy covers:
- The password generator application
- Build and deployment processes
- Dependencies and third-party libraries
- Documentation and configuration files

## Out of Scope

- Issues in third-party hosting platforms
- Social engineering attacks
- Physical access to devices
- Browser vulnerabilities (report to browser vendors)

---

**Last Updated**: December 2024 