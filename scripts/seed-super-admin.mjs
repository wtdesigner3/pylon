import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { applyOptionalDnsOverride } from "../src/lib/db.js";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
applyOptionalDnsOverride();

async function run() {
  const mongoUri = process.env.MONGO_URI;
  const name = process.env.SEED_ADMIN_NAME || "Pylon Admin";
  const email = (process.env.SEED_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "";

  if (!mongoUri || mongoUri === "YOUR_NEW_MONGODB_CONNECTION_STRING") {
    throw new Error("Configure MONGO_URI in .env.local before seeding admin.");
  }
  if (!email || !password || password === "SET_A_STRONG_LOCAL_PASSWORD_BEFORE_SEEDING") {
    throw new Error("Configure SEED_ADMIN_EMAIL and a strong SEED_ADMIN_PASSWORD in .env.local.");
  }
  if (password.length < 10) {
    throw new Error("SEED_ADMIN_PASSWORD must be at least 10 characters long.");
  }

  await mongoose.connect(mongoUri, { bufferCommands: false });
  const { default: User } = await import("../src/app/models/User.js");

  const hashedPassword = await bcrypt.hash(password, 12);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = name;
    existing.password = hashedPassword;
    existing.role = "super_admin";
    existing.isActive = true;
    existing.isLocked = false;
    existing.failedLoginAttempts = 0;
    await existing.save();
    console.log(`Updated super_admin account for ${email}.`);
  } else {
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "super_admin",
      isActive: true,
    });
    console.log(`Created super_admin account for ${email}.`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Admin seed failed:", err.message);
  process.exit(1);
});
