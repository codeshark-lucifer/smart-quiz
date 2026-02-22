const jwt = require("jsonwebtoken");

function auth(req, res, next) {
    // Get token from cookie OR Authorization header
    let token = req.cookies.token;
    
    if (!token && req.headers.authorization) {
        const authHeader = req.headers.authorization;
        if (authHeader.startsWith("Bearer ")) {
            token = authHeader.slice(7); // Remove "Bearer " prefix
        }
    }

    if (!token) {
        return res.status(401).json({ error: "Access token required" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            if (err.name === "TokenExpiredError") {
                return res.status(401).json({ 
                    error: "Token expired",
                    expiredAt: err.expiredAt,
                    code: "TOKEN_EXPIRED"
                });
            }
            return res.status(403).json({ error: "Invalid or expired token" });
        }
        
        // Check if token age exceeds max age (1 hour)
        const now = Math.floor(Date.now() / 1000);
        const tokenAge = now - (user.iat || 0);
        const maxAge = 3600; // 1 hour in seconds
        
        if (tokenAge > maxAge) {
            return res.status(401).json({ 
                error: "Token has expired",
                code: "TOKEN_EXPIRED",
                lastLogin: user.last_login
            });
        }
        
        req.user = user;
        next();
    });
}

module.exports = auth;