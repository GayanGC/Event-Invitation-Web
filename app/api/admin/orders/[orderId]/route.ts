import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import connectDB from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/adminAuth";
import PaymentOrder from "@/models/PaymentOrder";
import WeddingEvent, { type EventPlanTier } from "@/models/WeddingEvent";

const orderActionSchema = z.object({
  action: z.enum(["APPROVE", "REJECT"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  try {
    const { error } = await requireAdminSession();
    if (error) return error;

    const { orderId } = await context.params;
    if (!Types.ObjectId.isValid(orderId)) {
      return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = orderActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await connectDB();

    const order = await PaymentOrder.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const newStatus = parsed.data.action === "APPROVE" ? "APPROVED" : "REJECTED";
    order.status = newStatus;
    await order.save();

    let unlockedTier: EventPlanTier | null = null;
    if (newStatus === "APPROVED") {
      unlockedTier =
        order.packageType === "CARD_ONLY" ? "CARD_ONLY" : "CARD_AND_DASHBOARD";
      await WeddingEvent.findByIdAndUpdate(order.eventId, {
        $set: { planTier: unlockedTier },
      });
    }

    return NextResponse.json({
      message: `Order ${newStatus.toLowerCase()}`,
      status: order.status,
      unlockedTier,
    });
  } catch (err) {
    console.error("[PATCH /api/admin/orders/[orderId]]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
