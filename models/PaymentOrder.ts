import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type PaymentPackageType =
  | "CARD_ONLY"
  | "CARD_AND_DASHBOARD"
  | "DASHBOARD_UPGRADE";

export type PaymentMethod = "ONLINE_CARD" | "BANK_TRANSFER";
export type PaymentOrderStatus = "PENDING" | "APPROVED" | "REJECTED";

export const PACKAGE_PRICING_LKR: Record<PaymentPackageType, number> = {
  CARD_ONLY: 1500,
  CARD_AND_DASHBOARD: 2500,
  DASHBOARD_UPGRADE: 1000,
};

export interface IPaymentOrder extends Document {
  userId: Types.ObjectId;
  eventId: Types.ObjectId;
  packageType: PaymentPackageType;
  amountLkr: number;
  paymentMethod: PaymentMethod;
  slipReference: string;
  status: PaymentOrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentOrderSchema = new Schema<IPaymentOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "WeddingEvent",
      required: true,
    },
    packageType: {
      type: String,
      enum: ["CARD_ONLY", "CARD_AND_DASHBOARD", "DASHBOARD_UPGRADE"],
      required: true,
    },
    amountLkr: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ["ONLINE_CARD", "BANK_TRANSFER"],
      required: true,
    },
    slipReference: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  }
);

PaymentOrderSchema.index({ eventId: 1, createdAt: -1 });
PaymentOrderSchema.index({ status: 1, createdAt: -1 });

const PaymentOrder: Model<IPaymentOrder> =
  mongoose.models.PaymentOrder ??
  mongoose.model<IPaymentOrder>("PaymentOrder", PaymentOrderSchema);

export default PaymentOrder;
