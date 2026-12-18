import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { auth } from "@/auth";
import connectDB from "@/lib/mongodb";
import WeddingEvent, { type EventPlanTier } from "@/models/WeddingEvent";
import PaymentOrder, {
  PACKAGE_PRICING_LKR,
  type PaymentPackageType,
} from "@/models/PaymentOrder";

const checkoutSchema = z.object({
  eventId: z.string().min(1),
  packageType: z.enum(["CARD_ONLY", "CARD_AND_DASHBOARD", "DASHBOARD_UPGRADE"]),
  paymentMethod: z.enum(["ONLINE_CARD", "BANK_TRANSFER"]),
  slipReference: z.string().trim().max(200).optional(),
});

function targetPlanForPackage(pkg: PaymentPackageType): EventPlanTier {
  return pkg === "CARD_ONLY" ? "CARD_ONLY" : "CARD_AND_DASHBOARD";
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const eventId = req.nextUrl.searchParams.get("eventId");
    if (!eventId || !Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
    }

    await connectDB();

    const orders = await PaymentOrder.find({
      eventId,
      userId: session.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        ...o,
        _id: o._id.toString(),
        userId: o.userId.toString(),
        eventId: o.eventId.toString(),
      })),
    });
  } catch (error) {
    console.error("[GET /api/payments/checkout]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const { eventId, packageType, paymentMethod, slipReference } = parsed.data;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
    }

    if (paymentMethod === "BANK_TRANSFER" && !slipReference?.trim()) {
      return NextResponse.json(
        { error: "Please enter your bank transfer slip reference number" },
        { status: 400 }
      );
    }

    await connectDB();

    const event = await WeddingEvent.findOne({
      _id: eventId,
      host: session.user.id,
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const amountLkr = PACKAGE_PRICING_LKR[packageType];
    const isInstant = paymentMethod === "ONLINE_CARD";
    const status = isInstant ? "APPROVED" : "PENDING";

    const order = await PaymentOrder.create({
      userId: session.user.id,
      eventId: event._id,
      packageType,
      amountLkr,
      paymentMethod,
      slipReference: slipReference?.trim() ?? "",
      status,
    });

    let updatedPlanTier = event.planTier;
    if (isInstant) {
      updatedPlanTier = targetPlanForPackage(packageType);
      event.planTier = updatedPlanTier;
      await event.save();
    }

    return NextResponse.json(
      {
        message: isInstant
          ? "Package unlocked immediately!"
          : "Bank transfer slip submitted for admin verification.",
        planTier: updatedPlanTier,
        order: {
          ...order.toObject(),
          _id: order._id.toString(),
          userId: order.userId.toString(),
          eventId: order.eventId.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/payments/checkout]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
