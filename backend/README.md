# Backend API Documentation

Complete Node.js/Express authentication backend with JWT tokens and last login tracking.

## 📋 Table of Contents

1. [Setup](#setup)
2. [API Endpoints](#api-endpoints)
3. [Database Schema](#database-schema)
4. [JWT Authentication](#jwt-authentication)
5. [Error Handling](#error-handling)
6. [Security](#security)

---

## 🚀 Setup

### Installation

```bash
npm install
```

### Environment Variables (`.env`)

```
PORT=3001
JWT_SECRET=your_very_secure_secret_key_here_change_this_in_production
NODE_ENV=development
```

### Start Server

```bash
npm start
```

Server runs on: `http://localhost:3001`

---

## 📱 API Endpoints

### 1. Register User
**POST** `/register`

Create a new user account.

**Request:**
```json
{
  "username": "john",
  "password": "secure123"
}
```

**Validation:**
- Username: minimum 3 characters
- Password: minimum 6 characters
- Username must be unique

**Response (201):**
```json
{
  "message": "User registered successfully"
}
```

**Errors:**
- 400: Username/password required
- 400: Username already exists
- 500: Registration failed

---

### 2. Login User
**POST** `/login`

Authenticate and receive JWT token.

**Request:**
```json
{
  "username": "john",
  "password": "secure123"
}
```

**Response (200):**
```json
{
  "message": "Logged in successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "john",
    "role": "user",
    "last_login": "2026-02-22T10:30:45.123Z"
  }
}
```

**Features:**
- Updates `last_login` in database
- Returns JWT token (valid 1 hour)
- Token stored in httpOnly cookie
- Token also in response body

**Errors:**
- 400: Username/password required
- 401: Invalid credentials
- 500: Login failed

---

### 3. Get Current User
**GET** `/user`

Get authenticated user information.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
(or Cookie: token=YOUR_JWT_TOKEN)
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "username": "john",
    "role": "user",
    "last_login": "2026-02-22T10:30:45.123Z",
    "iat": 1708605000,
    "exp": 1708608600
  }
}
```

**Errors:**
- 401: Token required or expired
- 403: Invalid token

---

### 4. Get Dashboard (Protected)
**GET** `/dashboard`

Access protected data (requires auth).

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "message": "Protected data",
  "user": {
    "id": 1,
    "username": "john",
    "role": "user",
    "last_login": "2026-02-22T10:30:45.123Z"
  }
}
```

---

### 5. Refresh Token
**POST** `/refresh-token`

Get a new token before current one expires.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "message": "Token refreshed",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h"
}
```

**Use Case:** Call every 50 minutes to keep session alive

---

### 6. Verify Token
**POST** `/verify-token`

Check if token is valid.

**Request (Body or Cookie):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "message": "Token is valid",
  "user": {
    "id": 1,
    "username": "john",
    "role": "user",
    "last_login": "2026-02-22T10:30:45.123Z",
    "iat": 1708605000,
    "exp": 1708608600
  }
}
```

**Errors:**
- 401: No token provided
- 401: Invalid or expired token

---

### 7. Logout
**POST** `/logout`

Clear session and remove token.

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## 📊 Database Schema

### Users Table

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    last_login TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_username ON users(username);
CREATE INDEX idx_last_login ON users(last_login);
```

### Columns

| Column | Type | Purpose |
|--------|------|---------|
| id | INT | Auto-increment primary key |
| username | VARCHAR(100) | Unique username for login |
| password | VARCHAR(255) | Bcrypt hashed password |
| role | VARCHAR(50) | User role (default: 'user') |
| last_login | TIMESTAMP | When user last logged in |
| created_at | TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | Last update time |

---

## 🔐 JWT Authentication

### Token Structure

```json
{
  "id": 1,
  "username": "john",
  "role": "user",
  "last_login": "2026-02-22T10:30:45.123Z",
  "iat": 1708605000,
  "exp": 1708608600
}
```

### Token Lifecycle

| Time | Event | Status |
|------|-------|--------|
| T+0min | Token created | ✅ Fresh |
| T+50min | Refresh recommended | ⏰ Warning |
| T+59min | Last refresh opportunity | 🔴 Critical |
| T+60min | **Token expires** | ❌ Expired |
| T+61min+ | Rejected on request | ❌ Invalid |

### Token Storage

**Option 1: Cookies (Automatic)**
- Stored in httpOnly cookie
- Browser sends automatically with each request
- Secure flag enabled in production

**Option 2: Authorization Header**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Option 3: Request Body**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 🛡️ Auth Middleware

Located in: `core/middleware/auth.js`

### Features
- ✅ Validates JWT signature
- ✅ Checks token expiration
- ✅ Accepts token from cookie OR header
- ✅ Returns detailed expiration errors
- ✅ Attaches user data to request

### Usage
```javascript
const auth = require("../core/middleware/auth");

app.get("/protected-route", auth, (req, res) => {
  // req.user contains decoded JWT
  res.json({ user: req.user });
});
```

---

## ⚠️ Error Handling

### Error Responses

**400 Bad Request**
```json
{
  "error": "Username and password required"
}
```

**401 Unauthorized**
```json
{
  "error": "Invalid credentials"
}
```

**Token Expired (Specific)**
```json
{
  "error": "Token expired",
  "code": "TOKEN_EXPIRED",
  "expiredAt": "2026-02-22T11:30:45.000Z",
  "lastLogin": "2026-02-22T10:30:45.123Z"
}
```

**403 Forbidden**
```json
{
  "error": "Invalid or expired token"
}
```

**500 Server Error**
```json
{
  "error": "Server error"
}
```

---

## 🔒 Security Features

### Password Security
- ✅ Bcrypt hashing with 10 salt rounds
- ✅ Never stored in plain text
- ✅ Compared using bcrypt.compare()

### Token Security
- ✅ Signed with secret key (JWT_SECRET)
- ✅ 1-hour expiration time
- ✅ HttpOnly cookies (XSS protection)
- ✅ SameSite=strict (CSRF protection)

### API Security
- ✅ CORS restricted to localhost
- ✅ Rate limiting (100 req/15min)
- ✅ Helmet headers enabled
- ✅ Input validation on all endpoints
- ✅ Error messages don't leak data

### Audit Trail
- ✅ Last login recorded in database
- ✅ Timestamps on all records
- ✅ User activity trackable

---

## 📝 Database Queries

### View All Users
```sql
SELECT id, username, role, last_login, created_at 
FROM users 
ORDER BY last_login DESC;
```

### Active Users (Last 24 Hours)
```sql
SELECT id, username, role, last_login 
FROM users 
WHERE last_login > NOW() - INTERVAL 24 HOUR
ORDER BY last_login DESC;
```

### Never Logged In
```sql
SELECT id, username, created_at 
FROM users 
WHERE last_login IS NULL;
```

### User Login Trend
```sql
SELECT DATE(last_login) AS login_date, COUNT(*) AS daily_logins
FROM users
WHERE last_login > NOW() - INTERVAL 30 DAY
GROUP BY DATE(last_login)
ORDER BY login_date DESC;
```

---

## 🚀 Deployment Tips

### Production Checklist

```bash
# 1. Update environment variables
NODE_ENV=production
JWT_SECRET=<use-strong-random-key>

# 2. Use HTTPS
secure: true  # in cookie settings

# 3. Update CORS
origin: process.env.FRONTEND_URL

# 4. Enable rate limiting
windowMs: 15 * 60 * 1000
max: 100  # requests per window

# 5. Monitor logs
console.log()  # Replace with logging service

# 6. Database backups
# Set up automatic MySQL backups

# 7. Process management
npm install -g pm2
pm2 start src/server.js
```

---

## 📚 Additional Resources

- [JWT Introduction](https://jwt.io/)
- [Bcrypt Documentation](https://www.npmjs.com/package/bcrypt)
- [Express Security Guide](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/)

---

## 🆘 Troubleshooting

### "JWT_SECRET is not defined"
→ Create `.env` file with JWT_SECRET

### "Unknown column 'last_login'"
→ Run migration: `node migrate.js`

### "Port 3001 already in use"
→ Change PORT in `.env` or stop other process

### "Cannot find module 'express'"
→ Run: `npm install`

### "CORS error from frontend"
→ Check CORS origin setting in server.js
→ Verify frontend URL matches allowed origin

---

## 📧 Support

For issues or questions:
1. Check [UPDATE_SUMMARY.md](UPDATE_SUMMARY.md) for recent changes
2. Review [LAST_LOGIN_GUIDE.md](LAST_LOGIN_GUIDE.md) for features
3. Check [JWT_GUIDE.md](JWT_GUIDE.md) for API details

---

**Backend Version: 2.0 | Last Updated: Feb 2026 | Status: Production Ready**
