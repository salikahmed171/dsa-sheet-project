require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../src/models/User");

function normalizeEmail(value) {
    return String(value || "").trim().toLowerCase();
}

async function promoteUserToAdmin() {
    const email = normalizeEmail(process.argv[2]);
    const mongoUri = process.env.MONGODB_URI;

    if (!email) {
        console.error("[Promote Admin] Please provide a user email.");
        console.error("Example: npm run promote-admin -- admin@example.com");
        process.exit(1);
    }

    if (!mongoUri) {
        console.error("[Promote Admin] MONGODB_URI is missing in .env");
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);
        console.log("[Promote Admin] Connected to MongoDB.");

        const user = await User.findOne({ email });

        if (!user) {
            console.error(`[Promote Admin] User not found: ${email}`);
            process.exit(1);
        }

        if (user.role === "admin") {
            console.log(`[Promote Admin] User is already admin: ${email}`);
            process.exit(0);
        }

        user.role = "admin";
        await user.save();

        console.log(`[Promote Admin] User promoted successfully: ${email}`);
        process.exit(0);
    } catch (error) {
        console.error("[Promote Admin] Failed:", error.message);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
    }
}

promoteUserToAdmin();

// Run this to promote
// npm run promote-admin -- user@example.com
