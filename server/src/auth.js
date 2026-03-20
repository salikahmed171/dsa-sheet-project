const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

function sanitizeUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || "student",
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
    };
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateRegistrationInput(body) {
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (name.length < 2) {
        return { ok: false, message: "Name must be at least 2 characters." };
    }

    if (!isValidEmail(email)) {
        return { ok: false, message: "Please provide a valid email address." };
    }

    if (password.length < 8) {
        return { ok: false, message: "Password must be at least 8 characters." };
    }

    return {
        ok: true,
        value: {
            name,
            email,
            password,
        },
    };
}

function validateLoginInput(body) {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!isValidEmail(email)) {
        return { ok: false, message: "Please provide a valid email address." };
    }

    if (!password) {
        return { ok: false, message: "Password is required." };
    }

    return {
        ok: true,
        value: {
            email,
            password,
        },
    };
}

function createToken(payload, jwtSecret) {
    return jwt.sign(payload, jwtSecret, {
        expiresIn: "7d",
    });
}

async function registerUser(req, res, jwtSecret) {
    const validation = validateRegistrationInput(req.body);
    if (!validation.ok) {
        return res.status(400).json({ ok: false, message: validation.message });
    }

    const { name, email, password } = validation.value;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(409).json({
            ok: false,
            message: "Email is already registered.",
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        passwordHash,
        role: "student",
    });

    const token = createToken({ userId: user._id.toString() }, jwtSecret);

    return res.status(201).json({
        ok: true,
        message: "Registration successful.",
        token,
        user: sanitizeUser(user),
    });
}

async function loginUser(req, res, jwtSecret) {
    const validation = validateLoginInput(req.body);
    if (!validation.ok) {
        return res.status(400).json({ ok: false, message: validation.message });
    }

    const { email, password } = validation.value;

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(401).json({
            ok: false,
            message: "Invalid email or password.",
        });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
        return res.status(401).json({
            ok: false,
            message: "Invalid email or password.",
        });
    }

    const token = createToken({ userId: user._id.toString() }, jwtSecret);

    return res.status(200).json({
        ok: true,
        message: "Login successful.",
        token,
        user: sanitizeUser(user),
    });
}

function createAuthRouter(jwtSecret) {
    const router = express.Router();

    router.post("/register", async (req, res) => {
        try {
            return await registerUser(req, res, jwtSecret);
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Registration failed.",
                error: error.message,
            });
        }
    });

    router.post("/login", async (req, res) => {
        try {
            return await loginUser(req, res, jwtSecret);
        } catch (error) {
            return res.status(500).json({
                ok: false,
                message: "Login failed.",
                error: error.message,
            });
        }
    });

    return router;
}

function createRequireAuth(jwtSecret) {
    return async function requireAuth(req, res, next) {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ ok: false, message: "Authorization token is missing." });
        }

        const token = authHeader.slice(7).trim();

        try {
            const decoded = jwt.verify(token, jwtSecret);
            const user = await User.findById(decoded.userId);

            if (!user) {
                return res.status(401).json({ ok: false, message: "User not found for this token." });
            }

            req.authUser = user;
            return next();
        } catch (_error) {
            return res.status(401).json({ ok: false, message: "Invalid or expired token." });
        }
    };
}

function createRequireAdmin(jwtSecret) {
    const requireAuth = createRequireAuth(jwtSecret);

    return async function requireAdmin(req, res, next) {
        return requireAuth(req, res, () => {
            const userRole = req.authUser?.role || "student";

            if (userRole !== "admin") {
                return res.status(403).json({
                    ok: false,
                    message: "Admin access required.",
                });
            }

            return next();
        });
    };
}

module.exports = {
    createAuthRouter,
    createRequireAuth,
    createRequireAdmin,
};
