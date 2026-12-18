import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import connectDB from "@/lib/mongodb";
import { requireAdminSession } from "@/lib/adminAuth";
import WeddingEvent from "@/models/WeddingEvent";

const setPlanSchema = z.object({
  planTier: z.enum(["FREE_PREVIEW", "CARD_ONLY", "CARD_AND_DASHBOARD"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { error } = await requireAdminSession();
    if (error) return error;

    const { eventId } = await context.params;
    if (!Types.ObjectId.isValid(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    const body = await req.json();
    const parsed = setPlanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid planTier" }, { status: 400 });
    }

    await connectDB();

    const updated = await WeddingEvent.findByIdAndUpdate(
      eventId,
      { $set: { planTier: parsed.data.planTier } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Event plan updated",
      planTier: updated.planTier,
    });
  } catch (err) {
    console.error("[PATCH /api/admin/events/[eventId]/plan]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
