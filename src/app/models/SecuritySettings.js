import mongoose from "mongoose";

const SecuritySettingsSchema = new mongoose.Schema(
  {
    blockedIps: [{ type: String }],
    maxLoginAttempts: { type: Number, default: 5, min: 3, max: 20 },
    lockoutDurationMinutes: { type: Number, default: 15, min: 5, max: 1440 },
    rateLimitRequests: { type: Number, default: 100, min: 10, max: 5000 },
    rateLimitWindowMs: { type: Number, default: 60000, min: 10000, max: 3600000 },
  },
  { timestamps: true }
);

export default mongoose.models.SecuritySettings ||
  mongoose.model("SecuritySettings", SecuritySettingsSchema);
