import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type EventStatus = "draft" | "published" | "cancelled" | "completed";

export interface IRsvp {
  name: string;
  email: string;
  status: "accepted" | "declined" | "maybe";
  respondedAt: Date;
}

export interface IEvent extends Document {
  title: string;
  description: string;
  coverImage?: string;
  startDate: Date;
  endDate?: Date;
  timezone: string;
  location: {
    type: "physical" | "virtual" | "hybrid";
    address?: string;
    city?: string;
    country?: string;
    virtualLink?: string;
  };
  host: Types.ObjectId; // Reference to User
  maxAttendees?: number;
  rsvps: IRsvp[];
  status: EventStatus;
  slug: string;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RsvpSchema = new Schema<IRsvp>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ["accepted", "declined", "maybe"],
      default: "accepted",
    },
    respondedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      maxlength: [5000, "Description cannot exceed 5000 characters"],
    },
    coverImage: {
      type: String,
      default: null,
    },
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },
    endDate: {
      type: Date,
      default: null,
    },
    timezone: {
      type: String,
      default: "UTC",
    },
    location: {
      type: {
        type: String,
        enum: ["physical", "virtual", "hybrid"],
        default: "physical",
      },
      address: String,
      city: String,
      country: String,
      virtualLink: String,
    },
    host: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Event host is required"],
    },
    maxAttendees: {
      type: Number,
      default: null,
      min: [1, "Max attendees must be at least 1"],
    },
    rsvps: {
      type: [RsvpSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast slug lookups and host queries
EventSchema.index({ slug: 1 });
EventSchema.index({ host: 1, status: 1 });
EventSchema.index({ startDate: 1 });

// Prevent model re-compilation in Next.js hot reload
const Event: Model<IEvent> =
  mongoose.models.Event ?? mongoose.model<IEvent>("Event", EventSchema);

export default Event;
