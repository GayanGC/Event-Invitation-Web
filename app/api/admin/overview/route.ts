import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/adminAuth";
import User from "@/models/User";
import WeddingEvent from "@/models/WeddingEvent";
import PaymentOrder from "@/models/PaymentOrder";

export async function GET() {
  try {
    const { error } = await requireAdminSession();
    if (error) return error;

    await connectDB();

    const [users, events, orders] = await Promise.all([
      User.find().select("name email role plan createdAt").sort({ createdAt: -1 }).lean(),
      WeddingEvent.find()
        .populate("host", "name email")
        .sort({ createdAt: -1 })
        .lean(),
      PaymentOrder.find()
        .populate("userId", "name email")
        .populate("eventId", "title eventType planTier")
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    const approvedRevenueLkr = orders
      .filter((o) => o.status === "APPROVED")
      .reduce((sum, o) => sum + (o.amountLkr || 0), 0);

    const pendingOrdersCount = orders.filter(
      (o) => o.status === "PENDING"
    ).length;

    return NextResponse.json({
      stats: {
        totalUsers: users.length,
        totalEvents: events.length,
        approvedRevenueLkr,
        pendingOrdersCount,
      },
      users: users.map((u) => ({
        ...u,
        _id: u._id.toString(),
      })),
      events: events.map((ev) => ({
        _id: ev._id.toString(),
        title: ev.title,
        eventType: ev.eventType,
        planTier: ev.planTier ?? "FREE_PREVIEW",
        eventDate: ev.eventDate,
        venueName: ev.venueName,
        host: ev.host
          ? {
              _id: (ev.host as { _id: { toString(): string } })._id?.toString?.() ?? "",
              name: (ev.host as { name?: string }).name ?? "",
              email: (ev.host as { email?: string }).email ?? "",
            }
          : null,
        createdAt: ev.createdAt,
      })),
      orders: orders.map((o) => ({
        _id: o._id.toString(),
        packageType: o.packageType,
        amountLkr: o.amountLkr,
        paymentMethod: o.paymentMethod,
        slipReference: o.slipReference,
        status: o.status,
        createdAt: o.createdAt,
        user: o.userId
          ? {
              name: (o.userId as { name?: string }).name ?? "",
              email: (o.userId as { email?: string }).email ?? "",
            }
          : null,
        event: o.eventId
          ? {
              _id: (o.eventId as { _id?: { toString(): string } })._id?.toString?.() ?? "",
              title: (o.eventId as { title?: string }).title ?? "",
              planTier: (o.eventId as { planTier?: string }).planTier ?? "FREE_PREVIEW",
            }
          : null,
      })),
    });
  } catch (err) {
    console.error("[GET /api/admin/overview]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
