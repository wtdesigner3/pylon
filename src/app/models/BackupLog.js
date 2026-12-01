import mongoose from "mongoose";

const BackupLogSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["manual", "scheduled"], default: "manual" },
    status: { type: String, enum: ["success", "failed"], default: "success" },
    sizeBytes: { type: Number, default: 0 },
    fileName: { type: String, required: true },
    initiatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.models.BackupLog || mongoose.model("BackupLog", BackupLogSchema);
