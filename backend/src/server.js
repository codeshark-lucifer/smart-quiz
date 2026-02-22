require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../core/db");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost", credentials: true }));
app.use(helmet());
app.use(cookieParser());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.post("/register", async (req, res) => {
    const { username, password } = req.body;

    // Input validation
    if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    if (username.length < 3) {
        return res.status(400).json({ error: "Username must be at least 3 characters" });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            [username, hashedPassword],
            (err) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(400).json({ error: "Username already exists" });
                    }
                    return res.status(500).json({ error: "Registration failed" });
                }
                res.status(201).json({ message: "User registered successfully" });
            }
        );
    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;

    // Input validation
    if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
    }

    db.query(
        "SELECT id, username, password, role FROM users WHERE username = ?",
        [username],
        async (err, results) => {
            if (err) {
                return res.status(500).json({ error: "Login failed" });
            }
            if (results.length === 0) {
                return res.status(401).json({ error: "Invalid credentials" });
            }

            const user = results[0];

            try {
                const valid = await bcrypt.compare(password, user.password);
                if (!valid) {
                    return res.status(401).json({ error: "Invalid credentials" });
                }

                // Update last_login in database
                const now = new Date();
                db.query(
                    "UPDATE users SET last_login = ? WHERE id = ?",
                    [now, user.id],
                    (updateErr) => {
                        if (updateErr) {
                            console.error("Error updating last_login:", updateErr);
                        }
                    }
                );

                const token = jwt.sign(
                    { 
                        id: user.id, 
                        username: user.username, 
                        role: user.role || "user",
                        last_login: now.toISOString()
                    },
                    process.env.JWT_SECRET,
                    { expiresIn: "1h" }
                );

                res.cookie("token", token, {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "strict",
                    maxAge: 3600000
                });

                res.json({ 
                    message: "Logged in successfully", 
                    token: token,
                    user: { 
                        id: user.id, 
                        username: user.username,
                        role: user.role || "user",
                        last_login: now.toISOString()
                    } 
                });
            } catch (error) {
                res.status(500).json({ error: "Server error" });
            }
        }
    );
});

const auth = require("../core/middleware/auth");

app.get("/user", auth, (req, res) => {
    res.json({
        user: req.user
    });
});

app.get("/dashboard", auth, (req, res) => {
    res.json({
        message: "Protected data",
        user: req.user
    });
});

app.post("/logout", auth, (req, res) => {
    res.clearCookie("token");
    res.json({ message: "Logged out successfully" });
});

app.post("/verify-token", (req, res) => {
    const token = req.body.token || req.cookies.token;
    
    if (!token) {
        return res.status(401).json({ error: "No token provided" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }
        res.json({ 
            message: "Token is valid", 
            user: decoded 
        });
    });
});

app.post("/refresh-token", auth, (req, res) => {
    const newToken = jwt.sign(
        { 
            id: req.user.id, 
            username: req.user.username, 
            role: req.user.role,
            last_login: req.user.last_login
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );

    res.cookie("token", newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 3600000
    });

    res.json({ 
        message: "Token refreshed", 
        token: newToken,
        expiresIn: "1h"
    });
});

app.listen(process.env.PORT, () => {
    console.log("Server running");
});