# 🔒 Security Guidelines - RepoMind AI

## Security Architecture

RepoMind AI follows security best practices to protect sensitive information and API credentials.

---

## 🛡️ API Key Security

### ✅ Current Implementation (SECURE)

#### Backend (Secure)
- ✅ IBM Bob API key stored in `backend/.env` file
- ✅ `.env` file is in `.gitignore` (never committed)
- ✅ API key only accessible to backend server
- ✅ All AI requests go through backend proxy
- ✅ Frontend never sees or handles API keys

#### Frontend (Public)
- ✅ Only contains backend API URL (`VITE_API_URL`)
- ✅ No sensitive credentials
- ✅ All requests proxied through backend
- ✅ No direct access to IBM Bob API

### 🔐 Security Flow

```
User → Frontend → Backend API → IBM Bob AI
                    ↑
                API Key stored here
                (Never exposed)
```

---

## 📁 Environment Variables

### Backend `.env` (CONFIDENTIAL)
```env
# ⚠️ NEVER commit this file to Git
# ⚠️ NEVER share these values publicly

PORT=3000
IBM_BOB_API_KEY=your_secret_key_here  # 🔒 CONFIDENTIAL
IBM_BOB_API_URL=https://api.ibm-bob.com
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
CACHE_TTL=3600000
CORS_ORIGIN=http://localhost:5173
```

### Frontend `.env` (PUBLIC - Safe to expose)
```env
# ✅ Safe to commit (no secrets)
VITE_API_URL=http://localhost:3000
VITE_MAX_UPLOAD_SIZE=104857600
```

---

## 🚫 What NOT to Do

### ❌ NEVER Do This:
```javascript
// ❌ BAD - Exposing API key in frontend
const API_KEY = 'sk-1234567890abcdef';
fetch('https://api.ibm-bob.com', {
  headers: { 'Authorization': `Bearer ${API_KEY}` }
});
```

### ✅ ALWAYS Do This:
```javascript
// ✅ GOOD - Proxy through backend
fetch('http://localhost:3000/api/analysis/analyze', {
  method: 'POST',
  body: JSON.stringify({ repositoryId })
});
```

---

## 🔒 Security Best Practices

### 1. Environment Variables
- ✅ Use `.env` files for sensitive data
- ✅ Add `.env` to `.gitignore`
- ✅ Provide `.env.example` with dummy values
- ✅ Never hardcode credentials in code

### 2. API Key Management
- ✅ Store API keys only in backend
- ✅ Use environment variables
- ✅ Rotate keys regularly
- ✅ Use different keys for dev/prod

### 3. Backend Proxy Pattern
- ✅ All AI requests go through backend
- ✅ Backend adds API key to requests
- ✅ Frontend never sees API key
- ✅ Rate limiting on backend

### 4. CORS Configuration
- ✅ Restrict CORS to specific origins
- ✅ Don't use `*` in production
- ✅ Validate request origins

### 5. File Upload Security
- ✅ Validate file types
- ✅ Limit file sizes
- ✅ Scan for malicious content
- ✅ Use temporary storage

---

## 🔍 Security Checklist

### Before Deployment
- [ ] Verify `.env` is in `.gitignore`
- [ ] Check no API keys in frontend code
- [ ] Confirm all requests go through backend
- [ ] Test CORS configuration
- [ ] Review file upload limits
- [ ] Enable HTTPS in production
- [ ] Set secure environment variables
- [ ] Configure rate limiting
- [ ] Enable request validation
- [ ] Set up monitoring/logging

### Code Review
- [ ] No hardcoded credentials
- [ ] No API keys in frontend
- [ ] Proper error handling (no sensitive data in errors)
- [ ] Input validation on all endpoints
- [ ] Secure file handling

---

## 🌐 Production Deployment

### Environment Variables (Production)
```bash
# Set these in your hosting platform (Vercel, Heroku, etc.)
# NEVER commit production values

# Backend
IBM_BOB_API_KEY=prod_secret_key_here
IBM_BOB_API_URL=https://api.ibm-bob.com
CORS_ORIGIN=https://yourdomain.com
NODE_ENV=production

# Frontend
VITE_API_URL=https://api.yourdomain.com
```

### Hosting Platforms

#### Vercel/Netlify (Frontend)
```bash
# Set in dashboard:
VITE_API_URL=https://api.yourdomain.com
```

#### Heroku/Railway (Backend)
```bash
# Set in dashboard or CLI:
heroku config:set IBM_BOB_API_KEY=your_key
heroku config:set NODE_ENV=production
```

---

## 🔐 Additional Security Measures

### 1. Rate Limiting
```javascript
// backend/server.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 2. Request Validation
```javascript
// Validate all inputs
const { body, validationResult } = require('express-validator');

app.post('/api/upload',
  body('file').notEmpty(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // Process request
  }
);
```

### 3. Helmet.js (Security Headers)
```javascript
const helmet = require('helmet');
app.use(helmet());
```

### 4. HTTPS Only (Production)
```javascript
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(`https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

---

## 🚨 Security Incident Response

### If API Key is Compromised:
1. **Immediately** rotate the API key
2. Update backend `.env` with new key
3. Restart backend server
4. Review access logs
5. Monitor for unusual activity
6. Update documentation

### If Unauthorized Access Detected:
1. Review server logs
2. Check for suspicious requests
3. Verify CORS configuration
4. Update rate limiting rules
5. Consider IP blocking if needed

---

## 📊 Security Monitoring

### What to Monitor:
- Failed authentication attempts
- Unusual request patterns
- Large file uploads
- API rate limit hits
- Error rates
- Response times

### Logging Best Practices:
```javascript
// Log security events (but not sensitive data)
logger.info('API request', {
  endpoint: req.path,
  method: req.method,
  ip: req.ip,
  // ❌ Don't log: API keys, passwords, tokens
});
```

---

## 📚 Security Resources

### Documentation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)

### Tools
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - Check for vulnerabilities
- [Snyk](https://snyk.io/) - Security scanning
- [OWASP ZAP](https://www.zaproxy.org/) - Security testing

---

## ✅ Current Security Status

### ✅ Implemented
- API key stored securely in backend
- Environment variables properly configured
- `.env` files in `.gitignore`
- CORS configuration
- File upload validation
- Error handling without sensitive data exposure
- Backend proxy pattern for all AI requests

### 🔄 Recommended Additions
- Rate limiting (add express-rate-limit)
- Helmet.js for security headers
- Request validation middleware
- HTTPS enforcement in production
- Security monitoring/logging
- Regular dependency updates

---

## 📞 Security Contact

For security concerns or to report vulnerabilities:
- Email: security@repomind.ai
- Create a private security advisory on GitHub

---

## 📄 License & Compliance

- Follow IBM Bob API terms of service
- Comply with data protection regulations (GDPR, etc.)
- Respect user privacy
- Secure data handling

---

**Last Updated**: 2024  
**Version**: 2.0.0  
**Status**: Production Ready ✅

---

**Made with ❤️ by Bob | Security First Approach**