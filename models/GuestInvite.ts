import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type { SupportedLanguage } from "./WeddingEvent";

export type RsvpStatus = "pending" | "accepted" | "declined";
export type GuestSide = "bride" | "groom" | "both";
export type InviteTier = "SINGLE" | "COUPLE" | "FULL_FAMILY";

export interface IGuestInvite extends Document {
  event: Types.ObjectId;
  token: string;
  guestName: string;
  email?: string;
  phone?: string;
  side: GuestSide;
  preferredLanguage: SupportedLanguage;
  inviteTier: InviteTier;
  maxGuests: number;
  isOpened: boolean;
  openedAt?: Date;
  rsvpStatus: RsvpStatus;
  adultsCount: number;
  kidsCount: number;
  vegCount: number;
  nonVegCount: number;
  dietaryNotes?: string;
  barPreferences: {
    whiskey: number;
    wine: number;
    beer: number;
    mocktails: number;
  };
  wishMessage?: string;
  wishPinned: boolean;
  wishSubmittedAt?: Date;
  checkedIn: boolean;
  checkedInAt?: Date;
  inviteSentAt?: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GuestInviteSchema = new Schema<IGuestInvite>(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "WeddingEvent",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    guestName: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    side: {
      type: String,
      enum: ["bride", "groom", "both"],
      default: "both",
    },
    preferredLanguage: {
      type: String,
      enum: ["en", "si", "ta"],
      default: "en",
    },
    inviteTier: {
      type: String,
      enum: ["SINGLE", "COUPLE", "FULL_FAMILY"],
      default: "COUPLE",
    },
    maxGuests: {
      type: Number,
      default: 2,
      min: 1,
      max: 20,
    },
    isOpened: {
      type: Boolean,
      default: false,
    },
    openedAt: {
      type: Date,
      default: null,
    },
    rsvpStatus: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },
    adultsCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    kidsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    vegCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    nonVegCount: {
      type: Number,
      default: 1,
      min: 0,
    },
    dietaryNotes: {
      type: String,
      default: "",
      maxlength: 500,
    },
    barPreferences: {
      whiskey: { type: Number, default: 0, min: 0 },
      wine: { type: Number, default: 0, min: 0 },
      beer: { type: Number, default: 0, min: 0 },
      mocktails: { type: Number, default: 0, min: 0 },
    },
    wishMessage: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    wishPinned: {
      type: Boolean,
      default: false,
    },
    wishSubmittedAt: {
      type: Date,
      default: null,
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    inviteSentAt: {
      type: Date,
      default: null,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

GuestInviteSchema.index({ event: 1, rsvpStatus: 1 });

const GuestInvite: Model<IGuestInvite> =
  mongoose.models.GuestInvite ??
  mongoose.model<IGuestInvite>("GuestInvite", GuestInviteSchema);

export default GuestInvite;
