# Frontend React Application

Modern React authentication UI with protected routes and session management.

## 📋 Table of Contents

1. [Setup](#setup)
2. [Components](#components)
3. [Features](#features)
4. [Project Structure](#project-structure)
5. [API Integration](#api-integration)
6. [Authentication Flow](#authentication-flow)

---

## 🚀 Setup

### Installation

```bash
npm install
```

### Environment Variables (`.env`)

```
REACT_APP_API_URL=http://localhost:3001
```

### Start Development Server

```bash
npm start
```

Opens at: `http://localhost:3000`

---

## 📱 Components

### 1. Register Component
**File:** `src/components/Register.js`

**Features:**
- User registration form
- Input validation
- Success/error messages
- Auto-redirect to login on success

**Validates:**
- Username: minimum 3 characters
- Password: minimum 6 characters

**Usage:**
- Route: `/register`
- Link: Click "Register here" on login page

---

### 2. Login Component
**File:** `src/components/Login.js`

**Features:**
- User login form
- Credential validation
- Error handling
- Loading states
- Token storage

**Flow:**
1. User enters credentials
2. Sends POST to `/login`
3. Receives JWT token + user info
4. Token stored in cookie
5. Redirects to dashboard

**Usage:**
- Route: `/login`
- Default page (redirects from home)

---

### 3. Dashboard Component
**File:** `src/components/Dashboard.js`

**Features:**
- Protected route (requires auth)
- Shows user information
- Displays last login time
- Logout button
- Protected content access

**Shows:**
- User ID, username, role
- Last login timestamp
- Protected data message

**Usage:**
- Route: `/dashboard`
- Only accessible when logged in

---

### 4. App Component
**File:** `src/App.js`

**Purpose:**
- Route configuration
- Navigation management
- Protected routes setup

**Routes:**
- `/` → Redirects to `/login`
- `/register` → Registration page
- `/login` → Login page
- `/dashboard` → Protected dashboard

---

## ✨ Features

### Authentication
✅ User registration with validation
✅ Secure login with JWT
✅ Session persistence
✅ Protected routes
✅ Auto-logout on token expiry

### User Experience
✅ Responsive design
✅ Loading indicators
✅ Error messages
✅ Success notifications
✅ Form validation
✅ Smooth navigation

### Security
✅ Tokens in secure cookies
✅ Protected route guarding
✅ Automatic session checking
✅ Token expiration handling

---

## 📁 Project Structure

```
frontend/
├── .env
├── .gitignore
├── package.json
├── public/
│   └── index.html
└── src/
    ├── App.js
    ├── index.js
    ├── index.css
    ├── components/
    │   ├── Register.js
    │   ├── Login.js
    │   └── Dashboard.js
    ├── services/
    │   └── api.js
    └── styles/
        ├── App.css
        ├── Auth.css
        ├── Dashboard.css
        └── index.css
```

---

## 🔗 API Integration

### API Service
**File:** `src/services/api.js`

**Functions:**
- `register(username, password)` - Create account
- `login(username, password)` - Login & get token
- `getUser()` - Get current user info
- `getDashboard()` - Get protected data
- `logout()` - Logout & clear session

**Base URL:** `http://localhost:3001`

**Credentials:** `withCredentials: true` (sends cookies)

### Example Usage

```javascript
import { login, getUser } from '../services/api';

// Login
const response = await login('username', 'password');
console.log(response.data.token);

// Get user
const userData = await getUser();
console.log(userData.data.user);
```

---

## 🔐 Authentication Flow

### Login Flow
```
1. User visits http://localhost:3000
   ↓
2. Redirected to /login page
   ↓
3. User enters credentials
   ↓
4. Click "Login" button
   ↓
5. POST to /login endpoint
   ↓
6. Backend validates & returns JWT
   ↓
7. Token stored in:
   - httpOnly cookie (automatic)
   - Optionally in localStorage
   ↓
8. Redirect to /dashboard
   ↓
9. Dashboard component loads user data
   ↓
10. Display protected content
```

### Protected Route Access
```
User accesses /dashboard
   ↓
Component checks auth
   ↓
Call getUser() with token
   ↓
Token in header: Authorization: Bearer <token>
   ↓
Backend validates token
   ↓
Return user data
   ↓
Display dashboard
```

### Logout Flow
```
User clicks "Logout"
   ↓
Call logout() endpoint
   ↓
Backend clears cookie
   ↓
Frontend clears storage
   ↓
Redirect to /login
   ↓
Token removed from memory
```

---

## 💻 Styling

### Themes

**Auth Pages** (`styles/Auth.css`)
- Gradient background (purple/blue)
- Centered form boxes
- Form validation styling
- Error/success messages

**Dashboard** (`styles/Dashboard.css`)
- Header with user greeting
- Logout button
- User info cards
- Protected data section
- Responsive grid layout

**Global** (`index.css`)
- Font family setup
- Background gradients
- Responsive viewport
- Smooth animations

---

## 🔄 State Management

### Component State

**Login Component:**
```javascript
const [username, setUsername] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');
const [loading, setLoading] = useState(false);
```

**Dashboard Component:**
```javascript
const [user, setUser] = useState(null);
const [dashboardData, setDashboardData] = useState(null);
const [error, setError] = useState('');
const [loading, setLoading] = useState(true);
```

---

## 📝 Token Management

### Automatic Cookie Storage
Token automatically stored in secure cookie by backend:
```javascript
// No extra code needed - browser handles it
fetch('/dashboard')  // Cookie sent automatically
```

### Optional: LocalStorage
Store token for later use:
```javascript
// After login
localStorage.setItem('token', response.data.token);

// For protected requests
const token = localStorage.getItem('token');
const response = await fetch('/user', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

### Token Expiration Handling
```javascript
// When token expires (after 1 hour):
if (response.status === 401) {
  const error = await response.json();
  
  if (error.code === 'TOKEN_EXPIRED') {
    // Option 1: Redirect to login
    navigate('/login');
    
    // Option 2: Refresh token
    const newResponse = await fetch('/refresh-token', {
      method: 'POST',
      credentials: 'include'
    });
  }
}
```

---

## 🧪 Testing Checklist

### Registration Test
- [ ] Navigate to `/register`
- [ ] Enter username (3+ chars)
- [ ] Enter password (6+ chars)
- [ ] Click "Register"
- [ ] See success message
- [ ] Auto-redirect to login

### Login Test
- [ ] Navigate to `/login`
- [ ] Enter registered credentials
- [ ] Click "Login"
- [ ] Redirect to dashboard
- [ ] See user information
- [ ] See last login time

### Dashboard Test
- [ ] View user ID, username, role
- [ ] See last login timestamp
- [ ] Click logout button
- [ ] Redirect to login page
- [ ] Token cleared from storage

### Error Handling
- [ ] Wrong password → Error message
- [ ] Invalid username → Error message
- [ ] Empty fields → Error message
- [ ] Session expired → Redirect to login

---

## 🔒 Security Best Practices

### Token Storage
✅ Use httpOnly cookies (done by backend)
✅ Never store token in localStorage for sensitive apps
✅ Include CSRF protection if needed

### API Calls
✅ Use `credentials: 'include'` for cookies
✅ Always send Authorization header for tokens
✅ Handle 401 responses gracefully

### Session Management
✅ Check token validity on page load
✅ Refresh token before expiration
✅ Clear storage on logout
✅ Redirect expired sessions to login

---

## 🚀 Performance

### Optimization
- ✅ React Router lazy loading
- ✅ CSS modules for styling
- ✅ Minimal re-renders with hooks
- ✅ Efficient API calls

### Bundle Size
- React: ~40KB
- React DOM: ~130KB
- React Router: ~60KB
- Axios: ~13KB
- **Total: ~250KB**

---

## 📞 Connecting to Backend

### Development
- Backend: `http://localhost:3001`
- Frontend: `http://localhost:3000`
- Database: XAMPP MySQL

### CORS Configuration
Backend allows requests from:
- `http://localhost`
- `http://localhost:3000`
- `http://localhost:3001`

### Troubleshooting Connection

**CORS Error?**
```
→ Make sure backend is running
→ Check CORS origin in backend/src/server.js
→ Verify BASE_URL in frontend/.env
```

**Cannot reach backend?**
```
→ Check if port 3001 is available
→ Verify backend started successfully
→ Check Windows Firewall settings
```

---

## 🛠️ Common Modifications

### Change Theme Colors
Edit `styles/Auth.css`:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
/* Change to your colors */
```

### Add More User Info
Edit `components/Dashboard.js`:
```javascript
// Add more fields to display
<p><strong>Email:</strong> {user?.email}</p>
```

### Change Token Refresh Interval
Edit `components/Dashboard.js`:
```javascript
// Refresh every 50 minutes instead of default
setInterval(() => refreshToken(), 50 * 60 * 1000);
```

### Customize Form Validation
Edit components/Register.js:
```javascript
// Modify validation rules
if (password.length < 8) {  // Changed from 6
  setError('Password must be at least 8 characters');
}
```

---

## 📦 Dependencies

- **react** (18.2.0) - UI framework
- **react-dom** (18.2.0) - DOM rendering
- **react-router-dom** (6.12.0) - Routing
- **axios** (1.4.0) - HTTP client
- **react-scripts** (5.0.1) - Build tools

---

## 📚 Learn More

- [React Documentation](https://react.dev)
- [React Router Guide](https://reactrouter.com)
- [Axios Documentation](https://axios-http.com)
- [JWT Tutorial](https://jwt.io/introduction)

---

## 🚀 Build for Production

```bash
npm run build
```

Creates optimized build in `build/` folder:
- Minified CSS & JS
- Optimized assets
- Ready to deploy

---

## 🆘 Common Issues

### "Cannot find module 'express'"
→ This is backend error, not frontend
→ Run in backend: `npm install`

### Blank page on load
→ Check browser console for errors (F12)
→ Verify backend is running
→ Check .env file configuration

### Token not persisting
→ Check if cookies are enabled
→ Verify httpOnly cookie settings
→ Check browser storage (DevTools)

### Styling not loading
→ Check if CSS files are imported
→ Verify file paths are correct
→ Clear browser cache

---

## 💡 Pro Tips

1. **DevTools Inspection:**
   - Press F12 to open browser DevTools
   - Check Network tab for API calls
   - Check Console for errors
   - Check Application tab for cookies/storage

2. **Token Debugging:**
   - Paste JWT token in [jwt.io](https://jwt.io)
   - Decode to see token contents
   - Check expiration time

3. **Performance:**
   - Use React DevTools extension
   - Profile components for optimization
   - Check Network tab for slow requests

4. **Testing:**
   - Create multiple test accounts
   - Test with different browsers
   - Test on mobile devices
   - Test with slow network

---

**Frontend Version: 2.0 | Last Updated: Feb 2026 | Status: Production Ready**
