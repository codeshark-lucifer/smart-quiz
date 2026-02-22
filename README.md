# Quiz Authentication Application

Complete authentication system with React frontend, Node.js/Express backend, and MySQL database via XAMPP.

## 🚀 Features

✅ **User Registration** - Create accounts with validation
✅ **Secure Login** - JWT-based authentication with tokens
✅ **Last Login Tracking** - Records when users last authenticated
✅ **Token Expiration** - Automatic 1-hour token expiry
✅ **Token Refresh** - Extend sessions without re-login
✅ **Protected Routes** - Dashboard only for authenticated users
✅ **Password Hashing** - Bcrypt with 10 salt rounds
✅ **HTTP Security** - Helmet headers, CORS, rate limiting
✅ **Responsive UI** - React frontend with modern styling

---

## 📊 Database Schema (Updated)

### Users Table

```sql
CREATE DATABASE codeshark; 
USE codeshark;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    last_login TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Performance indexes
CREATE INDEX idx_username ON users(username);
CREATE INDEX idx_last_login ON users(last_login);
```

### New Columns (Latest Update)

| Column | Type | Purpose |
|--------|------|---------|
| last_login | TIMESTAMP | When user last logged in |
| created_at | TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | Last profile update |

---

## Backend Setup

```bash
cd backend
npm install express jsonwebtoken bcrypt mysql2 dotenv cors helmet express-rate-limit cookie-parser
```

**Environment File: `.env`**
```
PORT=3001
JWT_SECRET=your_very_secure_secret_key_here_change_this_in_production
NODE_ENV=development
```

**Start Server:**
```bash
npm start
```

---

## Frontend Setup

```bash
cd frontend
npm install react react-dom react-router-dom axios react-scripts
npm start
```

**Environment File: `.env`**
```
REACT_APP_API_URL=http://localhost:3001
```

---

## 🚀 Quick Start

### Option 1: Auto-Run (Windows)
```bash
# Double-click:
run.bat
```

### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend && npm install && npm start

# Terminal 2 - Frontend
cd frontend && npm install && npm start
```

Frontend opens at: `http://localhost:3000`

---

## 📱 API Endpoints

### Public Endpoints
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/register` | POST | Register new account |
| `/login` | POST | Login & receive JWT token |

### Protected Endpoints (Require JWT)
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/user` | GET | Get current user info |
| `/dashboard` | GET | Access protected data |
| `/refresh-token` | POST | Get new token (extends 1h) |
| `/verify-token` | POST | Check token validity |
| `/logout` | POST | Clear session |

---

## 🔐 JWT Token Structure

Tokens include:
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

**Expiration:** 1 hour from login
**Storage:** httpOnly cookie + Authorization header support
**Refresh:** Available via `/refresh-token` endpoint

---

## 🔄 Database Migration

If updating existing database:

### Auto Migration
```bash
cd backend
node migrate.js
```

Or: `backend/migrate.bat` (Windows)

### Manual Migration
Run in phpMyAdmin:
```sql
ALTER TABLE users ADD COLUMN last_login TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE users ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
```

---

## 📚 Documentation

- [SETUP_GUIDE.md](SETUP_GUIDE.md) - Complete setup instructions
- [APPLY_CHANGES.md](APPLY_CHANGES.md) - Apply database changes
- [backend/JWT_GUIDE.md](backend/JWT_GUIDE.md) - JWT API reference
- [backend/LAST_LOGIN_GUIDE.md](backend/LAST_LOGIN_GUIDE.md) - Last login feature
- [backend/UPDATE_SUMMARY.md](backend/UPDATE_SUMMARY.md) - What changed

---

## ⚠️ Troubleshooting

| Issue | Solution |
|-------|----------|
| Unknown column 'last_login' | Run: `node backend/migrate.js` |
| Cannot connect to MySQL | Start XAMPP MySQL & check credentials |
| Port 3001 already in use | Change PORT in `backend/.env` |
| Token expired error | Call `/refresh-token` to extend session |

---

## 📦 Project Structure

```
v1/
├── backend/
│   ├── .env
│   ├── package.json
│   ├── core/db.js
│   ├── core/middleware/auth.js
│   ├── src/server.js
│   ├── setup.sql
│   ├── migrate.js
│   └── migrate.bat
├── frontend/
│   ├── .env
│   ├── package.json
│   ├── public/
│   ├── src/
│   │   ├── App.js
│   │   ├── components/
│   │   ├── services/
│   │   └── styles/
├── run.bat
└── README.md
```

---

## 💭 Example Usage

### Register
```bash
curl -X POST http://localhost:3001/register \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "password": "secure123"}'
```

### Login
```bash
curl -X POST http://localhost:3001/login \
  -H "Content-Type: application/json" \
  -d '{"username": "john", "password": "secure123"}'
```

Response includes `last_login` timestamp and JWT token.

### Access Protected Route
```bash
curl -X GET http://localhost:3001/dashboard \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 🔒 Security Features

✅ Password hashing (bcrypt 10 rounds)
✅ JWT token authentication
✅ HttpOnly secure cookies
✅ CORS protection
✅ Rate limiting (100 req/15min)
✅ Helmet security headers
✅ Input validation
✅ Automatic token expiration
✅ Last login audit trail

---

**Status: ✅ Production Ready | Last Updated: Feb 2026 | Version: 2.0**
