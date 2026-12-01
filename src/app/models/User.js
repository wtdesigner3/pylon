import mongoose from "mongoose";

export const MODULES = {
  home: ["read", "update"],
  categories: ["create", "read", "update", "delete"],
  products: ["create", "read", "update", "delete"],
  blogs: ["create", "read", "update", "delete"],
  enquiries: ["read", "update", "delete"],
  contact_cms: ["read", "update"],
  global_settings: ["read", "update"],
  file_manager: ["create", "read", "delete"],
  users: ["create", "read", "update", "delete"],
};

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["super_admin", "admin"], default: "admin" },
    isActive: { type: Boolean, default: true },
    avatar: { type: String, default: null },
    permissions: {
      type: Map,
      of: [String],
      default: {},
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    isLocked: { type: Boolean, default: false },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

UserSchema.methods.hasPermission = function (module, action) {
  if (this.role === "super_admin") return true;
  const actions = this.permissions?.get(module) || [];
  return actions.includes(action);
};

UserSchema.methods.getPermissionsObject = function () {
  const obj = {};
  if (this.permissions) {
    for (const [key, value] of this.permissions.entries()) {
      obj[key] = value;
    }
  }
  return obj;
};

export default mongoose.models.User || mongoose.model("User", UserSchema);
