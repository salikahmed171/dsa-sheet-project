const mongoose = require("mongoose");

async function connectDatabase() {
  const connectionUri = process.env.MONGODB_URI;

  if (!connectionUri) {
    throw new Error("MONGODB_URI is required. Use MongoDB Atlas connection string.");
  }

  await mongoose.connect(connectionUri);

  console.log("[DB] Connected to MongoDB Atlas.");
  return true;
}

module.exports = {
  connectDatabase,
};
