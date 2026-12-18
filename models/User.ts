import mongoose, { Document, Model, Schema } from "mongoose";

export type PlanTier = "free" | "pro";
export type UserRole = "CUSTOMER" | "ADMIN";

export function isAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const envAdmin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return (
    normalized === "gayanchanuka823@gmail.com" ||
    (Boolean(envAdmin) && normalized === envAdmin)
  );
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  plan: PlanTier;
  avatarUrl?: string;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
      select: false, // Never returned in queries by default
    },
    role: {
      type: String,
      enum: ["CUSTOMER", "ADMIN"],
      default: "CUSTOMER",
    },
    plan: {
      type: String,
      enum: ["free", "pro"],
      default: "free",
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
  }
);

UserSchema.pre("save", function () {
  if (this.email && isAdminEmail(this.email)) {
    this.role = "ADMIN";
  } else if (!this.role) {
    this.role = "CUSTOMER";
  }
});

// Prevent model re-compilation in Next.js hot reload
const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>("User", UserSchema);

export default User;
